export interface ProjectItem {
  id: string;
  name: string;
  /** A few words under the name while the project is the active one. */
  tagline: string;
  /** One or two sentences. */
  summary: string;
  stack: string;
  image: string;
  imageAlt: string;
  video: string;
  /** The line under the recording. */
  clip: string;
  /** Enlarges a recording whose text is small, toward its right edge. */
  zoom?: number;
  githubUrl?: string;
  /** A second page about the project. */
  more?: { label: string; url: string };
}

export interface ExperienceMetric {
  prefix?: string;
  /** Lower end of a range, such as the 20 in 20–30. */
  from?: number;
  target: number;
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
  band: 'black' | 'paper' | 'linen';
  metrics: ExperienceMetric[];
}

export const SITE = {
  fullName: 'Yonathan Woldemedhin',
  firstName: 'Yonathan',
  lastName: 'Woldemedhin',
  email: 'yonathanwold@gmail.com',
  location: 'Washington, DC–Baltimore Area',
  github: 'https://github.com/yonathanwold',
  linkedin: 'https://www.linkedin.com/in/yonathan-woldemedhin/',
  resumePath: '/Yonathan_Woldemedhin_Resume.pdf',
  nav: [
    { id: 'about', label: 'About' },
    { id: 'education', label: 'Education' },
    { id: 'experience', label: 'Experience' },
    { id: 'work', label: 'Work' },
    { id: 'contact', label: 'Contact' },
  ],
} as const;

export const ABOUT = {
  status: 'Computer Science at George Mason University, May 2029. Looking for a Summer 2028 internship.',
  headline: 'I build software for hazard maps, indoor positioning and compliance.',
  paragraphs: [
    'I’m a Computer Science and Computational and Data Sciences double major at George Mason University. In 2026 I interned at SecureIT, where I rebuilt a FedRAMP compliance platform on AWS, and at ABRB Consulting, where I built a pipeline that turns emails and meeting notes into CRM records. I also do undergraduate research at WittLab.',
    'Outside of work I build things that deal with the physical world: indoor positioning from Bluetooth signal strength, crop advice with no internet, and weather and hazard maps. I’m interested in how complex systems are designed, how they fail and how to make them more reliable.',
  ],
} as const;

export const EDUCATION = {
  school: 'George Mason University',
  college: 'College of Engineering and Computing',
  location: 'Fairfax, Virginia',
  facts: [
    { label: 'Degree', value: 'B.S. in Computer Science & Computational and Data Sciences (Double\u00a0Major)' },
    { label: 'Graduation', value: 'Expected May 2029' },
    { label: 'GPA', value: '3.70' },
    { label: 'Honors', value: '2× Dean’s List' },
    { label: 'Research', value: 'GMU OSCAR / WittLab' },
    {
      label: 'Coursework',
      value:
        'Data Structures & Algorithms, Systems Programming, Low-Level Programming, Discrete Mathematics, Linear Algebra, Statistics, Object-Oriented Programming (Java)',
    },
    { label: 'Languages', value: 'Python, TypeScript, JavaScript, Java, Rust, SQL, Bash' },
  ],
  /** The same facts as one sentence each. {n} is replaced by fact n, which the cursor cuts out. */
  prose:
    'I’m earning a {0}. {1}. My GPA is {2}, with {3}. I do research with {4}. My coursework covers {5}. I write {6}.',
} as const;

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: 'secureit',
    band: 'linen',
    period: 'Jun – Aug 2026',
    location: 'Reston, VA',
    role: 'Software Engineering Intern',
    organization: 'SecureIT',
    summary:
      'Rebuilt an internal FedRAMP compliance platform as a serverless app on AWS, automated 38 templates and connected Amazon Bedrock to SSP drafting and gap analysis. Built a reporting app that automates 8 executive reports across 225 people and 535 projects.',
    stack: 'AWS Lambda, API Gateway, Amazon Bedrock, React, Fastify',
    metrics: [
      { from: 16, target: 24, label: 'estimated hours saved a week for a team of 7–\u20608' },
      { target: 85, suffix: '%', label: 'less report prep time, estimated' },
      { target: 81000, suffix: '+', label: 'records behind 40 checked report calculations' },
    ],
  },
  {
    id: 'abrb',
    band: 'black',
    period: 'Apr – Jun 2026',
    location: 'Great Falls, VA (Hybrid)',
    role: 'Software Engineering Intern',
    organization: 'ABRB Consulting LLC',
    summary:
      'Built an authenticated FastAPI service that uses Claude to turn emails, meeting notes and transcripts into 10,000+ structured CRM records, with JSON recovery and deduplication.',
    stack: 'FastAPI, Pydantic, Supabase, Claude, Python',
    metrics: [
      { prefix: '<\u00a0', target: 1, suffix: '\u00a0hour', label: 'lead-qualification wait, down from about a week' },
      { target: 507, label: 'automated tests' },
      { from: 20, target: 30, label: 'estimated hours saved a week' },
    ],
  },
  {
    id: 'wittlab',
    band: 'paper',
    period: 'Apr 2026 – Present',
    location: 'Fairfax, VA (Remote)',
    role: 'Research Software Engineer (Undergraduate)',
    organization: 'GMU OSCAR / WittLab',
    summary:
      'Built a source-traceable database of 2,000+ articles and 300+ public and archival records for disability employment research, with a dashboard for search and source-linked exports.',
    stack: 'React, TypeScript, FastAPI, SQLite/FTS5, Python, SQL',
    metrics: [
      { target: 30, suffix: '%', label: 'lower median task time than manual review' },
      { target: 95, suffix: '%+', label: 'of completed tasks kept their source links' },
      { target: 40, label: 'matched research tasks, with five collaborators' },
    ],
  },
];

