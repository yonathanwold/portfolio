import { useEffect, useState } from 'react';
import { IconRefresh } from '../icons';
import './tacitus.css';

type DeskTab = 'front' | 'blindspots' | 'filings' | 'ledger';

interface ClaimRecord {
  id: string;
  verdict: 'contradicted' | 'unverified' | 'corroborated';
  verdictLabel: string;
  thread: string;
  date: string;
  sourceCount: number;
  photo: string;
  caption: string;
  headline: string;
  summary: string;
  score: number;
  bias: [number, number, number];
  volume: Array<[number, number, number]>;
  left: { name: string; cite: string; score: number; dot: string; pre: string; mark: string; post: string; kind: 'conflict' | 'match' };
  right: { name: string; cite: string; score: number | null; dot: string; pre: string; mark: string; post: string; kind: 'conflict' | 'match' };
  timeline: Array<{ date: string; text: string }>;
  outlets: Array<{ name: string; role: string; fact: string; dot: string }>;
}

const LEFT_COL = '#3B6088';
const CENTER_COL = '#C4BFB5';
const RIGHT_COL = '#A13B31';

function CoverageBar({ bias }: { bias: [number, number, number] }) {
  return (
    <div className="tc4-bias-line" aria-hidden="true">
      <i style={{ width: `${bias[0]}%`, background: LEFT_COL }} />
      <i style={{ width: `${bias[1]}%`, background: CENTER_COL }} />
      <i style={{ width: `${bias[2]}%`, background: RIGHT_COL }} />
    </div>
  );
}

