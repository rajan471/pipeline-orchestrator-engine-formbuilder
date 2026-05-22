import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { DefaultService } from '../api/generated/index.js';
import { FormRenderer } from '../renderer/FormRenderer.js';
import { RunProgress } from './RunProgress.js';
import { v4 as uuid } from 'uuid';
import toast from 'react-hot-toast';

export function SubmitFlowPage(): JSX.Element {
  const { externalRefId = '', jobConfigKey = '' } = useParams();
  const [runId, setRunId] = useState<string | null>(null);

  const { data: form } = useQuery({
    queryKey: ['form-active', externalRefId, jobConfigKey],
    queryFn: () => DefaultService.getApiIntegrationsFormsActive({ externalRefId, jobConfigKey }),
  });

  const { data: fields } = useQuery({
    queryKey: ['available', externalRefId, jobConfigKey, form?.jobConfigVersion],
    queryFn: () =>
      DefaultService.getApiIntegrationsJobConfigsVersionsAvailableFields({
        integrationExternalRefId: externalRefId,
        jobConfigKey,
        version: form!.jobConfigVersion,
      }),
    enabled: Boolean(form),
  });

  if (!form || !fields) {
    return <div className="fb-p-6 fb-text-gray-500">Loading…</div>;
  }

  /**
   * The renderer wraps file-valued fields in `{ blob, kind }` envelopes and
   * leaves plain inputs as scalars. We can't ship Blobs over JSON, so for
   * each envelope upload the bytes via POST /api/blobs and replace the value
   * with the resulting `blob:<uuid>` handle. The engine's template helpers
   * (`{{form.<field>}}`, `{{base64 form.<field>}}`, `{{dataurl form.<field>}}`)
   * and multipart parts then resolve the handle to the actual bytes at
   * execution time.
   */
  const materializeBlobs = async (values: Record<string, unknown>): Promise<Record<string, unknown>> => {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(values)) {
      const envelope = v as { blob?: Blob; kind?: string } | null;
      if (envelope && typeof envelope === 'object' && envelope.blob instanceof Blob) {
        const name = (envelope.blob as Blob & { name?: string }).name;
        const meta = await DefaultService.postApiBlobs({
          file: envelope.blob,
          filename: name ?? `${k}.bin`,
          integrationExternalRefId: externalRefId,
        });
        out[k] = `blob:${meta.id}`;
      } else if (v instanceof Blob) {
        const name = (v as Blob & { name?: string }).name;
        const meta = await DefaultService.postApiBlobs({
          file: v,
          filename: name ?? `${k}.bin`,
          integrationExternalRefId: externalRefId,
        });
        out[k] = `blob:${meta.id}`;
      } else {
        out[k] = v;
      }
    }
    return out;
  };

  const submit = async (values: Record<string, unknown>): Promise<void> => {
    try {
      const correlationId = `demo-${uuid()}`;
      const input = await materializeBlobs(values);
      const r = await DefaultService.postApiJobsStart({
        requestBody: { externalRefId, jobConfigKey, correlationId, input },
      });
      setRunId(r.id);
      toast.success(`Run ${r.id.slice(0, 8)}… started`);
    } catch (err) {
      const e = err as { response?: { data?: { message?: string } }; message?: string };
      toast.error(e.response?.data?.message ?? e.message ?? String(err));
    }
  };

  return (
    <div className="fb-p-6">
      <FormRenderer
        form={form.definition as Parameters<typeof FormRenderer>[0]['form']}
        availableFields={fields.fields}
        onSubmit={submit}
      />
      {runId && <RunProgress runId={runId} />}
    </div>
  );
}
