export interface ProjectItem {
  id: string;
  ordinal: string;
  name: string;
  short: string;
  description: string;
  stack: string;
  year: string;
  event?: string;
  meta: string;
  image?: string;
  imageAlt?: string;
  video?: string;
  schematic: 'signalwake' | 'seuranta' | 'mindweave' | 'tacitus' | 'sinai' | 'coming-soon';
  plateClass: 'plate--slate' | 'plate--forest' | 'plate--clay' | 'plate--olive' | 'plate--charcoal';
  githubUrl?: string;
  secondaryUrl?: string;
  secondaryLabel?: string;
}

export interface ExperienceMetric {
  target: number;
  prefix?: string;
  suffix?: string;
  label: string;
}

export interface ExperienceItem {
  id: string;
  period: string;
  location: string;
  role: string;
  organization: string;
  summary: string;
  stack: string;
  theme: 'porcelain' | 'ink' | 'linen';
  metrics: ExperienceMetric[];
}

export const SITE = {
  fullName: 'Yonathan Woldemedhin',
  firstName: 'Yonathan',
  lastName: 'Woldemedhin',
  identityLine: 'Software engineer & undergraduate researcher',
  email: 'yonathanwold@gmail.com',
  github: 'https://github.com/yonathanwold',
  linkedin: 'https://www.linkedin.com/in/yonathan-woldemedhin/',
  devpost: 'https://devpost.com/yonathanwold',
  resumePath: '/Yonathan_Woldemedhin_Resume.pdf',
  nav: [
    { id: 'about', label: 'About', href: '#about' },
    { id: 'education', label: 'Education', href: '#education' },
    { id: 'experience', label: 'Experience', href: '#experience' },
    { id: 'work', label: 'Work', href: '#work' },
    { id: 'contact', label: 'Contact', href: '#contact' },
  ],
} as const;

export const ABOUT = {
  location: 'Washington, DC–Baltimore Area',
  headline: 'I build software that connects data, infrastructure, and the physical world.',
  paragraphs: [
    'I’m a Computer Science and Data Science double major at George Mason University. Across internships at SecureIT and ABRB Consulting and undergraduate research at WittLab, I’ve built serverless cloud platforms, backend APIs, and normalized research datasets.',
    'Outside of work, I explore distributed systems, real-time positioning, and offline edge AI. I’m interested in how complex systems are designed, how they fail, and how to make them more reliable.',
  ],
} as const;

export const EDUCATION = {
  school: 'George Mason University',
  college: 'College of Engineering and Computing',
  degree: 'B.S. Computer Science & B.S. Data Science (Double\u00a0Major)',
  location: 'Fairfax, Virginia',
  expected: 'May 2029',
  gpa: '3.70',
  honors: '2× Dean’s List',
  research: 'GMU OSCAR / WittLab',
  coursework: [
    'Data Structures & Algorithms',
    'Systems Programming',
    'Discrete Mathematics',
    'Linear Algebra',
    'Statistics',
    'Object-Oriented Programming (Java)',
  ],
} as const;

/**
 * Canonical public chronology — reconciled 1:1 with /Yonathan_Woldemedhin_Resume.pdf.
 */
