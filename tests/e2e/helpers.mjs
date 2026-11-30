// Playwright helpers with a mocked SpeechRecognition and speechSynthesis.
// The real microphone cannot be tested here.

/** Runs inside the page before the app loads. */
export function mockSpeech({ recognition = true, handsFree = false, voices = ['hi-IN', 'en-IN', 'bn-IN', 'mr-IN', 'ta-IN', 'te-IN'] } = {}) {
  // Most scenarios tap the mic themselves; hands-free ones ask for the app's default.
  if (!handsFree && !localStorage.getItem('jagruk')) {
    localStorage.setItem('jagruk', JSON.stringify({ v: 1, profiles: [], handsFree: false }));
  }
  window.__spoken = [];
  window.__overlap = 0;
  let queue = [];
  let speaking = false;
  class Utterance {
    constructor(text) {
      this.text = text;
    }
  }
  const synth = {
    getVoices: () => voices.map((lang) => ({ lang, name: `Test ${lang}` })),
    speak(u) {
      speaking = true;
      if (u.text.trim()) window.__spoken.push({ text: u.text, voice: u.voice?.lang });
      queue.push(setTimeout(() => {
        speaking = false;
        u.onend?.();
      }, 20));
    },
    cancel() {
      queue.forEach(clearTimeout);
      queue = [];
      speaking = false;
    },
    addEventListener() {},
  };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  window.SpeechSynthesisUtterance = Utterance;
  class Recognition {
    start() {
      if (window.__rec) throw new DOMException('already started', 'InvalidStateError');
      if (speaking) window.__overlap += 1;
      window.__rec = this;
      window.__lang = this.lang;
      window.__alternatives = this.maxAlternatives;
      window.__opened = (window.__opened || 0) + 1;
    }
    stop() {
      setTimeout(() => {
        if (window.__rec === this) window.__rec = null;
        this.onend?.();
      }, 10);
    }
    abort() {
      if (window.__rec === this) window.__rec = null;
    }
  }
  window.__say = (text, confidence = 0.9, others = []) => {
    const all = [text, ...others].map((transcript) => ({ transcript, confidence }));
    const result = Object.assign(all, { isFinal: true });
    window.__rec.onresult({ results: [result] });
  };
  window.__error = (error) => {
    const rec = window.__rec;
    window.__rec = null;
    rec.onerror({ error });
  };
  if (recognition) {
    window.SpeechRecognition = Recognition;
    window.webkitSpeechRecognition = Recognition;
  } else {
    delete window.SpeechRecognition;
    delete window.webkitSpeechRecognition;
    window.SpeechRecognition = undefined;
    window.webkitSpeechRecognition = undefined;
  }
}

export const tid = (page, id) => page.locator(`[data-testid="${id}"]`);

export async function open(browser, base, { width = 390, height = 844, test = false, speech = {} } = {}) {
  const context = await browser.newContext({ viewport: { width, height } });
  await context.addInitScript(mockSpeech, speech);
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${base}/${test ? '?test=1' : ''}`);
  return { context, page, errors };
}

/** Welcome -> consent -> new profile -> village. */
export async function onboard(page, { lang = 'hi-IN', cls = 5, avatar = 'tiger' } = {}) {
  await tid(page, `lang-${lang}`).click();
  await tid(page, 'start').click();
  await tid(page, 'consent').click();
  await tid(page, `avatar-${avatar}`).click();
  await tid(page, `class-${cls}`).click();
  await tid(page, 'create-profile').click();
  await tid(page, 'house-leaves').waitFor();
}

export const micReady = (page) =>
  page.waitForFunction(() => {
    const mic = document.querySelector('[data-testid="mic"]');
    return mic && !mic.disabled && ['idle', 'confirming'].includes(mic.dataset.phase);
  });

/** Wait until the app wants the next answer, or has moved to another screen. */
export const settled = (page) =>
  page.waitForFunction(() => {
    if (document.querySelector('[data-testid="stars"], [data-testid="distress"], [data-testid="badge-win"]')) return true;
    const mic = document.querySelector('[data-testid="mic"]');
    return mic && !mic.disabled && ['idle', 'confirming'].includes(mic.dataset.phase);
  });

/** Tap the mic, say something, tap again. */
export async function say(page, text, confidence = 0.9) {
  await micReady(page);
  await tid(page, 'mic').click();
  await page.waitForFunction(() => window.__rec);
  await page.evaluate(([t, c]) => window.__say(t, c), [text, confidence]);
  await tid(page, 'mic').click();
  await settled(page);
}

export const stepOf = (page) =>
  page.evaluate(() => {
    const el = document.querySelector('main.lesson');
    return el ? { step: el.dataset.step, idea: el.dataset.idea } : null;
  });

/** Answer a whole lesson from a script, accepting any read-back. Returns the steps seen. */
export async function playLesson(page, script) {
  const seen = [];
  for (let turn = 0; turn < 14; turn += 1) {
    await settled(page);
    if (await tid(page, 'stars').count()) return seen;
    if (await tid(page, 'readback').count()) {
      await tid(page, 'confirm-yes').click();
      await page.waitForTimeout(80);
      continue;
    }
    const at = await stepOf(page);
    const key = at.step === 'followup' || at.step === 'help' ? at.idea : at.step;
    seen.push(key);
    // Rohan's doubt ladder falls back to the mistake answer when a script has no "fix".
    await say(page, script[key] ?? script.mistake);
  }
  throw new Error(`lesson did not finish: ${seen.join(', ')}`);
}

export async function hold(page) {
  const button = tid(page, 'adult-hold');
  const box = await button.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(1450);
  await page.mouse.up();
}
