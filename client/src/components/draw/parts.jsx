// Small drawing pieces shared by the three lesson boards. Original artwork.
// CSS transform animations replace an SVG transform attribute, so positions sit on
// an outer <g> and every animation class sits on a nested one.
export const INK = '#1b263b';

/** One thing the child said; it pops in when it is new. */
export function Item({ name, fresh, children }) {
  return (
    <g className={`db-item ${fresh.includes(name) ? 'db-fresh' : ''}`} data-item={name}>
      {children}
    </g>
  );
}

export function Arrow({ x1, y1, x2, y2, color = INK, width = 6, head = width * 2.2, className = '' }) {
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const ux = (x2 - x1) / len;
  const uy = (y2 - y1) / len;
  const bx = x2 - ux * head;
  const by = y2 - uy * head;
  const h = head * 0.65;
  return (
    <g className={className}>
      <path d={`M${x1} ${y1}L${bx} ${by}`} stroke={color} strokeWidth={width} strokeLinecap="round" fill="none" />
      <path d={`M${x2} ${y2}L${bx - uy * h} ${by + ux * h}L${bx + uy * h} ${by - ux * h}Z`} fill={color} stroke={color} strokeWidth="2" strokeLinejoin="round" />
    </g>
  );
}

export function Sun({ x, y, r = 22, face = false }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="db-spin">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <path key={a} d={`M0 ${-r - 5}v-8`} transform={`rotate(${a})`} stroke="#f4a11e" strokeWidth="5" strokeLinecap="round" />
        ))}
      </g>
      <circle r={r} fill="#ffd166" stroke="#f4a11e" strokeWidth="3.5" />
      {face && (
        <g fill={INK}>
          <circle cx={-r * 0.32} cy={-r * 0.18} r="2.8" />
          <circle cx={r * 0.32} cy={-r * 0.18} r="2.8" />
        </g>
      )}
    </g>
  );
}

/** A water drop with its tip at the top, centred on (x, y). */
export function Drop({ x, y, s = 1, className = '', delay = 0, fill = '#4cc9f0' }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className={className} style={{ animationDelay: `${delay}s` }}>
        <path d="M0-11C4-4 8 0 8 4a8 8 0 0 1-16 0c0-4 4-8 8-15z" fill={fill} stroke="#1d7fae" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="-3" cy="4" r="2" fill="#fff" />
      </g>
    </g>
  );
}

/** A soft cloud-like puff, centred on (x, y). */
export function Puff({ x, y, s = 1, className = '', delay = 0, fill = '#d6f1fc', stroke = '#3a9fcb' }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className={className} style={{ animationDelay: `${delay}s` }}>
        <path d="M-14 8a8 8 0 0 1-1-15 10 10 0 0 1 17-5 9 9 0 0 1 13 7 7 7 0 0 1-2 13z" fill={fill} stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
      </g>
    </g>
  );
}

/** An empty plate: no food has appeared. */
export function EmptyPlate({ x, y }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx="34" ry="14" fill="#e7ecf5" stroke="#8c9bb8" strokeWidth="3" />
      <ellipse rx="20" ry="7" fill="none" stroke="#8c9bb8" strokeWidth="2.5" strokeDasharray="5 5" />
    </g>
  );
}
