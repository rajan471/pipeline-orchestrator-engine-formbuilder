import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { DefaultService } from '../api/generated/index.js';
import { useBuilderStore, emptyDoc, type FormStatus, type FormDoc } from './BuilderStore.js';
import { FieldsPalette } from './FieldsPalette.js';
import { StepsCanvas } from './StepsCanvas.js';
import { FieldInstanceEditor } from './FieldInstanceEditor.js';
import { PublishToolbar } from './PublishToolbar.js';
import { LivePreview } from './LivePreview.js';

export function BuilderPage(): JSX.Element {
  const { data: integrations } = useQuery({
    queryKey: ['integrations'],
    queryFn: () => DefaultService.getApiIntegrations(),
  });

  const [externalRefId, setExternalRefId] = useState('');

  const { data: keys } = useQuery({
    queryKey: ['jc-keys', externalRefId],
    queryFn: () => DefaultService.getApiIntegrationsJobConfigs({ integrationExternalRefId: externalRefId }),
    enabled: Boolean(externalRefId),
  });

  const [jobConfigKey, setJobConfigKey] = useState('');

  const { data: versions } = useQuery({
    queryKey: ['jc-versions', externalRefId, jobConfigKey],
    queryFn: () => DefaultService.getApiIntegrationsJobConfigsVersions({ integrationExternalRefId: externalRefId, jobConfigKey }),
    enabled: Boolean(externalRefId && jobConfigKey),
  });

  const [version, setVersion] = useState<number | null>(null);

  const { data: availableFields } = useQuery({
    queryKey: ['available', externalRefId, jobConfigKey, version],
    queryFn: () => DefaultService.getApiIntegrationsJobConfigsVersionsAvailableFields({
      integrationExternalRefId: externalRefId,
      jobConfigKey,
      version: version!,
    }),
    enabled: Boolean(externalRefId && jobConfigKey && version),
  });

  // Seed the editor with the most useful existing form for this (key, version):
  // latest DRAFT, else ACTIVE, else null (we fall back to emptyDoc).
  const { data: existingForm, isLoading: existingFormLoading } = useQuery({
    queryKey: ['form-edit-target', externalRefId, jobConfigKey, version],
    queryFn: () => DefaultService.getApiIntegrationsFormsEditTarget({
      externalRefId,
      jobConfigKey,
      jobConfigVersion: version!,
    }),
    enabled: Boolean(externalRefId && jobConfigKey && version),
  });

  const setDoc = useBuilderStore(s => s.setDoc);
  const formStatus = useBuilderStore(s => s.formStatus);
  const formVersion = useBuilderStore(s => s.formVersion);

  // Seed the store once availableFields + existingForm have both resolved.
  // Wait for existingForm to finish loading so we don't briefly stomp on a
  // saved draft with emptyDoc().
  useEffect(() => {
    if (!externalRefId || !jobConfigKey || !version) return;
    if (existingFormLoading) return;
    if (existingForm) {
      setDoc(existingForm.definition as FormDoc, {
        id: existingForm.id,
        status: existingForm.status as FormStatus,
        version: existingForm.version,
      });
    } else {
      setDoc(emptyDoc(externalRefId, jobConfigKey, version), null);
    }
  }, [externalRefId, jobConfigKey, version, existingForm, existingFormLoading, setDoc]);

  // Reset dependent dropdowns when parent changes
  useEffect(() => { setJobConfigKey(''); setVersion(null); }, [externalRefId]);
  useEffect(() => { setVersion(null); }, [jobConfigKey]);

  // Right pane mode: Properties (default — edit the selected field) or Preview
  // (renders the in-memory doc with the same FormRenderer end users see).
  const [rightTab, setRightTab] = useState<'props' | 'preview'>('props');

  return (
    <div className="fb-h-full fb-flex fb-flex-col">
      <header className="fb-flex fb-gap-2 fb-p-3 fb-border-b fb-items-center fb-flex-wrap">
        <span className="fb-text-sm fb-font-medium fb-text-gray-600">Builder</span>
        <select
          value={externalRefId}
          onChange={e => setExternalRefId(e.target.value)}
          className="fb-px-2 fb-py-1 fb-border fb-border-gray-300 fb-rounded fb-text-sm focus:fb-outline-none focus:fb-ring-2 focus:fb-ring-blue-500"
        >
          <option value="">Integration…</option>
          {integrations?.map(i => <option key={i.id} value={i.externalRefId}>{i.name}</option>)}
        </select>
        <select
          value={jobConfigKey}
          onChange={e => setJobConfigKey(e.target.value)}
          disabled={!externalRefId}
          className="fb-px-2 fb-py-1 fb-border fb-border-gray-300 fb-rounded fb-text-sm focus:fb-outline-none focus:fb-ring-2 focus:fb-ring-blue-500 disabled:fb-opacity-50"
        >
          <option value="">JobConfig…</option>
          {keys?.map(k => <option key={k} value={k}>{k}</option>)}
        </select>
        <select
          value={version ?? ''}
          onChange={e => setVersion(Number(e.target.value))}
          disabled={!jobConfigKey}
          className="fb-px-2 fb-py-1 fb-border fb-border-gray-300 fb-rounded fb-text-sm focus:fb-outline-none focus:fb-ring-2 focus:fb-ring-blue-500 disabled:fb-opacity-50"
        >
          <option value="">Version…</option>
          {versions?.map(v => <option key={v.id} value={v.version}>v{v.version} ({v.status})</option>)}
        </select>

        {formStatus && (
          <span className="fb-ml-2 fb-text-xs fb-px-2 fb-py-1 fb-rounded fb-bg-gray-100 fb-text-gray-700">
            Form v{formVersion} · <strong>{formStatus}</strong>
          </span>
        )}
        {externalRefId && jobConfigKey && (
          <div className="fb-ml-auto fb-flex fb-gap-1">
            <a
              href={`/preview/${externalRefId}/${jobConfigKey}`}
              target="_blank"
              rel="noreferrer"
              className="fb-px-2 fb-py-1 fb-text-xs fb-rounded fb-border fb-text-gray-700 hover:fb-bg-gray-50"
              title="Open the active form in a new tab"
            >
              Preview active ↗
            </a>
            <a
              href={`/submit-flow/${externalRefId}/${jobConfigKey}`}
              target="_blank"
              rel="noreferrer"
              className="fb-px-2 fb-py-1 fb-text-xs fb-rounded fb-border fb-bg-blue-50 fb-text-blue-700 hover:fb-bg-blue-100"
              title="Run the active form against the engine with real input in a new tab"
            >
              Test with data ↗
            </a>
          </div>
        )}
      </header>

      {availableFields ? (
        <>
          <div className="fb-flex-1 fb-grid fb-grid-cols-[280px_minmax(0,1fr)_400px] fb-gap-3 fb-p-3 fb-min-h-0 fb-overflow-hidden">
            <FieldsPalette fields={availableFields.fields} />
            <StepsCanvas />
            <div className="fb-flex fb-flex-col fb-min-h-0 fb-border fb-rounded fb-bg-white">
              <div className="fb-flex fb-border-b">
                <button
                  type="button"
                  onClick={() => setRightTab('props')}
                  className={`fb-flex-1 fb-px-3 fb-py-1.5 fb-text-sm ${rightTab === 'props' ? 'fb-bg-blue-50 fb-text-blue-700 fb-font-medium' : 'fb-text-gray-600 hover:fb-bg-gray-50'}`}
                >
                  Properties
                </button>
                <button
                  type="button"
                  onClick={() => setRightTab('preview')}
                  className={`fb-flex-1 fb-px-3 fb-py-1.5 fb-text-sm fb-border-l ${rightTab === 'preview' ? 'fb-bg-blue-50 fb-text-blue-700 fb-font-medium' : 'fb-text-gray-600 hover:fb-bg-gray-50'}`}
                >
                  Live preview
                </button>
              </div>
              <div className="fb-flex-1 fb-overflow-auto fb-p-2">
                {rightTab === 'props'
                  ? <FieldInstanceEditor availableFields={availableFields.fields} />
                  : <LivePreview availableFields={availableFields.fields} />}
              </div>
            </div>
          </div>
          <PublishToolbar />
        </>
      ) : (
        <div className="fb-flex-1 fb-flex fb-items-center fb-justify-center fb-text-gray-400 fb-text-sm">
          Select an integration, job config key, and version to start building
        </div>
      )}
    </div>
  );
}
