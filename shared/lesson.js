// The lesson as a pure state machine: teach -> follow-ups (max 2) -> catch the
// mistake -> (why?) -> result. The UI only speaks the lines and collects answers.
//
// No loops: after two off-topic or unclear tries on a question, Rohan moves on.
import { mergeIdeas } from './checker/evaluate.js';

export const MAX_FOLLOWUPS = 2;
export const MAX_TRIES = 2;

export function createLesson({ concept, cls, review = false, id }) {
  return {
    id: id || `${concept}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    concept,
    cls,
    review,
    step: 'teach', // teach | followup | mistake | why | result | distress
    ideaId: null,
    tries: 0,
    asked: [],
    answers: [], // { step, ideaId, text, result }
    caught: false,
    reason: false,
    redo: false,
    turn: 0, // increases whenever Rohan asks something, so the UI re-speaks it
  };
}

export const ideaResults = (lesson) =>
  mergeIdeas(lesson.concept, lesson.answers.filter((a) => a.step === 'teach' || a.step === 'followup').map((a) => a.result));

export function summary(lesson) {
  const answers = lesson.answers.filter((a) => a.step === 'teach' || a.step === 'followup');
  const ideas = ideaResults(lesson).map((idea) => ({
    id: idea.id,
    status: idea.status,
    quote: idea.quote,
    // indexes into lesson.answers, so "I didn't say that" can discard them
    from: idea.from.map((i) => lesson.answers.indexOf(answers[i])),
  }));
  const stars = ideas.filter((i) => i.status === 'present').length;
  const caught = lesson.caught;
  const lastOf = (step) => lesson.answers.filter((a) => a.step === step).pop();
  // The evidence for the catch: the rejection, plus the reason if one was given to "Why?".
  const catchWords = [lastOf('mistake'), lesson.reason ? lastOf('why') : null].filter(Boolean).map((a) => a.text);
  return {
    id: lesson.id,
    concept: lesson.concept,
    review: lesson.review,
    ideas,
    stars,
    caught,
    catchQuote: caught ? catchWords.join(' … ') : '',
    xp: 10 + 5 * stars + (caught ? 5 : 0),
    lit: stars >= 2,
    offline: lesson.answers.some((a) => a.result.fallback),
  };
}

const ask = (lesson, step, ideaId = null) => ({ ...lesson, step, ideaId, tries: 0, turn: lesson.turn + 1 });
const again = (lesson) => ({ ...lesson, tries: lesson.tries + 1, turn: lesson.turn + 1 });

function nextAfterIdeas(lesson) {
  const pending = ideaResults(lesson).find((i) => i.status !== 'present' && !lesson.asked.includes(i.id));
  if (pending && lesson.asked.length < MAX_FOLLOWUPS) {
    return { ...ask(lesson, 'followup', pending.id), asked: [...lesson.asked, pending.id] };
  }
  // After a redo the mistake may already be answered: go straight back to the stars.
  if (lesson.answers.some((a) => a.step === 'mistake')) return { ...lesson, step: 'result', redo: false };
  return ask(lesson, 'mistake');
}

/**
 * Apply one accepted (confirmed) answer.
 * Returns { lesson, say } where say lists the lines Rohan speaks before the next question.
 */
export function applyAnswer(lesson, text, result) {
  if (result.unsafe) return { lesson: { ...lesson, step: 'distress' }, say: [{ key: 'distress' }] };
  const answer = { step: lesson.step, ideaId: lesson.ideaId, text, result };
  const withAnswer = { ...lesson, answers: [...lesson.answers, answer] };
  const lastTry = lesson.tries + 1 >= MAX_TRIES;
  const done = (state, say) => ({ lesson: { ...state, step: 'result', redo: false }, say });

  if (lesson.step === 'teach' || lesson.step === 'followup') {
    const before = ideaResults(lesson);
    const after = ideaResults(withAnswer);
    const gained = after.filter((i, n) => i.status === 'present' && before[n].status !== 'present');
    const say = gained.map((i) => ({ key: 'praise', ideaId: i.id }));
    const missed =
      lesson.step === 'teach'
        ? result.off_topic
        : after.find((i) => i.id === lesson.ideaId).status !== 'present';
    if (missed && !lastTry) {
      return { lesson: again(withAnswer), say: [...say, { key: 'retry' }] };
    }
    if (missed) say.push({ key: 'moveOn' });
    return lesson.redo ? done(withAnswer, say) : { lesson: nextAfterIdeas(withAnswer), say };
  }

  if (lesson.step === 'mistake') {
    if (result.mistake_caught === 'yes') {
      const caught = { ...withAnswer, caught: true, reason: result.reason_given };
      const say = [{ key: 'caughtIt' }];
      if (lesson.cls >= 5 && !result.reason_given) return { lesson: ask(caught, 'why'), say };
      return done(caught, say);
    }
    if (result.mistake_caught === 'unclear' && !lastTry) {
      return { lesson: again(withAnswer), say: [{ key: 'rightOrWrong' }] };
    }
    return done(withAnswer, [{ key: 'retry' }, { key: 'correctionIntro' }, { key: 'correction' }]);
  }

  // why
  if (result.reason_given) return done({ ...withAnswer, reason: true }, [{ key: 'caughtIt' }]);
  if (!lastTry) return { lesson: again(withAnswer), say: [{ key: 'retry' }] };
  return done(withAnswer, [{ key: 'correctionIntro' }, { key: 'correction' }]);
}

/** "I didn't say that": throw the answers away, ask again, then recalculate. */
export function discard(lesson, target) {
  if (target === 'catch') {
    const answers = lesson.answers.filter((a) => a.step !== 'mistake' && a.step !== 'why');
    return { ...ask({ ...lesson, answers, caught: false, reason: false }, 'mistake'), redo: true };
  }
  const idea = summary(lesson).ideas.find((i) => i.id === target);
  if (!idea || !idea.from.length) return lesson;
  const source = lesson.answers[idea.from[0]];
  const answers = lesson.answers.filter((_, i) => !idea.from.includes(i));
  // Redoing the opening explanation reopens follow-ups for whatever is now missing.
  const wholeLesson = source.step === 'teach';
  const asked = wholeLesson ? lesson.asked.filter((id) => answers.some((a) => a.ideaId === id)) : lesson.asked;
  return { ...ask({ ...lesson, answers, asked }, source.step, source.ideaId), redo: !wholeLesson };
}

/** The question Rohan is currently asking, in the pack's language. */
export function questionFor(lesson, pack) {
  const concept = pack.concepts[lesson.concept];
  if (lesson.step === 'teach') return lesson.review ? `${pack.strings.reviewIntro} ${concept.opening}` : concept.opening;
  if (lesson.step === 'followup') return concept.ideas[lesson.ideaId].ask;
  if (lesson.step === 'mistake') return concept.mistake;
  if (lesson.step === 'why') return pack.strings.why;
  return '';
}

export function lineText(line, lesson, pack) {
  const concept = pack.concepts[lesson.concept];
  if (line.key === 'praise') return pack.strings.praise.replace('{idea}', concept.ideas[line.ideaId].label);
  if (line.key === 'correction') return concept.correction;
  return pack.strings[line.key];
}