export const EXPERIENCE: ExperienceItem[] = [
  {
    id: 'secureit',
    period: 'Jun — Aug 2026',
    location: 'Reston, VA',
    role: 'Software Engineering Intern',
    organization: 'SecureIT',
    summary:
      'Built a serverless FedRAMP AWS platform (6 Lambdas, 19 API ops, Amazon Bedrock) saving a 7–8 person team 24 hours weekly, alongside a React/Fastify workforce platform automating 8 executive reports across 225 people and 535 projects.',
    stack: 'AWS Lambda · API Gateway · Amazon Bedrock · React · Fastify',
    theme: 'linen',
    metrics: [
      { target: 81000, suffix: '+', label: 'records validated' },
      { target: 38, label: 'templates automated' },
      { target: 85, suffix: '%', label: 'faster report prep' },
    ],
  },
  {
    id: 'abrb',
    period: 'Apr — Jun 2026',
    location: 'Great Falls, VA',
    role: 'Software Engineering Intern',
    organization: 'ABRB Consulting LLC',
    summary:
      'Engineered an automated FastAPI intake pipeline turning emails, meeting notes, and transcripts into structured CRM records with JSON recovery and deduplication — cutting qualification from a week to under an hour.',
    stack: 'FastAPI · Pydantic · Supabase · Claude · Python',
    theme: 'ink',
    metrics: [
      { target: 10000, suffix: '+', label: 'CRM records processed' },
      { target: 507, label: 'automated tests' },
      { target: 30, suffix: 'h/wk', label: 'manual work saved' },
    ],
  },
  {
    id: 'wittlab',
    period: 'Apr 2026 — Present',
    location: 'Fairfax, VA',
    role: 'Research Software Engineer (Undergraduate)',
    organization: 'GMU OSCAR / WittLab',
    summary:
      'Built a source-traceable database (2,000+ articles, 300+ public & archival records) and a React/TypeScript + FastAPI research dashboard with SQLite/FTS5 search, topic/date filters, duplicate review, and source-linked JSON/XLSX exports — hitting ≤3s p95 search across 30 matched tasks with 5 collaborators.',
    stack: 'React · TypeScript · FastAPI · SQLite/FTS5 · Python · SQL',
    theme: 'porcelain',
    metrics: [
      { target: 2300, suffix: '+', label: 'records indexed' },
      { target: 30, suffix: '%', label: 'faster median task time' },
      { target: 95, suffix: '%+', label: 'source-traceable completion' },
    ],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'signalwake',
    ordinal: '01',
    name: 'SignalWake',
    short: 'Real-time weather and hazard map.',
    description:
      'Normalizes NWS weather alerts, USGS earthquakes, NOAA water levels, and FEMA designations onto one live PostGIS map so users can inspect which ports, rail lines, and counties overlap an active hazard.',
    stack: 'Python, FastAPI, PostGIS, Next.js, MapLibre GL',
    year: '2026',
    meta: 'Live map & PostGIS backend',
    image: '/visuals/signalwake.png',
    imageAlt: 'SignalWake live map showing Doppler radar, the Blue Ridge flood warning polygon, exposed rail route, and composite exposure score',
    video: '/visuals/signalwake.mp4',
    schematic: 'signalwake',
    plateClass: 'plate--slate',
    githubUrl: 'https://github.com/yonathanwold/SignalWake',
    secondaryUrl: 'https://github.com/yonathanwold/SignalWake/blob/main/docs/architecture.md',
    secondaryLabel: 'Architecture',
  },
  {
    id: 'seuranta',
    ordinal: '02',
    name: 'Seuranta',
    short: 'Distributed indoor positioning · VTHacks.',
    description:
      'Live-tested four Raspberry Pi edge nodes using Wi-Fi RSSI fingerprinting and temporal smoothing to stream four devices into an interactive 3D building view — paired with a simulation mode for scale and outage testing.',
    stack: 'Python, FastAPI, React, Three.js, WebSockets, Raspberry Pi',
    year: '2026',
    event: 'VTHacks',
    meta: '4 live Pi edge nodes · VTHacks',
    image: '/visuals/seuranta.png',
    imageAlt: 'Seuranta Floor 1 cutaway showing the Virginia Tech Academic Classroom Building 3D model, 4 Raspberry Pi anchors, and 4 tracked devices',
    video: '/visuals/seuranta.mp4',
    schematic: 'seuranta',
    plateClass: 'plate--slate',
    githubUrl: 'https://github.com/yonathanwold/Seuranta',
  },
  {
    id: 'mindweave',
    ordinal: '03',
    name: 'MindWeave',
    short: 'Local-first Rust knowledge graph for Windows.',
    description:
      'Connects experiences, projects, skills, evidence, notes, tasks, and documents offline in one Windows workspace using Rust, Tauri 2, SQLite/FTS5, Cytoscape.js, and optional local Ollama.',
    stack: 'Rust, Tauri 2, React, TypeScript, SQLite / FTS5',
    year: '2026',
    meta: '85 frontend tests · 356 property-based cases',
    image: '/visuals/mindweave.png',
    imageAlt: 'MindWeave local-first knowledge graph connecting projects, Rust internals, evidence, and Markdown notes offline',
    video: '/visuals/mindweave.mp4',
    schematic: 'mindweave',
    plateClass: 'plate--forest',
    githubUrl: 'https://github.com/yonathanwold/MindWeave',
  },
  {
    id: 'tacitus',
    ordinal: '04',
    name: 'Tacitus',
    short: 'Real-time claim fact checking · HooHacks 2026.',
    description:
      'Organizes research claims to highlight where sources agree or disagree, returning structured confidence outputs, reliability scores, and cited summaries with WebAuthn passkey authentication.',
    stack: 'Node.js, Express, MongoDB, Gemini API, Passport.js, WebAuthn',
    year: '2026',
    event: 'HooHacks 2026',
    meta: 'HooHacks 2026 · Backend lead',
    image: '/visuals/tacitus.png',
    imageAlt: 'Tacitus claim verification desk comparing an SEC Form 8-K filing against a press statement with cited chronology',
    video: '/visuals/tacitus.mp4',
    schematic: 'tacitus',
    plateClass: 'plate--clay',
    githubUrl: 'https://github.com/yonathanwold/Tacitus',
    secondaryUrl: 'https://devpost.com/software/tacitus',
    secondaryLabel: 'Devpost',
  },
  {
    id: 'sinai',
    ordinal: '05',
    name: 'Sinai',
    short: 'Offline edge AI crop advisor · GW Hacks × UN.',
    description:
      'Pairs an Arduino Uno R4 WiFi + Grove sensor shield (light, temperature, pressure, air quality) with a local Ollama qwen3.5:4b model on Raspberry Pi — cross-referencing 5 disaster regions × 17 crops across 5 criteria with zero internet or cloud.',
    stack: 'Arduino Uno R4, Raspberry Pi, FastAPI, Python, Ollama',
    year: '2026',
    event: 'GW Hacks × UN',
    meta: 'GW Hacks × UN · Zero internet · <$50 hardware',
    image: '/visuals/sinai.png',
    imageAlt: 'Sinai offline sensor-driven AI crop advisor with Arduino Uno R4 live sparklines, shared local chat feed, and 2D voxel crop rankings',
    video: '/visuals/sinai.mp4',
    schematic: 'sinai',
    plateClass: 'plate--olive',
    githubUrl: 'https://github.com/yonathanwold/Sinai',
    secondaryUrl: 'https://devpost.com/software/sinai',
    secondaryLabel: 'Devpost',
  },
  {
    id: 'bricksmith',
    ordinal: '06',
    name: 'BrickSmith',
    short: 'Prompt-to-LDraw 3D builder linked with LeoCAD.',
    description:
      'Turns text prompts into LDraw (.ldr) assemblies built for LeoCAD — pairing a Three.js delta jet built strictly from 72 real BrickLink/LDraw parts with step-by-step assembly, live .ldr output, clickable BrickLink BOM, and F8/F9 automation controls.',
    stack: 'React, TypeScript, Three.js, LDraw (.ldr), LeoCAD',
    year: '2026',
    meta: 'Real BrickLink / LDraw parts · 72 pcs',
    image: '/visuals/bricksmith.png',
    imageAlt: 'BrickSmith CAD studio showing a 72-piece real-parts LEGO delta jet, live LDraw .ldr stream, LeoCAD sync, and clickable BrickLink BOM',
    video: '/visuals/bricksmith.mp4',
    schematic: 'coming-soon',
    plateClass: 'plate--slate',
    githubUrl: 'https://github.com/yonathanwold/BricksmithV2',
    secondaryUrl: 'https://github.com/yonathanwold/LegoProject',
    secondaryLabel: 'LeoCAD Bridge',
  },
  {
    id: 'coming-soon',
    ordinal: '07',
    name: 'Coming Soon',
    short: '',
    description: '',
    stack: '',
    year: '2026',
    meta: '',
    schematic: 'coming-soon',
    plateClass: 'plate--charcoal',
  },
];

