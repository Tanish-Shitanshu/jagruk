// The lesson screen: Rohan asks, the child teaches, bulbs glow while they speak.
import { useEffect, useMemo, useRef } from 'react';
import { useApp } from '../state/context.js';
import Rohan from '../components/Rohan.jsx';
import { Bulb, ConceptPicture, Icon } from '../components/art.jsx';
import { IconButton, MuteButton } from '../components/widgets.jsx';
import { Dictation, Mic, Problem, ReadBack, Transcript } from '../components/TalkDock.jsx';
import { applyAnswer, ideaResults, lineText, questionFor } from '../../../shared/lesson.js';
import { evaluate } from '../../../shared/checker/evaluate.js';
import { check, unclear } from '../check.js';
import { sfx } from '../voice/sfx.js';

/** Bulbs: solid once confirmed; a soft glow is only a preview of live speech. */
function bulbStates(lesson, pack, liveText) {
  const preview =
    liveText && (lesson.step === 'teach' || lesson.step === 'followup')
      ? evaluate(liveText, { pack, concept: lesson.concept, step: lesson.step, ideaId: lesson.ideaId })
      : null;
  return ideaResults(lesson).map((idea, i) => {
    if (idea.status === 'present') return 'on';
    const live = preview?.ideas[i].status;
    if (live === 'present') return 'glow';
    return live === 'partial' || idea.status === 'partial' ? 'half' : 'off';
  });
}

export default function Lesson() {
  const { store, update, pack, voice, voiceState, lesson, setLesson, go, finishToResult } = useApp();
  const s = pack.strings;
  const question = questionFor(lesson, pack);
  const started = useRef(false);

  useEffect(() => {
    voice.setTask({
      question,
      check: (text) => check(text, { pack, concept: lesson.concept, step: lesson.step, ideaId: lesson.ideaId }),
      mustConfirm: (result) => unclear(result, lesson.step),
      accept: async (text, result) => {
        const { lesson: next, say } = applyAnswer(lesson, text, result);
        if (next.step === 'distress') {
          update({ pending: null }); // stop here and award nothing
          go('distress');
          return;
        }
        if (say.some((l) => l.key === 'praise')) sfx('star', store.muted);
        const lines = say.map((line) => lineText(line, next, pack));
        setLesson(next);
        if (next.step === 'result') {
          update({ pending: next }); // kept even if the child leaves while Rohan talks
          if (await voice.say(lines, { phase: 'feedback', restAt: 'feedback' })) finishToResult(next);
        } else {
          voice.say([...lines, questionFor(next, pack)], { phase: 'feedback' });
        }
      },
    });
  }, [voice, lesson, pack, question, store.muted, go, setLesson, finishToResult, update]);

  // Rohan asks the first question when the screen opens.
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    voice.say([question]);
  }, [voice, question]);

  const { phase, interim, pending, caption, noVoice } = voiceState;
  const liveText = pending?.text || interim;
  const bulbs = useMemo(() => bulbStates(lesson, pack, liveText), [lesson, pack, liveText]);
  const judging = lesson.step === 'mistake' || lesson.step === 'why';

  let mood = 'idle';
  if (phase === 'listening') mood = 'listen';
  else if (phase === 'processing') mood = 'think';
  else if (phase === 'feedback') mood = lesson.caught || bulbs.includes('on') ? 'cheer' : 'talk';
  else if (judging) mood = 'confused';
  else if (phase === 'speaking') mood = 'talk';
  else if (lesson.review && lesson.step === 'teach') mood = 'sleepy';

  const speaking = phase === 'speaking' || phase === 'feedback';
  const line = speaking && caption ? caption : question || caption;
  const busyCard = Boolean(pending || voiceState.problem || voiceState.needsDictation || store.dictation);

  return (
    <main className={`screen lesson ${busyCard ? 'compact' : ''}`} data-step={lesson.step} data-idea={lesson.ideaId || ''}>
      <header className="topbar">
        <IconButton icon="home" label={s.home} onClick={() => go('home')} data-testid="home" />
        <span className="chip-title">
          <ConceptPicture concept={lesson.concept} size={30} /> {pack.concepts[lesson.concept].title}
        </span>
        <span className="spacer" />
        <IconButton
          icon="replay"
          label={s.replay}
          data-testid="replay"
          disabled={phase === 'feedback' || phase === 'processing' || phase === 'listening'}
          onClick={() => voice.say([pending ? s.readBack.replace('{text}', pending.text) : question], { restAt: pending ? 'confirming' : 'idle' })}
        />
        <MuteButton />
      </header>

      <div className="content">
        <div className="bulbs" data-testid="bulbs">
          {bulbs.map((state, i) => (
            <Bulb key={i} state={state} />
          ))}
        </div>
        <Rohan mood={mood} />
        <div className="bubble say" data-testid="caption" lang={pack.code}>
          {line}
          {noVoice && (
            <span className="no-voice" title={s.noVoice}>
              <Icon name="muted" size={20} /> <small>{s.noVoice}</small>
            </span>
          )}
        </div>
        <Transcript />
        <ReadBack />
        <Problem onLater={() => go('home')} />
        <Dictation />
        {phase === 'listening' && !judging && <p className="hint light">{s.glowHint}</p>}
        {lesson.answers.some((a) => a.result.fallback) && <p className="offline-tag">{s.offlineChecker}</p>}
      </div>
      <Mic />
    </main>
  );
}
