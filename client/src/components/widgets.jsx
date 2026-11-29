// Shared controls. Every button speaks or shows its meaning with a picture.
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../state/context.js';
import { Icon } from './art.jsx';
import { sfx } from '../voice/sfx.js';

export function IconButton({ icon, label, onClick, className = '', ...rest }) {
  return (
    <button type="button" className={`icon-btn ${className}`} aria-label={label} title={label} onClick={onClick} {...rest}>
      <Icon name={icon} />
    </button>
  );
}

export function MuteButton() {
  const { store, update, pack } = useApp();
  return (
    <IconButton
      icon={store.muted ? 'muted' : 'sound'}
      label={store.muted ? pack.strings.soundOff : pack.strings.soundOn}
      aria-pressed={store.muted}
      onClick={() => update({ muted: !store.muted })}
    />
  );
}

/** A big button that says its own name when tapped. */
export function SpeakButton({ say, onClick, children, className = '', ...rest }) {
  const { voice, store } = useApp();
  return (
    <button
      type="button"
      className={`btn ${className}`}
      onClick={() => {
        sfx('tap', store.muted);
        if (say) voice.say([say]);
        onClick?.();
      }}
      {...rest}
    >
      {children}
    </button>
  );
}

/** Opens the adult area only after a long press, so children do not wander in. */
export function HoldButton({ label, hint, onHeld, ms = 1200 }) {
  const timer = useRef(null);
  const [holding, setHolding] = useState(false);
  const stop = () => {
    clearTimeout(timer.current);
    setHolding(false);
  };
  const start = () => {
    stop();
    setHolding(true);
    timer.current = setTimeout(() => {
      setHolding(false);
      onHeld();
    }, ms);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <button
      type="button"
      className={`hold-btn ${holding ? 'holding' : ''}`}
      aria-label={`${label}: ${hint}`}
      data-testid="adult-hold"
      onPointerDown={start}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => !e.repeat && (e.key === 'Enter' || e.key === ' ') && start()}
      onKeyUp={stop}
    >
      <Icon name="adult" size={24} />
      <span>{label}</span>
      <small>{hint}</small>
    </button>
  );
}

export function Confetti({ count = 44 }) {
  const colours = ['#4CC9F0', '#FFD166', '#06D6A0', '#EF476F', '#ffffff'];
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <i
          key={i}
          style={{
            left: `${(i * 37) % 100}%`,
            background: colours[i % colours.length],
            animationDelay: `${(i % 11) * 0.12}s`,
            animationDuration: `${2.2 + (i % 5) * 0.35}s`,
          }}
        />
      ))}
    </div>
  );
}

export function useCountUp(target, ms = 1100) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let frame;
    const began = performance.now();
    const step = (now) => {
      const done = Math.min(1, (now - began) / ms);
      setValue(Math.round(target * done));
      if (done < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, ms]);
  return value;
}
