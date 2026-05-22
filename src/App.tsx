import { Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { BuilderPage } from './builder/BuilderPage.js';
import { PreviewPage } from './preview/PreviewPage.js';
import { SubmitFlowPage } from './submitFlow/SubmitFlowPage.js';

export default function App(): JSX.Element {
  const location = useLocation();
  const nav = (path: string): string =>
    `fb-px-3 fb-py-1.5 fb-rounded fb-text-sm fb-font-medium fb-transition-colors ${location.pathname.startsWith(path) ? 'fb-bg-blue-100 fb-text-blue-800' : 'fb-text-gray-600 hover:fb-bg-gray-100'}`;

  // /preview and /submit-flow open in their own browser tabs and should look
  // like a real end-user form. Skip the top chrome there.
  const chromeless = location.pathname.startsWith('/preview') || location.pathname.startsWith('/submit-flow');

  return (
    <div className="fb-min-h-full fb-flex fb-flex-col">
      {!chromeless && (
        <nav className="fb-px-4 fb-py-2 fb-border-b fb-flex fb-gap-1 fb-items-center fb-bg-white">
          <span className="fb-font-semibold fb-text-sm fb-mr-3 fb-text-gray-800">Form Builder</span>
          <Link to="/builder" className={nav('/builder')}>Builder</Link>
        </nav>
      )}
      <main className="fb-flex-1 fb-overflow-hidden">
        <Routes>
          <Route path="/" element={<Navigate to="/builder" replace />} />
          <Route path="/builder/*" element={<BuilderPage />} />
          <Route path="/preview/:externalRefId/:jobConfigKey" element={<PreviewPage />} />
          <Route path="/submit-flow/:externalRefId/:jobConfigKey" element={<SubmitFlowPage />} />
        </Routes>
      </main>
    </div>
  );
}
