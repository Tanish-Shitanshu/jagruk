// Lesson: how leaves make food.
import { Arrow, Drop, EmptyPlate, Item, INK, Sun } from './parts.jsx';

const LEAF = 'M0 0C8-44 62-62 108-48C98-2 46 24 0 0Z';
const VEINS = 'M4-2Q48-14 90-39M30-10l2-19M55-19l5-19M38-12l20 7M64-23l19 4';

/** A single leaf growing from (x, y) towards the upper right. */
function Blade({ x, y, s = 1, r = 0, fill = '#06d6a0', line = '#0a7f60' }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <path d={LEAF} fill={fill} stroke={line} strokeWidth="3.5" strokeLinejoin="round" />
      <path d={VEINS} stroke={line} strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </g>
  );
}

function Plant() {
  return (
    <g>
      <path d="M82 178q58-22 116 0z" fill="#9c6a45" stroke="#6d4530" strokeWidth="3" strokeLinejoin="round" />
      <path d="M140 170q-6 8-22 12M140 170q8 8 24 12M140 170v14" stroke="#e8cfa8" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M140 170V112" stroke="#0a7f60" strokeWidth="15" strokeLinecap="round" />
      <path d="M140 170V112" stroke="#5fd3a8" strokeWidth="8" strokeLinecap="round" />
      <Blade x={136} y={150} s={0.46} r={-150} fill="#35c08f" />
      <Blade x={138} y={116} s={1.12} r={-3} />
    </g>
  );
}

const GRAINS = [[172, 91, 8], [196, 80, 9], [219, 71, 7], [193, 103, 6.5]];

