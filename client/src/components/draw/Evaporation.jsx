// Lesson: where does the water in a wet cloth go.
import { Arrow, Drop, Item, INK, Puff, Sun } from './parts.jsx';

/** A washing line with a cloth on it. The line sits at y = 108. */
function Washing({ dripping = false, sag = false }) {
  return (
    <g>
      <path d="M62 100v80M258 100v80" stroke="#8d6e63" strokeWidth="7" strokeLinecap="round" />
      <path d="M62 106q98 12 196 0" stroke="#5d4037" strokeWidth="3.5" fill="none" />
      <path d={sag ? 'M112 111h96q8 34 2 58q-24 14-50 6t-50-4q-6-26 2-60z' : 'M112 111h96l-3 55q-22 8-45 0t-45 0z'} fill="#2f9fd6" stroke="#176a96" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M130 120q-5 18 0 36M190 120q5 18 0 36" stroke="#8fdcf7" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M122 103v15M198 103v15" stroke="#ffd166" strokeWidth="7" strokeLinecap="round" />
      {dripping && [132, 162, 190].map((x, i) => <Drop key={x} x={x} y={sag ? 180 : 177} s={0.65} className="db-drip" delay={i * 0.45} />)}
    </g>
  );
}

const Ground = () => <path d="M26 182h268" stroke="#9c6a45" strokeWidth="6" strokeLinecap="round" />;

export function EvaporationItems({ items, fresh }) {
  const has = (n) => items.includes(n);
  const cloth = has('cloth');
  return (
    <g>
      {cloth && <Item name="cloth" fresh={fresh}><Ground /><Washing dripping={!has('vapour')} /></Item>}
      {has('heat') && (
        <Item name="heat" fresh={fresh}>
          <Sun x={50} y={50} />
          {cloth && (
            <g stroke="#f4831e" strokeWidth="4.5" fill="none" strokeLinecap="round">
              <path className="db-flow" d="M82 62q14-4 14 10t16 12t14 16" strokeDasharray="11 9" />
              <path className="db-flow" d="M68 82q10 4 8 16t16 20t10 14" strokeDasharray="11 9" />
            </g>
          )}
        </Item>
      )}
      {has('vapour') && (
        <Item name="vapour" fresh={fresh}>
          {!cloth && <Drop x={160} y={145} s={2.4} />}
          <Puff x={130} y={cloth ? 90 : 104} className="db-steam" />
          <Puff x={170} y={cloth ? 84 : 95} s={1.1} className="db-steam" delay={0.8} />
          <Puff x={202} y={cloth ? 94 : 108} s={0.8} className="db-steam" delay={1.5} />
        </Item>
      )}
      {has('rise') && (
        <Item name="rise" fresh={fresh}>
          <Puff x={118} y={46} s={0.7} className="db-steam" delay={0.4} />
          <Puff x={166} y={31} s={0.85} className="db-steam" delay={1.2} />
          <Puff x={218} y={50} s={0.6} className="db-steam" delay={2} />
          <g className="db-lift">
            <Arrow x1={142} y1={68} x2={140} y2={36} color="#1d7fae" width={5} />
            <Arrow x1={194} y1={68} x2={198} y2={36} color="#1d7fae" width={5} />
          </g>
        </Item>
      )}
      {has('wind') && (
        <Item name="wind" fresh={fresh}>
          <g stroke="#4f9d9a" strokeWidth="5" fill="none" strokeLinecap="round">
            <path className="db-gust" d="M232 74h46c16 0 14-20 0-16" />
            <path className="db-gust" d="M226 96h66c16 2 12 22-2 15" />
            <path className="db-gust" d="M24 132h46c15 0 13-19 0-15M30 154h56" />
            <path className="db-gust" d="M236 138h52" />
          </g>
        </Item>
      )}
    </g>
  );
}

