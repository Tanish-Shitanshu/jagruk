// localStorage, or memory when the browser blocks it.
function pick() {
  try {
    const s = window.localStorage;
    s.getItem('jagruk');
    return s;
  } catch {
    const memory = new Map();
    return { getItem: (k) => memory.get(k) ?? null, setItem: (k, v) => memory.set(k, v) };
  }
}

export const storage = pick();
