// Original icons, animal avatars and concept pictures.
const PATHS = {
  pause: 'M7 4h3.500v16H7zm6.500 0H17v16h-3.500z',
  play: 'M7 4l13 8-13 8z',
  hands: 'M12 3a4 4 0 0 1 4 4v4a4 4 0 0 1-8 0V7a4 4 0 0 1 4-4zm-9 5h2.500v6H3zm15.500 0H21v6h-2.500zM6 19h12v2.500H6z',
  handsOff: 'M3 4.800 4.800 3 21 19.200 19.200 21l-4.600-4.600A4 4 0 0 1 8 13v-3.200zM8.500 5.500A4 4 0 0 1 16 7v4.500zM6 19h9v2.500H6z',
  mic: 'M12 15a4 4 0 0 0 4-4V6a4 4 0 0 0-8 0v5a4 4 0 0 0 4 4zm-7-4a1.3 1.3 0 0 1 2.600 0 4.400 4.400 0 0 0 8.800 0 1.300 1.300 0 0 1 2.600 0 7 7 0 0 1-5.700 6.900V21h2a1.200 1.200 0 0 1 0 2.400H9.400a1.200 1.200 0 0 1 0-2.400h1.300v-3.100A7 7 0 0 1 5 11z',
  stop: 'M7 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z',
  home: 'M12 3 2 11.5h3V21h5v-6h4v6h5v-9.500h3z',
  replay: 'M12 5V1.500L6.500 6 12 10.500V7a5.500 5.500 0 1 1-5.500 5.500H4A8 8 0 1 0 12 5z',
  sound: 'M4 9v6h4l5 5V4L8 9zm12.500 3A4.500 4.500 0 0 0 14 8v8a4.500 4.500 0 0 0 2.500-4zM14 2.800v2.300a7 7 0 0 1 0 13.800v2.300a9.300 9.300 0 0 0 0-18.400z',
  muted: 'M4 9v6h4l5 5V4L8 9zm12 .3 1.700-1.700 2.300 2.300 2.300-2.300L24 9.300 21.700 12l2.300 2.700-1.700 1.700-2.300-2.300-2.300 2.300-1.700-1.700 2.300-2.700z',
  flame: 'M13 2c1 4 6 6 6 12a7 7 0 0 1-14 0c0-3 1.500-5 3-6 0 2 1 3 2 3 2-2 1-6 3-9z',
  star: 'M12 1.800l3 6.500 7 .8-5.200 4.800 1.400 7-6.200-3.600-6.200 3.600 1.400-7L2 9.100l7-.8z',
  bell: 'M12 2a2 2 0 0 1 2 2c3 1 4 3.500 4 7v4l2 3H4l2-3v-4c0-3.500 1-6 4-7a2 2 0 0 1 2-2zm-2.500 18h5a2.500 2.500 0 0 1-5 0z',
  scroll: 'M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm2 5v2h8V7zm0 4v2h8v-2zm0 4v2h5v-2z',
  check: 'M9.500 18.500 3 12l2.500-2.500 4 4 9-9L21 7z',
  cross: 'M6.500 4 12 9.500 17.500 4 20 6.500 14.500 12l5.500 5.500-2.500 2.500-5.500-5.500L6.500 20 4 17.500 9.500 12 4 6.500z',
  back: 'M11 4 3 12l8 8 2.500-2.500-3.700-3.700H21v-3.600H9.800l3.700-3.700z',
  adult: 'M12 2 4 5v6c0 5.500 3.500 9.500 8 11 4.500-1.500 8-5.500 8-11V5zm0 5a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5zm-4.500 10c.8-2.500 2.500-3.500 4.500-3.500s3.700 1 4.500 3.500a8 8 0 0 1-4.500 3 8 8 0 0 1-4.500-3z',
  swap: 'M7 4 2 9l5 5v-3.500h9v-3H7zm10 6v3.500H8v3h9V20l5-5z',
  keyboard: 'M3 5h18a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zm1 3v2h2V8zm4 0v2h2V8zm4 0v2h2V8zm4 0v2h2V8zM6 14v2h12v-2z',
  badge: 'M12 2a7 7 0 0 1 4 12.700V22l-4-2.500L8 22v-7.300A7 7 0 0 1 12 2zm0 3.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z',
  lock: 'M7 10V7a5 5 0 0 1 10 0v3h1.500v11h-13V10zm2.500 0h5V7a2.500 2.500 0 0 0-5 0z',
  gear: 'M10 2h4l.5 3 2 1 2.800-1.300 2 3.500-2.300 2v2l2.300 2-2 3.500-2.800-1.300-2 1-.5 3h-4l-.5-3-2-1-2.800 1.300-2-3.500 2.300-2v-2l-2.300-2 2-3.500L7.500 6l2-1zm2 6.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z',
};

export function Icon({ name, size = 28 }) {
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}

const eyes = (y = 46) => (
  <g fill="#1B263B">
    <circle cx="38" cy={y} r="5" />
    <circle cx="62" cy={y} r="5" />
    <circle cx="39.5" cy={y - 1.5} r="1.6" fill="#fff" />
    <circle cx="63.5" cy={y - 1.5} r="1.6" fill="#fff" />
  </g>
);
const smile = <path d="M40 66q10 9 20 0" stroke="#1B263B" strokeWidth="3.5" fill="none" strokeLinecap="round" />;