const CLAIMS: ClaimRecord[] = [
  {
    id: 'c1',
    verdict: 'contradicted',
    verdictLabel: 'Contradicted',
    thread: 'Grid Battery Recall',
    date: 'Dec 24',
    sourceCount: 42,
    photo: '/assets/tacitus-battery.jpg',
    caption: 'Grid-scale lithium storage array at regional electrical substation. Archive photograph.',
    headline: '“Company says leadership was first notified in November.”',
    summary: 'Regulatory filing documents internal quality escalation on September 18 — 47 days before the claimed November 4 notice. Executive-level notification date remains undisclosed.',
    score: 88,
    bias: [28, 52, 20],
    volume: [
      [1, 3, 1], [1, 4, 2], [2, 6, 2], [3, 5, 1], [2, 7, 3], [4, 8, 3],
      [6, 9, 4], [5, 7, 3], [4, 6, 2], [3, 5, 2], [2, 4, 1], [2, 3, 1],
    ],
    left: {
      name: 'SEC Form 8-K',
      cite: 'Item 8.01 · Note 9',
      score: 98,
      dot: '#1f6f50',
      pre: 'Quality review logged thermal-runaway escalation on ',
      mark: 'September 18',
      post: ' and initiated reserve accrual on September 29 (Q3 close) for lots B-40 through B-49.',
      kind: 'conflict',
    },
    right: {
      name: 'Public Press Release',
      cite: 'Statement · ¶2',
      score: 46,
      dot: '#b45309',
      pre: 'Company spokesperson stated leadership was first notified on ',
      mark: 'November 4',
      post: ' following field warranty reports from two utility operators.',
      kind: 'conflict',
    },
    timeline: [
      { date: 'Sep 18', text: 'Internal audit log cited in filing flags cell separator tear margin. [1]' },
      { date: 'Sep 29', text: 'SEC 8-K reserve footnote booked under remediation liability at Q3 close. [1]' },
      { date: 'Nov 4', text: 'Company press statement places initial awareness date 47 days later. [5]' },
    ],
    outlets: [
      { name: 'SEC Form 8-K', role: 'Primary Filing', fact: '98', dot: '#1f6f50' },
      { name: 'Wire service A', role: 'Wire · Center', fact: '94', dot: '#1f6f50' },
      { name: 'Business daily', role: 'Business · Center', fact: '92', dot: '#1f6f50' },
      { name: 'Wire service B', role: 'Wire · Center', fact: '91', dot: '#1f6f50' },
      { name: 'Company PR Note', role: 'Interested Party', fact: '46', dot: '#b45309' },
    ],
  },
  {
    id: 'c2',
    verdict: 'unverified',
    verdictLabel: 'Single Source',
    thread: 'Left Blindspot',
    date: 'Dec 23',
    sourceCount: 14,
    photo: '/assets/tacitus-port.jpg',
    caption: 'Container vessel berths and intermodal freight rail yard. Archive photograph.',
    headline: '“Federal regulators received port congestion logs within 72 hours.”',
    summary: 'Only the carrier statement asserts a 72-hour submission window. No agency docket receipt or independent wire verification appears in the last 30 days.',
    score: 46,
    bias: [11, 32, 57],
    volume: [
      [0, 1, 2], [0, 1, 4], [1, 2, 5], [0, 2, 6], [1, 1, 4], [0, 2, 3],
      [0, 1, 2], [1, 1, 2], [0, 0, 2], [0, 1, 1], [0, 0, 1], [0, 0, 1],
    ],
    left: {
      name: 'Carrier Briefing',
      cite: 'Release · ¶1',
      score: 46,
      dot: '#b45309',
      pre: 'Complete incident telemetry was transmitted within ',
      mark: '72 hours',
      post: ' in accordance with voluntary maritime reporting guidance.',
      kind: 'conflict',
    },
    right: {
      name: 'Agency Docket Check',
      cite: 'Public Index',
      score: null,
      dot: '#6B675E',
      pre: 'No matching submission timestamp found in public docket index through ',
      mark: 'Dec 24',
      post: '. FOIA log request recommended.',
      kind: 'conflict',
    },
    timeline: [
      { date: 'Dec 23', text: 'Carrier publishes 72-hour filing statement without docket ID.' },
      { date: 'Dec 24', text: 'Automated scan finds zero corroborating wire citations.' },
    ],
    outlets: [
      { name: 'Carrier Briefing', role: 'Sole Source', fact: '46', dot: '#b45309' },
      { name: 'Trade Digest', role: 'Uncited Reprint', fact: '31', dot: '#9F2A26' },
    ],
  },
  {
    id: 'c3',
    verdict: 'corroborated',
    verdictLabel: 'Corroborated',
    thread: 'Cell Teardown Audit',
    date: 'Dec 22',
    sourceCount: 31,
    photo: '/assets/tacitus-lab.jpg',
    caption: 'Thermal probe rig measuring prismatic and cylindrical lithium packs. Archive photograph.',
    headline: '“Affected units share an identical supplier separator defect pattern.”',
    summary: 'Three independent high-reliability records converge on identical lot codes and physical failure modes with zero contradicting credible reports.',
    score: 94,
    bias: [31, 44, 25],
    volume: [
      [1, 2, 1], [2, 3, 2], [3, 5, 2], [4, 6, 3], [5, 7, 4], [4, 5, 3],
      [3, 4, 2], [2, 3, 2], [2, 3, 1], [1, 2, 1], [1, 2, 1], [1, 1, 1],
    ],
    left: {
      name: 'Wire service A',
      cite: 'Desk Report · ¶6',
      score: 94,
      dot: '#1f6f50',
      pre: 'Independent teardown tests confirmed ',
      mark: 'separator drift',
      post: ' across the same supplier run cited in quarterly filings.',
      kind: 'match',
    },
    right: {
      name: 'Wire service B',
      cite: 'Investigation · ¶3',
      score: 91,
      dot: '#1f6f50',
      pre: 'Lab analysts reproduced the ',
      mark: 'identical failure mode',
      post: ' on two sealed replacement packs from lot B-44.',
      kind: 'match',
    },
    timeline: [
      { date: 'Dec 20', text: 'Independent lab publishes reproducible teardown measurements.' },
      { date: 'Dec 22', text: 'Two wire services and the SEC filing converge on identical lot series.' },
    ],
    outlets: [
      { name: 'SEC Form 8-K', role: 'Primary Filing', fact: '98', dot: '#1f6f50' },
      { name: 'Wire service A', role: 'Wire · Center', fact: '94', dot: '#1f6f50' },
      { name: 'Wire service B', role: 'Wire · Center', fact: '91', dot: '#1f6f50' },
    ],
  },
];

const EXTRA_INDEX = [
  { id: 'x1', verdict: 'corroborated' as const, label: 'Corroborated', date: 'Dec 21', title: '“ERCOT reserve filing matches summer outage log.”', sources: 26, thread: 'Grid Capacity', bias: [34, 41, 25] as [number, number, number] },
  { id: 'x2', verdict: 'unverified' as const, label: 'Single Source', date: 'Dec 20', title: '“Rail operator reports delays dropped below three minutes.”', sources: 9, thread: 'Freight Transit', bias: [15, 29, 56] as [number, number, number] },
];

