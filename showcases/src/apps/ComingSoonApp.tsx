import { useEffect, useState } from 'react';
import './comingsoon.css';

type Mode = 'hardware' | 'spec';

export default function ComingSoonApp() {
  const [mode, setMode] = useState<Mode>('hardware');
  const [phase, setPhase] = useState(0);
  const [cursorX, setCursorX] = useState(0.5);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let rafId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      if (!document.hidden) setPhase((now - start) * 0.0024);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const bars = Array.from({ length: 42 }, (_, i) => {
    const norm = i / 41;
    const focus = Math.exp(-Math.pow((norm - cursorX) / 0.19, 2));
    const wave = 0.28 + 0.42 * Math.abs(Math.sin(norm * 14 - phase * 1.4));
    return Math.min(1, wave * 0.6 + focus * 0.55);
  });

  return (
    <div
      className="cs2-stage"
      onMouseMove={(e) => setCursorX(e.clientX / Math.max(1, window.innerWidth))}
    >
      <header className="cs2-top cs2-mono">
        <div className="cs2-id">
          <span className="cs2-dot" />
          <span>BUILD_06 // PROTOTYPE UNIT</span>
        </div>
        <div>PUBLIC DROP · 2026</div>
      </header>

      <main className="cs2-center">
        <div className="cs2-copy">
          <h1 className="cs2-title">Coming<br />Soon.</h1>
          <p className="cs2-lead">
            A compact edge hardware and signal-processing build currently moving through bench verification. Architecture write-up, measurements, and repository release together.
          </p>

          <div className="cs2-milestones cs2-mono">
            <div className="cs2-step is-done"><span>01</span><strong>Architecture</strong></div>
            <div className="cs2-step is-now"><span>02</span><strong>Bring-up</strong></div>
            <div className="cs2-step"><span>03</span><strong>Benchmarks</strong></div>
            <div className="cs2-step"><span>04</span><strong>Release</strong></div>
          </div>

          <div className="cs2-spec-strip">
            <div className="cs2-fft" aria-hidden="true">
              {bars.map((h, i) => (
                <span key={i} style={{ height: `${Math.round(h * 100)}%` }} />
              ))}
            </div>
            <div className="cs2-fft-meta cs2-mono">
              <span>LIVE BENCH TRACE</span>
              <span>NOISE FLOOR −94 dBm</span>
            </div>
          </div>
        </div>

        <section className="cs2-visual">
          <div className="cs2-vis-bar cs2-mono">
            <div className="cs2-tabs">
              <button
                type="button"
                className={mode === 'hardware' ? 'is-active' : ''}
                onClick={() => setMode('hardware')}
              >
                Enclosure Render
              </button>
              <button
                type="button"
                className={mode === 'spec' ? 'is-active' : ''}
                onClick={() => setMode('spec')}
              >
                Redacted Spec
              </button>
            </div>
            <span>REV 0.3</span>
          </div>

          {mode === 'hardware' ? (
            <div className="cs2-photo-wrap">
              <img
                src="/assets/coming-soon-hardware.jpg"
                alt="Matte black CNC anodized aluminum edge sensor prototype"
                className="cs2-photo"
              />
            </div>
          ) : (
            <div className="cs2-spec-panel cs2-mono">
              <div><span>enclosure</span><strong>CNC 6061-T6 · matte anodized</strong></div>
              <div><span>rf_ports</span><strong>Dual SMA · knurled brass/steel</strong></div>
              <div><span>optics</span><strong>Recessed coated element</strong></div>
              <div><span>runtime</span><strong>[withheld until freeze]</strong></div>
              <div><span>source</span><strong>Private until public drop</strong></div>
            </div>
          )}
        </section>
      </main>

      <footer className="cs2-bottom cs2-mono">
        <span>yonathanwold.com · Selected Work 06</span>
        <span>Details withheld until launch</span>
      </footer>
    </div>
  );
}
