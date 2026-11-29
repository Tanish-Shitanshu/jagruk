// The language registry. Adding a language = add a folder with index.js and one
// line here. No app logic changes (see README "How to add a language").
import hi from './hi-IN/index.js';
import en from './en-IN/index.js';
import bn from './bn-IN/index.js';
import mr from './mr-IN/index.js';

export const ALL_PACKS = [hi, en, bn, mr];

/** Languages offered in the picker (every one has passed the ship gate). */
export const PACKS = ALL_PACKS;
export const DEFAULT_LANG = 'hi-IN';

export const getPack = (code) => PACKS.find((p) => p.code === code) || PACKS[0];

export const conceptsOf = (pack) => Object.keys(pack.concepts);

/** Fill {name} placeholders. */
export const fill = (template, values = {}) =>
  String(template).replace(/\{(\w+)\}/g, (_, k) => (k in values ? values[k] : `{${k}}`));
