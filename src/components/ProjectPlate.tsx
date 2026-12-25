import { useEffect, useRef } from 'react';
import type { ProjectItem } from '../data/portfolio';

/**
 * Authored, ultra-restrained SVG system schematics representing the real
 * architecture of each project (replacing empty gradient boxes).
 */
function SeurantaSchematic() {
  return (
    <svg
      className="schematic-svg"
      viewBox="0 0 560 280"
      fill="none"
      aria-hidden="true"
    >
      {/* Subtle floorplan grid */}
      <g stroke="currentColor" strokeOpacity="0.14" strokeWidth="1">
        <path d="M90 56H470V224H90Z" />
        <path d="M90 112H470M90 168H470M185 56V224M280 56V224M375 56V224" />
      </g>
      {/* Uncertainty radius pulse */}
      <circle cx="304" cy="144" r="46" stroke="currentColor" strokeOpacity="0.28" strokeDasharray="4 4" className="sch-pulse" />
      <circle cx="304" cy="144" r="24" stroke="currentColor" strokeOpacity="0.52" />
      {/* Signal lines from 4 Raspberry Pi nodes */}
      <g stroke="currentColor" strokeOpacity="0.38" strokeWidth="1">
        <path d="M116 80L304 144" />
        <path d="M444 80L304 144" />
        <path d="M116 200L304 144" />
        <path d="M444 200L304 144" />
      </g>
      {/* 4 Pi Edge Nodes */}
      {[
        [116, 80, 'PI-01'],
        [444, 80, 'PI-02'],
        [116, 200, 'PI-03'],
        [444, 200, 'PI-04'],
      ].map(([x, y, label]) => (
        <g key={String(label)} transform={`translate(${x}, ${y})`}>
          <circle r="5" fill="currentColor" />
          <text
            x={Number(x) < 280 ? 12 : -12}
            y={Number(y) < 140 ? -6 : 16}
            textAnchor={Number(x) < 280 ? 'start' : 'end'}
            fill="currentColor"
            fillOpacity="0.72"
            fontFamily="IBM Plex Mono, monospace"
            fontSize="11"
          >
            {label}
          </text>
        </g>
      ))}
      {/* Estimated device marker */}
      <circle cx="304" cy="144" r="5" fill="#7fa8ff" />
      <text
        x="316"
        y="148"
        fill="currentColor"
        fillOpacity="0.88"
        fontFamily="IBM Plex Mono, monospace"
        fontSize="11"
      >
        device est.
      </text>
    </svg>
  );
}

function MindWeaveSchematic() {
  const nodes: Array<[number, number, string, number]> = [
    [280, 140, 'Graph Core', 7],
    [138, 86, 'Projects', 5],
    [422, 86, 'Rust IPC', 5],
    [138, 198, 'Evidence', 5],
    [422, 198, 'SQLite WAL', 5],
    [280, 56, 'FTS5', 4.5],
    [280, 224, 'SHA-256', 4.5],
  ];
  const edges: Array<[number, number, number, number]> = [
    [280, 140, 138, 86],
    [280, 140, 422, 86],
    [280, 140, 138, 198],
    [280, 140, 422, 198],
    [280, 140, 280, 56],
    [280, 140, 280, 224],
    [138, 86, 280, 56],
    [422, 86, 422, 198],
    [138, 198, 280, 224],
  ];
  return (
    <svg className="schematic-svg" viewBox="0 0 560 280" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeOpacity="0.28" strokeWidth="1">
        {edges.map(([x1, y1, x2, y2], i) => (
          <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />
        ))}
      </g>
      {nodes.map(([x, y, label, r]) => (
        <g key={label} transform={`translate(${x}, ${y})`}>
          <circle r={r + 8} stroke="currentColor" strokeOpacity="0.14" />
          <circle r={r} fill="currentColor" />
          <text
            x="0"
            y={y < 140 ? -16 : 24}
            textAnchor="middle"
            fill="currentColor"
            fillOpacity={label === 'Graph Core' ? '0.96' : '0.72'}
            fontFamily="IBM Plex Mono, monospace"
            fontSize="11"
          >
            {label}
          </text>
        </g>
      ))}
    </svg>
  );
}

