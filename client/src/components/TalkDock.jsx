// Everything a child uses to answer: the mic, the read-back card,
// recovery messages and the dictation box.
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../state/context.js';
import { Icon } from './art.jsx';

export function Mic({ lesson = false }) {
  const { voice, voiceState, store, update, pack } = useApp();
  const { phase, engaged, paused, fellBack } = voiceState;
  const hands = lesson && Boolean(pack.commands);
  // After a fallback the switch reads "off" until it is turned on again.
  const handsOn = hands && store.handsFree !== false && !fellBack;
  const note = hands && !['listening', 'processing'].includes(phase) && (paused ? 'paused' : fellBack ? 'fallback' : null);
  const s = pack.strings;
  const listening = phase === 'listening';
  const resting = phase === 'idle' || phase === 'confirming';
  const label = listening
    ? handsOn && engaged
      ? pack.ladder.yourTurn
      : s.tapToStop
    : phase === 'processing'
      ? s.thinking
      : resting
        ? voiceState.pending
          ? s.sayYesNo
          : s.tapToTalk
        : s.waitRohan;
  return (
    <div className="dock">
      <div className="mic-row">
        {hands && (
          <div className="side">
            {handsOn && (engaged || paused) && (
              <button type="button" className={`round ${paused ? 'go' : ''}`} data-testid="hands-pause" aria-pressed={paused} onClick={() => (paused ? voice.resume() : voice.pause())}>
                <Icon name={paused ? 'play' : 'pause'} size={30} />
                <small>{paused ? pack.ladder.resume : pack.ladder.pause}</small>
              </button>
            )}
          </div>
        )}
      <div className={`mic-wrap ${listening ? 'live' : ''} ${resting ? 'ready' : ''}`}>
        <span className="ring" />
        <span className="ring" />
        <span className="ring" />
        <button
          type="button"
          className="mic"
          data-testid="mic"
          data-phase={phase}
          aria-label={label}
          disabled={!resting && !listening}
          onClick={() => voice.tapMic()}
        >
          <Icon name={listening ? 'stop' : 'mic'} size={46} />
        </button>
      </div>
        {hands && (
          <div className="side">
            <button
              type="button"
              role="switch"
              aria-checked={handsOn}
              className={`round ${handsOn ? 'on' : ''}`}
              data-testid="hands-switch"
              onClick={() => {
                update({ handsFree: !handsOn });
                voice.setHandsFree(!handsOn);
              }}
            >
              <Icon name={handsOn ? 'hands' : 'handsOff'} size={30} />
              <small>{handsOn ? pack.ladder.handsOn : pack.ladder.handsOff}</small>
            </button>
          </div>
        )}
      </div>
      {note ? (
        <p className="hands-note" data-testid={`hands-${note}`} role="status">
          {note === 'paused' ? pack.ladder.paused : pack.ladder.autoFallback}
        </p>
      ) : (
        <p className="mic-label" aria-live="polite">{label}</p>
      )}
    </div>
  );
}

export function Transcript() {
  const { voiceState, pack } = useApp();
  const { phase, interim, pending } = voiceState;
  if (pending || (!interim && phase !== 'listening')) return null;
  return (
    <p className={`transcript ${interim ? '' : 'waiting'}`} data-testid="transcript" aria-live="polite">
      {interim || pack.strings.listening}
    </p>
  );
}

export function ReadBack() {
  const { voice, voiceState, pack } = useApp();
  const { pending } = voiceState;
  if (!pending) return null;
  const [before, after] = pack.strings.readBack.split('{text}');
  return (
    <div className="card readback" data-testid="readback">
      <p>
        {before}
        <strong>{pending.text}</strong>
        {after}
      </p>
      <div className="row">
        <button type="button" className="btn yes" data-testid="confirm-yes" onClick={() => voice.confirm(true)}>
          <Icon name="check" /> {pack.strings.yes}
        </button>
        <button type="button" className="btn no" data-testid="confirm-no" onClick={() => voice.confirm(false)}>
          <Icon name="cross" /> {pack.strings.no}
        </button>
      </div>
    </div>
  );
}

export function Problem({ onLater }) {
  const { voice, voiceState, pack } = useApp();
  const { problem, fails, phase } = voiceState;
  const card = useRef(null);
  useEffect(() => {
    // Braces matter: newer browsers return a Promise here, which React rejects.
    card.current?.scrollIntoView({ block: 'nearest' });
  }, [problem]);
  if (!problem || phase === 'listening') return null;
  const s = pack.strings;
  const denied = problem === 'micDenied';
  const blocked = problem === 'unsupported' || problem === 'languageUnsupported';
  return (
    <div ref={card} className="card problem" role="alert" data-testid="problem" data-problem={problem}>
      <p>{s[problem]}</p>
      {fails >= 2 && !denied && !blocked && problem !== 'noisy' && <p>{s.noisy}</p>}
      {denied && (
        <ol className="guide">
          {[['lock', s.micStep1], ['mic', s.micStep2], ['replay', s.micStep3]].map(([icon, text], i) => (
            <li key={icon}>
              <span className="guide-pic">
                <Icon name={icon} size={30} />
              </span>
              <span>
                {i + 1}. {text}
              </span>
            </li>
          ))}
        </ol>
      )}
      <div className="row">
        {!blocked && (
          <button type="button" className="btn yes" data-testid="try-again" onClick={() => voice.retry()}>
            <Icon name="mic" /> {s.tryAgain}
          </button>
        )}
        <button type="button" className="btn plain" data-testid="later" onClick={onLater}>
          <Icon name="home" /> {s.later}
        </button>
      </div>
    </div>
  );
}

export function Dictation() {
  const { voice, voiceState, store, pack } = useApp();
  const [text, setText] = useState('');
  if (!voiceState.needsDictation && !store.dictation) return null;
  const busy = voiceState.phase === 'processing' || voiceState.phase === 'feedback';
  const send = (event) => {
    event.preventDefault();
    if (!text.trim() || busy) return;
    if (voiceState.pending) voice.answerConfirm(text);
    else voice.submit(text, null, { readBack: true });
    setText('');
  };
  return (
    <form className="card dictation" onSubmit={send} data-testid="dictation">
      <label htmlFor="dictation-box">
        <Icon name="keyboard" /> {pack.strings.dictationTitle}
      </label>
      <p className="hint">{pack.strings.dictationHint}</p>
      <textarea
        id="dictation-box"
        // Wispr Flow or keyboard voice typing takes over: the app's own mic waits.
        onFocus={() => voice.pause()}
        lang={pack.code}
        rows={3}
        maxLength={600}
        value={text}
        placeholder={pack.strings.dictationPlaceholder}
        onChange={(e) => setText(e.target.value)}
      />
      <button type="submit" className="btn yes" data-testid="dictation-send" disabled={!text.trim() || busy}>
        {pack.strings.send}
      </button>
    </form>
  );
}
