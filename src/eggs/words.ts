import type { RunEgg } from './stage';

/**
 * Words a visitor can type anywhere outside a text field. The comments in the hero code mention
 * every one of them. Those with `load` draw something, and their code is fetched when first used.
 */
export const EGGS = {
  light: {},
  sort: {},
  undo: {},
  scan: { load: () => import('./scan') },
  hire: {},
  company: {},
  life: { load: () => import('./life') },
  snake: { load: () => import('./snake') },
  seuranta: { load: () => import('./seuranta') },
  signalwake: { load: () => import('./signalwake') },
  mindweave: { load: () => import('./mindweave') },
  tacitus: { load: () => import('./tacitus') },
  sinai: { load: () => import('./sinai') },
  bricksmith: { load: () => import('./bricksmith') },
  '81000': { load: () => import('./dots') },
} satisfies Record<string, { load?: () => Promise<{ default: RunEgg }> }>;

export type EggId = keyof typeof EGGS;
export const EGG_COUNT = Object.keys(EGGS).length;

/** Typing one of these fills in the company in Contact. */
const COMPANIES = [
  'Adobe', 'Airbnb', 'Amazon', 'AMD', 'Anduril', 'Anthropic', 'Apple', 'Applied Intuition', 'BAE Systems', 'Bloomberg',
  'Boeing', 'Booz Allen', 'CACI', 'Capital One', 'Cisco', 'Citadel', 'Cloudflare', 'Coinbase', 'CrowdStrike', 'Databricks',
  'Datadog', 'Epirus', 'Figma', 'GDIT', 'General Dynamics', 'Google', 'Hadrian', 'IBM', 'Intel', 'Jane Street', 'L3Harris',
  'Leidos', 'Linear', 'Lockheed Martin', 'Meta', 'Microsoft', 'MITRE', 'Netflix', 'Northrop Grumman', 'Notion', 'Nvidia',
  'OpenAI', 'Oracle', 'Palantir', 'Palo Alto Networks', 'Perplexity', 'Plaid', 'Qualcomm', 'Ramp', 'Raytheon', 'Rippling',
  'Roblox', 'RTX', 'SAIC', 'Salesforce', 'Saronic', 'Scale AI', 'Shield AI', 'Skydio', 'Snowflake', 'SpaceX', 'Spotify',
  'Stripe', 'Tesla', 'Two Sigma', 'Uber', 'Vercel', 'xAI',
];

export interface Typed {
  id: EggId;
  company?: string;
}

const WORDS = new Map<string, Typed>([
  ...Object.keys(EGGS).filter((id) => id !== 'company').map((id) => [id, { id: id as EggId }] as const),
  ['↑↑↓↓←→←→ba', { id: 'snake' }],
  ...COMPANIES.map((company) => [company.toLowerCase(), { id: 'company', company }] as const),
]);
const LONGEST = Math.max(...[...WORDS.keys()].map((word) => word.length));

const ARROWS: Record<string, string> = { ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→' };

/** Reads keystrokes. `egg` is the word they just finished, and `partway` a space inside a longer name. */
export function wordReader() {
  let typed = '';
  return (key: string): { egg?: Typed; partway?: boolean } => {
    const letter = ARROWS[key] ?? (key.length === 1 ? key.toLowerCase() : '');
    if (!letter) return {};
    typed = (typed + letter).slice(-LONGEST);
    for (const [word, egg] of WORDS) {
      if (!typed.endsWith(word)) continue;
      typed = '';
      return { egg };
    }
    const partway =
      letter === ' ' &&
      [...WORDS.keys()].some((word) => [...word.matchAll(/ /g)].some(({ index }) => typed.endsWith(word.slice(0, index + 1))));
    return { partway };
  };
}