function TacitusSchematic() {
  return (
    <svg className="schematic-svg" viewBox="0 0 560 280" fill="none" aria-hidden="true">
      {/* Three incoming source rails -> synthesis -> cited output */}
      <g stroke="currentColor" strokeOpacity="0.34" strokeWidth="1">
        <path d="M96 76H220L270 140H360" />
        <path d="M96 140H360" />
        <path d="M96 204H220L270 140" />
      </g>
      {[
        [96, 76, 'SOURCE A'],
        [96, 140, 'SOURCE B'],
        [96, 204, 'SOURCE C'],
      ].map(([x, y, lbl]) => (
        <g key={String(lbl)}>
          <rect x={Number(x) - 24} y={Number(y) - 10} width="24" height="20" stroke="currentColor" strokeOpacity="0.4" />
          <text x={Number(x) + 12} y={Number(y) - 14} fill="currentColor" fillOpacity="0.68" fontFamily="IBM Plex Mono, monospace" fontSize="10.5">
            {lbl}
          </text>
        </g>
      ))}
      <circle cx="270" cy="140" r="18" stroke="currentColor" strokeOpacity="0.62" />
      <circle cx="270" cy="140" r="4" fill="currentColor" />
      <text x="270" y="182" textAnchor="middle" fill="currentColor" fillOpacity="0.72" fontFamily="IBM Plex Mono, monospace" fontSize="11">
        reconcile + fallback
      </text>
      <rect x="360" y="106" width="128" height="68" stroke="currentColor" strokeOpacity="0.5" />
      <text x="376" y="134" fill="currentColor" fillOpacity="0.92" fontFamily="IBM Plex Mono, monospace" fontSize="11">
        confidence
      </text>
      <line x1="376" y1="150" x2="462" y2="150" stroke="currentColor" strokeOpacity="0.22" />
      <line x1="376" y1="150" x2="438" y2="150" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

function SinaiSchematic() {
  return (
    <svg className="schematic-svg" viewBox="0 0 560 280" fill="none" aria-hidden="true">
      {/* Offline air-gapped loop */}
      <g stroke="currentColor" strokeOpacity="0.32" strokeWidth="1">
        <line x1="146" y1="140" x2="218" y2="140" />
        <line x1="342" y1="140" x2="414" y2="140" />
      </g>
      <rect x="64" y="110" width="82" height="60" stroke="currentColor" strokeOpacity="0.45" />
      <text x="105" y="138" textAnchor="middle" fill="currentColor" fillOpacity="0.88" fontFamily="IBM Plex Mono, monospace" fontSize="11">
        Arduino
      </text>
      <text x="105" y="154" textAnchor="middle" fill="currentColor" fillOpacity="0.6" fontFamily="IBM Plex Mono, monospace" fontSize="10">
        sensors
      </text>

      <rect x="218" y="96" width="124" height="88" stroke="currentColor" strokeOpacity="0.72" />
      <text x="280" y="132" textAnchor="middle" fill="currentColor" fillOpacity="0.95" fontFamily="IBM Plex Mono, monospace" fontSize="11.5">
        Raspberry Pi
      </text>
      <text x="280" y="150" textAnchor="middle" fill="currentColor" fillOpacity="0.66" fontFamily="IBM Plex Mono, monospace" fontSize="10">
        FastAPI + Ollama
      </text>
      <text x="280" y="76" textAnchor="middle" fill="currentColor" fillOpacity="0.58" fontFamily="IBM Plex Mono, monospace" fontSize="10">
        offline LAN · zero cloud
      </text>

      <rect x="414" y="110" width="82" height="60" stroke="currentColor" strokeOpacity="0.45" />
      <text x="455" y="138" textAnchor="middle" fill="currentColor" fillOpacity="0.88" fontFamily="IBM Plex Mono, monospace" fontSize="11">
        Clients
      </text>
      <text x="455" y="154" textAnchor="middle" fill="currentColor" fillOpacity="0.6" fontFamily="IBM Plex Mono, monospace" fontSize="10">
        mobile UI
      </text>

      <circle cx="182" cy="140" r="3" fill="currentColor" className="sch-pulse" />
      <circle cx="378" cy="140" r="3" fill="currentColor" className="sch-pulse" />
    </svg>
  );
}

function ComingSoonPlate() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;

    // Smooth spotlight pointer state (falls back to gentle Lissajous orbit when idle)
    const pointer = { x: 0, y: 0, active: false, lastMove: 0 };
    const lens = { x: 0, y: 0 };

    const resize = () => {
      const rect = host.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (lens.x === 0 && lens.y === 0) {
        lens.x = width * 0.5;
        lens.y = height * 0.5;
      }
    };

    const draw = (now: number) => {
      const t = now * 0.00048;
      const idle = !pointer.active || now - pointer.lastMove > 1400;
      const targetX = idle
        ? width * 0.5 + Math.sin(t * 1.15) * width * 0.24
        : pointer.x;
      const targetY = idle
        ? height * 0.5 + Math.sin(t * 2.0 + 0.6) * height * 0.19
        : pointer.y;

      lens.x += (targetX - lens.x) * (reduced ? 1 : 0.065);
      lens.y += (targetY - lens.y) * (reduced ? 1 : 0.065);

      ctx.clearRect(0, 0, width, height);

      // Subtle monochrome loupe glow
      const glow = ctx.createRadialGradient(lens.x, lens.y, 0, lens.x, lens.y, 170);
      glow.addColorStop(0, 'rgba(246, 245, 241, 0.065)');
      glow.addColorStop(1, 'rgba(246, 245, 241, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      const step = 30;
      const cols = Math.floor((width - 28) / step);
      const rows = Math.floor((height - 28) / step);
      const startX = (width - cols * step) * 0.5;
      const startY = (height - rows * step) * 0.5;
      const radius = 148;

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (let r = 0; r <= rows; r += 1) {
        const y = startY + r * step;
        for (let c = 0; c <= cols; c += 1) {
          const x = startX + c * step;
          const dist = Math.hypot(x - lens.x, y - lens.y);
          const raw = Math.max(0, 1 - dist / radius);
          const f = raw * raw * (3 - 2 * raw); // smoothstep

          if (f < 0.08) {
            // Calm architectural micro-dot outside the spotlight
            ctx.fillStyle = 'rgba(246, 245, 241, 0.12)';
            ctx.beginPath();
            ctx.arc(x, y, 1.05, 0, Math.PI * 2);
            ctx.fill();
          } else {
            // Smoothly morphs into crisp '?' glyphs under the radial loupe
            const sz = 9.5 + f * 7.5;
            const alpha = 0.14 + f * 0.78;
            ctx.font = `${f > 0.55 ? 500 : 400} ${sz.toFixed(1)}px "IBM Plex Mono", ui-monospace, monospace`;
            ctx.fillStyle = `rgba(246, 245, 241, ${alpha.toFixed(3)})`;
            ctx.fillText('?', x, y + 0.5);
          }
        }
      }

      // Faint subtle loupe perimeter ring when actively tracking pointer
      if (!idle) {
        ctx.strokeStyle = 'rgba(246, 245, 241, 0.10)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(lens.x, lens.y, radius * 0.72, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (!reduced) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const onMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
      pointer.lastMove = performance.now();
    };

    const onLeave = () => {
      pointer.active = false;
    };

    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();

    host.addEventListener('pointermove', onMove);
    host.addEventListener('pointerleave', onLeave);

    if (reduced) {
      lens.x = width * 0.5;
      lens.y = height * 0.5;
      draw(performance.now());
    } else {
      rafId = requestAnimationFrame(draw);
    }

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div ref={hostRef} className="work-mystery" aria-hidden="true">
      <canvas ref={canvasRef} className="work-mystery__canvas" />
      <span className="work-mystery__hero mono">?</span>
    </div>
  );
}

export function ProjectPlate({ project }: { project: ProjectItem }) {
  if (project.schematic === 'coming-soon') {
    return <ComingSoonPlate />;
  }

  return (
    <div className={`work-plate ${project.plateClass}`}>
      <div className="work-plate__top mono">
        <span>
          {project.event
            ? project.event.includes(project.year)
              ? project.event
              : `${project.event} · ${project.year}`
            : `${project.ordinal} / ${project.year}`}
        </span>
        <span>System view</span>
      </div>

      <div className="work-plate__diagram">
        {project.schematic === 'seuranta' && <SeurantaSchematic />}
        {project.schematic === 'mindweave' && <MindWeaveSchematic />}
        {project.schematic === 'tacitus' && <TacitusSchematic />}
        {project.schematic === 'sinai' && <SinaiSchematic />}
      </div>

      <div className="work-plate__foot">{project.meta}</div>
    </div>
  );
}
