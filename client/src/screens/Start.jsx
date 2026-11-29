// Welcome, parent consent and profile screens.
import { useEffect, useState } from 'react';
import { useApp } from '../state/context.js';
import Rohan from '../components/Rohan.jsx';
import { Avatar, Icon } from '../components/art.jsx';
import { IconButton, MuteButton, SpeakButton } from '../components/widgets.jsx';
import { PACKS, fill, getPack } from '../../../shared/lang/index.js';
import { AVATARS, CLASSES, newProfile } from '../../../shared/progress.js';
import { serverMode } from '../check.js';
import { sfx } from '../voice/sfx.js';

export function Welcome() {
  const { store, update, pack, voice, voiceState, begin } = useApp();
  const choose = (code) => {
    update({ lang: code });
    const next = getPack(code);
    voice.configure(next, store.muted);
    sfx('tap', store.muted);
    voice.say([next.strings.hello]);
  };
  return (
    <main className="screen welcome">
      <header className="topbar end">
        <MuteButton />
      </header>
      <div className="content">
        <div className="landing">
          <Rohan size="l" mood={voiceState.phase === 'speaking' ? 'talk' : 'idle'} />
        </div>
        <h1 className="logo">{pack.strings.appName}</h1>
        <p className="tagline">{pack.strings.tagline}</p>
        <h2 className="small-title">{pack.strings.chooseLanguage}</h2>
        <div className={`lang-grid ${PACKS.length > 4 ? 'many' : ''}`} role="group" aria-label={pack.strings.chooseLanguage}>
          {PACKS.map((p) => (
            <button
              key={p.code}
              type="button"
              lang={p.code}
              className={`btn chip ${p.code === pack.code ? 'selected' : ''}`}
              aria-pressed={p.code === pack.code}
              data-testid={`lang-${p.code}`}
              onClick={() => choose(p.code)}
            >
              {p.nativeName}
            </button>
          ))}
        </div>
      </div>
      <div className="dock">
        <button
          type="button"
          className="btn big go"
          data-testid="start"
          onClick={() => {
            sfx('wake', store.muted);
            begin(); // this first tap unlocks audio
          }}
        >
          {pack.strings.start}
        </button>
      </div>
    </main>
  );
}

export function Consent() {
  const { update, pack, voice, go } = useApp();
  const [llm, setLlm] = useState(false);
  const s = pack.strings;
  useEffect(() => {
    let open = true;
    serverMode().then((mode) => {
      if (!open) return;
      setLlm(mode === 'llm');
      voice.say([s.consentBody, mode === 'llm' ? s.consentLlm : '']);
    });
    return () => {
      open = false;
    };
  }, [voice, s]);
  return (
    <main className="screen">
      <header className="topbar">
        <IconButton icon="back" label={s.back} onClick={() => go('welcome')} />
        <span className="spacer" />
        <IconButton icon="replay" label={s.replay} onClick={() => voice.say([s.consentBody, llm ? s.consentLlm : ''])} />
        <MuteButton />
      </header>
      <div className="content center">
        <div className="card consent">
          <span className="consent-icon">
            <Icon name="adult" size={56} />
          </span>
          <h1>{s.consentTitle}</h1>
          <p>{s.consentBody}</p>
          {llm && <p>{s.consentLlm}</p>}
        </div>
      </div>
      <div className="dock">
        <button
          type="button"
          className="btn big go"
          data-testid="consent"
          onClick={() => {
            update({ consent: true });
            go('profiles');
          }}
        >
          <Icon name="check" /> {s.consentAgree}
        </button>
      </div>
    </main>
  );
}

export function Profiles() {
  const { store, update, pack, voice, go, enterVillage } = useApp();
  const [creating, setCreating] = useState(store.profiles.length === 0);
  const [avatar, setAvatar] = useState(AVATARS.find((a) => !store.profiles.some((p) => p.avatar === a)) || AVATARS[0]);
  const [cls, setCls] = useState(4);
  const s = pack.strings;
  useEffect(() => {
    voice.say([creating ? s.pickAnimal : s.whoPlays]);
  }, [creating, voice, s]);

  const create = () => {
    const profile = newProfile({ avatar, cls, lang: pack.code }, `p${Date.now().toString(36)}`);
    enterVillage(profile.id, [...store.profiles, profile]);
  };

  return (
    <main className="screen profiles">
      <header className="topbar">
        <IconButton
          icon="back"
          label={s.back}
          onClick={() => (creating && store.profiles.length ? setCreating(false) : go('welcome'))}
        />
        <span className="spacer" />
        <MuteButton />
      </header>
      {!creating ? (
        <div className="content center">
          <h1>{s.whoPlays}</h1>
          <div className="tiles">
            {store.profiles.map((p) => (
              <SpeakButton key={p.id} say={s[`animal_${p.avatar}`]} className="tile" data-testid="profile-tile" onClick={() => enterVillage(p.id)}>
                <Avatar name={p.avatar} />
                <span>{s[`animal_${p.avatar}`]}</span>
                <small>{fill(s.classLabel, { n: p.cls })}</small>
              </SpeakButton>
            ))}
            <SpeakButton say={s.newProfile} className="tile new" data-testid="new-profile" onClick={() => setCreating(true)}>
              <span className="plus">+</span>
              <span>{s.newProfile}</span>
            </SpeakButton>
          </div>
        </div>
      ) : (
        <>
          <div className="content">
            <h1>{s.pickAnimal}</h1>
            <div className="tiles three">
              {AVATARS.map((a) => (
                <SpeakButton
                  key={a}
                  say={s[`animal_${a}`]}
                  className={`tile ${a === avatar ? 'selected' : ''}`}
                  aria-pressed={a === avatar}
                  data-testid={`avatar-${a}`}
                  onClick={() => setAvatar(a)}
                >
                  <Avatar name={a} size={64} />
                  <span>{s[`animal_${a}`]}</span>
                </SpeakButton>
              ))}
            </div>
            <h2>{s.pickClass}</h2>
            <div className="chips">
              {CLASSES.map((n) => (
                <SpeakButton
                  key={n}
                  say={fill(s.classLabel, { n })}
                  className={`chip ${n === cls ? 'selected' : ''}`}
                  aria-pressed={n === cls}
                  aria-label={fill(s.classLabel, { n })}
                  data-testid={`class-${n}`}
                  onClick={() => setCls(n)}
                >
                  {n}
                </SpeakButton>
              ))}
            </div>
            <h2>{s.pickLanguage}</h2>
            <div className={`lang-grid ${PACKS.length > 4 ? 'many' : ''}`}>
              {PACKS.map((p) => (
                <button
                  key={p.code}
                  type="button"
                  lang={p.code}
                  className={`btn chip ${p.code === pack.code ? 'selected' : ''}`}
                  aria-pressed={p.code === pack.code}
                  data-testid={`profile-lang-${p.code}`}
                  onClick={() => {
                    update({ lang: p.code });
                    voice.configure(p, store.muted);
                    voice.say([p.strings.hello]);
                  }}
                >
                  {p.nativeName}
                </button>
              ))}
            </div>
          </div>
          <div className="dock">
            <button type="button" className="btn big go" data-testid="create-profile" onClick={create}>
              <Avatar name={avatar} size={40} /> {s.go}
            </button>
          </div>
        </>
      )}
    </main>
  );
}
