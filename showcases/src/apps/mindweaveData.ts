export type MwKind = 'project' | 'experience' | 'skill' | 'evidence' | 'note' | 'class';

export interface MwGraphNode {
  id: string;
  label: string;
  kind: MwKind;
  cluster: number;
  summary: string;
  path: string;
  updated: string;
  hash: string;
  noteBody: string;
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
  fx?: number | null;
  fy?: number | null;
}

export interface MwGraphLink {
  source: string;
  target: string;
  label: string;
  approved?: boolean;
}

export const MW_COLORS: Record<MwKind, string> = {
  project: '#8b9dff',
  experience: '#5ec996',
  skill: '#d9b25f',
  evidence: '#e08275',
  note: '#b79cf2',
  class: '#5cc4d4',
};

export const MW_NODES: MwGraphNode[] = [
  // Cluster 0: Core Projects
  { id: 'mindweave', label: 'MindWeave', kind: 'project', cluster: 0, path: 'projects/mindweave.md', updated: '2026-12-24', hash: '9f41c8', summary: 'Local-first Windows knowledge graph connecting experiences, projects, skills, evidence, and Markdown notes offline.', noteBody: 'Six focused [[Rust Workspace]] crates sit behind typed [[Tauri 2 IPC]]. Metadata uses [[SQLite WAL]] while [[File Vault]] blobs write atomically via temp-file rename and hash manifest.' },
  { id: 'signalwake', label: 'SignalWake', kind: 'project', cluster: 0, path: 'projects/signalwake.md', updated: '2026-12-22', hash: '4b82e1', summary: 'Real-time weather, hazard, and infrastructure analysis platform built on PostGIS and MapLibre GL.', noteBody: 'Separates LIVE event observations from [[BTS Ports]] and [[FRA Rail]] geometry. Uses deterministic [[phase4-v1]] scoring rather than speculative outage claims.' },
  { id: 'seuranta', label: 'Seuranta', kind: 'project', cluster: 0, path: 'projects/seuranta.md', updated: '2026-12-18', hash: '71a09d', summary: 'Distributed indoor positioning system live-tested with four Raspberry Pi edge nodes at VTHacks.', noteBody: 'Four [[Raspberry Pi]] nodes capture Wi-Fi RSSI metadata with [[Outage Buffering]] via SQLite. Strict separation between Live and Simulation modes.' },
  { id: 'tacitus', label: 'Tacitus', kind: 'project', cluster: 0, path: 'projects/tacitus.md', updated: '2026-12-10', hash: '2c55a8', summary: 'Claim fact-checking and contradiction desk built for HooHacks 2026.', noteBody: 'Express routes, [[MongoDB]], [[Gemini API]] claim extraction with [[JSON Recovery]] fallback, and [[WebAuthn]] passkey sign-in.' },
  { id: 'sinai', label: 'Sinai', kind: 'project', cluster: 0, path: 'projects/sinai.md', updated: '2026-12-04', hash: 'a3e910', summary: 'Offline edge AI crop advisor built for GW Hacks × UN on Raspberry Pi + Arduino.', noteBody: 'Streams live [[SPA06-003]], [[VEML6070]], and [[CCS811]] readings over USB/I²C into local [[Ollama]] inference with zero cloud dependency.' },

  // Cluster 1: Rust & Local-First Internals
  { id: 'rust', label: 'Rust', kind: 'skill', cluster: 1, path: 'skills/rust.md', updated: '2026-12-23', hash: 'd114fa', summary: 'Memory-safe systems language powering all six MindWeave backend crates.', noteBody: 'Used in [[MindWeave]] for strict domain boundaries across store, vault, backup, and local AI.' },
  { id: 'workspace', label: 'Rust Workspace', kind: 'note', cluster: 1, path: 'notes/rust-crates.md', updated: '2026-12-21', hash: '8e20bb', summary: 'Six crates: domain, store, vault, backup, ai, and app.', noteBody: 'Keeping [[mindweave-store]] isolated from Tauri lets property tests run in milliseconds without a WebView.' },
  { id: 'tauri', label: 'Tauri 2 IPC', kind: 'skill', cluster: 1, path: 'skills/tauri.md', updated: '2026-12-19', hash: '6a31d4', summary: 'Typed desktop IPC bridge between React and Rust services.', noteBody: 'Frontend never issues raw SQL. Every mutation validates through [[mindweave-domain]].' },
  { id: 'wal', label: 'SQLite WAL', kind: 'note', cluster: 1, path: 'notes/sqlite-wal.md', updated: '2026-12-24', hash: 'f903c2', summary: 'Write-ahead logging persistence shared across MindWeave and Seuranta edge buffers.', noteBody: 'Atomic restore waits until [[SHA-256 Manifest]] verification and PRAGMA integrity_check succeed.' },
  { id: 'fts5', label: 'SQLite FTS5', kind: 'skill', cluster: 1, path: 'skills/fts5.md', updated: '2026-12-22', hash: '52b8ee', summary: 'Full-text prefix search powering MindWeave and GMU WittLab research dashboards.', noteBody: 'Indexed 2,300+ records in [[GMU WittLab]] with [[p95 ≤3s]] search latency.' },
  { id: 'argon2', label: 'Argon2id Lock', kind: 'note', cluster: 1, path: 'notes/argon2id.md', updated: '2026-12-11', hash: '3f11a9', summary: 'Memory-hard local PIN verification protecting workspace open state.', noteBody: 'Locks the app itself; zero secrets logged.' },
  { id: 'manifest', label: 'SHA-256 Manifest', kind: 'evidence', cluster: 1, path: 'evidence/sha256-backup.md', updated: '2026-12-24', hash: '18c07f', summary: 'Hash-verified backup archive checks before any restore swap.', noteBody: 'See [[Property Tests]] for backup and archive invariant checks in the project repository.' },
  { id: 'vault', label: 'File Vault', kind: 'note', cluster: 1, path: 'notes/file-vault.md', updated: '2026-12-14', hash: '0d82e4', summary: 'Local attachment directory stored under %APPDATA%\\com.mindweave.app\\File_Vault.', noteBody: 'References tracked via content hashes inside [[SQLite WAL]].' },
  { id: 'cytoscape', label: 'Cytoscape.js', kind: 'skill', cluster: 1, path: 'skills/cytoscape.md', updated: '2026-12-09', hash: '47c2a1', summary: 'Graph rendering foundation for typed relationship exploration.', noteBody: 'Paired with Global and Local 2-hop scopes inside [[MindWeave]].' },
  { id: 'property-tests', label: 'Property Tests', kind: 'evidence', cluster: 1, path: 'evidence/prop-tests.md', updated: '2026-12-31', hash: '9a2b71', summary: 'Rust proptest and TypeScript fast-check definitions; each generates many inputs.', noteBody: 'See docs/TEST_EVIDENCE.md in the MindWeave repository. Generated runs are distinct from [[Frontend Tests]].' },
  { id: 'frontend-tests', label: 'Frontend Tests', kind: 'evidence', cluster: 1, path: 'evidence/fe-tests.md', updated: '2026-12-31', hash: 'c4e08a', summary: 'Vitest + Testing Library checks for UI editors and graph filters.', noteBody: 'See the current test report in the MindWeave repository for executed totals.' },
  { id: 'store-crate', label: 'mindweave-store', kind: 'note', cluster: 1, path: 'notes/store-crate.md', updated: '2026-12-18', hash: '7e5d20', summary: 'Migrations, repositories, duplicate detection, and FTS5 indexing.', noteBody: 'Depends only on [[mindweave-domain]].' },
  { id: 'domain-crate', label: 'mindweave-domain', kind: 'note', cluster: 1, path: 'notes/domain-crate.md', updated: '2026-12-18', hash: '6b41c3', summary: 'Shared typed entities for all 11 v1 record types.', noteBody: 'Enforces invariant checks before persistence reaches [[SQLite WAL]].' },

  // Cluster 2: Cloud, Internships & Compliance
  { id: 'secureit', label: 'SecureIT', kind: 'experience', cluster: 2, path: 'experience/secureit.md', updated: '2026-08-29', hash: 'd9143c', summary: 'Software Engineering Intern — serverless FedRAMP AWS platform & React/Fastify workforce analytics.', noteBody: 'Built six [[AWS Lambda]] handlers, integrated [[Amazon Bedrock]], automated [[38 Templates]], and validated [[81K Records]].' },
  { id: 'abrb', label: 'ABRB Consulting', kind: 'experience', cluster: 2, path: 'experience/abrb.md', updated: '2026-06-28', hash: 'f3021a', summary: 'Software Engineering Intern — automated FastAPI CRM intake cutting qualification from a week to <1 hour.', noteBody: 'Backed by [[507 Tests]], [[JSON Recovery]], and Supabase across [[10K CRM Records]].' },
  { id: 'lambda', label: 'AWS Lambda', kind: 'skill', cluster: 2, path: 'skills/aws-lambda.md', updated: '2026-08-20', hash: '4490d1', summary: 'Six Node.js handlers exposing 19 API Gateway operations.', noteBody: 'Isolated sync, export, AI, versioning, and auth concerns for [[SecureIT]].' },
  { id: 'bedrock', label: 'Amazon Bedrock', kind: 'skill', cluster: 2, path: 'skills/bedrock.md', updated: '2026-08-19', hash: '82a7c0', summary: 'Claude workflows for SSP drafting, gap extraction, and executive analysis.', noteBody: 'Integrated across five advisory workflows inside [[SecureIT]].' },
  { id: 'fedramp', label: 'FedRAMP', kind: 'note', cluster: 2, path: 'notes/fedramp.md', updated: '2026-08-11', hash: '1f29e3', summary: 'Compliance boundary rules shaping locked DOCX/XLSX template exports.', noteBody: 'Enabled [[38 Templates]] automation across 324 placeholders.' },
  { id: 'templates38', label: '38 Templates', kind: 'evidence', cluster: 2, path: 'evidence/38-templates.md', updated: '2026-08-26', hash: '551e8d', summary: 'Automated advisory deliverables saving an estimated 16–24 hours a week for a 7–8 person team.', noteBody: 'Built directly for [[SecureIT]] compliance analysts.' },
  { id: 'rec81k', label: '81K Records', kind: 'evidence', cluster: 2, path: 'evidence/81k-records.md', updated: '2026-08-27', hash: 'b803f4', summary: 'Validated 40 workforce & financial calculations across 225 people and 535 projects.', noteBody: 'Cut report preparation time by an estimated 85% at [[SecureIT]].' },
  { id: 'crm10k', label: '10K CRM Records', kind: 'evidence', cluster: 2, path: 'evidence/10k-crm.md', updated: '2026-06-25', hash: 'e749a2', summary: 'Structured leads extracted from emails, transcripts, and notes.', noteBody: 'Saves an estimated 20–30 hours a week of manual triage at [[ABRB Consulting]].' },
  { id: 'tests507', label: '507 Tests', kind: 'evidence', cluster: 2, path: 'evidence/507-tests.md', updated: '2026-06-27', hash: 'c91f0b', summary: 'Automated suite protecting extraction, deduplication, and prompt evaluation.', noteBody: 'Core reliability barrier for [[ABRB Consulting]].' },
  { id: 'jsonrec', label: 'JSON Recovery', kind: 'note', cluster: 2, path: 'notes/json-recovery.md', updated: '2026-12-08', hash: '39a4d6', summary: 'Deterministic repair & fallback when LLM outputs break strict schemas.', noteBody: 'Reused in both [[ABRB Consulting]] and [[Tacitus]].' },
  { id: 'fastify', label: 'React · Fastify', kind: 'skill', cluster: 2, path: 'skills/fastify.md', updated: '2026-08-24', hash: '62d11e', summary: 'Workforce intelligence API integrating 6 Ruddr API families.', noteBody: 'Normalized 8 upstream sources into [[81K Records]].' },
  { id: 'mongodb', label: 'MongoDB', kind: 'skill', cluster: 2, path: 'skills/mongodb.md', updated: '2026-12-09', hash: '8a11f2', summary: 'Document store for claims, outlets, and session persistence in Tacitus.', noteBody: 'Supports WebAuthn credential storage alongside [[WebAuthn]].' },
  { id: 'webauthn', label: 'WebAuthn', kind: 'skill', cluster: 2, path: 'skills/webauthn.md', updated: '2026-12-09', hash: '42e7b9', summary: 'Passkey / biometric authentication routes in Tacitus.', noteBody: 'Built beside [[Gemini API]] fact-check controllers.' },
  { id: 'gemini', label: 'Gemini API', kind: 'skill', cluster: 2, path: 'skills/gemini.md', updated: '2026-12-09', hash: '91d3a4', summary: 'Structured claim extraction and contradiction synthesis.', noteBody: 'Guarded by [[JSON Recovery]] so bad responses never trigger 500s.' },

  // Cluster 3: Spatial, Edge Hardware & Sensors
  { id: 'postgis', label: 'PostGIS', kind: 'skill', cluster: 3, path: 'skills/postgis.md', updated: '2026-12-22', hash: '2f81b3', summary: 'Spatial indexing (GiST) and ST_Intersects predicates for SignalWake.', noteBody: 'Backs [[phase4-v1]] geometry correlation across [[BTS Ports]] and [[FRA Rail]].' },
  { id: 'phase4', label: 'phase4-v1', kind: 'note', cluster: 3, path: 'notes/phase4-scoring.md', updated: '2026-12-21', hash: '77c90e', summary: 'Transparent exposure formula: 0.50·sev + 0.35·spatial + 0.15·hops.', noteBody: 'Every score is explained by its three weighted terms.' },
  { id: 'ports', label: 'BTS Ports', kind: 'note', cluster: 3, path: 'notes/bts-ports.md', updated: '2026-12-19', hash: '31b4f8', summary: 'Reference port geometry imported separately from live hazard feeds.', noteBody: 'Linked to [[FRA Rail]] via ADJACENT_TO (≤25 km).' },
  { id: 'rail', label: 'FRA Rail', kind: 'note', cluster: 3, path: 'notes/fra-rail.md', updated: '2026-12-19', hash: '64f8a0', summary: 'Reference corridor topology using 100 m endpoint snapping.', noteBody: 'Enables 2-hop graph exposure checks inside [[SignalWake]].' },
  { id: 'rpi', label: 'Raspberry Pi', kind: 'skill', cluster: 3, path: 'skills/raspberry-pi.md', updated: '2026-12-18', hash: 'e12c5d', summary: 'Edge Linux host for Seuranta RSSI collectors and Sinai local Ollama.', noteBody: 'Runs both [[Outage Buffering]] and offline LAN web hosting.' },
  { id: 'arduino', label: 'Arduino', kind: 'skill', cluster: 3, path: 'skills/arduino.md', updated: '2026-12-03', hash: '59a01f', summary: 'USB serial analog bridge for Sinai Grove Light sensor.', noteBody: 'Streams CSV/JSON frames at 9600 baud into FastAPI on [[Raspberry Pi]].' },
  { id: 'ollama', label: 'Ollama', kind: 'skill', cluster: 3, path: 'skills/ollama.md', updated: '2026-12-23', hash: 'b29d44', summary: 'Loopback local LLM runtime powering Sinai and optional MindWeave proposals.', noteBody: 'Offline proposals require explicit human approval before touching [[MindWeave]] records.' },
  { id: 'buffer', label: 'Outage Buffering', kind: 'note', cluster: 3, path: 'notes/outage-buffer.md', updated: '2026-12-17', hash: '0a77e1', summary: 'Edge SQLite queue preserving RSSI observations across Wi-Fi drops.', noteBody: 'Mirrors durability practices from [[SQLite WAL]].' },
  { id: 'spa06', label: 'SPA06-003', kind: 'note', cluster: 3, path: 'notes/spa06.md', updated: '2026-12-02', hash: '8f13c9', summary: 'I²C temperature & barometric pressure sensor at 0x77.', noteBody: 'Feeds 12-hour pressure trend warnings in [[Sinai]].' },
  { id: 'veml', label: 'VEML6070', kind: 'note', cluster: 3, path: 'notes/veml6070.md', updated: '2026-12-02', hash: '24b6e0', summary: 'I²C UV index sensor flagging midday seedling stress.', noteBody: 'Combined with [[SPA06-003]] inside [[Sinai]] crop scoring.' },
  { id: 'ccs811', label: 'CCS811', kind: 'note', cluster: 3, path: 'notes/ccs811.md', updated: '2026-12-02', hash: '71f8a2', summary: 'eCO₂ and TVOC air-quality sensor feeding Sinai context.', noteBody: 'Read over I²C beside [[SPA06-003]] in [[Sinai]].' },
  { id: 'fastapi', label: 'FastAPI', kind: 'skill', cluster: 3, path: 'skills/fastapi.md', updated: '2026-12-23', hash: 'aa43d8', summary: 'Async Python API layer used across SignalWake, Seuranta, Sinai, and ABRB.', noteBody: 'Pydantic schemas enforce validation boundaries before storage.' },

  // Cluster 4: GMU Research & Coursework
  { id: 'wittlab', label: 'GMU WittLab', kind: 'experience', cluster: 4, path: 'research/wittlab.md', updated: '2026-12-23', hash: 'c52a09', summary: 'Research Software Engineer (Undergraduate) — 2,300+ archival records & FastAPI dashboard.', noteBody: 'Combined [[SQLite FTS5]] with FastAPI + React/TS, hitting [[p95 ≤3s]] and [[30% Faster]].' },
  { id: 'rec2300', label: '2.3K Records', kind: 'evidence', cluster: 4, path: 'evidence/wittlab-2300.md', updated: '2026-12-22', hash: '8d19b4', summary: '2,000+ articles and 300+ public & archival records with preserved source lineage.', noteBody: '95%+ source-traceable completion across [[GMU WittLab]] evaluation.' },
  { id: 'p95', label: 'p95 ≤3s', kind: 'evidence', cluster: 4, path: 'evidence/search-p95.md', updated: '2026-12-22', hash: '4c72e6', summary: 'Full-corpus search benchmark, run beside 40 matched research tasks.', noteBody: 'Validated directly with five research collaborators.' },
  { id: 'faster30', label: '30% Faster', kind: 'evidence', cluster: 4, path: 'evidence/task-time.md', updated: '2026-12-22', hash: 'e61a39', summary: 'Median task completion time reduction versus prior manual workflow.', noteBody: 'Measured at [[GMU WittLab]] using source-linked JSON/XLSX exports.' },
  { id: 'sysprog', label: 'Systems Programming', kind: 'class', cluster: 4, path: 'classes/cs262-systems.md', updated: '2026-12-12', hash: '1b8f55', summary: 'GMU coursework in C, memory layout, POSIX I/O, and reliability.', noteBody: 'Inspired crash-safe design across [[MindWeave]] and [[SQLite WAL]].' },
  { id: 'dsa', label: 'Data Structures', kind: 'class', cluster: 4, path: 'classes/cs310-dsa.md', updated: '2026-12-12', hash: '29c0a1', summary: 'Trees, graphs, hashing, and complexity analysis in Java.', noteBody: 'Direct foundation for BFS shortest paths and Tarjan articulation points in [[SignalWake]].' },
  { id: 'linalg', label: 'Linear Algebra', kind: 'class', cluster: 4, path: 'classes/math203-linalg.md', updated: '2026-12-12', hash: '78d4b2', summary: 'Vector spaces, projections, and numerical stability.', noteBody: 'Supports RSSI signal smoothing in [[Seuranta]].' },
  { id: 'discrete', label: 'Discrete Math', kind: 'class', cluster: 4, path: 'classes/math125-discrete.md', updated: '2026-12-12', hash: '93a1f7', summary: 'Logic, graph theory, relations, and formal proofs.', noteBody: 'Shapes deterministic derivation edges inside [[SignalWake]].' },
];

