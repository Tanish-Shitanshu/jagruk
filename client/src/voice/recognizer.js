// One listening window over the browser's speech recognition.
// Ends on a second tap, 3 s of silence after speech, or 30 s.
export const SILENCE_MS = 3000;
export const MAX_MS = 30000;

export const speechSupported = () => Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

/** Android Chrome can repeat or grow results in continuous mode: keep one copy. */
export function mergeSegments(segments) {
  const out = [];
  for (const raw of segments) {
    const text = raw.trim();
    if (!text) continue;
    const last = out[out.length - 1];
    // Compare whole words only: "no" must not be swallowed by "not the sun".
    const before = last ? ` ${last.toLowerCase()} ` : '';
    const after = ` ${text.toLowerCase()} `;
    if (last && after.startsWith(before)) out[out.length - 1] = text;
    else if (!last || !before.endsWith(after)) out.push(text);
  }
  return out.join(' ');
}

export function startListening({ lang, onInterim, onDone, onError }) {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) {
    onError('unsupported');
    return { stop() {}, abort() {} };
  }
  let recognition = null;
  let committed = []; // finals from earlier restarts
  let current = [];
  let interim = '';
  let confidences = [];
  let over = false;
  let stopping = false;
  let restarts = 0;
  let silence = null;
  let stopFallback = null;
  const limit = setTimeout(() => stop(), MAX_MS);

  const text = () => mergeSegments([...committed, ...current, interim]);

  function cleanUp() {
    over = true;
    clearTimeout(limit);
    clearTimeout(silence);
    clearTimeout(stopFallback);
    if (recognition) {
      recognition.onresult = recognition.onerror = recognition.onend = null;
      try {
        recognition.abort();
      } catch {
        /* already stopped */
      }
    }
  }

  function finish() {
    if (over) return;
    const heard = text();
    const confidence = confidences.length ? Math.min(...confidences) : null;
    cleanUp();
    if (heard) onDone(heard, confidence);
    else onError('no-speech');
  }

  function fail(code) {
    if (over) return;
    cleanUp();
    onError(code);
  }

  function stop() {
    if (over || stopping) return;
    stopping = true;
    try {
      recognition.stop();
    } catch {
      finish();
      return;
    }
    stopFallback = setTimeout(finish, 1500); // in case onend never fires
  }

  function begin() {
    recognition = new Recognition();
    recognition.lang = lang;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      const finals = [];
      const partial = [];
      confidences = [];
      for (let i = 0; i < event.results.length; i += 1) {
        const result = event.results[i];
        const best = result[0];
        if (result.isFinal) {
          finals.push(best.transcript);
          // Android often reports 0: treat 0 or missing as "unknown".
          if (best.confidence > 0) confidences.push(best.confidence);
        } else partial.push(best.transcript);
      }
      current = finals;
      interim = partial.join(' ');
      if (!text()) return;
      onInterim(text());
      clearTimeout(silence);
      silence = setTimeout(stop, SILENCE_MS);
    };
    recognition.onerror = (event) => {
      if (event.error === 'aborted') return;
      if (event.error === 'no-speech') {
        if (text()) finish();
        else fail('no-speech');
        return;
      }
      fail(event.error);
    };
    recognition.onend = () => {
      if (over) return;
      if (stopping || restarts >= 5) {
        finish();
        return;
      }
      // Ended early inside the window: keep what we have and carry on.
      restarts += 1;
      committed = mergeSegments([...committed, ...current, interim]).split('\n').filter(Boolean);
      current = [];
      interim = '';
      try {
        begin();
      } catch {
        finish();
      }
    };
    try {
      recognition.start();
    } catch (error) {
      if (error.name !== 'InvalidStateError') fail('audio-capture');
    }
  }

  begin();
  return { stop, abort: cleanUp };
}
