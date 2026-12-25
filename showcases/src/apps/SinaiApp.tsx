import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { IconLeaf, IconSend } from '../icons';
import './sinai.css';

type Tab = 'advisor' | 'guide' | 'arduino';

interface CropRow {
  id: string;
  name: string;
  role: string;
  days: string;
  water: string;
  nutrition: string;
  baseScore: number;
  status: 'high' | 'shade';
  img?: string;
  note?: string;
  /** 5 criteria: Nutrition, Adaptability, Affordability, Yield, Availability */
  criteria: [number, number, number, number, number];
  /** Slight per-region offsets so switching regions re-ranks all 17 crops live */
  regionDelta: Record<string, number>;
}

const REGIONS = [
  { id: 'coastal', name: 'Coastal Recovery Zone' },
  { id: 'arid', name: 'Arid Drought Basin' },
  { id: 'flood', name: 'Flood-Affected Valley' },
  { id: 'highland', name: 'Highland Cold Corridor' },
  { id: 'tropical', name: 'Tropical Cyclone Zone' },
] as const;

const CRITERIA_LABELS = ['Nutrition', 'Adaptability', 'Affordability', 'Yield', 'Availability'] as const;

const ALL_CROPS: CropRow[] = [
  {
    id: 'amaranth', name: 'Amaranth Greens', role: 'Leafy green', days: '30d', water: '2.5–3.5 L/m²',
    nutrition: 'Iron · Folate', baseScore: 96, status: 'high', img: '/assets/sinai-amaranth.png',
    note: 'Highest emergency leaf yield under 37 klux & 27.5°C. Selective leaf harvest in 3–4 weeks without uprooting.',
    criteria: [95, 96, 98, 94, 97],
    regionDelta: { coastal: 0, arid: 1, flood: -2, highland: -4, tropical: 2 },
  },
  {
    id: 'sweet-potato', name: 'Sweet Potato', role: 'Root staple', days: '100d', water: '1.5–2.5 L/m²',
    nutrition: 'Calories · Vit A', baseScore: 94, status: 'high', img: '/assets/sinai-sweet-potato.png',
    note: 'Both tubers and young vine leaves are edible. Mounded beds drain heavy rain safely with zero fertilizer.',
    criteria: [96, 92, 95, 96, 91],
    regionDelta: { coastal: 0, arid: -2, flood: 3, highland: -6, tropical: 3 },
  },
  {
    id: 'cowpea', name: 'Cowpea', role: 'Legume', days: '70d', water: '1.0–2.0 L/m²',
    nutrition: 'Protein · N-fixing', baseScore: 88, status: 'high', img: '/assets/sinai-cowpea.png',
    note: 'Fixes soil nitrogen naturally and thrives in low-water intervals when staked along sunny bed edges.',
    criteria: [92, 90, 88, 82, 88],
    regionDelta: { coastal: 0, arid: 7, flood: -3, highland: -5, tropical: -1 },
  },
  {
    id: 'radish', name: 'Radish', role: 'Rapid root', days: '25d', water: '3.0–4.0 L/m²',
    nutrition: 'Fast 25d harvest', baseScore: 68, status: 'shade', img: '/assets/sinai-radish.png',
    note: 'Fast 25-day turnaround but bolts under midday peak lux. Plant under 40% tarp or afternoon shade.',
    criteria: [62, 60, 82, 70, 68],
    regionDelta: { coastal: 0, arid: -8, flood: -1, highland: 14, tropical: -6 },
  },
  { id: 'mung-bean', name: 'Mung Bean', role: 'Legume', days: '60d', water: '1.2–2.0 L/m²', nutrition: 'Protein · Iron', baseScore: 86, status: 'high', criteria: [88, 87, 90, 80, 85], regionDelta: { coastal: 1, arid: 5, flood: -2, highland: -4, tropical: 2 } },
  { id: 'sorghum', name: 'Sorghum', role: 'Grain staple', days: '95d', water: '0.9–1.6 L/m²', nutrition: 'Energy · Fiber', baseScore: 84, status: 'high', criteria: [80, 95, 86, 82, 77], regionDelta: { coastal: -2, arid: 11, flood: -3, highland: -3, tropical: -2 } },
  { id: 'pigeon-pea', name: 'Pigeon Pea', role: 'Legume', days: '110d', water: '1.0–1.8 L/m²', nutrition: 'Protein · B-vit', baseScore: 82, status: 'high', criteria: [86, 88, 80, 78, 78], regionDelta: { coastal: 0, arid: 6, flood: -4, highland: -8, tropical: 1 } },
  { id: 'okra', name: 'Okra', role: 'Warm vegetable', days: '55d', water: '2.0–3.0 L/m²', nutrition: 'Folate · Vit C', baseScore: 81, status: 'high', criteria: [76, 85, 83, 84, 77], regionDelta: { coastal: 2, arid: 3, flood: -1, highland: -12, tropical: 4 } },
  { id: 'pearl-millet', name: 'Pearl Millet', role: 'Grain staple', days: '75d', water: '0.8–1.4 L/m²', nutrition: 'Calories · Iron', baseScore: 80, status: 'high', criteria: [79, 96, 82, 74, 69], regionDelta: { coastal: -3, arid: 13, flood: -6, highland: -5, tropical: -4 } },
  { id: 'swiss-chard', name: 'Swiss Chard', role: 'Leafy green', days: '45d', water: '2.5–3.2 L/m²', nutrition: 'Vit K · Magnesium', baseScore: 79, status: 'high', criteria: [90, 76, 80, 79, 70], regionDelta: { coastal: 3, arid: -7, flood: 2, highland: 11, tropical: -4 } },
  { id: 'cassava', name: 'Cassava', role: 'Root staple', days: '150d', water: '1.2–2.0 L/m²', nutrition: 'Dense calories', baseScore: 78, status: 'high', criteria: [72, 91, 88, 89, 50], regionDelta: { coastal: 2, arid: 5, flood: -4, highland: -15, tropical: 8 } },
  { id: 'lentil', name: 'Red Lentil', role: 'Legume', days: '80d', water: '1.3–2.1 L/m²', nutrition: 'Protein · Zinc', baseScore: 77, status: 'high', criteria: [93, 72, 81, 69, 70], regionDelta: { coastal: -2, arid: 4, flood: -4, highland: 12, tropical: -8 } },
  { id: 'kale', name: 'Lacinato Kale', role: 'Leafy green', days: '55d', water: '2.4–3.2 L/m²', nutrition: 'Calcium · Vit A', baseScore: 76, status: 'high', criteria: [92, 68, 76, 74, 70], regionDelta: { coastal: 2, arid: -9, flood: 2, highland: 15, tropical: -7 } },
  { id: 'spinach', name: 'Malabar Spinach', role: 'Climbing green', days: '40d', water: '2.8–3.8 L/m²', nutrition: 'Iron · Vit C', baseScore: 75, status: 'high', criteria: [84, 80, 78, 75, 58], regionDelta: { coastal: 4, arid: -5, flood: 6, highland: -9, tropical: 7 } },
  { id: 'groundnut', name: 'Groundnut (Peanut)', role: 'Oil / legume', days: '95d', water: '1.5–2.3 L/m²', nutrition: 'Healthy fat · Prot.', baseScore: 74, status: 'high', criteria: [88, 77, 72, 71, 62], regionDelta: { coastal: 1, arid: 4, flood: -5, highland: -10, tropical: 1 } },
  { id: 'taro', name: 'Taro', role: 'Wetland root', days: '130d', water: '4.0–6.0 L/m²', nutrition: 'Potassium · Carbs', baseScore: 72, status: 'shade', criteria: [75, 68, 70, 82, 65], regionDelta: { coastal: 4, arid: -18, flood: 18, highland: -10, tropical: 9 } },
  { id: 'buckwheat', name: 'Buckwheat', role: 'Rapid pseudocereal', days: '65d', water: '1.8–2.6 L/m²', nutrition: 'Protein · Routine', baseScore: 70, status: 'shade', criteria: [78, 70, 68, 66, 68], regionDelta: { coastal: -3, arid: -4, flood: 0, highland: 17, tropical: -9 } },
];