export const EVAPORATION_WRONG = {
  // The water simply vanishes: where did it go?
  EM1: () => (
    <g>
      <Drop x={64} y={106} s={3} />
      <Arrow x1={96} y1={108} x2={124} y2={108} color={INK} width={5} />
      <g transform="translate(166 108)">
        <g className="db-glow">
          <path d="M0-38l9 20 22-10-8 22 20 10-22 8 6 23-20-12-12 19-5-23-24 4 17-17-17-16 24 1z" fill="#e7ecf5" stroke="#8c9bb8" strokeWidth="3" strokeLinejoin="round" />
        </g>
      </g>
      <Arrow x1={208} y1={108} x2={230} y2={108} color={INK} width={5} />
      <circle cx="267" cy="108" r="30" fill="none" stroke="#8c9bb8" strokeWidth="4" strokeDasharray="8 8" />
      <text x="267" y="121" textAnchor="middle" fontSize="38" fontWeight="800" fill="#8c9bb8">?</text>
    </g>
  ),
  // The water hides inside the cloth, so the cloth stays soggy.
  EM2: () => (
    <g>
      <Ground />
      <g transform="translate(160 180) scale(1.1) translate(-160 -180)"><Washing sag dripping /></g>
      {[[136, 128], [180, 123], [157, 153]].map(([x, y], i) => (
        <g key={x}>
          <Drop x={x} y={y} s={1.35} className="db-bob" delay={i * 0.4} fill="#bfeaff" />
          <circle cx={x - 3.5} cy={y + 2} r="2" fill={INK} />
          <circle cx={x + 4} cy={y + 2} r="2" fill={INK} />
        </g>
      ))}
    </g>
  ),
  // The sun drinks the water through a straw.
  EM3: () => (
    <g>
      <Ground />
      <Washing />
      <path d="M72 66L142 138" stroke="#7b5cd6" strokeWidth="10" strokeLinecap="round" />
      <path d="M72 66L142 138" stroke="#fff" strokeWidth="3" strokeDasharray="8 12" className="db-flow" />
      <Sun x={56} y={50} r={26} face />
      <ellipse cx="68" cy="62" rx="7" ry="6" fill={INK} />
      <Drop x={98} y={92} s={0.75} className="db-bob" />
      <Drop x={118} y={113} s={0.75} className="db-bob" delay={0.5} />
    </g>
  ),
  // In the shade it stays wet: only sunshine is allowed to dry it.
  EM4: () => (
    <g>
      <path d="M92 74h150l16 108H76z" fill="#a9afc6" />
      <Ground />
      <Washing dripping />
      <path d="M80 80q82-52 168 0q-22-12-42 0q-20-12-42 0q-22-12-42 0q-20-12-42 0z" fill="#7b5cd6" stroke="#4c3699" strokeWidth="3.5" strokeLinejoin="round" />
      <g transform="translate(40 52)">
        <circle r="28" fill="#fff" stroke="#048a66" strokeWidth="5" />
        <g transform="scale(.62)"><Sun x={0} y={0} r={18} /></g>
      </g>
      <path d="M40 82v98" stroke="#048a66" strokeWidth="6" strokeLinecap="round" />
    </g>
  ),
  // Cold makes it dry: the cloth just stays frozen and dripping.
  EM5: () => (
    <g>
      <Ground />
      <Washing dripping />
      <path d="M112 111h96v9l-8 14-7-14-9 20-10-20-9 12-8-12-10 22-10-22-8 13-8-13-9 12z" fill="#eaf9ff" stroke="#6fb7d8" strokeWidth="2.5" strokeLinejoin="round" />
      {[[52, 52], [108, 76], [160, 42], [218, 74], [44, 130], [280, 128], [250, 48]].map(([x, y], i) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <g className="db-bob" style={{ animationDelay: `${i * 0.3}s` }}>
            <path d="M0-14v28M-12-7l24 14M-12 7l24-14M-4-12l4 4 4-4M-4 12l4-4 4 4" stroke="#3a9fcb" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          </g>
        </g>
      ))}
    </g>
  ),
  // A pot has to boil under the line.
  EM6: () => (
    <g>
      <Ground />
      <path d="M62 146v34M258 146v34" stroke="#8d6e63" strokeWidth="7" strokeLinecap="round" />
      <g transform="translate(0 -32)"><Washing /></g>
      <g transform="translate(160 150)">
        <path d="M-34-8h68v6q0 24-34 24T-34-2z" fill="#8c9bb8" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M-40-8h80" stroke={INK} strokeWidth="6" strokeLinecap="round" />
        <g className="db-flicker">
          <path d="M-24 32q-6-10 6-18q0 9 9 8q-2-8 9-12q-2 9 8 10q8-2 6-8q14 12 4 20z" fill="#ff8c42" stroke="#d9531e" strokeWidth="2" strokeLinejoin="round" />
        </g>
      </g>
      <Puff x={116} y={142} s={0.75} className="db-steam" />
      <Puff x={208} y={136} s={0.75} className="db-steam" delay={1} />
      <Puff x={160} y={36} s={0.85} className="db-steam" delay={1.6} />
    </g>
  ),
  // All the water drips down into the ground, yet the cloth is still damp.
  EM7: () => (
    <g>
      <path d="M72 104v52M248 104v52" stroke="#8d6e63" strokeWidth="6" strokeLinecap="round" />
      <g transform="translate(160 40) scale(.9) translate(-160 -106)"><Washing sag /></g>
      <rect x="18" y="150" width="284" height="32" rx="10" fill="#b98259" />
      <ellipse cx="160" cy="153" rx="66" ry="8" fill="#4cc9f0" stroke="#1d7fae" strokeWidth="2.5" />
      {[128, 160, 192].map((x, i) => <Drop key={x} x={x} y={122 + (i % 2) * 12} s={0.9} className="db-drip" delay={i * 0.45} />)}
      <Arrow x1={96} y1={104} x2={96} y2={142} color="#1d7fae" />
      <Arrow x1={224} y1={104} x2={224} y2={142} color="#1d7fae" />
      <Arrow x1={160} y1={158} x2={160} y2={180} color="#fff" width={5} />
    </g>
  ),
};
