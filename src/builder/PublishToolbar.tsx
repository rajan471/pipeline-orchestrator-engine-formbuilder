import { Link } from 'react-router-dom';
import { useBuilderStore } from './BuilderStore.js';
import { Button } from '../shared/ui/Button.js';
import toast from 'react-hot-toast';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { DefaultService } from '../api/generated/index.js';

export function PublishToolbar(): JSX.Element {
  const doc = useBuilderStore(s => s.doc);
  const formId = useBuilderStore(s => s.formDefinitionId);
  const formStatus = useBuilderStore(s => s.formStatus);
  const formVersion = useBuilderStore(s => s.formVersion);
  const setMeta = useBuilderStore(s => s.setMeta);
  const qc = useQueryClient();

  const create = useMutation({
    mutationFn: () => DefaultService.postApiIntegrationsForms({
      externalRefId: doc!.integrationExternalRefId,
      requestBody: { definition: doc! },
    }),
  });

  // Overwrite the existing DRAFT row in place. Used when the loaded form
  // status is DRAFT — keeps version numbers stable as the user iterates.
  const updateDraft = useMutation({
    mutationFn: () => DefaultService.putApiForms({
      id: formId!,
      requestBody: { definition: doc! },
    }),
  });

  const activate = useMutation({
    mutationFn: (id: string) => DefaultService.postApiFormsActivate({ id }),
  });

  // Save: if we're editing an existing DRAFT, override it; otherwise create
  // a new DRAFT (covers "no form yet" and "current form is ACTIVE → fork a
  // new draft to edit").
  const persistDraft = async (): Promise<string> => {
    if (formId && formStatus === 'DRAFT') {
      const updated = await updateDraft.mutateAsync();
      setMeta({ id: updated.id, status: updated.status as 'DRAFT' | 'ACTIVE' | 'SUPERSEDED' | 'INACTIVE', version: updated.version });
      return updated.id;
    }
    const created = await create.mutateAsync();
    setMeta({ id: created.id, status: created.status as 'DRAFT' | 'ACTIVE' | 'SUPERSEDED' | 'INACTIVE', version: created.version });
    return created.id;
  };

  const saveDraft = async (): Promise<void> => {
    if (!doc) return;
    try {
      const id = await persistDraft();
      const verb = formId && formStatus === 'DRAFT' ? 'Updated' : 'Saved';
      toast.success(`${verb} draft`);
      window.localStorage.setItem('formbuilder.lastDraftId', id);
      void qc.invalidateQueries({ queryKey: ['form-edit-target'] });
    } catch (err) {
      const e = err as { response?: { data?: { message?: string } }; message?: string };
      toast.error(e.response?.data?.message ?? e.message ?? String(err));
    }
  };

  const saveAndActivate = async (): Promise<void> => {
    if (!doc) return;
    try {
      const id = await persistDraft();
      const activated = await activate.mutateAsync(id);
      setMeta({ id: activated.id, status: activated.status as 'DRAFT' | 'ACTIVE' | 'SUPERSEDED' | 'INACTIVE', version: activated.version });
      toast.success(`Activated v${activated.version}`);
      void qc.invalidateQueries({ queryKey: ['form-edit-target'] });
    } catch (err) {
      const e = err as { response?: { data?: { message?: string } }; message?: string };
      toast.error(e.response?.data?.message ?? e.message ?? String(err));
    }
  };

  const isPending = create.isPending || updateDraft.isPending || activate.isPending;
  const overrideMode = Boolean(formId && formStatus === 'DRAFT');

  return (
    <footer className="fb-border-t fb-p-3 fb-flex fb-gap-2 fb-justify-end fb-items-center">
      {isPending && <span className="fb-text-sm fb-text-gray-500">Saving…</span>}
      {formStatus === 'ACTIVE' && doc && (
        <Link
          to={`/submit-flow/${doc.integrationExternalRefId}/${doc.jobConfigKey}`}
          className="fb-mr-auto fb-text-xs fb-text-blue-700 hover:fb-underline"
        >
          ▶ Test the active form with real data
        </Link>
      )}
      <Button variant="secondary" onClick={() => { void saveDraft(); }} disabled={!doc || isPending}>
        {overrideMode ? `Update draft v${formVersion}` : 'Save Draft'}
      </Button>
      <Button onClick={() => { void saveAndActivate(); }} disabled={!doc || isPending}>
        Save &amp; Activate
      </Button>
    </footer>
  );
}
