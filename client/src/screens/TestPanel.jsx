// Test mode (?test=1): drive the app without a microphone. Clearly marked.
import { useState } from 'react';
import { useApp } from '../state/context.js';
import { conceptsOf } from '../../../shared/lang/index.js';

export default function TestPanel() {
  const { store, update, pack, voice, voiceState, lesson, route, eraseAll, date, go } = useApp();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [confidence, setConfidence] = useState(0.9);
  const concept = (route.name === 'mission' ? route.concept : lesson?.concept) || conceptsOf(pack)[0];

  const inject = (words) => {
    if (!words.trim()) return;
    if (voiceState.pending) voice.answerConfirm(words);
    else voice.submit(words, confidence);
    setOpen(false);
  };
  const simulate = (code) => {
    voice.fail(code);
    setOpen(false);
  };

  return (
    <aside className={`test-panel ${open ? 'open' : ''}`} lang="en">
      <button type="button" className="test-ribbon" data-testid="test-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
        TEST MODE {open ? '▲' : '▼'}
      </button>
      {open && (
        <div className="test-body">
          <p>
            Day offset: <b data-testid="day-offset">{store.dayOffset}</b> ({date().toDateString()})
          </p>
          <div className="presets">
            {(pack.samples[concept] || []).map((sample, i) => (
              <button key={sample} type="button" data-testid={`preset-${i}`} onClick={() => inject(sample)}>
                {sample}
              </button>
            ))}
          </div>
          <textarea aria-label="Transcript to inject" data-testid="inject-text" rows={2} value={text} onChange={(e) => setText(e.target.value)} />
          <label>
            Confidence {confidence.toFixed(2)}
            <input type="range" min="0" max="1" step="0.05" value={confidence} data-testid="confidence" onChange={(e) => setConfidence(Number(e.target.value))} />
          </label>
          <div className="grid">
            <button type="button" data-testid="inject" onClick={() => inject(text)}>Inject transcript</button>
            <button type="button" data-testid="sim-nospeech" onClick={() => simulate('no-speech')}>No speech</button>
            <button type="button" data-testid="sim-denied" onClick={() => simulate('not-allowed')}>Mic denied</button>
            <button type="button" data-testid="sim-network" onClick={() => simulate('network')}>Network failure</button>
            <button
              type="button"
              data-testid="advance-days"
              onClick={() => {
                update({ dayOffset: store.dayOffset + 3 });
                if (route.name === 'home') go('home');
              }}
            >
              Advance 3 days
            </button>
            <button type="button" data-testid="reset-data" onClick={eraseAll}>Reset data</button>
          </div>
          <p className="note">Injection and failure buttons act on the open lesson or mission report.</p>
        </div>
      )}
    </aside>
  );
}