// Authentic excerpts from Seuranta (VTHacks) — edge/pi-agent/seuranta_edge/collectors.py
export const HERO_CODE_LEFT: string[] = [
  '@dataclass(frozen=True)',
  'class RawObservation:',
  '    device_token: str',
  '    rssi_dbm: int',
  '    channel: int',
  '    observed_at: str',
  '',
  'def _safe_channel(value: int) -> int:',
  '    if not 1 <= value <= 196:',
  '        raise CollectorError("invalid channel")',
  '    return value',
  '',
  'def parse_station_dump(output: str, *, expected_channel: int):',
  '    rows: list[tuple[str, int, int]] = []',
  '    current: Optional[str] = None',
  '    for line in output.splitlines():',
  '        station = _STATION.match(line)',
  '        if station:',
  '            current = station.group(1)',
  '            continue',
  '        if current is None:',
  '            continue',
  '        signal = _SIGNAL.search(line)',
  '        if not signal:',
  '            continue',
  '        rssi = int(signal.group(1))',
  '        if not -127 <= rssi <= 0:',
  '            raise CollectorError("out-of-range RSSI")',
  '        rows.append((current, rssi, expected_channel))',
  '        current = None',
  '    return rows',
  '',
  'def parse_monitor_line(line: str, *, expected_channel: int):',
  '    signal = _SIGNAL.search(line)',
  '    if not signal:',
  '        return None',
  '    rssi = int(signal.group(1))',
  '    if not -127 <= rssi <= 0:',
  '        raise CollectorError("out-of-range RSSI")',
  '    station = _STATION.search(line) or _MAC.search(line)',
  '    token = station.group(1) if station else "monitor-unknown"',
  '    match = _CHANNEL.search(line)',
  '    channel = int(match.group(1)) if match else expected_channel',
  '    return token, rssi, _safe_channel(channel)',
  '',
  'class MonitorModeCollector(ObservationCollector):',
  '    def validate(self) -> None:',
  '        info = self.adapter.run(("iw", "dev", self.interface, "info"))',
  '        match = _CHANNEL.search(info)',
  '        if match and int(match.group(1)) != self.channel:',
  '            raise CollectorError("unexpected channel")',
];

