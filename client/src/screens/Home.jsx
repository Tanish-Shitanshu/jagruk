// The village: one house per lesson available in this language.
import { useEffect } from 'react';
import { useApp } from '../state/context.js';
import Rohan from '../components/Rohan.jsx';
import { House } from '../components/Scene.jsx';
import { Avatar, ConceptPicture, Icon } from '../components/art.jsx';
import { HoldButton, MuteButton } from '../components/widgets.jsx';
import { conceptsOf } from '../../../shared/lang/index.js';
import { liveStreak, openMissions, reviewsDue } from '../../../shared/progress.js';
import { sfx } from '../voice/sfx.js';

const WALLS = { leaves: ['#4f7a78', '#2f8f74'], evaporation: ['#5a6aa0', '#4a74b0'], friction: ['#8a6272', '#a8566a'] };

export default function Home() {
  const { store, pack, profile, voice, voiceState, go, startLesson, date, dawn } = useApp();
  const s = pack.strings;
  const concepts = conceptsOf(pack);
  const now = date();
  const missions = openMissions(profile).filter((c) => concepts.includes(c));
  const reviews = reviewsDue(profile, now).filter((c) => concepts.includes(c));
  const greeting = reviews.length ? s.reviewIntro : dawn ? s.villageDawn : s.tapHouse;

  useEffect(() => {
    voice.say([greeting]);
  }, [voice, greeting]);

  return (
    <main className="screen home">
      <header className="topbar">
        <button type="button" className="avatar-btn" aria-label={s.switchProfile} title={s.switchProfile} data-testid="switch-profile" onClick={() => go('profiles')}>
          <Avatar name={profile.avatar} size={50} />
          <Icon name="swap" size={20} />
        </button>
        <span className="stat flame" title={s.streak} aria-label={`${s.streak}: ${liveStreak(profile, now)}`} data-testid="streak">
          <Icon name="flame" /> {liveStreak(profile, now)}
        </span>
        <span className="stat xp" data-testid="xp">
          {profile.xp} <small>{s.xp}</small>
        </span>
        <span className="spacer" />
        <MuteButton />
      </header>

      <div className="content">
        <h1>{s.homeTitle}</h1>
        <button type="button" className="rohan-say" aria-label={s.replay} onClick={() => voice.say([greeting])}>
          <Rohan size="s" mood={voiceState.phase === 'speaking' ? 'talk' : reviews.length ? 'sleepy' : dawn ? 'cheer' : 'idle'} />
          <span className="bubble">
            {greeting} <Icon name="sound" size={22} />
          </span>
        </button>

        <div className={`houses count-${concepts.length}`}>
          {concepts.map((id) => {
            const progress = profile.concepts[id];
            const stars = progress?.stars.length || 0;
            const lit = Boolean(progress?.lit);
            return (
              <button
                key={id}
                type="button"
                className={`house-btn ${lit ? 'lit' : ''}`}
                data-testid={`house-${id}`}
                data-lit={lit}
                aria-label={`${pack.concepts[id].title}, ${stars} ${s.stars}`}
                onClick={() => {
                  sfx('tap', store.muted);
                  startLesson(id, reviews.includes(id));
                }}
              >
                <svg viewBox="-20 0 160 118" className="house-art">
                  <defs>
                    <radialGradient id="halo">
                      <stop offset="0" stopColor="#FFD166" stopOpacity=".75" />
                      <stop offset="1" stopColor="#FFD166" stopOpacity="0" />
                    </radialGradient>
                  </defs>
                  <House lit={lit} wall={WALLS[id][0]} roof={WALLS[id][1]} />
                </svg>
                <span className="house-name">
                  <ConceptPicture concept={id} size={34} />
                  <span>{pack.concepts[id].title}</span>
                </span>
                <span className="house-stars" aria-hidden="true">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className={i < stars ? 'on' : ''}>
                      <Icon name="star" size={22} />
                    </span>
                  ))}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="dock actions">
        {missions.length > 0 && (
          <button type="button" className="btn action mission" data-testid="mission-badge" onClick={() => go('mission', { concept: missions[0], from: 'home' })}>
            <Icon name="scroll" />
            <span>{s.mission}</span>
            <b>{missions.length}</b>
          </button>
        )}
        {reviews.length > 0 && (
          <button type="button" className="btn action review" data-testid="review-bell" onClick={() => startLesson(reviews[0], true)}>
            <Icon name="bell" />
            <span>{s.review}</span>
            <b>{reviews.length}</b>
          </button>
        )}
        {profile.badges > 0 && (
          <button type="button" className="btn action badges" data-testid="badges" onClick={() => voice.say([`${s.badges}: ${profile.badges}`])}>
            <Icon name="badge" />
            <span>{s.badges}</span>
            <b>{profile.badges}</b>
          </button>
        )}
        <HoldButton label={s.adult} hint={s.adultHold} onHeld={() => go('adult')} />
      </div>
    </main>
  );
}