const BLINDSPOTS = [
  { side: 'Left Blindspot', pct: 57, color: RIGHT_COL, title: 'Port congestion 72-hour filing claim lacks docket receipt', sources: 14, note: 'Covered heavily in trade & right-leaning digests; 11% pickup on left wires.' },
  { side: 'Right Blindspot', pct: 61, color: LEFT_COL, title: 'Municipal water main valve replacement backlog audit', sources: 19, note: 'Cited across local civic filings; 14% pickup in national business outlets.' },
  { side: 'Balanced Desk', pct: 44, color: CENTER_COL, title: 'Grid battery separator recall & Q3 reserve footnote', sources: 42, note: 'Corroborated symmetrically across SEC filings, two wire services and a business daily.' },
];

const FILINGS = [
  { docket: 'SEC-8K-2026-0929', source: 'SEC EDGAR', topic: 'Grid Battery Remediation Reserve (Note 9)', filed: 'Sep 29, 2026', sha: 'e41c…9a2b', status: 'Verified' },
  { docket: 'FERC-2026-1142', source: 'FERC Docket', topic: 'Interconnection Queue Telemetry Order', filed: 'Nov 12, 2026', sha: '7b08…3d11', status: 'Verified' },
  { docket: 'MARAD-2026-088', source: 'DOT Maritime', topic: 'Congestion Log Submission Index', filed: 'Pending', sha: '—', status: 'Unconfirmed' },
  { docket: 'ERCOT-Q3-OUTAGE', source: 'ERCOT Public', topic: 'Summer Reserve Capacity & Outage Log', filed: 'Dec 21, 2026', sha: 'c92f…55a0', status: 'Verified' },
];

const OUTLET_LEDGER = [
  { name: 'SEC Form 8-K', category: 'Primary Filing', score: 98, verified: '14 / 14', bias: 'Primary', dot: '#1f6f50' },
  { name: 'Wire service A', category: 'Wire Service', score: 94, verified: '39 / 41', bias: 'Center', dot: '#1f6f50' },
  { name: 'Business daily', category: 'Business Press', score: 92, verified: '28 / 30', bias: 'Center', dot: '#1f6f50' },
  { name: 'Wire service B', category: 'Wire Service', score: 91, verified: '36 / 38', bias: 'Center', dot: '#1f6f50' },
  { name: 'Company PR Note', category: 'Interested Party', score: 46, verified: '3 / 7', bias: 'Party', dot: '#b45309' },
  { name: 'Trade Digest', category: 'Secondary Reprint', score: 31, verified: '1 / 5', bias: 'Secondary', dot: '#9F2A26' },
];

