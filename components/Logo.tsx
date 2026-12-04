// Keep Family CI: canonical Keep121 48×48 arch, Dawn accent and rounded wordmark.
export const KEEP = { indigo: '#23306B', ink: '#141A2E', dawn: '#F2A541', pasture: '#3E8E6E', mint: '#8FD3B6' };

export function LogoMark({ size = 30, tile = true }: { size?: number; tile?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" focusable="false" style={{ flexShrink: 0, display: 'block' }}>
      {tile && <rect width="48" height="48" rx="11" fill={KEEP.indigo} />}
      <path d="M12 40V22a12 12 0 0 1 24 0v18" fill="none" stroke={tile ? '#fff' : 'currentColor'} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M18 23h12a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-6l-5 4v-4h-1a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2z" fill="none" stroke={KEEP.dawn} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ size = 30, light = false }: { size?: number; light?: boolean }) {
  const wordHeight = size * 0.85;
  return (
    <span role="img" aria-label="KeepMentor" style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: light ? '#fff' : KEEP.indigo, whiteSpace: 'nowrap' }}>
      <LogoMark size={size} tile={false} />
      <svg width={wordHeight * 277 / 54} height={wordHeight} viewBox="-3 3 277 54" aria-hidden="true" focusable="false" style={{ display: 'block', flexShrink: 0 }}>
        <g fill="none" stroke="currentColor" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M0 8V40M19 8L3 25M8 20L20 40 M28 29H50A11 11 0 1 0 48 35.3 M56 29H78A11 11 0 1 0 76 35.3 M86 18V52" /><circle cx="97" cy="29" r="11" />
          <path d="M116 40V8l14 21 14-21v32 M151 29h22a11 11 0 1 0-2 6.3 M180 18v22m0-12c0-14 21-14 21 0v12 M209 12v20q0 8 9 8m-14-21h17 M250 29a11 11 0 1 1-22 0 11 11 0 1 1 22 0 M257 18v22m0-12q2-11 13-10" />
        </g>
      </svg>
    </span>
  );
}
