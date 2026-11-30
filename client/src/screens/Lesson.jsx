// The lesson screen: Rohan asks, the child teaches, bulbs glow while they speak.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../state/context.js';
import Rohan from '../components/Rohan.jsx';
import DrawBoard from '../components/draw/DrawBoard.jsx';
import { Bulb, ConceptPicture, Icon } from '../components/art.jsx';
import { IconButton, MuteButton } from '../components/widgets.jsx';
import { Dictation, Mic, Problem, ReadBack, Transcript } from '../components/TalkDock.jsx';
import { applyAnswer, askHelp, checkContext, ideaResults, lineText, questionFor, sceneFor } from '../../../shared/lesson.js';
import { evaluate } from '../../../shared/checker/evaluate.js';
import { check, matches, unclear } from '../check.js';
import { sfx } from '../voice/sfx.js';

/** Bulbs: solid once confirmed; a soft glow is only a preview of live speech. */
function bulbStates(lesson, pack, liveText) {
  const preview =
    liveText && (lesson.step === 'teach' || lesson.step === 'followup')
      ? evaluate(liveText, { pack, ...checkContext(lesson) })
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
  const [reward, setReward] = useState(false); // "I fixed it" stays up until the next answer

  useEffect(() => {
    voice.setTask({
      question,
      // Hands-free, spoken commands and alternative readings: full languages only.
      handsFree: Boolean(pack.commands),
      commands: Boolean(pack.commands),
      matches: pack.commands ? (text) => matches(text, { pack, ...checkContext(lesson) }) : null,
      help: () => {
        const { lesson: next, say } = askHelp(lesson);
        const lines = say.map((line) => lineText(line, next, pack));
        setLesson(next);
        // The hint, then the question again.
        return [...lines, questionFor(next, pack)];
      },
      home: () => go('home'),
      check: (text) => check(text, { pack, ...checkContext(lesson) }),
      mustConfirm: (result) => unclear(result, checkContext(lesson).step),
      accept: async (text, result) => {
        const { lesson: next, say } = applyAnswer(lesson, text, result);
        if (next.step === 'distress') {
          update({ pending: null }); // stop here and award nothing
          go('distress');
          return;
        }
        const mended = say.some((l) => l.key === 'fixedIt');
        setReward(mended);
        if (mended) sfx('cheer', store.muted);
        else if (say.some((l) => l.key === 'praise')) sfx('star', store.muted);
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
  const judging = ['mistake', 'why', 'fix'].includes(lesson.step);
  const doubt = lesson.step === 'fix' ? lesson.fix : null;
  // The drawing board ships only with the languages that have reviewed lines.
  const scene = pack.misconceptions ? sceneFor(lesson) : null;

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
    <main
      className={`screen lesson ${scene ? 'has-board' : ''} ${busyCard ? 'compact' : ''} ${doubt ? 'doubting' : ''} ${interim && phase === 'listening' ? 'hearing' : ''}`}
      data-step={lesson.step}
      data-idea={lesson.ideaId || ''}
      data-wrong={doubt?.id || ''}
      data-stage={doubt?.stage || lesson.help?.stage || ''}
      data-planted={lesson.planted}
    >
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
          disabled={phase === 'feedback' || phase === 'processing' || (phase === 'listening' && !voiceState.engaged)}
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
        <div className="lesson-main">
          {scene && (
            <div className="board-slot">
              <DrawBoard scene={scene} lang={pack.code} />
            </div>
          )}
          <div className="talk">
            {reward && (
              <p className="fixed-reward" data-testid="fixed-reward" role="status">
                <Icon name="check" size={26} /> {pack.ladder.fixedTitle}
              </p>
            )}
            {doubt?.said && (
              <p className="doubt" data-testid="doubt" lang={pack.code}>
                <b>?</b> {pack.ladder.heardYou} “{doubt.said}”
              </p>
            )}
            <div className="teller">
              <Rohan mood={mood} size={scene ? 's' : undefined} />
              <div className="bubble say" data-testid="caption" lang={pack.code}>
                {line}
                {noVoice && (
                  <span className="no-voice" title={s.noVoice}>
                    <Icon name="muted" size={20} /> <small>{s.noVoice}</small>
                  </span>
                )}
              </div>
            </div>
            <Transcript />
            <ReadBack />
            <Problem onLater={() => go('home')} />
            <Dictation />
            {phase === 'listening' && !judging && <p className="hint light">{s.glowHint}</p>}
            {pack.commands && voiceState.engaged && !busyCard && <p className="hint commands">{pack.ladder.commands}</p>}
            {lesson.answers.some((a) => a.result.fallback) && <p className="offline-tag">{s.offlineChecker}</p>}
          </div>
        </div>
      </div>
      <Mic lesson />
    </main>
  );
}