export default function TacitusApp() {
  const [deskTab, setDeskTab] = useState<DeskTab>('front');
  const [filter, setFilter] = useState<'all' | 'contradicted' | 'unverified' | 'corroborated'>('all');
  const [selectedId, setSelectedId] = useState('c1');
  const [displayScore, setDisplayScore] = useState(CLAIMS[0].score);
  const [checkIdx, setCheckIdx] = useState<number | null>(null);
  const [updatedLabel, setUpdatedLabel] = useState('Updated 14m ago');

  const selected = CLAIMS.find((c) => c.id === selectedId) ?? CLAIMS[0];
  const visible = filter === 'all' ? CLAIMS : CLAIMS.filter((c) => c.verdict === filter);
  const maxVol = Math.max(...selected.volume.map(([l, c, r]) => l + c + r));

  // Smooth animated score roll whenever claim switches
  useEffect(() => {
    const startVal = displayScore;
    const targetVal = selected.score;
    const start = performance.now();
    const duration = 520;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayScore(Math.round(startVal + (targetVal - startVal) * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected.id]);

  // Row-by-row source verification sweep
  const runVerifySweep = () => {
    setCheckIdx(0);
    const total = selected.outlets.length;
    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      if (i >= total) {
        window.clearInterval(id);
        window.setTimeout(() => {
          setCheckIdx(null);
          setUpdatedLabel('Verified just now');
        }, 320);
      } else {
        setCheckIdx(i);
      }
    }, 240);
  };

  return (
    <div className="tc4-paper">
      <header className="tc4-masthead">
        <div className="tc4-dateline tc4-mono">
          <span>Thursday, December 24, 2026</span>
          <span>Research &amp; Verification Edition</span>
          <span>Edition No. 142 · {updatedLabel}</span>
        </div>
        <div className="tc4-navline">
          <div className="tc4-wordmark tc4-serif">Taci<em>tus</em></div>
          <nav className="tc4-nav" aria-label="Sections">
            {([
              ['front', 'Front Desk'],
              ['blindspots', 'Blindspots'],
              ['filings', 'Filings'],
              ['ledger', 'Outlet Ledger'],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={deskTab === id ? 'is-active' : ''}
                onClick={() => setDeskTab(id)}
              >
                {label}
              </button>
            ))}
          </nav>
          <button
            type="button"
            className="tc4-recheck"
            onClick={runVerifySweep}
          >
            <IconRefresh size={12} className={checkIdx !== null ? 'tc4-spin' : undefined} />
            <span>{checkIdx !== null ? `Checking [${checkIdx + 1}/${selected.outlets.length}]…` : 'Verify sources'}</span>
          </button>
        </div>
      </header>

      {deskTab === 'front' && (
        <div className="tc4-sheet">
          <aside className="tc4-col tc4-col-left">
            <div className="tc4-filter-row">
              {([
                ['all', 'All'],
                ['contradicted', 'Conflicts'],
                ['unverified', 'Gaps'],
                ['corroborated', 'Verified'],
              ] as const).map(([id, lbl]) => (
                <button
                  key={id}
                  type="button"
                  className={filter === id ? 'is-active' : ''}
                  onClick={() => setFilter(id)}
                >
                  {lbl}
                </button>
              ))}
            </div>

            <div className="tc4-index">
              {visible.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`tc4-entry${selected.id === c.id ? ' is-selected' : ''}`}
                  onClick={() => setSelectedId(c.id)}
                >
                  <div className="tc4-entry-meta tc4-mono">
                    <span className={`tc4-v-${c.verdict}`}>{c.verdictLabel}</span>
                    <span>{c.date}</span>
                  </div>
                  <div className="tc4-entry-title tc4-serif">{c.headline}</div>
                  <CoverageBar bias={c.bias} />
                  <div className="tc4-entry-foot tc4-mono">
                    <span>{c.verdict === 'unverified' ? `${c.sourceCount} pickups (1 src)` : `${c.sourceCount} sources`}</span>
                    <span>{c.thread}</span>
                  </div>
                </button>
              ))}

              {filter === 'all' &&
                EXTRA_INDEX.map((x) => (
                  <div key={x.id} className="tc4-entry tc4-entry-quiet">
                    <div className="tc4-entry-meta tc4-mono">
                      <span className={`tc4-v-${x.verdict}`}>{x.label}</span>
                      <span>{x.date}</span>
                    </div>
                    <div className="tc4-entry-title tc4-serif">{x.title}</div>
                    <CoverageBar bias={x.bias} />
                    <div className="tc4-entry-foot tc4-mono">
                      <span>{x.verdict === 'unverified' ? `${x.sources} pickups (1 src)` : `${x.sources} sources`}</span>
                      <span>{x.thread}</span>
                    </div>
                  </div>
                ))}
            </div>
          </aside>

          <main className="tc4-col tc4-col-center" key={selected.id}>
            <div className="tc4-story-kicker tc4-mono">
              <span className={`tc4-verdict-pill tc4-vp-${selected.verdict}`}>{selected.verdictLabel}</span>
              <span>{selected.thread} · {selected.sourceCount} indexed records</span>
            </div>

            <h1 className="tc4-headline tc4-serif tc4-fade">{selected.headline}</h1>
            <p className="tc4-standfirst tc4-fade">{selected.summary}</p>

            <figure className="tc4-fig tc4-fade">
              <img src={selected.photo} alt={selected.caption} />
              <figcaption>{selected.caption}</figcaption>
            </figure>

            <section className="tc4-diff-sec">
              <div className="tc4-subhead-row">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <h2 className="tc4-subhead">Passage comparison</h2>
                  {selected.id === 'c1' && (
                    <span className="tc4-gap-badge tc4-mono">47-DAY GAP</span>
                  )}
                </div>
                <span className="tc4-subnote">Highest vs. lowest-scoring excerpts</span>
              </div>
              <div className="tc4-diff">
                {[selected.left, selected.right].map((side) => (
                  <div key={side.name} className="tc4-diff-pane">
                    <div className="tc4-diff-head">
                      <div>
                        <strong>{side.name}</strong>
                        <span className="tc4-mono">{side.cite}</span>
                      </div>
                      <span className="tc4-outlet-num tc4-mono">
                        <i className={side.score != null && side.score >= 80 ? 'is-circle' : 'is-diamond'} style={{ background: side.dot }} />
                        {side.score ?? '—'}
                      </span>
                    </div>
                    <p className="tc4-serif">
                      “{side.pre}
                      <mark className={side.kind === 'conflict' ? 'is-bad' : 'is-ok'}>{side.mark}</mark>
                      {side.post}”
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="tc4-tl-sec">
              <h2 className="tc4-subhead">Chronology</h2>
              {selected.timeline.map((row) => (
                <div key={row.date} className="tc4-tl-row">
                  <span className="tc4-mono">{row.date}</span>
                  <span>{row.text}</span>
                </div>
              ))}
            </section>
          </main>

          <aside className="tc4-col tc4-col-right">
            <div className="tc4-ledger-block">
              <h2 className="tc4-subhead">Evidence confidence (12d)</h2>
              <div className="tc4-big-score tc4-serif">
                {displayScore}<span>/100</span>
              </div>
              <p className="tc4-score-note">
                Confidence in the {selected.verdictLabel.toLowerCase()} verdict above, weighted across primary filings and independent wire reporting.
              </p>
            </div>

            <div className="tc4-ledger-block">
              <h2 className="tc4-subhead">Coverage volume (12d)</h2>
              <svg viewBox="0 0 260 90" className="tc4-bars" aria-label="12-day coverage volume">
                <line x1="0" y1="10" x2="260" y2="10" stroke="#E5E1D7" strokeDasharray="2 3" />
                <text x="2" y="8" fontSize="8" fill="#57534B" fontFamily="JetBrains Mono, monospace">peak {maxVol} pickups/d</text>
                {selected.volume.map(([l, c, r], i) => {
                  const scale = 54 / maxVol;
                  const x = i * 21.5 + 2;
                  return (
                    <g key={i} className="tc4-bar-col">
                      <rect x={x} y={68 - l * scale} width="13" height={l * scale} fill={LEFT_COL} />
                      <rect x={x} y={68 - (l + c) * scale} width="13" height={c * scale} fill={CENTER_COL} />
                      <rect x={x} y={68 - (l + c + r) * scale} width="13" height={r * scale} fill={RIGHT_COL} />
                    </g>
                  );
                })}
                <line x1="0" y1="69" x2="260" y2="69" stroke="#cfc9bc" />
                <text x="2" y="83" fontSize="9.5" fill="#57534B" fontFamily="JetBrains Mono, monospace">Dec 13</text>
                <text x="112" y="83" fontSize="9.5" fill="#57534B" fontFamily="JetBrains Mono, monospace">Dec 18</text>
                <text x="220" y="83" fontSize="9.5" fill="#57534B" fontFamily="JetBrains Mono, monospace">Dec 24</text>
              </svg>
              <div className="tc4-bias-key tc4-mono">
                <span><i style={{ background: LEFT_COL }} />L {selected.bias[0]}%</span>
                <span><i style={{ background: CENTER_COL }} />C {selected.bias[1]}%</span>
                <span><i style={{ background: RIGHT_COL }} />R {selected.bias[2]}%</span>
              </div>
            </div>

            <div className="tc4-ledger-block">
              <h2 className="tc4-subhead">Cited sources</h2>
              <div className="tc4-ledger">
                {selected.outlets.map((o, idx) => {
                  const isPrimary = Number(o.fact) >= 80;
                  const scanning = checkIdx === idx;
                  const checked = checkIdx !== null && idx < checkIdx;
                  return (
                    <div key={o.name} className={`tc4-ledger-row${scanning ? ' is-scanning' : ''}${checked ? ' is-checked' : ''}`}>
                      <div>
                        <div className="tc4-outlet-name">
                          <span className="tc4-mono tc4-ref-num">[{idx + 1}]</span> {o.name}
                        </div>
                        <div className="tc4-outlet-role">{scanning ? 'Verifying docket hash…' : checked ? 'Hash verified ✓' : o.role}</div>
                      </div>
                      <div className="tc4-outlet-num tc4-mono">
                        <i className={isPrimary ? 'is-circle' : 'is-diamond'} style={{ background: o.dot }} />
                        <span>{o.fact}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="tc4-thresh tc4-mono">
                <span><i className="is-circle" style={{ background: '#1f6f50' }} /> ≥80 primary / wire</span>
                <span><i className="is-diamond" style={{ background: '#b45309' }} /> &lt;80 secondary / party</span>
              </div>
            </div>

            <div className="tc4-ledger-block">
              <h2 className="tc4-subhead">Methodology</h2>
              <p className="tc4-score-note">
                Source dates and direct quotes are reconciled automatically against public regulatory dockets before scoring.
              </p>
            </div>

            <div className="tc4-colophon tc4-mono">
              <div>Edition snapshot</div>
              <div>Dec 24, 2026 · 14:00Z</div>
            </div>
          </aside>
        </div>
      )}

      {deskTab === 'blindspots' && (
        <main className="tc4-subview tc4-fade">
          <div className="tc4-subview-head">
            <h1 className="tc4-serif">Coverage Blindspots</h1>
            <p>Topics receiving disproportionate pickup on one side of the media index versus primary wires.</p>
          </div>
          <div className="tc4-blind-grid">
            {BLINDSPOTS.map((b) => (
              <article key={b.side} className="tc4-blind-card">
                <div className="tc4-entry-meta tc4-mono">
                  <span style={{ color: b.color === CENTER_COL ? '#524E46' : b.color, fontWeight: 700 }}>{b.side}</span>
                  <span>{b.sources} sources</span>
                </div>
                <h2 className="tc4-serif">{b.title}</h2>
                <div className="tc4-meter">
                  <div style={{ width: `${b.pct}%`, background: b.color }} />
                </div>
                <div className="tc4-meter-lbl tc4-mono">Dominant share: {b.pct}%</div>
                <p>{b.note}</p>
              </article>
            ))}
          </div>
        </main>
      )}

      {deskTab === 'filings' && (
        <main className="tc4-subview tc4-fade">
          <div className="tc4-subview-head">
            <h1 className="tc4-serif">Primary Regulatory Filings</h1>
            <p>Direct agency dockets reconciled automatically against public statements.</p>
          </div>
          <table className="tc4-table">
            <thead><tr><th>Docket ID</th><th>Source</th><th>Filing Topic</th><th>Date</th><th>Digest</th><th>State</th></tr></thead>
            <tbody>
              {FILINGS.map((f) => (
                <tr key={f.docket}>
                  <td className="tc4-mono">{f.docket}</td>
                  <td>{f.source}</td>
                  <td className="tc4-serif" style={{ fontSize: 15 }}>{f.topic}</td>
                  <td className="tc4-mono">{f.filed}</td>
                  <td className="tc4-mono">{f.sha}</td>
                  <td><span className={`tc4-verdict-pill ${f.status === 'Verified' ? 'tc4-vp-corroborated' : 'tc4-vp-unverified'} tc4-mono`}>{f.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </main>
      )}

      {deskTab === 'ledger' && (
        <main className="tc4-subview tc4-fade">
          <div className="tc4-subview-head">
            <h1 className="tc4-serif">Outlet Reliability Ledger</h1>
            <p>Rolling 90-day corroboration accuracy across indexed publications and filings.</p>
          </div>
          <table className="tc4-table">
            <thead><tr><th>Publication</th><th>Role</th><th>Verified Claims</th><th>Bias Lean</th><th>Score</th></tr></thead>
            <tbody>
              {OUTLET_LEDGER.map((o) => (
                <tr key={o.name}>
                  <td><strong>{o.name}</strong></td>
                  <td>{o.category}</td>
                  <td className="tc4-mono">{o.verified}</td>
                  <td className="tc4-mono">{o.bias}</td>
                  <td className="tc4-mono"><span className="tc4-outlet-num"><i className={o.score >= 80 ? 'is-circle' : 'is-diamond'} style={{ background: o.dot }} />{o.score}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </main>
      )}
    </div>
  );
}
