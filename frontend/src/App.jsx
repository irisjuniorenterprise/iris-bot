import { useState } from 'react';
import AmbientBackdrop from './components/AmbientBackdrop.jsx';
import Sidebar from './components/Sidebar.jsx';
import ChatConsole from './components/ChatConsole.jsx';
import InsightsPanel from './components/InsightsPanel.jsx';
import { useBackendStatus } from './hooks/useBackendStatus.js';

export default function App() {
  const [view, setView] = useState('chat');
  const status = useBackendStatus();

  return (
    <div className="shell">
      <AmbientBackdrop />

      <a className="skip-link" href="#main-content">Aller au contenu principal</a>

      <Sidebar view={view} onChange={setView} status={status} />

      <main id="main-content" className="shell__main" tabIndex={-1}>
        {status === 'offline' && (
          <div className="offline-banner" role="alert">
            <strong>Backend injoignable.</strong>&nbsp;Vérifiez que le serveur IRIS BOT tourne bien, puis réessayez.
          </div>
        )}
        {view === 'chat' ? <ChatConsole /> : <InsightsPanel />}
      </main>
    </div>
  );
}