function Food({ onLeaf }) {
  return (
    <g transform={onLeaf ? undefined : 'translate(-30 14)'}>
      {GRAINS.map(([x, y, r], i) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${onLeaf ? 1 : 1.45})`}>
          <circle className="db-glow" style={{ animationDelay: `${i * 0.35}s` }} r={r + 6} fill="#ffe58a" opacity=".75" />
          <g>
            <circle r={r} fill="#ffc65c" stroke="#b9741a" strokeWidth="2.5" />
            <circle cx={-r * 0.3} cy={r * 0.1} r="1.5" fill="#8a4f0c" />
            <circle cx={r * 0.35} cy={-r * 0.3} r="1.3" fill="#8a4f0c" />
          </g>
        </g>
      ))}
    </g>
  );
}

export function LeavesItems({ items, fresh }) {
  const has = (n) => items.includes(n);
  const leaf = has('leaf');
  return (
    <g>
      {leaf && <Item name="leaf" fresh={fresh}><Plant /></Item>}
      {has('sun') && (
        <Item name="sun" fresh={fresh}>
          <Sun x={52} y={52} />
          {leaf && (
            <g stroke="#f4a11e" strokeWidth="5" strokeLinecap="round" fill="none">
              <path className="db-flow" d="M91 46Q130 38 173 66" strokeDasharray="11 9" />
              <path className="db-flow" d="M86 66Q112 76 151 91" strokeDasharray="11 9" />
              <path d="M180 71l-15-1M173 66l1-1 6 6-8 8M157 95l-15 2M157 95l-7-13" strokeWidth="4" />
            </g>
          )}
        </Item>
      )}
      {has('water') && (
        <Item name="water" fresh={fresh}>
          {leaf ? (
            <g>
              <Drop x={140} y={158} className="db-climb" fill="#a5e4fb" />
              <Drop x={140} y={133} className="db-climb" delay={0.8} fill="#a5e4fb" />
              <Drop x={106} y={166} />
              <Drop x={80} y={150} s={1.15} />
              <Arrow x1={162} y1={170} x2={162} y2={134} color="#1d7fae" width={5.5} />
            </g>
          ) : (
            <g>
              <Drop x={66} y={152} s={1.9} className="db-bob" />
              <Drop x={100} y={164} s={1.35} className="db-bob" delay={0.5} />
              <Drop x={97} y={129} s={1.1} className="db-bob" delay={1} />
            </g>
          )}
        </Item>
      )}
      {has('air') && (
        <Item name="air" fresh={fresh}>
          <g className="db-drift">
            <path d="M246 99q20-14 40-4t2 20M242 160q24 10 44-2c12-8 2-20-7-12" stroke="#7fb8d8" strokeWidth="4.5" fill="none" strokeLinecap="round" />
            <ellipse cx="268" cy="136" rx="30" ry="19" fill="#e3f4fd" stroke="#3a86ad" strokeWidth="3" />
            <text x="268" y="143" textAnchor="middle" fontSize="20" fontWeight="800" fill={INK}>CO₂</text>
          </g>
          {leaf && <Arrow x1={240} y1={124} x2={206} y2={102} color="#3a86ad" width={5} />}
        </Item>
      )}
      {has('food') && <Item name="food" fresh={fresh}><Food onLeaf={leaf} /></Item>}
    </g>
  );
}

/* ---- the child's mixed-up ideas, drawn faithfully; none of them feeds the plant ---- */

function Droopy({ x, y, fill = '#b9c46a', line = '#7d8a3a' }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0q-2-30 6-48q8-16 24-10" stroke={line} strokeWidth="8" fill="none" strokeLinecap="round" />
      <Blade x={28} y={-57} s={0.56} r={72} fill={fill} line={line} />
      <Blade x={2} y={-34} s={0.52} r={160} fill={fill} line={line} />
    </g>
  );
}

const Pot = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-36 0h72l-10 42h-52z" fill="#d9784a" stroke="#98482a" strokeWidth="3.5" strokeLinejoin="round" />
    <path d="M-42-6h84v10h-84z" fill="#e8895a" stroke="#98482a" strokeWidth="3.5" strokeLinejoin="round" />
  </g>
);

export const LEAVES_WRONG = {
  // Roots with mouths eating soil: the soil shrinks, the plant stays hungry.
  LM1: () => (
    <g>
      <Droopy x={124} y={84} />
      <path d="M58 84h140l-20 94H78z" fill="#f6d3bd" stroke="#98482a" strokeWidth="4" strokeLinejoin="round" />
      <path d="M64 102h128" stroke="#98482a" strokeWidth="3" strokeDasharray="7 7" />
      <path d="M70 140q30-16 56-2t60-4l-8 40H78z" fill="#9c6a45" />
      <path d="M124 86q-2 22-18 34M124 86q4 24 26 34" stroke="#c99a5b" strokeWidth="6" fill="none" strokeLinecap="round" />
      {[[102, 130], [154, 130]].map(([x, y], i) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <circle r="16" fill="#e8cfa8" stroke="#8a5f3c" strokeWidth="3" />
          <circle cx="-6" cy="-6" r="2.6" fill={INK} />
          <circle cx="6" cy="-6" r="2.6" fill={INK} />
          <g className="db-chomp" style={{ animationDelay: `${i * 0.2}s` }}><ellipse cy="5" rx="8" ry="6" fill={INK} /></g>
          <circle cx={i ? -20 : 20} cy="12" r="4" fill="#6d4530" />
          <circle cx={i ? -14 : 14} cy="22" r="3" fill="#6d4530" />
        </g>
      ))}
      <Arrow x1={218} y1={92} x2={218} y2={134} color="#8a5f3c" width={5} />
      <EmptyPlate x={254} y={164} />
    </g>
  ),
  // The leaf swallowing sunlight itself, as if light were the food.
  LM2: () => (
    <g>
      <Sun x={56} y={52} />
      <g transform="translate(158 154) scale(1.45) rotate(-8)">
        <path d={LEAF} fill="#06d6a0" stroke="#0a7f60" strokeWidth="2.5" />
        <g fill={INK}><circle cx="56" cy="-35" r="4" /><circle cx="76" cy="-38" r="4" /></g>
        <g className="db-chomp"><ellipse cx="46" cy="-12" rx="19" ry="14" fill={INK} /></g>
      </g>
      {[[96, 70], [130, 90], [168, 114]].map(([x, y], i) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <g className="db-bob" style={{ animationDelay: `${i * 0.4}s` }}>
            <circle r="11" fill="#ffd166" stroke="#f4a11e" strokeWidth="3" />
          </g>
        </g>
      ))}
      <Arrow x1={100} y1={104} x2={150} y2={136} color="#f4a11e" width={5} />
      <EmptyPlate x={68} y={160} />
    </g>
  ),
  // Oxygen going in: no food appears.
  LM3: () => (
    <g>
      <path d="M70 180q-4-40 20-62" stroke="#0a7f60" strokeWidth="10" fill="none" strokeLinecap="round" />
      <Blade x={86} y={124} s={1.25} />
      {[[262, 62, 21], [270, 112, 24], [238, 154, 20]].map(([x, y, r], i) => (
        <g key={y} transform={`translate(${x} ${y})`}>
          <g className="db-bob" style={{ animationDelay: `${i * 0.5}s` }}>
            <circle r={r} fill="#e3f4fd" stroke="#3a86ad" strokeWidth="3" />
            <text y="6" textAnchor="middle" fontSize="18" fontWeight="800" fill={INK}>O₂</text>
          </g>
        </g>
      ))}
      <Arrow x1={235} y1={68} x2={204} y2={78} color="#3a86ad" width={5} />
      <Arrow x1={241} y1={110} x2={198} y2={101} color="#3a86ad" width={5} />
      <EmptyPlate x={150} y={164} />
    </g>
  ),
  // Cooking at night under the moon or a lamp.
  LM4: () => (
    <g>
      <rect x="18" y="18" width="284" height="164" rx="12" fill="#2b3663" />
      <g fill="#fff"><circle cx="110" cy="36" r="2" /><circle cx="150" cy="60" r="2.5" /><circle cx="40" cy="104" r="2" /><circle cx="222" cy="34" r="2" /></g>
      <path d="M66 34a28 28 0 1 0 22 44a23 23 0 0 1-22-44z" fill="#fdf0c4" />
      <path d="M262 182V76q0-22-30-20" stroke="#aab6d3" strokeWidth="7" fill="none" strokeLinecap="round" />
      <path className="db-glow" d="M220 72l-34 54h72l-18-54z" fill="#ffe58a" opacity=".3" />
      <path d="M214 74q2-26 20-26t16 26z" fill="#ef9f47" stroke="#fff3c4" strokeWidth="3" strokeLinejoin="round" />
      <path d="M116 176q-4-30 14-50" stroke="#3f9c80" strokeWidth="9" fill="none" strokeLinecap="round" />
      <Blade x={126} y={132} s={0.98} fill="#2f9f80" line="#8fdcc2" />
      <EmptyPlate x={200} y={161} />
    </g>
  ),
  // A cooking pot among the roots: no fire, nothing cooks.
  LM5: () => (
    <g>
      <rect x="18" y="84" width="284" height="98" rx="10" fill="#b98259" />
      <path d="M18 86h284" stroke="#6d4530" strokeWidth="6" strokeLinecap="round" />
      <path d="M92 84V50" stroke="#0a7f60" strokeWidth="9" strokeLinecap="round" />
      <Blade x={92} y={64} s={0.72} />
      <Blade x={92} y={72} s={0.5} r={-130} />
      <path d="M92 86q-4 30-30 52M92 86q6 36 4 68M92 86q22 24 56 34M78 114l-30 4M118 106l4 30" stroke="#f0dcbc" strokeWidth="5" fill="none" strokeLinecap="round" />
      <g transform="translate(206 134)">
        <path d="M-40-8h80v14q0 28-40 28T-40 6z" fill="#8c9bb8" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M-44-10q44-24 88 0z" fill="#aab6d3" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
        <circle cy="-26" r="6" fill={INK} />
        <path d="M-52-1h12M40-1h12" stroke={INK} strokeWidth="6" strokeLinecap="round" />
        <path d="M-28 40l56-6M-28 34l56 6" stroke="#5b4a42" strokeWidth="6" strokeLinecap="round" />
        <text y="16" textAnchor="middle" fontSize="22" fontWeight="800" fill="#fff">...</text>
      </g>
    </g>
  ),
  // Making food in the dark, with the sun ruled out.
  LM6: () => (
    <g>
      <rect x="18" y="18" width="284" height="164" rx="12" fill="#3b4262" />
      <Sun x={70} y={64} r={20} />
      <circle cx="70" cy="64" r="41" fill="none" stroke="#fff" strokeWidth="5" />
      <path d="M41 35l58 58" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      <g transform="translate(162 134) scale(1.15) translate(-162 -134)">
        <Droopy x={152} y={134} fill="#8f9a6a" line="#c3cc98" />
        <Pot x={156} y={134} />
      </g>
      <EmptyPlate x={254} y={160} />
    </g>
  ),
  // Only water for a meal: the plant stays weak.
  LM7: () => (
    <g>
      <Droopy x={80} y={134} />
      <Pot x={84} y={134} />
      <ellipse cx="216" cy="164" rx="62" ry="15" fill="#e7ecf5" stroke="#8c9bb8" strokeWidth="3" />
      <path d="M190 86h52l-7 76h-38z" fill="#eef9ff" stroke="#3a86ad" strokeWidth="4" strokeLinejoin="round" />
      <path d="M194 110q11-7 22 0t22 0l-5 49h-34z" fill="#4cc9f0" />
      <path d="M270 120v44" stroke="#8c9bb8" strokeWidth="6" strokeLinecap="round" />
      <ellipse cx="270" cy="108" rx="9" ry="15" fill="#aab6d3" />
      <Arrow x1={180} y1={98} x2={140} y2={86} color="#1d7fae" width={5} />
    </g>
  ),
};
