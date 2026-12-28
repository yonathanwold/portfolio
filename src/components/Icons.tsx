export function ArrowUpRightIcon() {
  return (
    <svg className="icon" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.45" aria-hidden="true">
      <path d="M3 11 11 3M5.2 3H11v5.8" strokeLinecap="square" />
    </svg>
  );
}

export function ArrowDownIcon() {
  return (
    <svg className="icon" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.45" aria-hidden="true">
      <path d="M7 2.2v8.8M3.3 7.3 7 11l3.7-3.7" strokeLinecap="square" />
    </svg>
  );
}

/** The text cursor that edits About and Education. Outlined so it reads over text of either color. */
export function IBeamIcon() {
  return (
    <svg width="16" height="32" viewBox="0 0 16 32" fill="none" aria-hidden="true">
      <path d="M4.5 2.5h7M8 2.5v27M4.5 29.5h7" stroke="var(--bg)" strokeWidth="4" strokeLinecap="square" />
      <path d="M4.5 2.5h7M8 2.5v27M4.5 29.5h7" stroke="var(--fg)" strokeWidth="1.65" strokeLinecap="square" />
    </svg>
  );
}
