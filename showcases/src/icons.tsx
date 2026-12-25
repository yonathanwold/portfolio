interface IconProps {
  size?: number;
  className?: string;
}

export function IconLayers({ size = 15, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M9 2.5 15.5 6 9 9.5 2.5 6 9 2.5Z" />
      <path d="M2.5 9.5 9 13l6.5-3.5" />
      <path d="M2.5 12.5 9 16l6.5-3.5" />
    </svg>
  );
}

export function IconGraph({ size = 15, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="4" cy="9" r="2" />
      <circle cx="13.5" cy="4.5" r="2" />
      <circle cx="13.5" cy="13.5" r="2" />
      <path d="M5.8 8.1 11.7 5.4M5.8 9.9l5.9 2.7" />
    </svg>
  );
}

export function IconSearch({ size = 14, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="8" cy="8" r="5" />
      <path d="m12 12 3.5 3.5" />
    </svg>
  );
}

export function IconShield({ size = 14, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M9 2.2 14.5 4.4v4.1c0 3.7-2.4 6.2-5.5 7.3-3.1-1.1-5.5-3.6-5.5-7.3V4.4L9 2.2Z" />
      <path d="m6.7 9 1.6 1.6 3.1-3.3" />
    </svg>
  );
}

export function IconClock({ size = 14, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="9" cy="9" r="6.3" />
      <path d="M9 5.5v3.7l2.5 1.5" />
    </svg>
  );
}

export function IconCheck({ size = 14, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="m3.8 9.2 3.4 3.4 7-7.2" />
    </svg>
  );
}

export function IconAlert({ size = 14, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M9 2.8 15.6 14.5H2.4L9 2.8Z" />
      <path d="M9 7.2v3.3M9 12.6h.01" />
    </svg>
  );
}

export function IconLeaf({ size = 16, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M9 15.5V7.5" />
      <path d="M9 9.5C9 6 11.7 3.5 15.2 3.5c0 3.5-2.5 6-6.2 6Z" />
      <path d="M9 11.5C9 8.2 6.5 6 2.8 6c0 3.3 2.5 5.5 6.2 5.5Z" />
    </svg>
  );
}

export function IconSend({ size = 14, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M15.5 2.5 8.2 9.8" />
      <path d="m15.5 2.5-4.7 13-2.6-5.7-5.7-2.6 13-4.7Z" />
    </svg>
  );
}

export function IconPlay({ size = 13, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" className={className} aria-hidden="true">
      <path d="M4.2 2.8 13 8l-8.8 5.2V2.8Z" />
    </svg>
  );
}

export function IconPause({ size = 13, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" className={className} aria-hidden="true">
      <rect x="3.5" y="2.8" width="3.2" height="10.4" rx="0.6" />
      <rect x="9.3" y="2.8" width="3.2" height="10.4" rx="0.6" />
    </svg>
  );
}

export function IconRefresh({ size = 13, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M14.8 9A5.8 5.8 0 1 1 13 4.8L15 6.8" />
      <path d="M15 2.8v4h-4" />
    </svg>
  );
}

export function IconLock({ size = 13, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect x="3.5" y="8" width="11" height="7.5" rx="1.6" />
      <path d="M6 8V5.8a3 3 0 1 1 6 0V8" />
    </svg>
  );
}

export function IconFile({ size = 14, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M10.5 2.5H5a1.5 1.5 0 0 0-1.5 1.5v10A1.5 1.5 0 0 0 5 15.5h8a1.5 1.5 0 0 0 1.5-1.5V6.5l-4-4Z" />
      <path d="M10.5 2.5v4h4" />
    </svg>
  );
}

export function IconCheckSquare({ size = 14, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect x="2.8" y="2.8" width="12.4" height="12.4" rx="2" />
      <path d="m6 9.1 2.1 2.1 4.1-4.3" />
    </svg>
  );
}
