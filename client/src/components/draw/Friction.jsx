// Lesson: why a sliding coin stops (friction). The coin slides to the right,
// so true friction points left, along the place where the two surfaces touch.
import { Arrow, Item, INK } from './parts.jsx';

const FRICTION = '#7b5cd6';

/** A flat coin resting on the line y; `x` is its centre. */
function Coin({ x, y, s = 1, face = null }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-28-14v5a28 10 0 0 0 56 0v-5z" fill="#d99a1e" stroke="#8a5b00" strokeWidth="3" strokeLinejoin="round" />
      <ellipse cy="-14" rx="28" ry="12" fill="#ffd166" stroke="#8a5b00" strokeWidth="3" />
      {face || <ellipse cy="-14" rx="16" ry="6" fill="none" stroke="#d99a1e" strokeWidth="2.5" />}
    </g>
  );
}

function Floor({ kind, y, h = 22 }) {
  if (kind === 'rough') {
    const n = 23;
    return (
      <g>
        <path d={`M22 ${y + 3}${Array.from({ length: n }, () => 'l6-5l6 5').join('')}V${y + h}H22z`} fill="#c9845c" stroke="#8a4b2c" strokeWidth="3" strokeLinejoin="round" />
        <path d={`M30 ${y + h - 7}H292`} stroke="#f3c9a8" strokeWidth="3" strokeDasharray="3 8" strokeLinecap="round" />
      </g>
    );
  }
  const tiles = kind === 'smooth';
  return (
    <g>
      <rect x="22" y={y} width="276" height={h} rx="4" fill={tiles ? '#bfe6f5' : '#d9c3a0'} stroke={tiles ? '#3a86ad' : '#8a6b45'} strokeWidth="3" />
      {tiles && <path d={`M68 ${y}v${h}M114 ${y}v${h}M160 ${y}v${h}M206 ${y}v${h}M252 ${y}v${h}`} stroke="#3a86ad" strokeWidth="2.5" />}
      {tiles && <path d={`M34 ${y + 6}h22M126 ${y + 6}h22M218 ${y + 6}h22`} stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />}
    </g>
  );
}

/** The mark left by a slide from x1 to x2, just above the floor. */
function Trail({ x1, x2, y }) {
  return (
    <g stroke="#2f7fd1" strokeWidth="4.5" strokeLinecap="round" fill="none">
      <path className="db-flow" d={`M${x1} ${y - 14}H${x2}`} strokeDasharray="12 8" />
      <path d={`M${x1} ${y - 24}v20`} />
    </g>
  );
}

const Contact = ({ x, y, w = 76 }) => (
  <g>
    <path className="db-glow" d={`M${x - w / 2} ${y}h${w}`} stroke="#ffd166" strokeWidth="13" strokeLinecap="round" />
    <path d={`M${x - w / 2} ${y}l6-5 7 10 7-10 7 10 7-10 7 10 7-10 7 10 7-10 7 10 ${w - 69}-5`} stroke="#d62650" strokeWidth="3" fill="none" strokeLinejoin="round" strokeLinecap="round" />
  </g>
);

export function FrictionItems({ items, fresh }) {
  const has = (n) => items.includes(n);
  const coin = has('coin');
  const kinds = ['smooth', 'rough'].filter(has);
  const two = kinds.length === 2;
  const lastY = two ? 152 : 134;
  // One lane normally; two lanes to compare smooth with rough.
  const lanes = (kinds.length ? kinds : [coin || has('surface') ? 'plain' : null])
    .filter(Boolean)
    .map((kind) => {
      const y = two && kind === 'smooth' ? 76 : lastY;
      const x = kind === 'rough' ? 128 : kind === 'smooth' ? 244 : 168;
      return { kind, y, x };
    });
  // Friction is shown on the rough lane when there are two.
  const main = lanes[lanes.length - 1] || { y: 134, x: 168 };
  return (
    <g>
      {lanes.map(({ kind, y, x }) => {
        // without a coin, a touching block sits on the last lane, so lift that arrow over it
        const arrowY = y - (has('surface') && y === lastY ? 46 : 16);
        const body = (
          <g>
            <Floor kind={kind} y={y} h={two ? 22 : 30} />
            {kind !== 'plain' && (coin
              ? <Trail x1={36} x2={x - 36} y={y} />
              : <Arrow x1={40} y1={arrowY} x2={x} y2={arrowY} color="#2f7fd1" width={5} />)}
          </g>
        );
        return kind === 'plain'
          ? <g key={kind}>{body}</g>
          : <Item key={kind} name={kind} fresh={fresh}>{body}</Item>;
      })}
      {coin && (
        <Item name="coin" fresh={fresh}>
          {lanes.map(({ kind, y, x }) => (
            <g key={kind}>
              {kind === 'plain' && !has('brake') && (
                <path className="db-gust" d={`M${x - 78} ${y - 22}h34M${x - 90} ${y - 12}h46M${x - 72} ${y - 3}h28`} stroke="#2f7fd1" strokeWidth="4.5" strokeLinecap="round" />
              )}
              <g className="db-slide"><Coin x={x} y={y - 8} /></g>
            </g>
          ))}
        </Item>
      )}
      {has('surface') && (
        <Item name="surface" fresh={fresh}>
          {!coin && (
            <g>
              <rect x={main.x - 46} y={main.y - 38} width="92" height="38" rx="6" fill="#f4b86a" stroke="#a8662a" strokeWidth="3.5" />
              {!kinds.length && <Arrow x1={main.x} y1={main.y - 68} x2={main.x} y2={main.y - 44} color={INK} width={5} />}
            </g>
          )}
          {(coin ? lanes : [main]).map(({ kind, x, y }) => <Contact key={kind || 'one'} x={x} y={y} />)}
        </Item>
      )}
      {has('brake') && (
        <Item name="brake" fresh={fresh}>
          {coin && (
            <g fill="none" stroke="#d99a1e" strokeWidth="3" strokeDasharray="5 5">
              {/* ghosts bunch up: the coin is slowing down */}
              {[main.x - 76, main.x - 48, main.x - 32].filter((gx) => gx > 36).map((gx, i) => (
                <ellipse key={gx} cx={gx} cy={main.y - 22} rx="14" ry="10" opacity={0.45 + i * 0.2} />
              ))}
              <path d={`M${main.x + 40} ${main.y - 38}v32`} stroke={INK} strokeWidth="5" strokeLinecap="round" strokeDasharray="none" />
            </g>
          )}
          <g className="db-push">
            <Arrow x1={main.x + 46} y1={main.y + (two ? 11 : 15)} x2={main.x - 46} y2={main.y + (two ? 11 : 15)} color={FRICTION} width={9} />
          </g>
        </Item>
      )}
    </g>
  );
}