export const MW_INITIAL_LINKS: MwGraphLink[] = [
  // MindWeave cluster
  { source: 'mindweave', target: 'rust', label: 'BUILT_WITH' },
  { source: 'mindweave', target: 'tauri', label: 'IPC_BRIDGE' },
  { source: 'mindweave', target: 'wal', label: 'PERSISTENCE' },
  { source: 'mindweave', target: 'fts5', label: 'SEARCH' },
  { source: 'mindweave', target: 'cytoscape', label: 'RENDERS' },
  { source: 'mindweave', target: 'ollama', label: 'OPTIONAL_AI' },
  { source: 'mindweave', target: 'property-tests', label: 'EVIDENCES' },
  { source: 'mindweave', target: 'frontend-tests', label: 'EVIDENCES' },
  { source: 'mindweave', target: 'argon2', label: 'APP_LOCK' },
  { source: 'mindweave', target: 'vault', label: 'ATTACHMENTS' },
  { source: 'rust', target: 'workspace', label: 'STRUCTURE' },
  { source: 'workspace', target: 'store-crate', label: 'CRATE' },
  { source: 'workspace', target: 'domain-crate', label: 'CRATE' },
  { source: 'store-crate', target: 'domain-crate', label: 'DEPENDS_ON' },
  { source: 'store-crate', target: 'wal', label: 'USES' },
  { source: 'store-crate', target: 'fts5', label: 'INDEXES' },
  { source: 'wal', target: 'manifest', label: 'VERIFIED_BY' },
  { source: 'manifest', target: 'property-tests', label: 'TESTED_BY' },
  { source: 'vault', target: 'wal', label: 'HASH_REF' },
  { source: 'mindweave', target: 'sysprog', label: 'STARTED_IN' },

  // Cloud / Internships cluster
  { source: 'secureit', target: 'lambda', label: 'USES' },
  { source: 'secureit', target: 'bedrock', label: 'USES' },
  { source: 'secureit', target: 'fedramp', label: 'DOMAIN' },
  { source: 'secureit', target: 'templates38', label: 'SHIPPED' },
  { source: 'secureit', target: 'rec81k', label: 'VALIDATED' },
  { source: 'secureit', target: 'fastify', label: 'API_STACK' },
  { source: 'fedramp', target: 'templates38', label: 'GOVERNS' },
  { source: 'fastify', target: 'rec81k', label: 'AGGREGATES' },
  { source: 'abrb', target: 'fastapi', label: 'API_STACK' },
  { source: 'abrb', target: 'crm10k', label: 'PROCESSED' },
  { source: 'abrb', target: 'tests507', label: 'PROTECTED_BY' },
  { source: 'abrb', target: 'jsonrec', label: 'RELIABILITY' },
  { source: 'tacitus', target: 'mongodb', label: 'STORE' },
  { source: 'tacitus', target: 'webauthn', label: 'AUTH' },
  { source: 'tacitus', target: 'gemini', label: 'EXTRACTION' },
  { source: 'tacitus', target: 'jsonrec', label: 'FALLBACK' },
  { source: 'abrb', target: 'secureit', label: 'PRIOR_ROLE' },

  // Spatial & Edge Hardware cluster
  { source: 'signalwake', target: 'fastapi', label: 'API_STACK' },
  { source: 'signalwake', target: 'postgis', label: 'SPATIAL_DB' },
  { source: 'signalwake', target: 'phase4', label: 'SCORING' },
  { source: 'signalwake', target: 'ports', label: 'REF_LAYER' },
  { source: 'signalwake', target: 'rail', label: 'REF_LAYER' },
  { source: 'postgis', target: 'ports', label: 'INDEXES' },
  { source: 'postgis', target: 'rail', label: 'INDEXES' },
  { source: 'phase4', target: 'dsa', label: 'BFS_TARJAN' },
  { source: 'ports', target: 'rail', label: 'ADJACENT_TO' },
  { source: 'seuranta', target: 'rpi', label: 'EDGE_NODE' },
  { source: 'seuranta', target: 'fastapi', label: 'API_STACK' },
  { source: 'seuranta', target: 'buffer', label: 'RESILIENCE' },
  { source: 'seuranta', target: 'linalg', label: 'SMOOTHING' },
  { source: 'sinai', target: 'rpi', label: 'HOST' },
  { source: 'sinai', target: 'arduino', label: 'SERIAL_A0' },
  { source: 'sinai', target: 'ollama', label: 'LOCAL_LLM' },
  { source: 'sinai', target: 'fastapi', label: 'LAN_API' },
  { source: 'sinai', target: 'spa06', label: 'I2C_0x77' },
  { source: 'sinai', target: 'veml', label: 'I2C_UV' },
  { source: 'sinai', target: 'ccs811', label: 'I2C_AIR' },

  // Research & Coursework cluster
  { source: 'wittlab', target: 'fts5', label: 'SEARCH' },
  { source: 'wittlab', target: 'fastapi', label: 'API_STACK' },
  { source: 'wittlab', target: 'rec2300', label: 'INDEXED' },
  { source: 'wittlab', target: 'p95', label: 'BENCHMARK' },
  { source: 'wittlab', target: 'faster30', label: 'EVAL' },
  { source: 'rec2300', target: 'p95', label: 'MEASURED_ON' },
  { source: 'p95', target: 'faster30', label: 'ENABLED' },
  { source: 'dsa', target: 'discrete', label: 'PREREQ' },
  { source: 'sysprog', target: 'wal', label: 'CONCEPT' },
  { source: 'discrete', target: 'phase4', label: 'GRAPH_THEORY' },
  { source: 'signalwake', target: 'seuranta', label: 'REALTIME' },
  { source: 'mindweave', target: 'wittlab', label: 'PROVENANCE' },
];
