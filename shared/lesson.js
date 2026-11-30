// The lesson as a pure state machine: teach -> follow-ups (max 2) -> Rohan makes a
// mistake -> (why?) -> result. The UI only speaks the lines and collects answers.
//
// When the child says a common wrong idea, Rohan steps in at once ("fix"): two
// tries, then a hint, then a simple explanation to say back. "I don't know"
// starts the same kind of ladder for one claim ("help"): hint, then explanation.
//
// No loops: every ladder has a fixed length, each wrong idea and each claim gets
// at most one ladder, and two off-topic or unclear tries move the lesson on.
import { mergeIdeas } from './checker/evaluate.js';
import { PLANTED, spoiledBy } from './checker/misconceptions.js';

export const MAX_FOLLOWUPS = 2;
export const MAX_TRIES = 2;

export function createLesson({ concept, cls, review = false, id, turn = 0 }) {
  const rota = PLANTED[concept];
  return {
    id: id || `${concept}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    concept,
    cls,
    review,
    step: 'teach', // teach | followup | help | fix | mistake | why | result | distress
    ideaId: null,
    tries: 0,
    asked: [],
    answers: [], // { step, ideaId, text, result, scores, wrongId }
    caught: false,
    reason: false,
    redo: false,
    turn: 0, // increases whenever Rohan asks something, so the UI re-speaks it
    planted: rota[turn % rota.length], // the mistake Rohan will make this time
    fix: null, // { id, stage: 'try'|'hint'|'explain', tries, from, ideaId, said }
    help: null, // { id, stage: 'hint'|'explain', from }
    queue: [], // wrong ideas waiting for their turn
    handled: [], // wrong ideas that already had their ladder
    helped: [], // claims that already had theirs
    fixes: [], // { id, said, words, helped }
  };
}

/** A lesson saved by the first version has none of the ladder fields. */
const upgrade = (lesson) => ({
  queue: [],
  handled: [],
  helped: [],
  fixes: [],
  fix: null,
  help: null,
  planted: PLANTED[lesson.concept][0],
  ...lesson,
});

const counts = (answer) => answer.scores ?? (answer.step === 'teach' || answer.step === 'followup');

export const ideaResults = (lesson) => mergeIdeas(lesson.concept, lesson.answers.filter(counts).map((a) => a.result));

export function summary(lesson) {
  const answers = lesson.answers.filter(counts);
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
  const fixes = lesson.fixes || [];
  const handled = lesson.handled || [];
  return {
    id: lesson.id,
    concept: lesson.concept,
    review: lesson.review,
    ideas,
    stars,
    caught,
    catchQuote: caught ? catchWords.join(' … ') : '',
    planted: lesson.planted,
    fixes,
    unfixed: handled.filter((id) => !fixes.some((f) => f.id === id)),
    xp: 10 + 5 * stars + (caught ? 5 : 0) + fixes.reduce((sum, f) => sum + (f.helped ? 2 : 5), 0),
    lit: stars >= 2,
    offline: lesson.answers.some((a) => a.result.fallback),
  };
}

const ask = (lesson, step, ideaId = null) => ({ ...lesson, step, ideaId, tries: 0, turn: lesson.turn + 1 });
const again = (lesson) => ({ ...lesson, tries: lesson.tries + 1, turn: lesson.turn + 1 });
const finished = (state, say = []) => ({ lesson: { ...state, step: 'result', redo: false, fix: null, help: null }, say });

/** Rohan's next planted mistake: skip ones the child has already worked through. */
function plantedFor(lesson) {
  const rota = PLANTED[lesson.concept];
  const from = Math.max(0, rota.indexOf(lesson.planted));
  const order = [...rota.slice(from), ...rota.slice(0, from)];
  return order.find((id) => !(lesson.handled || []).includes(id)) || null;
}

function nextAfterIdeas(lesson) {
  const pending = ideaResults(lesson).find((i) => i.status !== 'present' && !lesson.asked.includes(i.id));
  if (pending && lesson.asked.length < MAX_FOLLOWUPS) {
    return { ...ask(lesson, 'followup', pending.id), asked: [...lesson.asked, pending.id] };
  }
  // After a redo the mistake may already be answered: go straight back to the stars.
  if (lesson.answers.some((a) => a.step === 'mistake')) return { ...lesson, step: 'result', redo: false };
  const planted = lesson.planted ? plantedFor(lesson) : null;
  if (lesson.planted && !planted) return { ...lesson, step: 'result', redo: false };
  return ask({ ...lesson, planted }, 'mistake');
}

/** Start the ladder for the next queued wrong idea. */
function startFix(lesson, say, stage = 'try') {
  const [first, ...queue] = lesson.queue;
  const fix = { id: first.id, said: first.said, from: first.from, ideaId: first.ideaId, stage, tries: 0 };
  const next = ask({ ...lesson, queue, fix, help: null, handled: [...lesson.handled, first.id] }, 'fix');
  return { lesson: next, say: [...say, stage === 'hint' ? { key: 'hintTime' } : { key: 'confused', id: first.id }] };
}

/** Where to go once a ladder is over. */
function resume(lesson, from, say) {
  if (lesson.queue.length) return startFix(lesson, say);
  const clean = { ...lesson, fix: null, help: null };
  if (from === 'mistake' || from === 'why') return finished(clean, say);
  if (clean.redo) return finished(clean, say);
  const next = nextAfterIdeas(clean);
  return { lesson: next, say };
}

/** Wrong ideas in this answer that have not had a ladder yet. */
function fresh(lesson, result) {
  const seen = new Set([...(lesson.handled || []), ...(lesson.queue || []).map((q) => q.id)]);
  return (result.misconceptions || []).filter((m) => !seen.has(m.id));
}

const queued = (lesson, list, from, ideaId) => ({
  ...lesson,
  queue: [...(lesson.queue || []), ...list.map((m) => ({ id: m.id, said: m.quote, from, ideaId }))],
});

function praise(lesson, withAnswer) {
  const before = ideaResults(lesson);
  return ideaResults(withAnswer)
    .filter((i, n) => i.status === 'present' && before[n].status !== 'present')
    .map((i) => ({ key: 'praise', ideaId: i.id }));
}

function applyFix(lesson, text, result) {
  const { fix } = lesson;
  // Only an unaided correction can also earn stars: after a hint the words are partly Rohan's.
  const answer = { step: 'fix', ideaId: lesson.ideaId, text, result, wrongId: fix.id, scores: fix.stage === 'try' };
  const withAnswer = { ...lesson, answers: [...lesson.answers, answer] };
  const others = fresh(withAnswer, result).filter((m) => m.id !== fix.id);
  const state = queued(withAnswer, others, fix.from, fix.ideaId);

  if (result.corrects) {
    const done = { id: fix.id, said: fix.said, words: text, helped: fix.stage !== 'try' };
    const next = { ...state, fixes: [...state.fixes, done] };
    return resume(next, fix.from, [...praise(lesson, withAnswer), { key: 'fixedIt' }]);
  }
  const step = (stage, tries, say) => ({
    lesson: { ...state, fix: { ...fix, stage, tries }, turn: state.turn + 1 },
    say,
  });
  if (fix.stage === 'try') {
    if (!result.unsure && fix.tries + 1 < MAX_TRIES) return step('try', fix.tries + 1, [{ key: 'thinkAgain' }]);
    return step('hint', 0, [{ key: 'hintTime' }]);
  }
  if (fix.stage === 'hint') return step('explain', 0, [{ key: 'explainTime' }]);
  return resume(state, fix.from, [{ key: 'moveOn' }]);
}

function applyHelp(lesson, text, result) {
  const { help } = lesson;
  // Saying the explanation back earns no star: those are Rohan's words.
  const answer = { step: 'help', ideaId: help.id, text, result, scores: help.stage === 'hint' };
  const withAnswer = { ...lesson, answers: [...lesson.answers, answer] };
  const gained = praise(lesson, withAnswer);
  const wrong = fresh(withAnswer, result);
  if (wrong.length) return startFix(queued({ ...withAnswer, help: null }, wrong, help.from, help.id), gained);
  const got = ideaResults(withAnswer).find((i) => i.id === help.id).status === 'present';
  if (help.stage === 'hint') {
    if (got) return resume(withAnswer, help.from, gained);
    return {
      lesson: { ...withAnswer, help: { ...help, stage: 'explain' }, turn: lesson.turn + 1 },
      say: [...gained, { key: 'explainTime' }],
    };
  }
  const saidBack = !result.unsure && !result.off_topic;
  return resume(withAnswer, help.from, [{ key: saidBack ? 'saidBack' : 'moveOn' }]);
}

/**
 * Apply one accepted (confirmed) answer.
 * Returns { lesson, say } where say lists the lines Rohan speaks before the next question.
 */
export function applyAnswer(current, text, result) {
  const lesson = upgrade(current);
  if (result.unsafe) return { lesson: { ...lesson, step: 'distress' }, say: [{ key: 'distress' }] };
  if (lesson.step === 'fix') return applyFix(lesson, text, result);
  if (lesson.step === 'help') return applyHelp(lesson, text, result);

  const answer = { step: lesson.step, ideaId: lesson.ideaId, text, result };
  const withAnswer = { ...lesson, answers: [...lesson.answers, answer] };
  const lastTry = lesson.tries + 1 >= MAX_TRIES;
  const knows = Array.isArray(result.misconceptions); // packs with wrong-idea data
  const wrong = knows ? fresh(withAnswer, result) : [];

  if (lesson.step === 'teach' || lesson.step === 'followup') {
    const gained = praise(lesson, withAnswer);
    // A wrong idea gets an answer at once.
    if (wrong.length) return startFix(queued(withAnswer, wrong, lesson.step, lesson.ideaId), gained);
    const after = ideaResults(withAnswer);
    if (result.unsure && !gained.length) {
      const claim = lesson.ideaId || after.find((i) => i.status !== 'present')?.id;
      if (claim && !lesson.helped.includes(claim)) {
        const asked = lesson.asked.includes(claim) || lesson.step === 'teach' ? lesson.asked : [...lesson.asked, claim];
        const next = ask({ ...withAnswer, asked, help: { id: claim, stage: 'hint', from: lesson.step }, helped: [...lesson.helped, claim] }, 'help', claim);
        return { lesson: next, say: [{ key: 'noWorry' }] };
      }
    }
    const missed =
      lesson.step === 'teach' ? result.off_topic : after.find((i) => i.id === lesson.ideaId).status !== 'present';
    if (missed && !lastTry && !result.unsure) {
      return { lesson: again(withAnswer), say: [...gained, { key: 'retry' }] };
    }
    const say = missed ? [...gained, { key: 'moveOn' }] : gained;
    return lesson.redo ? finished(withAnswer, say) : { lesson: nextAfterIdeas(withAnswer), say };
  }

  // Rohan's mistake, then "why?" for the older classes.
  const planted = lesson.planted;
  const ladder = (list, stage, say) => startFix(queued(withAnswer, list, lesson.step, null), say, stage);
  const mine = planted && !lesson.handled?.includes(planted) ? [{ id: planted, quote: text }] : [];

  if (lesson.step === 'mistake') {
    if (result.mistake_caught === 'yes') {
      // In classes 5 and 6 a catch counts only once there is a reason.
      if (lesson.cls >= 5 && !result.reason_given) return { lesson: ask(withAnswer, 'why'), say: [{ key: 'goodThinking' }] };
      return finished({ ...withAnswer, caught: true, reason: result.reason_given }, [{ key: 'caughtIt' }]);
    }
    if (wrong.length) return ladder(wrong, 'try', []);
    if (knows && mine.length) {
      if (result.unsure) return ladder(mine, 'hint', []);
      // Agreeing with Rohan: now the child has the mistake too, so help them see it.
      if (result.mistake_caught === 'no') return ladder(mine, 'try', []);
      if (!lastTry) return { lesson: again(withAnswer), say: [{ key: 'rightOrWrong' }] };
      return ladder(mine, 'hint', []);
    }
    if (result.mistake_caught === 'unclear' && !lastTry) {
      return { lesson: again(withAnswer), say: [{ key: 'rightOrWrong' }] };
    }
    return finished(withAnswer, [{ key: 'retry' }, { key: 'correctionIntro' }, { key: 'correction' }]);
  }

  // why
  if (result.reason_given) return finished({ ...withAnswer, caught: true, reason: true }, [{ key: 'caughtIt' }]);
  if (wrong.length) return ladder(wrong, 'try', []);
  if (result.unsure && knows && mine.length) return ladder(mine, 'hint', []);
  if (!lastTry) return { lesson: again(withAnswer), say: [{ key: 'retry' }] };
  return finished(withAnswer, [{ key: 'correctionIntro' }, { key: 'correction' }]);
}

/** "I didn't say that": throw the answers away, ask again, then recalculate. */
export function discard(current, target) {
  const lesson = upgrade(current);
  const clear = { fix: null, help: null, queue: [] };
  if (target === 'catch') {
    const answers = lesson.answers.filter((a) => a.step !== 'mistake' && a.step !== 'why' && !(a.wrongId === lesson.planted));
    return { ...ask({ ...lesson, ...clear, answers, caught: false, reason: false }, 'mistake'), redo: true };
  }
  if (target.startsWith('fix:')) {
    const id = target.slice(4);
    const has = (a) => a.wrongId === id || (a.result.misconceptions || []).some((m) => m.id === id);
    const source = lesson.answers.find(has);
    if (!source) return lesson;
    const answers = lesson.answers.filter((a) => !has(a));
    const next = {
      ...lesson,
      ...clear,
      answers,
      fixes: lesson.fixes.filter((f) => f.id !== id),
      handled: lesson.handled.filter((h) => h !== id),
    };
    const from = source.step === 'fix' ? 'mistake' : source.step === 'help' ? 'followup' : source.step;
    if (from === 'mistake' || from === 'why') {
      const rest = answers.filter((a) => a.step !== 'mistake' && a.step !== 'why');
      return { ...ask({ ...next, answers: rest, caught: false, reason: false }, 'mistake'), redo: true };
    }
    if (from === 'teach') {
      const asked = next.asked.filter((claim) => answers.some((a) => a.ideaId === claim));
      return { ...ask({ ...next, asked }, 'teach'), redo: false };
    }
    return { ...ask(next, 'followup', source.ideaId), redo: true };
  }
  const idea = summary(lesson).ideas.find((i) => i.id === target);
  if (!idea || !idea.from.length) return lesson;
  const source = lesson.answers[idea.from[0]];
  const answers = lesson.answers.filter((_, i) => !idea.from.includes(i));
  // Redoing the opening explanation reopens follow-ups for whatever is now missing.
  const wholeLesson = source.step === 'teach';
  const asked = wholeLesson ? lesson.asked.filter((id) => answers.some((a) => a.ideaId === id)) : lesson.asked;
  const step = wholeLesson ? 'teach' : 'followup';
  return { ...ask({ ...lesson, ...clear, answers, asked }, step, wholeLesson ? null : target), redo: !wholeLesson };
}

/**
 * The child asked for help. Rohan gives a hint for the current question; help with
 * a mistake moves its ladder to the hint, so it earns no unaided reward.
 */
export function askHelp(current) {
  const lesson = upgrade(current);
  const hint = [{ key: 'hint' }];
  if (lesson.step === 'fix') {
    if (lesson.fix.stage !== 'try') return { lesson, say: [] };
    return { lesson: { ...lesson, fix: { ...lesson.fix, stage: 'hint', tries: 0 }, turn: lesson.turn + 1 }, say: [{ key: 'hintTime' }] };
  }
  if ((lesson.step === 'mistake' || lesson.step === 'why') && lesson.planted && !lesson.handled.includes(lesson.planted)) {
    const queue = [{ id: lesson.planted, said: '', from: lesson.step, ideaId: null }];
    return startFix({ ...lesson, queue }, [], 'hint');
  }
  return { lesson, say: lesson.step === 'help' ? [] : hint };
}

/** The claim a "help" hint is about. */
function hintClaim(lesson) {
  return lesson.ideaId || ideaResults(lesson).find((i) => i.status !== 'present')?.id || null;
}

/** What the checker should compare the next answer with. */
export function checkContext(lesson) {
  const step = lesson.step === 'help' ? 'followup' : lesson.step;
  const target = lesson.step === 'fix' ? lesson.fix.id : lesson.step === 'mistake' || lesson.step === 'why' ? lesson.planted : null;
  return { concept: lesson.concept, step, ideaId: lesson.ideaId, target: target || undefined };
}

/** What Rohan should draw: only what the child has said. */
export function sceneFor(lesson) {
  const results = ideaResults(lesson);
  const live = new Set(results.filter((i) => i.status !== 'missing').map((i) => i.id));
  const claimOf = {
    food: 'L1', sun: 'L2', water: 'L3', air: 'L3',
    vapour: 'E1', rise: 'E2', heat: 'E3', wind: 'E3',
    surface: 'F1', brake: 'F2', rough: 'F3', smooth: 'F3',
  };
  const items = [];
  let latest = [];
  for (const answer of lesson.answers) {
    // A say-back after Rohan's explanation is his words, so it adds nothing.
    if (answer.step === 'help' && !counts(answer)) continue;
    if (answer.step === 'fix' && !counts(answer)) continue;
    const added = (answer.result.draw || []).filter((item) => (!claimOf[item] || live.has(claimOf[item])) && !items.includes(item));
    items.push(...added);
    latest = added;
  }
  const wrong = lesson.step === 'fix' ? lesson.fix.id : null;
  const last = lesson.answers[lesson.answers.length - 1];
  const repaired = !wrong && last?.step === 'fix' && last.result.corrects ? last.wrongId : null;
  // While a mistake is on the board, claims it spoils are not drawn beside it.
  const hidden = wrong ? new Set(spoiledBy(lesson.concept, wrong)) : null;
  return {
    concept: lesson.concept,
    items: hidden ? items.filter((item) => !hidden.has(claimOf[item])) : items,
    fresh: latest,
    wrong,
    repaired,
  };
}

/** The question Rohan is currently asking, in the pack's language. */
export function questionFor(lesson, pack) {
  const concept = pack.concepts[lesson.concept];
  const ideas = pack.misconceptions?.[lesson.concept];
  if (lesson.step === 'teach') return lesson.review ? `${pack.strings.reviewIntro} ${concept.opening}` : concept.opening;
  if (lesson.step === 'followup') return concept.ideas[lesson.ideaId].ask;
  if (lesson.step === 'mistake') return ideas?.[lesson.planted]?.claim || concept.mistake;
  if (lesson.step === 'why') return pack.strings.why;
  if (lesson.step === 'fix') {
    const wrong = ideas[lesson.fix.id];
    if (lesson.fix.stage === 'hint') return wrong.hint;
    return lesson.fix.stage === 'explain' ? `${wrong.explain} ${pack.ladder.sayBack}` : wrong.test;
  }
  if (lesson.step === 'help') {
    const claim = pack.help[lesson.concept][lesson.help.id];
    return lesson.help.stage === 'hint' ? claim.hint : `${claim.explain} ${pack.ladder.sayBack}`;
  }
  return '';
}

export function lineText(line, lesson, pack) {
  const concept = pack.concepts[lesson.concept];
  if (line.key === 'praise') return pack.strings.praise.replace('{idea}', concept.ideas[line.ideaId].label);
  if (line.key === 'correction') return pack.misconceptions?.[lesson.concept]?.[lesson.planted]?.explain || concept.correction;
  if (line.key === 'confused') return pack.ladder.confused.replace('{heard}', pack.misconceptions[lesson.concept][line.id].heard);
  if (line.key === 'hint') {
    const claim = hintClaim(lesson);
    return claim ? pack.help?.[lesson.concept][claim].hint : '';
  }
  return pack.strings[line.key] ?? pack.ladder?.[line.key];
}