export const FRICTION_WRONG = {
  // "A smooth floor has more friction": the coin gripped tight on shiny tiles.
  FM1: () => (
    <g>
      <Floor kind="smooth" y={140} h={34} />
      <Coin x={176} y={132} s={1.5} />
      <g stroke="#06956e" strokeWidth="9" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M122 142q-14-30 14-34M230 142q14-30-14-34" />
      </g>
      <path d="M146 84l-8-18M176 80V58M206 84l8-18" stroke="#06956e" strokeWidth="6" strokeLinecap="round" />
      <Arrow x1={158} y1={157} x2={34} y2={157} color={FRICTION} width={18} head={36} />
    </g>
  ),
  // Friction pushing forward, speeding the coin up on rough cloth.
  FM2: () => (
    <g>
      <Floor kind="rough" y={130} h={44} />
      <path className="db-gust" d="M30 94h44M44 108h58M66 122h40" stroke="#2f7fd1" strokeWidth="5" strokeLinecap="round" />
      <g className="db-slide"><Coin x={146} y={122} s={1.3} /></g>
      <Arrow x1={182} y1={100} x2={218} y2={100} color="#2f7fd1" width={5} />
      <Arrow x1={212} y1={80} x2={282} y2={80} color="#2f7fd1" width={8} />
      <Arrow x1={108} y1={154} x2={246} y2={154} color={FRICTION} width={11} />
    </g>
  ),
  // The coin gets tired and stops all by itself.
  FM3: () => (
    <g>
      <Floor kind="plain" y={142} h={30} />
      <Trail x1={40} x2={100} y={142} />
      <Coin
        x={160}
        y={134}
        s={1.8}
        face={<path d="M-14-16q5 5 10 0M4-16q5 5 10 0M-4-8h8" stroke={INK} strokeWidth="2.5" fill="none" strokeLinecap="round" />}
      />
      <g className="db-bob" fill={INK} fontWeight="800">
        <text x="206" y="94" fontSize="22">z</text>
        <text x="224" y="72" fontSize="28">z</text>
        <text x="246" y="48" fontSize="34">z</text>
      </g>
    </g>
  ),
  // Friction acting across a gap, with nothing touching.
  FM4: () => (
    <g>
      <Floor kind="plain" y={150} h={28} />
      <g className="db-bob"><Coin x={160} y={68} s={1.6} /></g>
      <Arrow x1={204} y1={96} x2={122} y2={96} color={FRICTION} />
      <Arrow x1={204} y1={124} x2={122} y2={124} color={FRICTION} />
      <path d="M72 62v82M64 62h16M64 144h16" stroke={INK} strokeWidth="3.5" strokeDasharray="7 6" fill="none" />
    </g>
  ),
  // No friction at all on glass, so it slides for ever.
  FM5: () => (
    <g>
      <rect x="22" y="136" width="276" height="26" rx="5" fill="#d8f3fb" stroke="#6fb7d8" strokeWidth="3" />
      <path d="M44 156l18-15M60 157l12-10M210 156l18-15" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      <Trail x1={34} x2={122} y={136} />
      <g className="db-slide"><Coin x={160} y={128} s={1.2} /></g>
      <Arrow x1={204} y1={116} x2={296} y2={116} color="#2f7fd1" />
      <text x="248" y="100" textAnchor="middle" fontSize="40" fontWeight="800" fill="#2f7fd1">∞</text>
      <g transform="translate(106 62)">
        <circle r="30" fill="#fff" stroke={FRICTION} strokeWidth="5" />
        <text y="13" textAnchor="middle" fontSize="38" fontWeight="800" fill={FRICTION}>0</text>
      </g>
    </g>
  ),
  // Gravity pushing down is what "stops" the sliding coin.
  FM6: () => (
    <g>
      <Floor kind="plain" y={150} h={28} />
      <Trail x1={40} x2={112} y={150} />
      <Coin x={160} y={142} s={1.3} />
      <Arrow x1={160} y1={26} x2={160} y2={106} color="#2f7fd1" width={22} head={36} />
      <path d="M212 108v36" stroke={INK} strokeWidth="9" strokeLinecap="round" />
    </g>
  ),
};
