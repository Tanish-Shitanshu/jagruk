// Stars with evidence. Nothing is saved until the child leaves this screen.
import { useEffect, useMemo } from 'react';
import { useApp } from '../state/context.js';
import Rohan from '../components/Rohan.jsx';
import { House } from '../components/Scene.jsx';
import { Icon } from '../components/art.jsx';
import { Confetti, MuteButton, useCountUp } from '../components/widgets.jsx';
import { summary, discard } from '../../../shared/lesson.js';
import { dayNumber, nextStreak } from '../../../shared/progress.js';
import { fill } from '../../../shared/lang/index.js';
import { sfx } from '../voice/sfx.js';

export default function Result() {
  const { store, pack, profile, voice, redo, leaveResult, date } = useApp();
  const s = pack.strings;
  const lesson = store.pending;
  const result = useMemo(() => summary(lesson), [lesson]);
  const concept = pack.concepts[result.concept];
  const xp = useCountUp(result.xp);
  const lit = result.lit || Boolean(profile.concepts[result.concept]?.lit);
  const streak = nextStreak(profile, dayNumber(date()));
  const headline = result.stars ? fill(s.starsEarned, { n: result.stars }) : s.noStars;
  const spoken = useMemo(() => [headline, lit ? s.houseLit : s.houseDark], [headline, lit, s]);

  useEffect(() => {
    sfx(result.stars ? 'cheer' : 'tap', store.muted);
    voice.say(spoken);
    // Speak once for this result.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson.id, spoken]);

  const earned = result.ideas.filter((i) => i.status === 'present');
  const wrongIdeas = pack.misconceptions?.[result.concept] || {};
  // Rohan's own mistake needs no second explanation if its card is already below.
  const showCorrection = !result.caught && ![...result.fixes.map((f) => f.id), ...result.unfixed].includes(result.planted);
  const correction = wrongIdeas[result.planted]?.explain || concept.correction;

  return (
    <main className="screen result">
      {(result.stars > 0 || result.fixes.length > 0) && <Confetti />}
      <header className="topbar">
        <span className="stat flame" data-testid="result-streak">
          <Icon name="flame" /> {streak}
        </span>
        <span className="stat xp" data-testid="result-xp" data-xp={result.xp}>
          {fill(s.xpGained, { n: xp })}
        </span>
        <span className="spacer" />
        <button type="button" className="icon-btn" aria-label={s.replay} onClick={() => voice.say(spoken)}>
          <Icon name="replay" />
        </button>
        <MuteButton />
      </header>

      <div className="content">
        <h1>{s.resultTitle}</h1>
        <div className="big-stars" data-testid="stars" data-stars={result.stars}>
          {[0, 1, 2].map((i) => (
            <span key={i} className={i < result.stars ? 'won' : ''} style={{ animationDelay: `${0.25 + i * 0.35}s` }}>
              <Icon name="star" size={i === 1 ? 96 : 76} />
            </span>
          ))}
        </div>
        <div className="result-hero">
          <Rohan size="s" mood={result.stars ? 'cheer' : 'idle'} />
          <svg viewBox="-30 -4 180 120" className={`house-art ${lit ? 'waking' : ''}`}>
            <defs>
              <radialGradient id="halo">
                <stop offset="0" stopColor="#FFD166" stopOpacity=".75" />
                <stop offset="1" stopColor="#FFD166" stopOpacity="0" />
              </radialGradient>
            </defs>
            <House lit={lit} />
          </svg>
        </div>
        <p className="headline">
          {headline}
          <br />
          {lit ? s.houseLit : s.houseDark}
        </p>

        {result.fixes.map((fix) => (
          <article key={fix.id} className="card evidence fixed" data-testid={`fixed-${fix.id}`}>
            <button type="button" className="idea" onClick={() => voice.say([wrongIdeas[fix.id].explain])}>
              <span className="mini-star green">
                <Icon name="check" />
              </span>
              <span>
                {pack.ladder.fixedTitle} {fix.helped && <small>({pack.ladder.withHint})</small>}
              </span>
              <Icon name="sound" size={22} />
            </button>
            {fix.said && (
              <>
                <p className="why">{pack.ladder.youSaid}</p>
                <blockquote className="before" lang={pack.code}>“{fix.said}”</blockquote>
              </>
            )}
            <p className="why">{pack.ladder.rohanAsked}</p>
            <p className="asked">{wrongIdeas[fix.id].test}</p>
            <p className="why">{pack.ladder.youFixed}</p>
            <blockquote lang={pack.code}>“{fix.words}”</blockquote>
            <button type="button" className="btn overrule" data-testid={`notsaid-${fix.id}`} onClick={() => redo(discard(lesson, `fix:${fix.id}`))}>
              <Icon name="cross" size={22} /> {s.notSaid}
            </button>
          </article>
        ))}

        {earned.map((idea) => (
          <article key={idea.id} className="card evidence" data-testid={`evidence-${idea.id}`}>
            <button type="button" className="idea" onClick={() => voice.say([concept.ideas[idea.id].label])}>
              <span className="mini-star">
                <Icon name="star" />
              </span>
              <span>{concept.ideas[idea.id].label}</span>
              <Icon name="sound" size={22} />
            </button>
            <p className="why">{s.whyStar}</p>
            <blockquote lang={pack.code}>“{idea.quote}”</blockquote>
            <button type="button" className="btn overrule" data-testid={`notsaid-${idea.id}`} onClick={() => redo(discard(lesson, idea.id))}>
              <Icon name="cross" size={22} /> {s.notSaid}
            </button>
          </article>
        ))}

        {result.unfixed.map((id) => (
          <article key={id} className="card correction" data-testid={`learn-${id}`}>
            <p className="why">{pack.ladder.toLearn}</p>
            <button type="button" className="idea" onClick={() => voice.say([wrongIdeas[id].explain])}>
              <span>{wrongIdeas[id].explain}</span>
              <Icon name="sound" size={22} />
            </button>
          </article>
        ))}

        {result.caught && (
          <article className="card evidence catch" data-testid="evidence-catch">
            <button type="button" className="idea" onClick={() => voice.say([s.caughtIt])}>
              <span className="mini-star green">
                <Icon name="check" />
              </span>
              <span>{s.catchTitle}</span>
              <Icon name="sound" size={22} />
            </button>
            <p className="why">{s.whyStar.split(/[?？]\s*/).pop()}</p>
            <blockquote lang={pack.code}>“{result.catchQuote}”</blockquote>
            <button type="button" className="btn overrule" data-testid="notsaid-catch" onClick={() => redo(discard(lesson, 'catch'))}>
              <Icon name="cross" size={22} /> {s.notSaid}
            </button>
          </article>
        )}
        {showCorrection && (
          <article className="card correction" data-testid="correction">
            <button type="button" className="idea" onClick={() => voice.say([correction])}>
              <span>{correction}</span>
              <Icon name="sound" size={22} />
            </button>
          </article>
        )}
        {result.offline && <p className="offline-tag">{s.offlineChecker}</p>}
      </div>

      <div className="dock">
        <button type="button" className="btn big go" data-testid="continue" onClick={leaveResult}>
          {s.continue}
        </button>
      </div>
    </main>
  );
}