export const NEXT_ROLE = { period: 'Summer 2028', status: 'Looking for an internship' } as const;

export const PROJECTS: ProjectItem[] = [
  {
    id: 'coldstart',
    name: 'Coldstart',
    tagline: 'GPS receiver that notices fakes',
    summary:
      'Finds the GPS satellites in raw radio and works out where the antenna was. It caught a real spoofing attack recorded in Norway about 2 seconds after it began, all in the browser. I designed it, and an AI assistant wrote the code.',
    stack: 'Rust, WebAssembly, TypeScript, Canvas, Vite',
    image: '/visuals/coldstart.webp',
    imageAlt: 'Coldstart map of a Norwegian village with red lines from the satellites to a position marked fake, and a panel that says somebody is faking this',
    video: '/visuals/coldstart.mp4',
    clip: 'Real screen recording of the app, playing a real attack',
    githubUrl: 'https://github.com/yonathanwold/coldstart',
    more: { label: 'Live demo', url: 'https://yonathanwold.github.io/coldstart/' },
  },
  {
    id: 'signalwake',
    name: 'SignalWake',
    tagline: 'Weather and hazard map',
    summary:
      'AI-assisted hazard map with bounded historical replay. Late-arriving observations stay out of earlier views. I designed the project, tested it and reviewed the code commits. AI helped write and explain the code.',
    stack: 'Python, FastAPI, PostGIS, Next.js, MapLibre GL',
    image: '/visuals/signalwake.webp',
    imageAlt: 'SignalWake replaying Hurricane Helene over the Carolinas, with radar, warning areas and orange arcs for damage nobody had reported yet',
    video: '/visuals/signalwake.mp4',
    clip: 'Real recording of the new version, replaying Hurricane Helene. Its code is on the way to GitHub',
    githubUrl: 'https://github.com/yonathanwold/SignalWake',
    more: { label: 'Architecture', url: 'https://github.com/yonathanwold/SignalWake/blob/main/docs/architecture.md' },
  },
  {
    id: 'seuranta',
    name: 'Seuranta',
    tagline: 'Distributed indoor positioning, VTHacks',
    summary:
      'Locates devices indoors from Bluetooth signal strength with four Raspberry Pi nodes. I built our team’s live 3D building view, which drops delayed or wrong-floor updates.',
    stack: 'Python, FastAPI, React, Three.js, WebSockets, Raspberry Pi',
    image: '/visuals/seuranta.webp',
    imageAlt: 'Seuranta showing a 3D building floor with each person’s walk rising behind them as a thread, and a warning that badge E-01 was in the plant room without access',
    video: '/visuals/seuranta.mp4',
    clip: 'Real recording of the new version, with simulated people and sensors. Its code is on the way to GitHub',
    githubUrl: 'https://github.com/yonathanwold/Seuranta',
  },
  {
    id: 'sinai',
    name: 'Sinai',
    tagline: 'Offline edge AI crop advisor, Reboot the Earth',
    summary:
      'Built with a team. Recommends crops offline from live Arduino readings and a local model on a Raspberry Pi.',
    stack: 'Arduino Uno R4, Raspberry Pi, FastAPI, Python, Ollama',
    image: '/visuals/sinai.webp',
    imageAlt: 'Sinai showing a field of maize and amaranth growing after Typhoon Haiyan, above a planting calendar and a bar for the days with enough to eat',
    video: '/visuals/sinai.mp4',
    clip: 'Real recording of my later remake, simulating a field after Typhoon Haiyan. Its code is on the way to GitHub',
    githubUrl: 'https://github.com/yonathanwold/Sinai',
    more: { label: 'Devpost', url: 'https://devpost.com/software/sinai' },
  },
  {
    id: 'mindweave',
    name: 'MindWeave',
    tagline: 'Local-first Rust knowledge graph for Windows',
    summary:
      'Offline Windows knowledge graph with a Rust and SQLite backend and property-based tests. I designed the project, tested it and reviewed the code commits. AI helped write and explain the code.',
    stack: 'Rust, Tauri 2, React, TypeScript, SQLite/FTS5',
    image: '/visuals/mindweave.webp',
    imageAlt: 'MindWeave showing every edit in a notebook woven into a colored cloth, with a slider to unravel it back in time',
    video: '/visuals/mindweave.mp4',
    clip: 'Real recording of the new version, with an example notebook',
  },
  {
    id: 'tacitus',
    name: 'Tacitus',
    tagline: 'Claim fact checking, HooHacks 2026',
    summary:
      'Shows where the sources behind a research claim agree or disagree. On a team of three, I wrote the Fact Check controller, the Express routes and the MongoDB persistence.',
    stack: 'Node.js, Express, MongoDB, Gemini API, WebAuthn',
    image: '/visuals/tacitus.webp',
    imageAlt: 'Tacitus smashing the words Nobody got hurt into a wall, beside a list of twelve excuses and how often each one worked',
    video: '/visuals/tacitus.mp4',
    clip: 'Real recording of my later remake, built on public safety rulings. Its code is on the way to GitHub',
    githubUrl: 'https://github.com/yonathanwold/Tacitus',
    more: { label: 'Devpost', url: 'https://devpost.com/software/tacitus' },
  },
  {
    id: 'bricksmith',
    name: 'BrickSmith',
    tagline: '3D brick studio linked with LeoCAD',
    summary:
      'Shows a brick model in 3D with its BrickLink parts list and step-by-step instructions. A generator I made, with a teammate’s help, turns a prompt and an image into an LDraw model that opens in LeoCAD.',
    stack: 'React, TypeScript, Three.js, LDraw, LeoCAD',
    image: '/visuals/bricksmith.webp',
    imageAlt: 'BrickSmith at step 139 of its instructions, with a finished corner café of 1,467 bricks',
    video: '/visuals/bricksmith.mp4',
    clip: 'Real recording of the new version, building one of its example models. Its code is on the way to GitHub',
    githubUrl: 'https://github.com/yonathanwold/Bricksmith',
    more: { label: 'LeoCAD bridge', url: 'https://github.com/yonathanwold/LegoProject' },
  },
];

