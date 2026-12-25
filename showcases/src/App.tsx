import { useEffect, useState } from 'react';
import SignalWakeApp from './apps/SignalWakeApp';
import MindWeaveApp from './apps/MindWeaveApp';
import TacitusApp from './apps/TacitusApp';
import SinaiApp from './apps/SinaiApp';
import SeurantaApp from './apps/SeurantaApp';
import BrickSmithApp from './apps/BrickSmithApp';
import ComingSoonApp from './apps/ComingSoonApp';

type AppId = 'signalwake' | 'seuranta' | 'mindweave' | 'tacitus' | 'sinai' | 'bricksmith' | 'coming-soon';

const APPS: Array<{ id: AppId; label: string; key: string }> = [
  { id: 'signalwake', label: 'SignalWake', key: '1' },
  { id: 'seuranta', label: 'Seuranta', key: '2' },
  { id: 'mindweave', label: 'MindWeave', key: '3' },
  { id: 'tacitus', label: 'Tacitus', key: '4' },
  { id: 'sinai', label: 'Sinai', key: '5' },
  { id: 'bricksmith', label: 'BrickSmith', key: '6' },
  { id: 'coming-soon', label: 'Coming Soon', key: '7' },
];

function readInitialApp(): AppId {
  const raw = window.location.hash.replace(/^#\/?/, '').split('?')[0].toLowerCase();
  const match = APPS.find((a) => a.id === raw);
  return match ? match.id : 'signalwake';
}

export default function App() {
  const [active, setActive] = useState<AppId>(() => readInitialApp());
  const [hideSwitcher, setHideSwitcher] = useState(() => {
    const q = new URLSearchParams(window.location.search);
    return q.get('clean') === '1' || window.location.hash.includes('clean=1');
  });

  useEffect(() => {
    const onHash = () => setActive(readInitialApp());
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const byKey = APPS.find((a) => a.key === e.key);
      if (byKey) {
        window.location.hash = `#${byKey.id}`;
        setActive(byKey.id);
      } else if (e.key.toLowerCase() === 'h') {
        setHideSwitcher((v) => !v);
      }
    };
    window.addEventListener('hashchange', onHash);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const switchTo = (id: AppId) => {
    window.location.hash = `#${id}`;
    setActive(id);
  };

  return (
    <>
      {active === 'signalwake' && <SignalWakeApp />}
      {active === 'seuranta' && <SeurantaApp />}
      {active === 'mindweave' && <MindWeaveApp />}
      {active === 'tacitus' && <TacitusApp />}
      {active === 'sinai' && <SinaiApp />}
      {active === 'bricksmith' && <BrickSmithApp />}
      {active === 'coming-soon' && <ComingSoonApp />}

      {!hideSwitcher && (
        <nav className="sc-switcher" aria-label="Showcase selector">
          {APPS.map((app) => (
            <button
              key={app.id}
              type="button"
              className={`sc-switcher__btn${active === app.id ? ' is-active' : ''}`}
              onClick={() => switchTo(app.id)}
            >
              {app.label}
            </button>
          ))}
          <button
            type="button"
            className="sc-switcher__hide"
            title="Hide bar (press H to toggle)"
            onClick={() => setHideSwitcher(true)}
          >
            Hide (H)
          </button>
        </nav>
      )}
    </>
  );
}
