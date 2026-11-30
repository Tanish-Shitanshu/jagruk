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

/** Whole-answer readings built from each recognition alternative, best first. */
export function alternativesOf(segments) {
  const best = mergeSegments(segments.map((s) => s[0] || ''));
  const depth = Math.max(0, ...segments.map((s) => s.length));
  const others = [];
  for (let k = 1; k < depth; k += 1) {
    const reading = mergeSegments(segments.map((s) => s[k] || s[0] || ''));
    if (reading && reading !== best && !others.includes(reading)) others.push(reading);
  }
  return others;
}

/** `waitMs` closes a mic that opened by itself and then heard nothing at all. */
export function startListening({ lang, onInterim, onDone, onError, alternatives = 1, waitMs = 0 }) {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) {
    onError('unsupported');
    return { stop() {}, abort() {} };
  }
  let recognition = null;
  let committed = []; // finals from earlier restarts
  let current = [];
  const segments = []; // every alternative of every final result
  let currentSegments = [];
  let interim = '';
  let confidences = [];
  let over = false;
  let stopping = false;
  let restarts = 0;
  let silence = null;
  let stopFallback = null;
  const limit = setTimeout(() => stop(), MAX_MS);
  const patience = waitMs ? setTimeout(() => !text() && stop(), waitMs) : null;

  const text = () => mergeSegments([...committed, ...current, interim]);

  function cleanUp() {
    over = true;
    clearTimeout(limit);
    clearTimeout(patience);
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
    const others = alternativesOf([...segments, ...currentSegments]).filter((t) => t !== heard);
    cleanUp();
    if (heard) onDone(heard, confidence, others);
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
    recognition.maxAlternatives = alternatives;
    recognition.onresult = (event) => {
      const finals = [];
      const partial = [];
      confidences = [];
      currentSegments = [];
      for (let i = 0; i < event.results.length; i += 1) {
        const result = event.results[i];
        const best = result[0];
        if (result.isFinal) {
          finals.push(best.transcript);
          currentSegments.push(Array.from({ length: result.length }, (_, k) => result[k].transcript));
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
      segments.push(...currentSegments);
      currentSegments = [];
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
