import { useState } from 'react';
import { useBuilderStore } from './BuilderStore.js';
import { FormRenderer } from '../renderer/FormRenderer.js';
import { DefaultService } from '../api/generated/index.js';
import { v4 as uuid } from 'uuid';
import toast from 'react-hot-toast';

/**
 * Live preview pane shown in the builder's right column. Renders the
 * in-memory FormDoc with the exact FormRenderer end users see — no
 * round-trip to the engine, no need to save the draft first.
 *
 * On submit we capture the produced JSON locally and offer a "Start run"
 * button that posts it to /api/jobs/start. File-valued fields are uploaded
 * to /api/blobs first so the run carries `blob:<id>` handles, matching the
 * SubmitFlowPage behavior.
 */
export function LivePreview({ availableFields }: { availableFields: import('../api/generated/index.js').AvailableField[] }): JSX.Element {
  const doc = useBuilderStore(s => s.doc);
  // Bump on click so the renderer fully remounts (resets stepNumber + values).
  const [refreshTick, setRefreshTick] = useState(0);
  const [submitted, setSubmitted] = useState<Record<string, unknown> | null>(null);
  const [runId, setRunId] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);

  if (!doc) {
    return <p className="fb-text-xs fb-text-gray-500">Pick a JobConfig version to enable the preview.</p>;
  }
  if (doc.steps.every(s => s.groups.every(g => g.fields.length === 0))) {
    return (
      <div className="fb-text-xs fb-text-gray-500 fb-space-y-2">
        <p>No fields yet. Drag fields from the palette into a step to start previewing.</p>
        <p>The preview re-renders as you edit.</p>
      </div>
    );
  }

  const reset = (): void => {
    setRefreshTick(t => t + 1);
    setSubmitted(null);
    setRunId(null);
  };

  const materializeBlobs = async (values: Record<string, unknown>): Promise<Record<string, unknown>> => {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(values)) {
      const envelope = v as { blob?: Blob; kind?: string } | null;
      if (envelope && typeof envelope === 'object' && envelope.blob instanceof Blob) {
        const name = (envelope.blob as Blob & { name?: string }).name;
        const meta = await DefaultService.postApiBlobs({
          file: envelope.blob,
          filename: name ?? `${k}.bin`,
          integrationExternalRefId: doc.integrationExternalRefId,
        });
        out[k] = `blob:${meta.id}`;
      } else if (v instanceof Blob) {
        const name = (v as Blob & { name?: string }).name;
        const meta = await DefaultService.postApiBlobs({
          file: v,
          filename: name ?? `${k}.bin`,
          integrationExternalRefId: doc.integrationExternalRefId,
        });
        out[k] = `blob:${meta.id}`;
      } else {
        out[k] = v;
      }
    }
    return out;
  };

  const startRun = async (): Promise<void> => {
    if (!submitted) return;
    setStarting(true);
    try {
      const correlationId = `preview-${uuid()}`;
      const input = await materializeBlobs(submitted);
      const r = await DefaultService.postApiJobsStart({
        requestBody: {
          externalRefId: doc.integrationExternalRefId,
          jobConfigKey: doc.jobConfigKey,
          correlationId,
          input,
        },
      });
      setRunId(r.id);
      toast.success(`Run ${r.id.slice(0, 8)}… started`);
    } catch (err) {
      const e = err as { response?: { data?: { message?: string } }; message?: string };
      toast.error(e.response?.data?.message ?? e.message ?? String(err));
    } finally {
      setStarting(false);
    }
  };

  return (
    <div className="fb-space-y-2">
      <div className="fb-flex fb-justify-between fb-items-center">
        <span className="fb-text-[11px] fb-text-gray-500">
          Same renderer end users see. Submit to inspect the JSON and optionally start a real run.
        </span>
        <button
          type="button"
          onClick={reset}
          className="fb-text-[11px] fb-text-blue-700 hover:fb-underline"
        >
          Reset preview
        </button>
      </div>
      <div key={refreshTick} className="fb-bg-white fb-rounded fb-border fb-p-2">
        <FormRenderer
          form={doc}
          availableFields={availableFields}
          onSubmit={async v => {
            setSubmitted(v);
            setRunId(null);
            toast.success('Captured form JSON');
          }}
        />
      </div>

      {submitted && (
        <div className="fb-border fb-rounded fb-bg-gray-50">
          <div className="fb-flex fb-justify-between fb-items-center fb-px-2 fb-py-1.5 fb-border-b">
            <span className="fb-text-xs fb-font-medium fb-text-gray-700">Submitted JSON</span>
            <div className="fb-flex fb-gap-2">
              <button
                type="button"
                onClick={() => { void navigator.clipboard.writeText(JSON.stringify(submitted, null, 2)); toast.success('Copied'); }}
                className="fb-text-[11px] fb-text-blue-700 hover:fb-underline"
              >
                Copy
              </button>
              <button
                type="button"
                onClick={startRun}
                disabled={starting}
                className="fb-text-[11px] fb-px-2 fb-py-0.5 fb-rounded fb-bg-blue-600 fb-text-white hover:fb-bg-blue-700 disabled:fb-opacity-50 disabled:fb-cursor-not-allowed"
              >
                {starting ? 'Starting…' : 'Start run'}
              </button>
            </div>
          </div>
          <pre className="fb-text-[11px] fb-font-mono fb-p-2 fb-max-h-64 fb-overflow-auto fb-whitespace-pre-wrap fb-break-all">
            {JSON.stringify(submitted, null, 2)}
          </pre>
        </div>
      )}

      {runId && (
        <div className="fb-border fb-rounded fb-bg-green-50 fb-px-2 fb-py-1.5 fb-text-xs">
          <span className="fb-text-green-800 fb-font-medium">Run started:</span>{' '}
          <a
            href={`/cockpit/runs/${runId}`}
            target="_blank"
            rel="noreferrer"
            className="fb-font-mono fb-text-blue-700 hover:fb-underline"
          >
            {runId}
          </a>
        </div>
      )}
    </div>
  );
}
