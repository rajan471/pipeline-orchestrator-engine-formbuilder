import { useQuery } from '@tanstack/react-query';
import { DefaultService } from '../api/generated/index.js';

export function RunProgress({ runId }: { runId: string }): JSX.Element {
  const { data } = useQuery({
    queryKey: ['run', runId],
    queryFn: () => DefaultService.getApiJobs1({ runId }),
    refetchInterval: 1_500,
  });

  if (!data) return <p className="fb-text-sm fb-text-gray-500">Starting…</p>;

  return (
    <section className="fb-mt-6">
      <header className="fb-mb-2">
        <h3 className="fb-font-semibold">Run {data.run.id.slice(0, 8)}…</h3>
        <p className="fb-text-xs fb-text-gray-500">status: {data.run.status}</p>
      </header>
      <ul className="fb-space-y-1">
        {data.steps.map(s => (
          <li key={s.id} className="fb-border fb-rounded fb-p-2 fb-text-xs">
            <span className="fb-font-mono">{s.stepId}</span>{' '}
            <span className="fb-text-gray-400">·</span>{' '}
            <span>{s.status}</span>{' '}
            <span className="fb-text-gray-400">·</span>{' '}
            <span>{s.durationMs ?? 0}ms</span>
            {s.errorMessage && (
              <p className="fb-text-red-600 fb-mt-1">{s.errorMessage}</p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