interface ChatMsg {
  id: string;
  role: 'user' | 'node';
  author: string;
  time: string;
  text: string;
  contextTag?: string;
  crops?: string[];
  streaming?: boolean;
}

const CONNECTED_DEVICES = [
  { name: 'Yonathan', role: 'Coordinator · LAN', msgs: 2 },
  { name: 'Field-Phone-02', role: 'Clinic Tent · LAN', msgs: 1 },
  { name: 'Device-c26e', role: 'Raised Beds · LAN', msgs: 1 },
];

const BASE_MSGS: ChatMsg[] = [
  {
    id: 'm1',
    role: 'user',
    author: 'Yonathan · Phone (LAN)',
    time: '03:12 AM',
    text: 'What should we plant outside right now based on today’s Arduino sensors? 14 families sharing raised beds.',
  },
  {
    id: 'm2',
    role: 'node',
    author: 'Sinai · Ollama qwen3.5:4b (local)',
    time: '03:12 AM',
    contextTag: 'Grounded in Uno R4 + Grove: 27.5°C · 37,188 lx · 1,008.9 hPa · 630 ppm eCO₂',
    text: 'Cross-referencing Coastal Recovery Zone (17 crops × 5 criteria) with live ground-level readings: prioritize Amaranth Greens (96%) for fast 30-day iron/folate and Sweet Potato (94%) for dense calories without fertilizer.',
    crops: ['amaranth', 'sweet-potato'],
  },
];

