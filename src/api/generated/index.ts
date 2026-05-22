import axios from 'axios';

export interface Integration { id: string; externalRefId: string; name: string; status: string; }
export interface JobConfig { id: string; jobConfigKey: string; version: number; status: string; }
export interface FormDefinition { id: string; integrationId: string; jobConfigKey: string; jobConfigId: string; jobConfigVersion: number; version: number; status: string; definition: unknown; numSteps: number; }
export interface AvailableFieldsResponse { jobConfigKey: string; jobConfigVersion: number; fields: AvailableField[]; }
export interface AvailableField { systemKeyName: string; required: boolean; sensitivity: string; maskingRule: string | null; purpose: string; component: { key: string; label: string; componentType: string; defaultPlaceholder: string | null; defaultValidationJSON: unknown; renderHintsJSON: unknown; acceptsFile: boolean } | null; effectiveValidation: Record<string, unknown>; }
export interface JobRun { id: string; integrationId: string; jobConfigId: string; correlationId: string; status: string; startedAt: string; }
export interface JobStepRun { id: string; stepId: string; attempt: number; status: string; startedAt: string; durationMs: number | null; errorMessage: string | null; }
export interface BlobMetadata { id: string; integrationId: string | null; contentType: string; byteSize: number; sha256: string; filename: string | null; createdAt: string; createdBy: string | null; }

const a = axios.create({ baseURL: '/engine', headers: { 'x-actor-id': 'demo-admin@local' } });

export const DefaultService = {
  getApiIntegrations: () => a.get<Integration[]>('/api/integrations').then(r => r.data),
  getApiIntegrationsJobConfigs: (p: { integrationExternalRefId: string }) =>
    a.get<string[]>(`/api/integrations/${p.integrationExternalRefId}/job-configs`).then(r => r.data),
  getApiIntegrationsJobConfigsVersions: (p: { integrationExternalRefId: string; jobConfigKey: string }) =>
    a.get<JobConfig[]>(`/api/integrations/${p.integrationExternalRefId}/job-configs/${p.jobConfigKey}/versions`).then(r => r.data),
  getApiIntegrationsJobConfigsVersionsAvailableFields: (p: { integrationExternalRefId: string; jobConfigKey: string; version: number }) =>
    a.get<AvailableFieldsResponse>(`/api/integrations/${p.integrationExternalRefId}/job-configs/${p.jobConfigKey}/versions/${p.version}/available-fields`).then(r => r.data),
  postApiIntegrationsForms: (p: { externalRefId: string; requestBody: { definition: unknown } }) =>
    a.post<FormDefinition>(`/api/integrations/${p.externalRefId}/forms`, p.requestBody).then(r => r.data),
  postApiFormsActivate: (p: { id: string }) =>
    a.post<FormDefinition>(`/api/forms/${p.id}/activate`).then(r => r.data),
  putApiForms: (p: { id: string; requestBody: { definition: unknown } }) =>
    a.put<FormDefinition>(`/api/forms/${p.id}`, p.requestBody).then(r => r.data),
  getApiFormsId: (p: { id: string }) =>
    a.get<FormDefinition>(`/api/forms/${p.id}`).then(r => r.data),
  getApiIntegrationsFormsActive: (p: { externalRefId: string; jobConfigKey: string }) =>
    a.get<FormDefinition>(`/api/integrations/${p.externalRefId}/forms/active`, { params: { jobConfigKey: p.jobConfigKey } }).then(r => r.data),
  getApiIntegrationsFormsEditTarget: (p: { externalRefId: string; jobConfigKey: string; jobConfigVersion: number }) =>
    a.get<FormDefinition | null>(`/api/integrations/${p.externalRefId}/forms/edit-target`, { params: { jobConfigKey: p.jobConfigKey, jobConfigVersion: p.jobConfigVersion } }).then(r => r.data),
  getApiIntegrationsFormsVersions: (p: { externalRefId: string; jobConfigKey: string }) =>
    a.get<FormDefinition[]>(`/api/integrations/${p.externalRefId}/forms/${p.jobConfigKey}/versions`).then(r => r.data),
  postApiJobsStart: (p: { requestBody: { externalRefId: string; jobConfigKey: string; correlationId: string; input: Record<string, unknown>; jobConfigId?: string } }) =>
    a.post<JobRun>('/api/jobs/start', p.requestBody).then(r => r.data),
  postApiBlobs: (p: { file: Blob; filename?: string; integrationExternalRefId?: string }) => {
    const form = new FormData();
    form.append('file', p.file, p.filename);
    if (p.integrationExternalRefId) form.append('integrationExternalRefId', p.integrationExternalRefId);
    if (p.filename) form.append('filename', p.filename);
    return a.post<BlobMetadata>('/api/blobs', form, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data);
  },
  getApiJobs1: (p: { runId: string }) =>
    a.get<{ run: JobRun; steps: JobStepRun[] }>(`/api/jobs/${p.runId}`).then(r => r.data),
};