/** The letter in Contact. The visitor fills in the first two blanks. */
export const LETTER = { topic: 'an internship' } as const;

// Authentic excerpts from Seuranta (VTHacks): edge/pi-agent/seuranta_edge/collectors.py
// The comments are for anyone who reads the background.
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
  '# VTHacks: 4 Raspberry Pi nodes, one building',
  '# type "seuranta" and four corners will find your cursor',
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
  '        # -127 dBm is nothing. 0 dBm is touching the antenna.',
  '        rssi = int(signal.group(1))',
  '        if not -127 <= rssi <= 0:',
  '            raise CollectorError("out-of-range RSSI")',
  '        rows.append((current, rssi, expected_channel))',
  '        current = None',
  '    return rows',
  '',
  '# you are reading the background. type "scan" to see every comment',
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
  '# type "mindweave" to see which tools my projects share',
  'class MonitorModeCollector(ObservationCollector):',
  '    def validate(self) -> None:',
  '        info = self.adapter.run(("iw", "dev", self.interface, "info"))',
  '        match = _CHANNEL.search(info)',
  '        if match and int(match.group(1)) != self.channel:',
  '            raise CollectorError("unexpected channel")',
  '',
  '# TODO: sleep',
  '# recruiting? type the name of your company',
  '# not on my list? type "hire" and skip to the end',
];

// Authentic excerpts from Seuranta (VTHacks): edge/pi-agent/seuranta_edge/config.py
export const HERO_CODE_RIGHT: string[] = [
  '@dataclass(frozen=True)',
  'class EdgeConfig:',
  '    anchor_id: str',
  '    anchor_x: float',
  '    anchor_y: float',
  '    anchor_floor: str',
  '    deployment_id: str',
  '    building_id: str',
  '    # the résumé is at the top right. most people start there',
  '    api_url: str',
  '    wifi_channel: int',
  '    wifi_interface: str',
  '    capture_strategy: str',
  '    observation_interval_ms: int',
  '    heartbeat_interval_ms: int',
  '    batch_max_size: int',
  '    buffer_path: str',
  '',
  '    # type "signalwake" to turn the radar on',
  '    # type "undo" and Education turns back into a paragraph',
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
  '        return errors',
  '',
  '    # type "bricksmith" and the name comes apart',
  '    def redacted_diagnostics(self) -> dict[str, Any]:',
  '        result = {f.name: getattr(self, f.name) for f in fields(self)}',
  '        result["demo_run_secret"] = "<redacted>"',
  '        return result',
  '',
  '# type "sinai" to plant 17 crops',
  '# type "tacitus" to mark every number on the page',
  '# if you read this far, type "light"',
  'def load_config(env=None, config_file=None) -> EdgeConfig:',
  '    source: dict[str, Any] = _load_file(config_file) if config_file else {}',
  '    environment = env if env is not None else os.environ',
  '    for name, env_name in _ENV_NAMES.items():',
  '        if env_name in environment:',
  '            source[name] = environment[env_name]',
  '    return EdgeConfig.from_mapping(source)',
];
