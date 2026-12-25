import { useEffect, useMemo, useRef, useState } from 'react';
import {
  forceCenter,
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  forceX,
  forceY,
  type SimulationLinkDatum,
} from 'd3-force';
import { IconCheck, IconFile, IconLock, IconSearch } from '../icons';
import {
  MW_INITIAL_LINKS,
  MW_NODES,
  type MwGraphLink,
  type MwGraphNode,
  type MwKind,
} from './mindweaveData';
import './mindweave.css';

interface SimLink extends SimulationLinkDatum<MwGraphNode> {
  label: string;
}

// Flexoki-inspired calm matte palette with distinct Architecture hue
const FLEXOKI_NODE: Record<MwKind, string> = {
  project: '#E6E4DC',
  experience: '#3AA99F',
  skill: '#8B9BB0',
  note: '#8B9BB0',
  evidence: '#DA702C',
  class: '#879A39',
};

const CODE_BY_NODE: Record<string, { lang: string; code: string }> = {
  mindweave: {
    lang: 'crates/store/src/backup.rs',
    code: `pub fn verify(db: &Path, vault: &Path) -> Result<()> {\n  checkpoint_wal(db)?;\n  ensure!(sha256_ok(db)?, "checksum mismatch");\n  verify_blob_manifest(db, vault)?;\n  check_sqlite_integrity(db)\n}`,
  },
  signalwake: {
    lang: 'sql/exposure_query.sql',
    code: `SELECT asset_id, ST_Distance(a.geom, e.geom)\nFROM ref_assets a, live_events e\nWHERE ST_Intersects(a.geom, e.geom)\nORDER BY score DESC LIMIT 12;`,
  },
  wittlab: {
    lang: 'sql/fts_search.sql',
    code: `SELECT doc_id, title, rank\nFROM archive_fts\nWHERE archive_fts MATCH :query\nORDER BY rank LIMIT 25;`,
  },
};

function nodeId(end: string | number | MwGraphNode): string {
  return typeof end === 'object' ? end.id : String(end);
}

