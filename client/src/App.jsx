// App state, navigation and saving. Screens read everything from context.
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { AppContext } from './state/context.js';
import Scene from './components/Scene.jsx';
import { Welcome, Consent, Profiles } from './screens/Start.jsx';
import Home from './screens/Home.jsx';
import Lesson from './screens/Lesson.jsx';
import Result from './screens/Result.jsx';
import Mission, { Distress } from './screens/Mission.jsx';
import Adult from './screens/Adult.jsx';
import TestPanel from './screens/TestPanel.jsx';
import { VoiceController } from './voice/controller.js';
import { loadFont } from './fonts.js';
import { storage } from './state/storage.js';
import { getPack, conceptsOf } from '../../shared/lang/index.js';
import { createLesson, summary, ideaResults } from '../../shared/lesson.js';
import { loadStore, saveStore, emptyStore, applyCompletion, today } from '../../shared/progress.js';

const voice = new VoiceController();
const TEST_MODE = new URLSearchParams(window.location.search).get('test') === '1';

/** Leaving the result screen is the only moment stars, XP and streak are saved. */
function commit(store) {
  if (!store.pending) return store;
  const result = summary(store.pending);
  const date = today(store.dayOffset);
  return {
    ...store,
    pending: null,
    profiles: store.profiles.map((p) => (p.id === store.activeId ? applyCompletion(p, result, date) : p)),
  };
}

export default function App() {
  const [store, setStore] = useState(() => loadStore(storage));
  const [route, setRoute] = useState({ name: 'welcome' });
  const [lesson, setLesson] = useState(null);
  const voiceState = useSyncExternalStore(voice.subscribe, voice.snapshot);
  const latest = useRef({ store, route });
  latest.current = { store, route };

  const pack = getPack(store.lang);
  voice.configure(pack, store.muted, Boolean(pack.commands) && store.handsFree !== false);
  const profile = store.profiles.find((p) => p.id === store.activeId) || null;

  useEffect(() => {
    saveStore(storage, store);
  }, [store]);

  useEffect(() => {
    loadFont(pack.font);
    document.documentElement.lang = pack.code;
    document.documentElement.style.setProperty('--font', pack.fontFamily);
  }, [pack]);

  // A hidden tab must never keep an open mic.
  useEffect(() => {
    const onHide = () => document.hidden && voice.pause();
    document.addEventListener('visibilitychange', onHide);
    return () => document.removeEventListener('visibilitychange', onHide);
  }, []);

  const update = useCallback((patch) => setStore((s) => ({ ...s, ...patch })), []);
  const updateProfile = useCallback(
    (change) => setStore((s) => ({ ...s, profiles: s.profiles.map((p) => (p.id === s.activeId ? change(p) : p)) })),
    [],
  );

  const go = useCallback((name, params = {}) => {
    voice.reset();
    // Leaving a finished lesson (result screen, closing words or a redo) saves it.
    if (name !== 'result' && name !== 'lesson') setStore(commit);
    if (name !== 'welcome' && !window.history.state?.deep) window.history.pushState({ deep: true }, '');
    setRoute({ name, ...params });
  }, []);

  // The browser back button goes home; it never leaves a half-finished state.
  useEffect(() => {
    const onBack = () => {
      const { store: s, route: r } = latest.current;
      if (r.name === 'welcome') return;
      const ready = s.consent && s.activeId;
      const target = r.name === 'home' || !ready ? 'welcome' : 'home';
      go(target);
    };
    window.addEventListener('popstate', onBack);
    return () => window.removeEventListener('popstate', onBack);
  }, [go]);

  const begin = () => {
    if (!store.consent) go('consent');
    else if (!profile) go('profiles');
    else {
      setStore((s) => ({ ...s, profiles: s.profiles.map((p) => (p.id === s.activeId ? { ...p, lang: s.lang } : p)) }));
      go(store.pending ? 'result' : 'home');
    }
  };

  const enterVillage = (id, profiles = store.profiles) => {
    update({
      activeId: id,
      pending: id === store.activeId ? store.pending : null,
      profiles: profiles.map((p) => (p.id === id ? { ...p, lang: store.lang } : p)),
    });
    go('home');
  };

  const startLesson = (concept, review = false) => {
    // Rohan makes a different mistake each time this lesson is started.
    const turn = pack.misconceptions ? profile.turns?.[concept] || 0 : 0;
    updateProfile((p) => ({ ...p, turns: { ...p.turns, [concept]: turn + 1 } }));
    setLesson(createLesson({ concept, cls: profile.cls, review, turn }));
    go('lesson', { key: Date.now() });
  };

  const finishToResult = useCallback(
    (finished) => {
      update({ pending: finished });
      go('result');
    },
    [go, update],
  );

  const redo = (next) => {
    voice.reset();
    // The disputed answer is gone at once; what remains stays safe during the redo.
    setStore((s) => ({ ...s, pending: next }));
    setLesson(next);
    setRoute({ name: 'lesson', key: Date.now() });
  };

  const leaveResult = () => {
    const { concept } = store.pending;
    const mission = profile.concepts[concept]?.mission;
    if (!mission || mission.status === 'open') go('mission', { concept, from: 'result' });
    else go('home');
  };

  const eraseAll = () => {
    voice.reset();
    setStore({ ...emptyStore(), lang: store.lang });
    setLesson(null);
    setRoute({ name: 'welcome' });
  };

  const date = () => today(store.dayOffset);
  const concepts = conceptsOf(pack);
  const dawn = Boolean(profile) && concepts.length === 3 && concepts.every((c) => profile.concepts[c]?.lit);
  const litCount = profile ? concepts.filter((c) => profile.concepts[c]?.lit).length : 0;
  // During a lesson, far houses start waking with every idea the child teaches.
  const taught = route.name === 'lesson' && lesson ? ideaResults(lesson).filter((i) => i.status === 'present').length : 0;
  const waking = [1, 6, 4].slice(0, taught);

  // Screens that need a profile or a lesson fall back safely.
  let name = route.name;
  if (['home', 'lesson', 'result', 'mission', 'adult'].includes(name) && !profile) name = 'welcome';
  if (name === 'lesson' && !lesson) name = 'home';
  if (name === 'result' && !store.pending) name = 'home';
  if (name === 'mission' && !pack.concepts[route.concept]) name = 'home';

  const screens = {
    welcome: <Welcome />,
    consent: <Consent />,
    profiles: <Profiles />,
    home: <Home />,
    lesson: <Lesson />,
    result: <Result />,
    mission: <Mission />,
    adult: <Adult />,
    distress: <Distress />,
  };

  const context = {
    store, update, updateProfile, pack, profile, route, lesson, setLesson, voice, voiceState,
    go, begin, enterVillage, startLesson, finishToResult, redo, leaveResult, eraseAll, date, dawn,
  };

  return (
    <AppContext.Provider value={context}>
      <div className={`app screen-${name} ${TEST_MODE ? 'testing' : ''}`}>
        <Scene litCount={litCount} lit={waking} dawn={dawn && name === 'home'} />
        <div className="stage" key={`${name}-${route.key || ''}`}>
          {screens[name]}
        </div>
        {TEST_MODE && <TestPanel />}
      </div>
    </AppContext.Provider>
  );
}
