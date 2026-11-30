// Scoring, streaks, reviews and storage. Pure functions: the date is injected.
export const SCHEMA = 1;
export const STORAGE_KEY = 'jagruk';
export const REVIEW_AFTER_DAYS = 3;
export const AVATARS = ['tiger', 'elephant', 'peacock', 'frog', 'monkey', 'rabbit'];
export const CLASSES = [3, 4, 5, 6];

export const emptyStore = () => ({
  v: SCHEMA,
  consent: false,
  lang: 'hi-IN',
  muted: false,
  dictation: false,
  handsFree: true, // after one tap in a lesson, the mic opens by itself
  dayOffset: 0, // test mode only: "advance 3 days"
  activeId: null,
  profiles: [],
  pending: null, // a finished lesson still on the result screen
});

const isObject = (x) => Boolean(x) && typeof x === 'object' && !Array.isArray(x);

function validProfile(p) {
  return isObject(p) && typeof p.id === 'string' && Number.isFinite(p.xp) && isObject(p.concepts);
}

/** Read the store; anything damaged or from another version starts fresh. */
export function loadStore(storage) {
  try {
    const data = JSON.parse(storage.getItem(STORAGE_KEY));
    if (!isObject(data) || data.v !== SCHEMA || !Array.isArray(data.profiles)) return emptyStore();
    const profiles = data.profiles.filter(validProfile);
    const activeId = profiles.some((p) => p.id === data.activeId) ? data.activeId : null;
    const pending = isObject(data.pending) && Array.isArray(data.pending.answers) && activeId ? data.pending : null;
    return { ...emptyStore(), ...data, profiles, activeId, pending };
  } catch {
    return emptyStore();
  }
}

/** Returns false when the browser refuses (private mode, full disk). */
export function saveStore(storage, data) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function newProfile({ avatar, cls, lang }, id = `p${Date.now().toString(36)}`) {
  return { id, avatar, cls, lang, xp: 0, streak: 0, lastDay: null, badges: 0, lastLessonId: null, concepts: {} };
}

/** Local calendar day number, so "once per calendar day" survives time zones. */
export function dayNumber(date) {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
}

export const today = (offset = 0, now = new Date()) => {
  const d = new Date(now);
  d.setDate(d.getDate() + offset);
  return d;
};

export function nextStreak(profile, day) {
  if (profile.lastDay === day) return profile.streak;
  return profile.lastDay === day - 1 ? profile.streak + 1 : 1;
}

/** The streak to show: it is gone if a whole day was skipped. */
export const liveStreak = (profile, date) =>
  profile.lastDay !== null && dayNumber(date) - profile.lastDay <= 1 ? profile.streak : 0;

/** One award per completion: applying the same lesson twice changes nothing. */
export function applyCompletion(profile, result, date) {
  if (profile.lastLessonId === result.id) return profile;
  const day = dayNumber(date);
  const before = profile.concepts[result.concept] || {};
  const stars = result.ideas.filter((i) => i.status === 'present').map((i) => i.id);
  return {
    ...profile,
    lastLessonId: result.id,
    xp: profile.xp + result.xp,
    streak: nextStreak(profile, day),
    lastDay: Math.max(day, profile.lastDay ?? day),
    concepts: {
      ...profile.concepts,
      [result.concept]: {
        ...before,
        stars,
        lit: Boolean(before.lit) || result.lit,
        doneDay: day,
        count: (before.count || 0) + 1,
        mission: before.mission || { status: 'open' },
      },
    },
  };
}

export const reviewsDue = (profile, date) =>
  Object.entries(profile.concepts)
    .filter(([, c]) => dayNumber(date) - c.doneDay >= REVIEW_AFTER_DAYS)
    .map(([id]) => id);

export const openMissions = (profile) =>
  Object.entries(profile.concepts)
    .filter(([, c]) => c.mission?.status === 'open')
    .map(([id]) => id);

/** Save a confirmed mission report and award its (unscored) badge once. */
export function completeMission(profile, concept, text) {
  const current = profile.concepts[concept];
  if (!current || current.mission?.status !== 'open') return profile;
  return {
    ...profile,
    badges: profile.badges + 1,
    concepts: { ...profile.concepts, [concept]: { ...current, mission: { status: 'done', text: text.slice(0, 600) } } },
  };
}
