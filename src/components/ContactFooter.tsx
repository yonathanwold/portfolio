import { useEffect, useRef, useState, type FormEvent } from 'react';
import { LETTER, SITE } from '../data/portfolio';
import { ArrowUpRightIcon } from './Icons';
import { SectionHeading } from './SectionHeading';

const LINKS = [
  { label: 'GitHub', href: SITE.github },
  { label: 'LinkedIn', href: SITE.linkedin },
  { label: 'Résumé', href: SITE.resumePath },
];

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older browsers and insecure origins
    const field = document.createElement('textarea');
    field.value = text;
    field.style.cssText = 'position:fixed;top:0;opacity:0';
    document.body.append(field);
    const previous = document.activeElement as HTMLElement | null;
    field.select();
    const ok = document.execCommand('copy');
    field.remove();
    previous?.focus({ preventScroll: true });
    return ok;
  }
}

interface BlankProps {
  label: string;
  hint: string;
  value: string;
  autoComplete?: string;
  onChange: (value: string) => void;
  /** The text it starts with, selected on focus so typing replaces it. */
  initial?: string;
}

/** An input that is as wide as its text, so it sits inside the sentence. */
function Blank({ label, hint, value, autoComplete = 'off', onChange, initial }: BlankProps) {
  return (
    <span className="blank" data-text={value || hint}>
      <input
        size={1}
        aria-label={label}
        placeholder={hint}
        value={value}
        autoComplete={autoComplete}
        enterKeyHint="send"
        onChange={(e) => onChange(e.target.value)}
        onFocus={({ currentTarget }) => {
          // After the click has placed its caret
          if (initial && value === initial) requestAnimationFrame(() => currentTarget.select());
        }}
      />
    </span>
  );
}

/** Leaves out whatever was left blank. */
function writeLetter(name: string, company: string, topic: string) {
  const who = name && company ? `I’m ${name} from ${company}. ` : name ? `I’m ${name}. ` : company ? `I’m writing from ${company}. ` : '';
  const why = topic ? `I’d like to talk about ${topic}.` : '';
  const subject = [topic.replace(/^an? /i, ''), company].filter(Boolean).join(', ') || 'Hello';
  const body = `Hi ${SITE.firstName},\n\n${who}${why}`.trim();
  return `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

interface ContactFooterProps {
  /** Set when a visitor types the name of a company. */
  askedCompany: { name: string };
  found: number;
  total: number;
  onScan: () => void;
}

export function ContactFooter({ askedCompany, found, total, onScan }: ContactFooterProps) {
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [topic, setTopic] = useState<string>(LETTER.topic);
  const timerRef = useRef(0);

  useEffect(() => {
    if (askedCompany.name) setCompany(askedCompany.name);
  }, [askedCompany]);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const copyEmail = async () => {
    if (!(await copyText(SITE.email))) {
      window.location.href = `mailto:${SITE.email}`;
      return;
    }
    setCopied(true);
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 2400);
  };

  const openInEmail = (e: FormEvent) => {
    e.preventDefault();
    window.location.href = writeLetter(name.trim(), company.trim(), topic.trim());
  };

  return (
    <footer id="contact" className="contact band--paper" aria-label="Contact">
      <div className="contact__grid">
        <div className="contact__me">
          <SectionHeading>Let’s talk.</SectionHeading>
          <p className="contact__email">
            <button type="button" className="link" onClick={copyEmail}>
              <span>{SITE.email}</span>
              <span className="contact__copy">{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </p>
          <ul className="contact__links">
            {LINKS.map(({ label, href }) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noopener noreferrer" className="link">
                  <span>{label}</span>
                  <ArrowUpRightIcon />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <form className="letter" onSubmit={openInEmail}>
          <p>Hi {SITE.firstName},</p>
          <p>
            I’m <Blank label="Your name" hint="your name" value={name} autoComplete="name" onChange={setName} /> from{' '}
            <Blank label="Your company" hint="your company" value={company} autoComplete="organization" onChange={setCompany} />
            . I’d like to talk about <Blank label="Topic" hint="a topic" value={topic} initial={LETTER.topic} onChange={setTopic} />.
          </p>
          <button type="submit" className="letter__send fill">
            Open in email
          </button>
        </form>
      </div>

      <p className="contact__end">
        <span>
          {SITE.fullName}, {new Date().getFullYear()}. {SITE.location}
        </span>
        <button type="button" className="contact__found link" onClick={onScan}>
          {found === 0
            ? `${total} easter eggs on this page. Start with the code behind my name.`
            : found === total
              ? `All ${total} easter eggs found. Mention it in your email.`
              : `${found} of ${total} easter eggs found`}
        </button>
      </p>
      <div className="sr-only" role="status">
        {copied ? 'Email address copied' : ''}
      </div>
    </footer>
  );
}
