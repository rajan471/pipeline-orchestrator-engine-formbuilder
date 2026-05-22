import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { DefaultService } from '../api/generated/index.js';
import { FormRenderer } from '../renderer/FormRenderer.js';
import toast from 'react-hot-toast';

export function PreviewPage(): JSX.Element {
  const { externalRefId = '', jobConfigKey = '' } = useParams();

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

  return (
    <FormRenderer
      form={form.definition as Parameters<typeof FormRenderer>[0]['form']}
      availableFields={fields.fields}
      onSubmit={async v => {
        toast.success('Preview submit (no run started)');
        console.log(v);
      }}
    />
  );
}
