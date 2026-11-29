// The night village behind every screen. Houses wake as the child teaches.
const STARS = Array.from({ length: 70 }, (_, i) => ({
  x: (i * 223 + 37) % 1600,
  y: (i * 131 + 19) % 460,
  r: 1.2 + (i % 4) * 0.6,
  delay: (i % 9) * 0.4,
}));
const FLIES = [[560, 760], [660, 700], [940, 730], [1040, 790], [330, 720], [1260, 690], [790, 820], [150, 780]];

export function House({ lit = false, wall = '#7d5a68', roof = '#a8435a', small = false }) {
  return (
    <g className={`house ${lit ? 'house-lit' : ''}`}>
      {lit && <ellipse className="glow" cx="60" cy="70" rx={small ? 80 : 96} ry="70" fill="url(#halo)" />}
      <path d="M14 52h92v56H14z" fill={lit ? '#f4b86a' : wall} />
      <path d="M2 56 60 8l58 48-6 7-52-42-52 42z" fill={lit ? '#EF476F' : roof} />
      <path d="M12 55 60 17l48 38z" fill={lit ? '#ff8c69' : roof} opacity=".85" />
      <path d="M49 108V80a11 11 0 0 1 22 0v28z" fill={lit ? '#7a3b2e' : '#2d2236'} />
      {[24, 80].map((x) => (
        <g key={x}>
          <rect x={x} y="68" width="17" height="17" rx="3" fill={lit ? '#FFF3B0' : '#2b2c45'} />
          <path d={`M${x + 8.5} 68v17M${x} 76.5h17`} stroke={lit ? '#e09a3c' : '#4a4b6b'} strokeWidth="2" />
        </g>
      ))}
      <path d="M6 108h108" stroke="#00000044" strokeWidth="6" strokeLinecap="round" />
    </g>
  );
}

export default function Scene({ litCount = 0, lit = [], dawn = false }) {
  return (
    <svg className={`scene ${dawn ? 'dawn' : ''}`} viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="night" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0d1530" />
          <stop offset=".55" stopColor="#1B263B" />
          <stop offset="1" stopColor="#3a3d6b" />
        </linearGradient>
        <linearGradient id="morning" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2b4a7e" />
          <stop offset=".55" stopColor="#8a6fa8" />
          <stop offset="1" stopColor="#ffb27a" />
        </linearGradient>
        <radialGradient id="halo">
          <stop offset="0" stopColor="#FFD166" stopOpacity=".75" />
          <stop offset="1" stopColor="#FFD166" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1600" height="1000" fill="url(#night)" />
      <rect className="morning" width="1600" height="1000" fill="url(#morning)" />
      <g className="sky-stars" fill="#fff">
        {STARS.map((s, i) => (
          <circle key={i} className={i % 3 ? '' : 'twinkle'} style={{ animationDelay: `${s.delay}s` }} cx={s.x} cy={s.y} r={s.r} opacity=".8" />
        ))}
      </g>
      <g className="moon">
        <circle cx="1080" cy="150" r="90" fill="url(#halo)" opacity=".5" />
        <circle cx="1080" cy="150" r="44" fill="#fdf0c4" />
        <circle cx="1100" cy="136" r="40" fill="#141d38" />
      </g>
      <g className="sun">
        <circle cx="800" cy="650" r="260" fill="url(#halo)" />
        <circle cx="800" cy="650" r="90" fill="#FFD166" />
      </g>
      <path d="M0 660C180 560 330 640 500 600s300-90 520-20 380-40 580 10v350H0z" fill="#28325a" />
      <path d="M0 760c220-90 420 20 620-30s330-70 560-10 300-20 420-10v290H0z" fill="#1f4a55" />

      {/* banyan tree */}
      <g transform="translate(150 520)">
        <path d="M95 330c6-80 2-140-18-175h60c-18 40-20 100-8 175z" fill="#4a332f" />
        {[40, 62, 150, 172].map((x) => (
          <path key={x} d={`M${x} 110q6 80-2 170`} stroke="#4a332f" strokeWidth="5" fill="none" />
        ))}
        {[[40, 90, 70], [110, 50, 88], [185, 95, 68], [110, 120, 80]].map(([x, y, r]) => (
          <circle key={x + y} cx={x} cy={y} r={r} fill="#14544a" />
        ))}
        <circle cx="86" cy="45" r="40" fill="#1b6b58" />
      </g>

      {/* hand pump */}
      <g transform="translate(1230 760)" stroke="#8fa3b8" strokeWidth="11" strokeLinecap="round" fill="none">
        <path d="M30 100V22M30 30h38v18M30 24 -4 4" />
        <path d="M10 102h42" stroke="#566a80" strokeWidth="16" />
        <path className="drip" d="M68 62v10" stroke="#4CC9F0" strokeWidth="7" />
      </g>

      {/* far houses: one cluster wakes for each lit lesson house */}
      {[[420, 668, 0.7], [1310, 650, 0.75], [60, 770, 0.8], [1450, 740, 0.9], [590, 712, 0.55], [1020, 690, 0.6]].map(([x, y, s], i) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
          <House small lit={i % 3 < litCount || lit.includes(i)} />
        </g>
      ))}
      {/* nearer homes frame the play area on wide screens */}
      {[[300, 665, 1.35, '#7d5a68', '#a8435a'], [1130, 640, 1.2, '#5a6aa0', '#3d5f99']].map(([x, y, s, wall, roof], i) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
          <House lit={i < litCount} wall={wall} roof={roof} />
        </g>
      ))}
      <path d="M0 880c260-60 520 10 800-20s540-30 800 20v120H0z" fill="#173b40" />
      {FLIES.map(([x, y], i) => (
        <circle key={x} className="firefly" style={{ animationDelay: `${i * 0.7}s` }} cx={x} cy={y} r="4.5" fill="#d9ff8f" />
      ))}
    </svg>
  );
}