export default function MindWeaveApp() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const simRef = useRef<ReturnType<typeof forceSimulation<MwGraphNode>> | null>(null);
  const nodesRef = useRef<MwGraphNode[]>([]);
  const linksRef = useRef<SimLink[]>([]);
  const viewRef = useRef({ x: 8, y: -6, k: 0.9 });
  const dragRef = useRef<{ node: MwGraphNode | null; pan: boolean; lx: number; ly: number }>({
    node: null,
    pan: false,
    lx: 0,
    ly: 0,
  });

  const [selectedId, setSelectedId] = useState('mindweave');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<'global' | 'local'>('global');
  const [links] = useState<MwGraphLink[]>(MW_INITIAL_LINKS);
  const [showAllLinks, setShowAllLinks] = useState(false);
  const [triageOpen, setTriageOpen] = useState(false);

  const selectedRef = useRef(selectedId);
  const hoveredRef = useRef(hoveredId);
  const queryRef = useRef(query);
  const scopeRef = useRef(scope);

  selectedRef.current = selectedId;
  hoveredRef.current = hoveredId;
  queryRef.current = query;
  scopeRef.current = scope;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const clones: MwGraphNode[] = MW_NODES.map((n, i) => {
      const a = (n.cluster / 5) * Math.PI * 2 + (i % 7) * 0.41;
      const r = 128 + (i % 5) * 44;
      const prev = nodesRef.current.find((p) => p.id === n.id);
      return prev ? { ...n, x: prev.x, y: prev.y } : { ...n, x: Math.cos(a) * r, y: Math.sin(a) * r };
    });

    const deg: Record<string, number> = {};
    const simLinks: SimLink[] = links.map((l) => {
      deg[l.source] = (deg[l.source] ?? 0) + 1;
      deg[l.target] = (deg[l.target] ?? 0) + 1;
      return { source: l.source, target: l.target, label: l.label };
    });

    nodesRef.current = clones;
    linksRef.current = simLinks;

    const anchors: Array<[number, number]> = [
      [0, -10],
      [-185, 62],
      [185, -80],
      [-165, -124],
      [172, 108],
    ];

    const sim = forceSimulation<MwGraphNode>(clones)
      .force('link', forceLink<MwGraphNode, SimLink>(simLinks).id((d) => d.id).distance(122).strength(0.36))
      .force('charge', forceManyBody().strength(-520).distanceMax(640))
      .force('collide', forceCollide<MwGraphNode>((d) => 40 + (deg[d.id] ?? 1) * 2.8))
      .force('cx', forceX<MwGraphNode>((d) => anchors[d.cluster][0]).strength(0.08))
      .force('cy', forceY<MwGraphNode>((d) => anchors[d.cluster][1]).strength(0.08))
      .force('center', forceCenter(0, 0).strength(0.07));

    simRef.current = sim;
    for (let i = 0; i < 320; i += 1) sim.tick();

    // Mathematically center the MindWeave ego star inside the canvas so it never clips top/bottom bars
    const focusNode = clones.find((n) => n.id === selectedRef.current);
    if (focusNode?.x != null && focusNode?.y != null) {
      viewRef.current = { x: -focusNode.x * 0.92, y: -focusNode.y * 0.92 - 14, k: 0.92 };
    }

    let rafId = 0;
    const render = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(rect.width));
      const h = Math.max(1, Math.floor(rect.height));
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const { x: tx, y: ty, k } = viewRef.current;
      const focus = hoveredRef.current || selectedRef.current;
      const q = queryRef.current.trim().toLowerCase();
      const isLocal = scopeRef.current === 'local';

      const neighbors = new Set<string>([focus]);
      for (const l of linksRef.current) {
        const s = nodeId(l.source);
        const t = nodeId(l.target);
        if (s === focus) neighbors.add(t);
        if (t === focus) neighbors.add(s);
      }

      ctx.save();
      ctx.translate(w / 2 + tx, h / 2 + ty);
      ctx.scale(k, k);

      // Draw matte directional edges (drawn beneath node dots & label pills)
      for (const l of linksRef.current) {
        const s = l.source as MwGraphNode;
        const t = l.target as MwGraphNode;
        if (s.x == null || s.y == null || t.x == null || t.y == null) continue;
        const hot = s.id === focus || t.id === focus;
        if (isLocal && !hot) continue;

        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(t.x, t.y);
        ctx.strokeStyle = hot ? 'rgba(220, 218, 208, 0.56)' : 'rgba(135, 133, 128, 0.16)';
        ctx.lineWidth = hot ? 1.25 / Math.sqrt(k) : 0.75 / Math.sqrt(k);
        ctx.stroke();

        // Subtle directional arrowhead on active 1-hop edges
        if (hot) {
          const dx = t.x - s.x;
          const dy = t.y - s.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 34) {
            const tr = Math.min(9.5, 3.2 + Math.sqrt(deg[t.id] ?? 1) * 1.65) + 4;
            const ux = dx / dist;
            const uy = dy / dist;
            const ax = t.x - ux * tr;
            const ay = t.y - uy * tr;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(ax - ux * 6 + uy * 3, ay - uy * 6 - ux * 3);
            ctx.lineTo(ax - ux * 6 - uy * 3, ay - uy * 6 + ux * 3);
            ctx.closePath();
            ctx.fillStyle = 'rgba(220, 218, 208, 0.65)';
            ctx.fill();
          }
        }

        if ((isLocal || (hoveredRef.current && hot)) && Math.hypot(t.x - s.x, t.y - s.y) > 84) {
          const mx = (s.x + t.x) / 2;
          const my = (s.y + t.y) / 2;
          ctx.font = '500 8.5px "JetBrains Mono", monospace';
          const tw = ctx.measureText(l.label).width;
          ctx.fillStyle = 'rgba(28, 27, 26, 0.94)';
          ctx.fillRect(mx - tw / 2 - 4, my - 6, tw + 8, 12);
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#CECDC3';
          ctx.fillText(l.label, mx, my);
        }
      }

      // Draw matte nodes
      for (const n of nodesRef.current) {
        if (n.x == null || n.y == null) continue;
        const near = neighbors.has(n.id);
        const matchQ = !q || n.label.toLowerCase().includes(q);
        if (isLocal && !near) continue;

        const d = deg[n.id] ?? 1;
        const r = Math.min(9.5, 3.2 + Math.sqrt(d) * 1.65);
        const isActive = n.id === focus;

        ctx.globalAlpha = !matchQ ? 0.18 : near ? 1 : 0.42;

        ctx.beginPath();
        ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
        ctx.fillStyle = isActive ? '#3AA99F' : FLEXOKI_NODE[n.kind];
        ctx.fill();

        if (isActive) {
          ctx.beginPath();
          ctx.arc(n.x, n.y, r + 9, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(58, 169, 159, 0.34)';
          ctx.lineWidth = 1.15 / Math.sqrt(k);
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
          ctx.fillStyle = FLEXOKI_NODE[n.kind];
          ctx.fill();
          ctx.strokeStyle = '#3AA99F';
          ctx.lineWidth = 2.2;
          ctx.stroke();
        }
      }

      // Draw crisp pill-backed labels strictly for active, 1-hop neighbors, search matches, or high zoom
      for (const n of nodesRef.current) {
        if (n.x == null || n.y == null) continue;
        const near = neighbors.has(n.id);
        const matchQ = !q || n.label.toLowerCase().includes(q);
        if (isLocal && !near) continue;
        const isActive = n.id === focus;
        const showLabel = isActive || near || (q && matchQ) || k > 1.3;
        if (!showLabel) continue;

        const d = deg[n.id] ?? 1;
        const r = Math.min(9.5, 3.2 + Math.sqrt(d) * 1.65);
        const fs = isActive ? 12 : 10.5;
        ctx.globalAlpha = !matchQ ? 0.25 : 1;
        ctx.font = `${isActive ? 600 : 400} ${fs}px Onest, -apple-system, sans-serif`;
        const tw = ctx.measureText(n.label).width;
        const lx = n.x;
        const ly = n.y + r + 8;

        ctx.fillStyle = '#181716';
        ctx.strokeStyle = 'rgba(206, 205, 195, 0.12)';
        ctx.lineWidth = 0.8 / Math.sqrt(k);
        ctx.beginPath();
        ctx.roundRect(lx - tw / 2 - 5, ly - 1, tw + 10, fs + 4, 3);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillStyle = isActive ? '#FFFCF0' : '#E6E4DC';
        ctx.fillText(n.label, lx, ly + 1);
      }

      ctx.globalAlpha = 1;
      ctx.restore();
    };

    const loop = () => {
      render();
      rafId = requestAnimationFrame(loop);
    };
    loop();
    return () => {
      cancelAnimationFrame(rafId);
      sim.stop();
    };
  }, [links]);

  const toWorld = (cx: number, cy: number) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    const { x, y, k } = viewRef.current;
    return {
      wx: (cx - rect.left - rect.width / 2 - x) / k,
      wy: (cy - rect.top - rect.height / 2 - y) / k,
    };
  };

  const hit = (wx: number, wy: number) => {
    let best: MwGraphNode | null = null;
    let minD = 18;
    for (const n of nodesRef.current) {
      if (n.x == null || n.y == null) continue;
      const d = Math.hypot(n.x - wx, n.y - wy);
      if (d < minD) {
        minD = d;
        best = n;
      }
    }
    return best;
  };

  const selected = MW_NODES.find((n) => n.id === selectedId) ?? MW_NODES[0];
  const connected = useMemo(
    () => links.filter((l) => l.source === selectedId || l.target === selectedId),
    [links, selectedId]
  );

  const groups = useMemo(() => {
    const g: Record<string, MwGraphNode[]> = {
      Projects: [],
      Experience: [],
      Architecture: [],
      Evidence: [],
      Coursework: [],
    };
    for (const n of MW_NODES) {
      if (n.kind === 'project') g.Projects.push(n);
      else if (n.kind === 'experience') g.Experience.push(n);
      else if (n.kind === 'evidence') g.Evidence.push(n);
      else if (n.kind === 'class') g.Coursework.push(n);
      else g.Architecture.push(n);
    }
    return g;
  }, []);

  const code = CODE_BY_NODE[selectedId] ?? CODE_BY_NODE.mindweave;

  const renderProse = (text: string) =>
    text.split(/(\[\[[^\]]+\]\])/g).map((part, i) => {
      if (part.startsWith('[[') && part.endsWith(']]')) {
        const label = part.slice(2, -2);
        const match = MW_NODES.find((n) => n.label.toLowerCase() === label.toLowerCase());
        return (
          <button key={i} type="button" className="mw4-wl" onClick={() => match && setSelectedId(match.id)}>
            {label}
          </button>
        );
      }
      return <span key={i}>{part}</span>;
    });

  return (
    <div className="mw4-app">
      <header className="mw4-topbar">
        <div className="mw4-tabs">
          <div className="mw4-vault-name">mindweave</div>
          <div className="mw4-tab is-active">Graph <span className="mw4-pane-tag mw4-mono">L</span></div>
          <div className="mw4-tab is-split-active">
            <IconFile size={12} />
            <span>{selected.path.split('/').pop()}</span>
            <span className="mw4-pane-tag mw4-mono">R</span>
            <span className="mw4-tab-x" aria-hidden="true">×</span>
          </div>
        </div>

        <label className="mw4-search">
          <IconSearch size={12} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Quick switcher…"
            aria-label="Filter notes"
          />
          <kbd className="mw4-mono">Ctrl+P</kbd>
        </label>

        <div className="mw4-top-meta mw4-mono">
          <span>SQLite WAL</span>
          <span className="mw4-lock"><IconLock size={11} /> PIN Protected</span>
        </div>
      </header>

      <div className="mw4-workspace">
        <aside className="mw4-sidebar">
          {Object.entries(groups).map(([name, items]) => (
            <section key={name} className="mw4-section">
              <div className="mw4-folder">{name}</div>
              {items.slice(0, 6).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`mw4-nav-item${selectedId === item.id ? ' is-active' : ''}`}
                  onClick={() => setSelectedId(item.id)}
                >
                  <span className="mw4-nav-label">{item.label}</span>
                </button>
              ))}
            </section>
          ))}
        </aside>

        <main className="mw4-canvas-pane">
          <canvas
            ref={canvasRef}
            className="mw4-canvas"
            onPointerDown={(e) => {
              const { wx, wy } = toWorld(e.clientX, e.clientY);
              const hNode = hit(wx, wy);
              dragRef.current = { node: hNode, pan: !hNode, lx: e.clientX, ly: e.clientY };
              if (hNode) {
                setSelectedId(hNode.id);
                hNode.fx = hNode.x;
                hNode.fy = hNode.y;
                simRef.current?.alphaTarget(0.25).restart();
              }
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              const d = dragRef.current;
              if (d.node) {
                const { wx, wy } = toWorld(e.clientX, e.clientY);
                d.node.fx = wx;
                d.node.fy = wy;
                return;
              }
              if (d.pan) {
                viewRef.current.x += e.clientX - d.lx;
                viewRef.current.y += e.clientY - d.ly;
                d.lx = e.clientX;
                d.ly = e.clientY;
                return;
              }
              const { wx, wy } = toWorld(e.clientX, e.clientY);
              setHoveredId(hit(wx, wy)?.id ?? null);
            }}
            onPointerUp={() => {
              if (dragRef.current.node) {
                dragRef.current.node.fx = null;
                dragRef.current.node.fy = null;
                simRef.current?.alphaTarget(0);
              }
              dragRef.current = { node: null, pan: false, lx: 0, ly: 0 };
            }}
            onPointerLeave={() => {
              dragRef.current = { node: null, pan: false, lx: 0, ly: 0 };
            }}
            onWheel={(e) => {
              viewRef.current.k = Math.min(2.2, Math.max(0.5, viewRef.current.k * (e.deltaY < 0 ? 1.1 : 0.91)));
            }}
          />

          <div className="mw4-graph-bar mw4-mono">
            <button type="button" className={scope === 'global' ? 'is-on' : ''} onClick={() => setScope('global')}>Global</button>
            <button type="button" className={scope === 'local' ? 'is-on' : ''} onClick={() => setScope('local')}>Local</button>
            <span className="mw4-sep" />
            <span>{MW_NODES.length} notes · {links.length} links</span>
            <span className="mw4-sep" />
            <button
              type="button"
              className={`mw4-triage-btn${triageOpen ? ' is-on' : ''}`}
              onClick={() => {
                setTriageOpen((v) => !v);
                setSelectedId('manifest');
              }}
            >
              1 stale · 2 unverified
            </button>
          </div>

          {triageOpen && (
            <div className="mw4-triage-pop mw4-mono">
              <div className="mw4-triage-head">
                <span>Vault Audit Queue</span>
                <button type="button" onClick={() => setTriageOpen(false)} aria-label="Close audit queue">×</button>
              </div>
              <button type="button" onClick={() => setSelectedId('tacitus')}>
                <strong>Stale link</strong> · tacitus.md → broken ref
              </button>
              <button type="button" onClick={() => setSelectedId('sinai')}>
                <strong>Unverified</strong> · sinai.md · awaiting sensor log
              </button>
              <button type="button" onClick={() => setSelectedId('manifest')}>
                <strong>Unverified</strong> · sha256-backup.md · re-check
              </button>
            </div>
          )}

          <div className="mw4-legend mw4-mono">
            {([
              ['project', 'Project'],
              ['experience', 'Role'],
              ['skill', 'Architecture'],
              ['evidence', 'Evidence'],
              ['class', 'Course'],
            ] as const).map(([k, lbl]) => (
              <span key={k}>
                <i style={{ background: FLEXOKI_NODE[k] }} />
                {lbl}
              </span>
            ))}
          </div>
        </main>

        <article className="mw4-doc">
          <div className="mw4-crumb mw4-mono">{selected.path}</div>
          <h1 className="mw4-h1">{selected.label}</h1>

          <dl className="mw4-props mw4-mono">
            <div><dt>type</dt><dd>{selected.kind}</dd></div>
            <div><dt>updated</dt><dd>{selected.updated}</dd></div>
            <div>
              <dt>checksum</dt>
              <dd className="mw4-chk">{selected.hash}e2 <IconCheck size={11} /> Verified</dd>
            </div>
            <div><dt>links</dt><dd>{connected.length}</dd></div>
          </dl>

          <p className="mw4-p">{selected.summary}</p>
          <p className="mw4-p">{renderProse(selected.noteBody)}</p>

          <div className="mw4-snippet">
            <div className="mw4-snippet-head mw4-mono">{code.lang}</div>
            {selectedId === 'mindweave' ? (
              <pre className="mw4-mono">
                <span className="syn-kw">pub fn</span> verify(db: <span className="syn-ty">&amp;Path</span>, vault: <span className="syn-ty">&amp;Path</span>) -&gt; <span className="syn-ty">Result&lt;()&gt;</span> {'{\n'}
                {'  '}checkpoint_wal(db)?;{'\n'}
                {'  '}ensure!(sha256_ok(db)?, <span className="syn-str">&quot;checksum mismatch&quot;</span>);{'\n'}
                {'  '}verify_blob_manifest(db, vault)?;{'\n'}
                {'  '}check_sqlite_integrity(db){'\n'}
                {'}'}
              </pre>
            ) : (
              <pre className="mw4-mono">{code.code}</pre>
            )}
          </div>

          <section className="mw4-links-sec">
            <h2 className="mw4-h2">Relationships ({connected.length})</h2>
            <div className="mw4-link-list">
              {(showAllLinks ? connected : connected.slice(0, 6)).map((l) => {
                const otherId = l.source === selectedId ? l.target : l.source;
                const other = MW_NODES.find((n) => n.id === otherId);
                if (!other) return null;
                return (
                  <button key={`${l.source}-${l.target}`} type="button" className="mw4-mention" onClick={() => setSelectedId(other.id)}>
                    <span>{other.label}</span>
                    <span className="mw4-mono mw4-rel">{l.label === 'EVIDENCES' ? 'VERIFIED_BY' : l.label}</span>
                  </button>
                );
              })}
            </div>
            {connected.length > 6 && (
              <button
                type="button"
                className="mw4-more mw4-mono"
                onClick={() => setShowAllLinks((v) => !v)}
              >
                {showAllLinks ? 'Show fewer' : `Show ${connected.length - 6} more relationships →`}
              </button>
            )}
          </section>
        </article>
      </div>

      <footer className="mw4-status mw4-mono">
        <span>Offline · Zero telemetry</span>
        <span>{MW_NODES.length} notes · {links.length} links · Indexed 18ms</span>
      </footer>
    </div>
  );
}