// Authentic excerpts from Seuranta (VTHacks) — edge/pi-agent/seuranta_edge/config.py
export const HERO_CODE_RIGHT: string[] = [
  '@dataclass(frozen=True)',
  'class EdgeConfig:',
  '    anchor_id: str',
  '    anchor_x: float',
  '    anchor_y: float',
  '    anchor_floor: str',
  '    deployment_id: str',
  '    building_id: str',
  '    api_url: str',
  '    wifi_channel: int',
  '    wifi_interface: str',
  '    capture_strategy: str',
  '    observation_interval_ms: int',
  '    heartbeat_interval_ms: int',
  '    batch_max_size: int',
  '    buffer_path: str',
  '',
  '    def validation_errors(self) -> list[str]:',
  '        errors: list[str] = []',
  '        for name in ("anchor_id", "anchor_floor", "building_id"):',
  '            val = getattr(self, name)',
  '            if not isinstance(val, str) or not _SAFE_ID.fullmatch(val):',
  '                errors.append(f"{name} failed pattern check")',
  '        if not math.isfinite(self.anchor_x):',
  '            errors.append("anchor_x must be finite")',
  '        if not 1 <= self.wifi_channel <= 196:',
  '            errors.append("wifi_channel out of bounds")',
  '        if self.capture_strategy not in ("MOCK", "MONITOR", "AUTO"):',
  '            errors.append("invalid capture_strategy")',
  '        return errors',
  '',
  '    def redacted_diagnostics(self) -> dict[str, Any]:',
  '        result = {f.name: getattr(self, f.name) for f in fields(self)}',
  '        result["demo_run_secret"] = "<redacted>"',
  '        return result',
  '',
  'def load_config(env=None, config_file=None) -> EdgeConfig:',
  '    source: dict[str, Any] = _load_file(config_file) if config_file else {}',
  '    environment = env if env is not None else os.environ',
  '    for name, env_name in _ENV_NAMES.items():',
  '        if env_name in environment:',
  '            source[name] = environment[env_name]',
  '    return EdgeConfig.from_mapping(source)',
];