const LIVE_DEMO_REPLY =
  'Based on live Node 01 sensors (27.5°C, 37,188 lx, 1,008.9 hPa, 630 ppm eCO₂) and a <$2/day budget: Cowpea ranks #3 (88%) — nitrogen-fixing, handles low water (1.0–2.0 L/m²), and requires zero synthetic fertilizer. Pair with Amaranth Greens inside raised beds.';

function Spark({ data, color }: { data: number[]; color: string }) {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = Math.max(0.01, max - min);
  const pts = data
    .map((v, i) => `${(i / (data.length - 1)) * 100},${24 - ((v - min) / span) * 20}`)
    .join(' ');
  return (
    <svg viewBox="0 0 100 28" className="sn4-spark" aria-hidden="true">
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

export default function SinaiApp() {
  const [tab, setTab] = useState<Tab>('advisor');
  const [night, setNight] = useState(false);
  const [regionId, setRegionId] = useState<string>('coastal');
  const [msgs, setMsgs] = useState<ChatMsg[]>(BASE_MSGS);
  const [draft, setDraft] = useState('');
  const [pipelineStage, setPipelineStage] = useState<string | null>(null);
  const chatBottomRef = useRef<HTMLDivElement | null>(null);
  const streamTimerRef = useRef<number>(0);

  const [sensors, setSensors] = useState({
    light: [35120, 36480, 34900, 37810, 36920, 37450, 36100, 37188],
    temp: [27.1, 27.2, 27.4, 27.3, 27.5, 27.6, 27.4, 27.5],
    press: [1010.2, 1009.9, 1009.7, 1009.5, 1009.3, 1009.1, 1009.0, 1008.9],
    eco2: [618, 622, 629, 634, 628, 625, 632, 630],
  });

  // Live ticking Arduino Uno R4 WiFi + Grove sensor telemetry
  useEffect(() => {
    let step = 0;
    const id = window.setInterval(() => {
      step += 1;
      setSensors((prev) => ({
        light: [...prev.light.slice(1), 36200 + Math.round(Math.sin(step * 0.9) * 1850 + (step % 3) * 140)],
        temp: [...prev.temp.slice(1), Number((27.3 + Math.sin(step * 0.6) * 0.35).toFixed(1))],
        press: [...prev.press.slice(1), Number((1009.1 - Math.sin(step * 0.35) * 0.3).toFixed(1))],
        eco2: [...prev.eco2.slice(1), 626 + ((step * 5) % 19)],
      }));
    }, 1600);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => () => window.clearInterval(streamTimerRef.current), []);

  const region = REGIONS.find((r) => r.id === regionId) ?? REGIONS[0];
  const latestLight = sensors.light[sensors.light.length - 1];
  const latestTemp = sensors.temp[sensors.temp.length - 1];
  const latestPress = sensors.press[sensors.press.length - 1];
  const latestEco2 = sensors.eco2[sensors.eco2.length - 1];

  // Dynamically re-score & re-rank all 17 crops for the active disaster region
  const rankedCrops = useMemo(() => {
    return ALL_CROPS.map((c) => ({
      ...c,
      score: Math.max(45, Math.min(99, c.baseScore + (c.regionDelta[regionId] ?? 0))),
    })).sort((a, b) => b.score - a.score);
  }, [regionId]);

  const featuredCrops = rankedCrops.filter((c) => Boolean(c.img));
  const tableCrops = rankedCrops.filter((c) => !c.img);

  const sendPrompt = (text: string, author = 'Field-Phone-02 · Shared LAN', fullReply?: string, cropIds = ['cowpea']) => {
    const q = text.trim();
    if (!q) return;
    window.clearInterval(streamTimerRef.current);
    setDraft('');
    setTab('advisor');
    const replyId = `node-${Date.now()}`;
    const ctxStr = `Uno R4 + Grove: ${latestTemp}°C · ${latestLight.toLocaleString()} lx · ${latestPress} hPa · ${latestEco2} ppm eCO₂`;

    setMsgs((prev) => [
      ...prev.slice(-2),
      { id: `usr-${Date.now()}`, role: 'user', author, time: '03:15 AM', text: q },
    ]);

    setPipelineStage(`Reading Grove sensors (${ctxStr})…`);
    window.setTimeout(() => {
      setPipelineStage(`Ranking ${region.name} (17 crops × 5 criteria) → Ollama qwen3.5:4b…`);
    }, 450);

    window.setTimeout(() => {
      setPipelineStage(null);
      const replyText =
        fullReply ??
        `Using live Node 01 readings (${latestTemp}°C, ${latestLight.toLocaleString()} lx, ${latestPress} hPa, ${latestEco2} ppm eCO₂) for ${region.name}: top match is ${rankedCrops[0].name} (${rankedCrops[0].score}%), followed by ${rankedCrops[1].name} (${rankedCrops[1].score}%) for balanced calories and protein.`;

      setMsgs((prev) => [
        ...prev,
        {
          id: replyId,
          role: 'node',
          author: 'Sinai · Ollama qwen3.5:4b (local)',
          time: '03:15 AM',
          contextTag: `Grounded in ${ctxStr}`,
          text: '',
          streaming: true,
        },
      ]);

      let idx = 0;
      streamTimerRef.current = window.setInterval(() => {
        idx += 5;
        if (idx >= replyText.length) {
          window.clearInterval(streamTimerRef.current);
          setMsgs((prev) =>
            prev.map((m) => (m.id === replyId ? { ...m, text: replyText, streaming: false, crops: cropIds } : m))
          );
        } else {
          setMsgs((prev) =>
            prev.map((m) => (m.id === replyId ? { ...m, text: replyText.slice(0, idx) } : m))
          );
        }
        chatBottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
      }, 45);
    }, 950);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendPrompt(draft, 'Yonathan · Phone (LAN)');
  };

  return (
    <div className={`sn4-root${night ? ' is-night' : ''}`}>
      <div className="sn4-status-bar sn4-mono">
        <span>ARDUINO UNO R4 WIFI + GROVE · PI LAN ON · NO INTERNET · &lt;$50 SETUP</span>
        <span>5 DISASTER REGIONS × 17 CROPS</span>
        <span>OLLAMA qwen3.5:4b · 3 DEVICES ON LAN</span>
      </div>

      <header className="sn4-top">
        <div className="sn4-top-left">
          <div className="sn4-brand">
            <span className="sn4-mark"><IconLeaf size={16} /></span>
            <div>
              <div className="sn4-brand-name">Sinai</div>
              <div className="sn4-brand-sub">Offline sensor-driven crop advisor</div>
            </div>
          </div>

          <nav className="sn4-tabs" aria-label="Sinai sections">
            <button type="button" className={tab === 'advisor' ? 'is-active' : ''} onClick={() => setTab('advisor')}>Shared AI Feed</button>
            <button type="button" className={tab === 'guide' ? 'is-active' : ''} onClick={() => setTab('guide')}>Crop Database (5×17)</button>
            <button type="button" className={tab === 'arduino' ? 'is-active' : ''} onClick={() => setTab('arduino')}>Live Sensors</button>
          </nav>
        </div>

        <div className="sn4-top-right">
          <span className="sn4-pill-live sn4-mono"><i /> LAN On · No Internet</span>
          <button type="button" className="sn4-mode-btn sn4-mono" onClick={() => setNight((n) => !n)}>
            {night ? 'Daylight' : 'Night Mode'}
          </button>
        </div>
      </header>

      {tab === 'advisor' && (
        <div className="sn4-layout">
          <aside className="sn4-rail">
            <div className="sn4-sec-lbl sn4-mono">ARDUINO + GROVE · 4 LIVE CONDITIONS</div>
            <div className="sn4-sensor-cards">
              <div className="sn4-scard">
                <div className="sn4-scard-top sn4-mono"><span>LIGHT</span><strong>{latestLight.toLocaleString()} lx</strong></div>
                <Spark data={sensors.light} color="#9a4d06" />
              </div>
              <div className="sn4-scard">
                <div className="sn4-scard-top sn4-mono"><span>TEMP</span><strong>{latestTemp}°C</strong></div>
                <Spark data={sensors.temp} color="#1f4e32" />
              </div>
              <div className="sn4-scard">
                <div className="sn4-scard-top sn4-mono"><span>PRESSURE</span><strong>{latestPress} hPa</strong></div>
                <Spark data={sensors.press} color="#3b6088" />
              </div>
              <div className="sn4-scard">
                <div className="sn4-scard-top sn4-mono"><span>AIR (eCO₂)</span><strong>{latestEco2} ppm</strong></div>
                <Spark data={sensors.eco2} color="#1f6f50" />
              </div>
            </div>

            <div className="sn4-region-box">
              <label htmlFor="sn-region" className="sn4-sec-lbl sn4-mono">DISASTER REGION (17 CROPS)</label>
              <select
                id="sn-region"
                className="sn4-select"
                value={regionId}
                onChange={(e) => setRegionId(e.target.value)}
              >
                {REGIONS.map((r) => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
            </div>

            <div className="sn4-devices">
              <div className="sn4-sec-lbl sn4-mono">LAN ON · 3 CONNECTED DEVICES</div>
              {CONNECTED_DEVICES.map((d) => (
                <div key={d.name} className="sn4-dev-row">
                  <span className="sn4-dev-badge">{d.name[0]}</span>
                  <div>
                    <strong>{d.name}</strong>
                    <small>{d.role}</small>
                  </div>
                  <span className="sn4-mono sn4-dev-cnt">{d.msgs}</span>
                </div>
              ))}
            </div>
          </aside>

          <main className="sn4-chat-area">
            <div className="sn4-col-inner">
              <div className="sn4-chat-head">
                <div>
                  <h1 className="sn4-chat-title">{region.name}</h1>
                  <div className="sn4-chat-meta sn4-mono">LAN On · Pi AP 192.168.4.1 · Ollama qwen3.5:4b running locally · Sensor-grounded answers</div>
                </div>
              </div>

              <div className="sn4-messages">
                {msgs.map((m) => (
                  <article key={m.id} className={`sn4-msg sn4-msg--${m.role}`}>
                    <div className="sn4-msg-meta sn4-mono">
                      <strong>{m.author}</strong>
                      <span>{m.time}</span>
                    </div>
                    {m.contextTag && <div className="sn4-ctx-pill sn4-mono">{m.contextTag}</div>}
                    <p className="sn4-msg-text">
                      {m.text}
                      {m.streaming && <span className="sn4-caret" aria-hidden="true">▌</span>}
                    </p>

                    {m.crops && m.crops.length > 0 && (
                      <div className="sn4-rule-block">
                        <div className="sn4-rule-cap sn4-mono">RANKED CROP MATCHES · 5-CRITERIA SCORE</div>
                        <div className="sn4-crop-pair">
                          {m.crops.map((cid) => {
                            const c = rankedCrops.find((item) => item.id === cid);
                            if (!c || !c.img) return null;
                            return (
                              <div key={c.id} className="sn4-voxel-card">
                                <img src={c.img} alt={c.name} className="sn4-voxel-img" />
                                <div className="sn4-voxel-copy">
                                  <div className="sn4-voxel-top">
                                    <strong>{c.name}</strong>
                                    <span className={`sn4-mono sn4-fit is-${c.status}`}>{c.score}%</span>
                                  </div>
                                  <div className="sn4-voxel-role">{c.role} · {c.days} · {c.nutrition}</div>
                                  <div className="sn4-crit-mini">
                                    {CRITERIA_LABELS.map((lbl, ci) => (
                                      <span key={lbl} title={lbl}><i style={{ width: `${c.criteria[ci]}%` }} /></span>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </article>
                ))}

                {pipelineStage && (
                  <div className="sn4-pipeline sn4-mono">
                    <span className="sn4-pulse-dot" />
                    <span>{pipelineStage}</span>
                  </div>
                )}
                <div ref={chatBottomRef} />
              </div>

              <div className="sn4-quick-strip">
                <button
                  type="button"
                  className="sn4-qpill"
                  onClick={() => sendPrompt('Which low-water protein crop fits a <$2/day budget?', 'Field-Phone-02 · Shared LAN', LIVE_DEMO_REPLY, ['cowpea'])}
                >
                  Ask: Low-water protein
                </button>
                <button
                  type="button"
                  className="sn4-qpill"
                  onClick={() => sendPrompt('Give a 24h planting priority from current sensors.', 'Device-c26e · Shared LAN')}
                >
                  24h Priority
                </button>
                <button
                  type="button"
                  className="sn4-qpill"
                  onClick={() => sendPrompt('Summarize risk from light and pressure trends.', 'Yonathan · Phone (LAN)')}
                >
                  Risk Summary
                </button>
                <button type="button" className="sn4-qpill sn4-qpill-guide" onClick={() => setTab('guide')}>Browse all 17 crops →</button>
              </div>

              <form className="sn4-composer" onSubmit={handleSubmit}>
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Ask Sinai AI from any connected LAN device…"
                  aria-label="Ask Sinai"
                />
                <button type="submit" className="sn4-send">
                  <IconSend size={13} />
                  <span>Send</span>
                </button>
              </form>
            </div>
          </main>
        </div>
      )}

      {tab === 'guide' && (
        <main className="sn4-guide-page sn4-guide-scroll">
          <div className="sn4-guide-head">
            <div>
              <h1>{region.name} — All 17 Ranked Crops</h1>
              <p>5 disaster regions × 17 crops each, dynamically scored across Nutrition, Adaptability, Affordability, Yield, and Availability.</p>
            </div>
            <select
              className="sn4-select"
              value={regionId}
              onChange={(e) => setRegionId(e.target.value)}
              style={{ width: 230 }}
            >
              {REGIONS.map((r) => (
                <option key={r.id} value={r.id}>{r.name} (17 crops)</option>
              ))}
            </select>
          </div>

          <div className="sn4-guide-featured">
            {featuredCrops.map((c) => (
              <article key={c.id} className="sn4-feat-card">
                <img src={c.img} alt={c.name} className="sn4-feat-img" />
                <div>
                  <div className="sn4-guide-top">
                    <h2>{c.name}</h2>
                    <span className={`sn4-mono sn4-score-${c.status}`}>{c.score}</span>
                  </div>
                  <div className="sn4-guide-role">{c.role} · {c.days} · {c.nutrition}</div>
                  <div className="sn4-crit-mini" style={{ marginTop: 6 }}>
                    {CRITERIA_LABELS.map((lbl, ci) => (
                      <span key={lbl} title={`${lbl}: ${c.criteria[ci]}`}><i style={{ width: `${c.criteria[ci]}%` }} /></span>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="sn4-db-table-wrap">
            <table className="sn4-db-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Crop</th>
                  <th>Type</th>
                  <th>Harvest</th>
                  <th>Nutrition</th>
                  <th>5-Criteria Scores (N / Ad / Af / Y / Av)</th>
                  <th style={{ textAlign: 'right' }}>Score</th>
                </tr>
              </thead>
              <tbody>
                {tableCrops.map((c, idx) => (
                  <tr key={c.id}>
                    <td className="sn4-mono">{idx + 5}</td>
                    <td><strong>{c.name}</strong></td>
                    <td>{c.role}</td>
                    <td className="sn4-mono">{c.days}</td>
                    <td>{c.nutrition}</td>
                    <td className="sn4-mono sn4-crit-inline">
                      {c.criteria.map((val, ci) => (
                        <span key={ci}>{val}</span>
                      ))}
                    </td>
                    <td className="sn4-mono" style={{ textAlign: 'right' }}>
                      <strong className={c.score >= 75 ? 'ok' : 'warn'}>{c.score}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </main>
      )}

      {tab === 'arduino' && (
        <main className="sn4-guide-page">
          <div className="sn4-guide-head">
            <div>
              <h1>Live Sensor Dashboard</h1>
              <p>Arduino Uno R4 WiFi + Grove sensor shield streaming ground-level readings directly to Raspberry Pi (power-bank powered, &lt;$50).</p>
            </div>
            <span className="sn4-pill-live sn4-mono"><i /> 4 / 4 Grove Sensors Online</span>
          </div>

          <div className="sn4-dash-grid">
            <div className="sn4-dash-card">
              <span className="sn4-mono sn4-mini-lbl">LIGHT INTENSITY</span>
              <strong className="sn4-mono sn4-dash-val">{latestLight.toLocaleString()} lx</strong>
              <Spark data={sensors.light} color="#9a4d06" />
              <small>High exposure · Grove Digital Light</small>
            </div>
            <div className="sn4-dash-card">
              <span className="sn4-mono sn4-mini-lbl">TEMPERATURE</span>
              <strong className="sn4-mono sn4-dash-val">{latestTemp}°C</strong>
              <Spark data={sensors.temp} color="#1f4e32" />
              <small>Warm canopy level · SPA06-003</small>
            </div>
            <div className="sn4-dash-card">
              <span className="sn4-mono sn4-mini-lbl">BAROMETRIC PRESSURE</span>
              <strong className="sn4-mono sn4-dash-val">{latestPress} hPa</strong>
              <Spark data={sensors.press} color="#3b6088" />
              <small>Stable / slight dip · SPA06-003</small>
            </div>
            <div className="sn4-dash-card">
              <span className="sn4-mono sn4-mini-lbl">AIR QUALITY (eCO₂)</span>
              <strong className="sn4-mono sn4-dash-val">{latestEco2} ppm</strong>
              <Spark data={sensors.eco2} color="#1f6f50" />
              <small>Good airflow · Grove Air Quality</small>
            </div>
          </div>

          <div className="sn4-log-box sn4-mono" style={{ marginTop: 18 }}>
            <div className="sn4-log-line"><span className="sn4-log-ts">03:15:08</span><span>{`{"board":"uno-r4-wifi","lan":"on","light_lx":${latestLight},"temp_c":${latestTemp},"pressure_hpa":${latestPress},"eco2_ppm":${latestEco2},"ollama":"qwen3.5:4b"}`}</span></div>
            <div className="sn4-log-line"><span className="sn4-log-ts">03:15:06</span><span>{`{"board":"uno-r4-wifi","lan":"on","light_lx":${sensors.light[6]},"temp_c":${sensors.temp[6]},"pressure_hpa":${sensors.press[6]},"eco2_ppm":${sensors.eco2[6]},"ollama":"qwen3.5:4b"}`}</span></div>
            <div className="sn4-log-line"><span className="sn4-log-ts">03:15:04</span><span>{`{"board":"uno-r4-wifi","lan":"on","light_lx":${sensors.light[5]},"temp_c":${sensors.temp[5]},"pressure_hpa":${sensors.press[5]},"eco2_ppm":${sensors.eco2[5]},"ollama":"qwen3.5:4b"}`}</span></div>
          </div>
        </main>
      )}
    </div>
  );
}
