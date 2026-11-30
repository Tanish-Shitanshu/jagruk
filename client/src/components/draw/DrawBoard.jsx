// "Rohan draws what you say": a board built only from what the child has said.
import './draw.css';
import { cleanScene, describeScene } from './words.js';
import { LeavesItems, LEAVES_WRONG } from './Leaves.jsx';
import { EvaporationItems, EVAPORATION_WRONG } from './Evaporation.jsx';
import { FrictionItems, FRICTION_WRONG } from './Friction.jsx';

export { describeScene };

const BOARDS = {
  leaves: [LeavesItems, LEAVES_WRONG],
  evaporation: [EvaporationItems, EVAPORATION_WRONG],
  friction: [FrictionItems, FRICTION_WRONG],
};

function Pencil() {
  return (
    <g>
      <path d="M70 140q18-22 34-4t34 0t30-8" stroke="#b9c3d8" strokeWidth="5" strokeDasharray="2 12" strokeLinecap="round" fill="none" />
      <g transform="translate(178 128) rotate(-45)">
        <g className="db-scribble">
          <path d="M0 0l22-13v26z" fill="#f4cfa6" stroke="#1b263b" strokeWidth="3" strokeLinejoin="round" />
          <path d="M0 0l8-4.7v9.4z" fill="#1b263b" />
          <path d="M22-13h60v26H22z" fill="#ffd166" stroke="#1b263b" strokeWidth="3" strokeLinejoin="round" />
          <path d="M24 0h56" stroke="#e0a526" strokeWidth="4" />
          <path d="M82-13h9v26h-9z" fill="#aab6d3" stroke="#1b263b" strokeWidth="3" />
          <path d="M91-13h7q8 0 8 8v10q0 8-8 8h-7z" fill="#ff8da6" stroke="#1b263b" strokeWidth="3" strokeLinejoin="round" />
        </g>
      </g>
    </g>
  );
}

/** Red-orange "not working yet" frame and question badge. */
function NotWorking() {
  return (
    <g className="db-notyet">
      <rect className="db-dash" x="13" y="13" width="294" height="174" rx="15" fill="none" stroke="#f3622c" strokeWidth="4" strokeDasharray="12 8" />
      <g transform="translate(292 28)">
        <g className="db-badge">
          <circle r="19" fill="#f3622c" stroke="#fff" strokeWidth="3.5" />
          <text y="10" textAnchor="middle" fontSize="29" fontWeight="800" fill="#fff">?</text>
        </g>
      </g>
    </g>
  );
}

function Tick({ big }) {
  return (
    <g transform={big ? 'translate(160 100) scale(2.2)' : 'translate(290 30)'}>
      <g className="db-tick">
        <circle r="19" fill="#06d6a0" stroke="#fff" strokeWidth="3.5" />
        <path d="M-9 0l6 7 12-14" fill="none" stroke="#06231c" strokeWidth="5.500" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M-27-8l-6-3M-24 17l-5 5M2 27v6" stroke="#f4a11e" strokeWidth="3.5" strokeLinecap="round" />
      </g>
    </g>
  );
}

export default function DrawBoard({ scene, lang }) {
  const { concept, items, fresh, wrong, repaired } = cleanScene(scene);
  const [Items, ideas] = BOARDS[concept] || [];
  const Wrong = wrong ? ideas[wrong] : null;
  const Old = repaired ? ideas[repaired] : null;
  const empty = !wrong && !repaired && items.length === 0;
  return (
    <div
      className="db-board"
      role="img"
      aria-label={describeScene(scene, lang)}
      data-testid="draw-board"
      data-items={(scene?.items || []).join(' ')}
      data-wrong={scene?.wrong || ''}
      data-repaired={scene?.repaired || ''}
    >
      <svg className="db-svg" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
        <rect x="4" y="4" width="312" height="192" rx="22" fill="#fffaf0" stroke="#c98d4b" strokeWidth="7" />
        {empty && <Pencil />}
        {Wrong && (
          <g key={`wrong-${wrong}`} className="db-enter" data-drawing={wrong}>
            <g className="db-wobble"><Wrong /></g>
            <NotWorking />
          </g>
        )}
        {!wrong && Items && (
          <g key={repaired ? `mended-${repaired}` : 'items'} className={repaired ? 'db-mend-in' : undefined}>
            <Items items={items} fresh={repaired ? [] : fresh} />
          </g>
        )}
        {Old && (
          <g key={`old-${repaired}`} className="db-mend-out">
            <rect x="9" y="9" width="302" height="182" rx="17" fill="#fffaf0" />
            <g className="db-mend-shake"><Old /></g>
          </g>
        )}
        {repaired && <Tick key={`tick-${repaired}`} big={items.length === 0} />}
      </svg>
    </div>
  );
}
