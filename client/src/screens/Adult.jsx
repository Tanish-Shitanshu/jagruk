// For adults (English): the teacher Gap Map and device settings.
import { useEffect, useState } from 'react';
import { useApp } from '../state/context.js';
import { IconButton } from '../components/widgets.jsx';
import { gapMap, SAMPLE } from '../../../shared/gapmap.js';
import { PACKS } from '../../../shared/lang/index.js';
import english from '../../../shared/lang/en-IN/index.js';
import { serverMode } from '../check.js';
import { findVoice } from '../voice/tts.js';
import { speechSupported } from '../voice/recognizer.js';

export default function Adult() {
  const { store, update, go, eraseAll } = useApp();
  const [sample, setSample] = useState(true);
  const [mode, setMode] = useState(null);
  const [voices, setVoices] = useState({});
  const [sure, setSure] = useState(false);
  const map = gapMap(store.profiles, sample);

  useEffect(() => {
    serverMode().then(setMode);
    Promise.all(PACKS.map(async (p) => [p.code, Boolean(await findVoice(p.speechLang))])).then((rows) => setVoices(Object.fromEntries(rows)));
  }, []);

  return (
    <main className="screen adult" lang="en" data-testid="adult">
      <header className="topbar">
        <IconButton icon="back" label="Back to the village" data-testid="home" onClick={() => go('home')} />
        <span className="chip-title">For adults</span>
      </header>
      <div className="content">
        <section className="card">
          <h2>Teacher Gap Map</h2>
          <p>Share of children still missing each idea, from each child's latest lesson.</p>
          <label className="toggle">
            <input type="checkbox" checked={sample} onChange={(e) => setSample(e.target.checked)} data-testid="sample-toggle" />
            Include sample data
          </label>
          <p className={`data-note ${sample ? 'sample' : ''}`} data-testid="data-note">
            {sample
              ? `SAMPLE DATA included: ${SAMPLE.children} invented children for illustration, plus ${store.profiles.length} profile(s) on this device.`
              : `This device only: ${store.profiles.length} profile(s).`}
          </p>
          {map.map(({ concept, device, ideas }) => (
            <div key={concept} className="gap-concept">
              <h3>
                {english.concepts[concept].title} <small>({device} on this device)</small>
              </h3>
              {ideas.map((idea) => (
                <div key={idea.id} className="gap-row" data-testid={`gap-${idea.id}`}>
                  <span>{english.concepts[concept].ideas[idea.id].label}</span>
                  <b>{idea.percent === null ? 'no data' : `${idea.percent}% missing`}</b>
                  <div className="bar">
                    <i style={{ transform: `scaleX(${(idea.percent || 0) / 100})` }} />
                  </div>
                  <small>{idea.total ? `${idea.missed} of ${idea.total} children` : 'No lesson taken yet'}</small>
                </div>
              ))}
            </div>
          ))}
        </section>

        <section className="card">
          <h2>Settings</h2>
          <label className="toggle">
            <input type="checkbox" checked={store.dictation} onChange={(e) => update({ dictation: e.target.checked })} data-testid="dictation-toggle" />
            Always show the dictation box (Wispr Flow or keyboard voice typing)
          </label>
          <p data-testid="checker-mode">
            {mode === 'llm' ? 'AI checker is on: confirmed text is sent to the configured AI service.' : 'AI key not set: using built-in checker.'}
          </p>
          <p>
            Speech recognition in this browser: <b>{speechSupported() ? 'available' : 'not available'}</b>
          </p>
          <ul className="lang-status">
            {PACKS.map((p) => (
              <li key={p.code}>
                <b>{p.englishName}</b>: {p.status}
                {voices[p.code] === false && ', no voice on this device'}
                {p.status === 'beta' && <small>Beta: machine-written, not yet checked by a native speaker.</small>}
              </li>
            ))}
          </ul>
          <p>
            <small>Privacy: Jagruk saves no audio. Progress stays in this browser. The consent tap is a prototype and is not verifiable parental consent.</small>
          </p>
          <button
            type="button"
            className="btn no"
            data-testid="erase"
            onClick={() => (sure ? eraseAll() : setSure(true))}
          >
            {sure ? 'Tap again to erase everything' : 'Erase all data on this device'}
          </button>
        </section>
      </div>
    </main>
  );
}
