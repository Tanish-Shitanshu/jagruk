// Rohan, a curious visitor from another planet. Original artwork.
// mood: idle | talk | listen | think | confused | cheer | sleepy
export default function Rohan({ mood = 'idle', size = 'm' }) {
  const sleepy = mood === 'sleepy';
  const confused = mood === 'confused';
  return (
    <div className={`rohan rohan-${size} mood-${mood}`} role="img" aria-label={`Rohan ${mood}`} data-mood={mood}>
      <svg viewBox="0 0 200 220">
        <ellipse className="shadow" cx="100" cy="210" rx="56" ry="8" fill="#000" opacity=".25" />
        <g className="body">
          <g className="antenna">
            <path d="M100 52C98 34 112 30 112 18" stroke="#0a9a73" strokeWidth="6" fill="none" strokeLinecap="round" />
            <circle className="antenna-glow" cx="112" cy="15" r="18" fill="#FFD166" opacity=".35" />
            <circle cx="112" cy="15" r="9" fill="#FFD166" />
          </g>
          {/* feet and suit */}
          <ellipse cx="76" cy="200" rx="20" ry="11" fill="#7b5cd6" />
          <ellipse cx="124" cy="200" rx="20" ry="11" fill="#7b5cd6" />
          <path d="M60 150q40-20 80 0l6 36q-46 26-92 0z" fill="#8f6ff0" />
          <circle cx="100" cy="170" r="9" fill="#4CC9F0" />
          <path className="arm arm-l" d="M62 154q-28 8-30 34" stroke="#06D6A0" strokeWidth="14" fill="none" strokeLinecap="round" />
          <path className="arm arm-r" d="M138 154q28 8 30 34" stroke="#06D6A0" strokeWidth="14" fill="none" strokeLinecap="round" />
          {/* head */}
          <g className="head">
            <path d="M100 48c48 0 76 30 76 62 0 34-34 52-76 52s-76-18-76-52c0-32 28-62 76-62z" fill="#06D6A0" />
            <path d="M32 84q-22-14-24 8t22 22z M168 84q22-14 24 8t-22 22z" fill="#05b98a" />
            <ellipse cx="60" cy="124" rx="11" ry="7" fill="#EF476F" opacity=".45" />
            <ellipse cx="140" cy="124" rx="11" ry="7" fill="#EF476F" opacity=".45" />
            {sleepy ? (
              <g stroke="#1B263B" strokeWidth="6" fill="none" strokeLinecap="round">
                <path d="M56 100q16 12 32 0M112 100q16 12 32 0" />
              </g>
            ) : (
              <g className="eyes">
                <ellipse cx="72" cy="98" rx="21" ry={confused ? 25 : 23} fill="#fff" />
                <ellipse cx="128" cy="98" rx="21" ry={confused ? 17 : 23} fill="#fff" />
                <g className="pupils" fill="#1B263B">
                  <circle cx="75" cy="101" r="11" />
                  <circle cx="125" cy="101" r={confused ? 8 : 11} />
                  <circle cx="79" cy="96" r="4" fill="#fff" />
                  <circle cx="129" cy="96" r="3.5" fill="#fff" />
                </g>
              </g>
            )}
            {confused && <path d="M54 68q18-14 34-2M114 74q16-2 30 6" stroke="#046c51" strokeWidth="5" fill="none" strokeLinecap="round" />}
            {mood === 'talk' ? (
              <ellipse className="mouth-talk" cx="100" cy="137" rx="14" ry="11" fill="#1B263B" />
            ) : mood === 'cheer' ? (
              <path d="M78 128q22 36 44 0z" fill="#1B263B" />
            ) : confused ? (
              <path d="M84 140q8-9 16 0t16-2" stroke="#1B263B" strokeWidth="5" fill="none" strokeLinecap="round" />
            ) : sleepy ? (
              <circle cx="100" cy="138" r="7" fill="#1B263B" />
            ) : (
              <path d="M82 132q18 17 36 0" stroke="#1B263B" strokeWidth="5.5" fill="none" strokeLinecap="round" />
            )}
          </g>
          {mood === 'think' && <path className="scratch" d="M150 170q34-30 12-92" stroke="#06D6A0" strokeWidth="13" fill="none" strokeLinecap="round" />}
        </g>
        {sleepy && (
          <g className="zzz" fill="#fff" fontWeight="800">
            <text x="160" y="62" fontSize="26">z</text>
            <text x="176" y="40" fontSize="18">z</text>
          </g>
        )}
        {confused && <text className="qmark" x="22" y="52" fontSize="46" fontWeight="800" fill="#FFD166">?</text>}
      </svg>
    </div>
  );
}