const ANIMALS = {
  tiger: (
    <>
      <path d="M18 34 20 10l20 12zM82 34 80 10 60 22z" fill="#f59a3c" />
      <circle cx="50" cy="52" r="36" fill="#f59a3c" />
      <path d="M50 17v14M36 20l4 11M64 20l-4 11M14 50h12M86 50H74" stroke="#1B263B" strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="50" cy="66" rx="20" ry="15" fill="#fff3e0" />
      <path d="M44 58h12l-6 6z" fill="#EF476F" />
      {eyes(45)}
      <path d="M42 70q8 6 16 0" stroke="#1B263B" strokeWidth="3" fill="none" />
    </>
  ),
  elephant: (
    <>
      <circle cx="18" cy="46" r="17" fill="#8aa6c1" />
      <circle cx="82" cy="46" r="17" fill="#8aa6c1" />
      <circle cx="50" cy="48" r="31" fill="#a9c4dc" />
      {eyes(42)}
      <path d="M50 52c0 14-2 26 12 30" stroke="#8aa6c1" strokeWidth="13" fill="none" strokeLinecap="round" />
    </>
  ),
  peacock: (
    <>
      {[-60, -30, 0, 30, 60].map((a) => (
        <g key={a} transform={`rotate(${a} 50 66)`}>
          <ellipse cx="50" cy="24" rx="12" ry="22" fill="#06D6A0" />
          <circle cx="50" cy="18" r="6" fill="#3a56c9" />
        </g>
      ))}
      <circle cx="50" cy="62" r="25" fill="#2f7fd1" />
      {eyes(58)}
      <path d="M43 68h14l-7 10z" fill="#FFD166" />
    </>
  ),
  frog: (
    <>
      <circle cx="30" cy="28" r="16" fill="#5ec45a" />
      <circle cx="70" cy="28" r="16" fill="#5ec45a" />
      <ellipse cx="50" cy="58" rx="39" ry="31" fill="#5ec45a" />
      <circle cx="30" cy="28" r="9" fill="#fff" />
      <circle cx="70" cy="28" r="9" fill="#fff" />
      <circle cx="31" cy="29" r="5" fill="#1B263B" />
      <circle cx="69" cy="29" r="5" fill="#1B263B" />
      <path d="M26 62q24 22 48 0" stroke="#1B263B" strokeWidth="4" fill="none" strokeLinecap="round" />
    </>
  ),
  monkey: (
    <>
      <circle cx="17" cy="50" r="15" fill="#9c6a45" />
      <circle cx="83" cy="50" r="15" fill="#9c6a45" />
      <circle cx="50" cy="50" r="34" fill="#9c6a45" />
      <path d="M50 38c10-14 30-4 24 14 6 20-12 30-24 30S20 72 26 52C20 34 40 24 50 38z" fill="#f4cfa6" />
      {eyes(49)}
      {smile}
    </>
  ),
  rabbit: (
    <>
      <ellipse cx="36" cy="22" rx="10" ry="23" fill="#e9e4f5" />
      <ellipse cx="64" cy="22" rx="10" ry="23" fill="#e9e4f5" />
      <ellipse cx="36" cy="22" rx="4" ry="15" fill="#ff9fb4" />
      <ellipse cx="64" cy="22" rx="4" ry="15" fill="#ff9fb4" />
      <circle cx="50" cy="60" r="29" fill="#e9e4f5" />
      {eyes(54)}
      <path d="M45 63h10l-5 5z" fill="#EF476F" />
      {smile}
    </>
  ),
};

export function Avatar({ name, size = 72 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      {ANIMALS[name] || ANIMALS.tiger}
    </svg>
  );
}

const PICTURES = {
  leaves: (
    <>
      <path d="M12 52C12 24 34 8 56 8c2 28-16 48-44 44z" fill="#06D6A0" />
      <path d="M10 56 44 22M26 40l1-13M34 32l13-1" stroke="#0a7f60" strokeWidth="3.500" fill="none" strokeLinecap="round" />
    </>
  ),
  evaporation: (
    <>
      <path d="M4 14h56" stroke="#8d6e63" strokeWidth="4" strokeLinecap="round" />
      <path d="M14 14h36l6 14-9 4v22H17V32l-9-4z" fill="#4CC9F0" />
      <path d="M24 38q-6 6 0 12M38 38q-6 6 0 12" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
    </>
  ),
  friction: (
    <>
      <ellipse cx="40" cy="30" rx="18" ry="18" fill="#FFD166" stroke="#d99a1e" strokeWidth="4" />
      <path d="M40 22v16" stroke="#d99a1e" strokeWidth="4" strokeLinecap="round" />
      <path d="M4 24h12M2 34h14M6 44h10" stroke="#4CC9F0" strokeWidth="3.500" strokeLinecap="round" />
      <path d="m6 56 6-5 6 5 6-5 6 5 6-5 6 5 6-5 6 5 6-5" stroke="#EF476F" strokeWidth="3.500" fill="none" />
    </>
  ),
};

export function ConceptPicture({ concept, size = 48 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      {PICTURES[concept]}
    </svg>
  );
}

export function Bulb({ state }) {
  return (
    <svg viewBox="0 0 48 64" className={`bulb bulb-${state}`} data-state={state} aria-hidden="true">
      <circle className="bulb-halo" cx="24" cy="24" r="23" />
      <path className="bulb-glass" d="M24 6a17 17 0 0 1 10 31c-2 2-3 4-3 7H17c0-3-1-5-3-7A17 17 0 0 1 24 6z" />
      <path className="bulb-wire" d="M20 43V31c-8-10 1-13 4-5 3-8 12-5 4 5v12" fill="none" />
      <path d="M17 47h14M18 53h12M21 59h6" stroke="#8fa3b8" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}
