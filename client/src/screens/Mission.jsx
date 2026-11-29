// The home mission, the spoken report, and the calm screen for distress.
import { useEffect, useState } from 'react';
import { useApp } from '../state/context.js';
import Rohan from '../components/Rohan.jsx';
import { ConceptPicture, Icon } from '../components/art.jsx';
import { Confetti, IconButton, MuteButton } from '../components/widgets.jsx';
import { Dictation, Mic, Problem, ReadBack, Transcript } from '../components/TalkDock.jsx';
import { completeMission } from '../../../shared/progress.js';
import { isDistress } from '../../../shared/checker/evaluate.js';
import { sfx } from '../voice/sfx.js';

export default function Mission() {
  const { store, pack, voice, voiceState, route, go, updateProfile } = useApp();
  const s = pack.strings;
  const { concept, from } = route;
  const content = pack.concepts[concept];
  const [mode, setMode] = useState('give'); // give | report | saved
  const [other, setOther] = useState(false);
  const text = other ? content.missionAlt : content.mission;
  const line = mode === 'give' ? text : mode === 'report' ? s.missionPrompt : s.missionSaved;

  useEffect(() => {
    voice.say([line]);
  }, [voice, line]);

  useEffect(() => {
    if (mode !== 'report') {
      voice.setTask(null);
      return;
    }
    voice.setTask({
      question: s.missionPrompt,
      check: async (words) => ({ unsafe: isDistress(words, pack) }),
      mustConfirm: () => true, // always read the report back before saving
      accept: (words, result) => {
        if (result.unsafe) {
          go('distress');
          return;
        }
        updateProfile((p) => completeMission(p, concept, words));
        sfx('cheer', store.muted);
        setMode('saved');
      },
    });
  }, [voice, mode, pack, concept, s, go, updateProfile, store.muted]);

  const open = (next) => {
    voice.reset();
    setMode(next);
  };

  return (
    <main className={`screen mission ${mode}`} data-testid="mission" data-mode={mode}>
      {mode === 'saved' && <Confetti count={28} />}
      <header className="topbar">
        <IconButton icon="home" label={s.home} data-testid="home" onClick={() => go('home')} />
        <span className="chip-title">
          <ConceptPicture concept={concept} size={30} /> {s.missionTitle}
        </span>
        <span className="spacer" />
        <IconButton icon="replay" label={s.replay} onClick={() => voice.say([line], { restAt: voiceState.pending ? 'confirming' : 'idle' })} />
        <MuteButton />
      </header>
      <div className="content">
        <Rohan size={mode === 'give' ? 'm' : 's'} mood={voiceState.phase === 'listening' ? 'listen' : mode === 'saved' ? 'cheer' : voiceState.phase === 'speaking' ? 'talk' : 'idle'} />
        {mode === 'saved' ? (
          <div className="badge-win" data-testid="badge-win">
            <Icon name="badge" size={110} />
            <h1>{s.badge}</h1>
            <p>{s.missionSaved}</p>
          </div>
        ) : (
          <div className="bubble say" lang={pack.code}>
            {line}
          </div>
        )}
        {mode === 'report' && (
          <>
            <Transcript />
            <ReadBack />
            <Problem onLater={() => go('home')} />
            <Dictation />
          </>
        )}
      </div>
      {mode === 'report' ? (
        <Mic />
      ) : (
        <div className="dock stack">
          {mode === 'give' ? (
            <>
              {from === 'home' && (
                <button type="button" className="btn big go" data-testid="mission-report" onClick={() => open('report')}>
                  <Icon name="mic" /> {s.missionReport}
                </button>
              )}
              <div className="row">
                <button type="button" className="btn plain" data-testid="mission-other" onClick={() => setOther(!other)}>
                  <Icon name="swap" /> {s.missionOther}
                </button>
                <button type="button" className="btn yes" data-testid="mission-accept" onClick={() => go('home')}>
                  <Icon name="check" /> {s.missionAccept}
                </button>
              </div>
            </>
          ) : (
            <button type="button" className="btn big go" data-testid="continue" onClick={() => go('home')}>
              {s.continue}
            </button>
          )}
        </div>
      )}
    </main>
  );
}

export function Distress() {
  const { pack, voice, go } = useApp();
  const s = pack.strings;
  useEffect(() => {
    voice.say([s.distress]);
  }, [voice, s]);
  return (
    <main className="screen distress" data-testid="distress">
      <div className="content center">
        <div className="card">
          <span className="consent-icon">
            <Icon name="adult" size={64} />
          </span>
          <p>{s.distress}</p>
          <a className="btn helpline" href="tel:1098">
            1098
          </a>
          <button type="button" className="btn plain" onClick={() => voice.say([s.distress])}>
            <Icon name="replay" /> {s.replay}
          </button>
        </div>
      </div>
      <div className="dock">
        <button type="button" className="btn big go" data-testid="home" onClick={() => go('home')}>
          <Icon name="home" /> {s.home}
        </button>
      </div>
    </main>
  );
}
