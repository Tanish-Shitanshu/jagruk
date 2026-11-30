// Spoken-style descriptions of the drawing board, for screen readers.
const ITEMS = {
  leaves: {
    // [with a plant on the board, without one]
    leaf: { en: ['a plant with a stem and a leaf'], hi: ['तने और पत्ती वाला पौधा'] },
    food: { en: ['the leaf making food', 'food being made'], hi: ['खाना बनाती पत्ती', 'बनता हुआ खाना'] },
    sun: { en: ['sunlight reaching the leaf', 'the sun'], hi: ['पत्ती तक पहुँचती धूप', 'सूरज'] },
    water: { en: ['water climbing up the stem', 'drops of water'], hi: ['तने से ऊपर चढ़ता पानी', 'पानी की बूँदें'] },
    air: { en: ['carbon dioxide from the air going into the leaf', 'air with carbon dioxide'], hi: ['हवा से पत्ती में जाती कार्बन डाइऑक्साइड', 'कार्बन डाइऑक्साइड वाली हवा'] },
  },
  evaporation: {
    cloth: { en: ['a wet cloth on a line'], hi: ['रस्सी पर टँगा गीला कपड़ा'] },
    vapour: { en: ['water turning into vapour'], hi: ['भाप बनता पानी'] },
    rise: { en: ['vapour rising into the air'], hi: ['हवा में ऊपर उठती भाप'] },
    heat: { en: ['the sun giving warmth'], hi: ['गर्मी देता सूरज'] },
    wind: { en: ['wind blowing'], hi: ['चलती हुई हवा'] },
  },
  friction: {
    // [with a coin on the board, without one]
    coin: { en: ['a coin sliding on a floor'], hi: ['फ़र्श पर फिसलता सिक्का'] },
    surface: { en: ['two surfaces touching each other'], hi: ['एक-दूसरे को छूती दो सतहें'] },
    brake: { en: ['friction pushing backwards, slowing the coin until it stops', 'friction pushing against the sliding'], hi: ['पीछे की ओर लगता घर्षण, जो सिक्के को धीमा करके रोकता है', 'फिसलने की उलटी दिशा में लगता घर्षण'] },
    rough: { en: ['a short slide on rough cloth'], hi: ['खुरदुरे कपड़े पर थोड़ी दूर की फिसलन'] },
    smooth: { en: ['a long slide on smooth tiles'], hi: ['चिकनी टाइलों पर लंबी फिसलन'] },
  },
};

const IDEAS = {
  leaves: {
    LM1: ['roots eating the soil while the plant stays hungry', 'मिट्टी खाती जड़ें, और भूखा पौधा'],
    LM2: ['a leaf swallowing sunlight as its food', 'धूप को खाने की तरह निगलती पत्ती'],
    LM3: ['oxygen going into a leaf, with no food appearing', 'पत्ती में जाती ऑक्सीजन, पर कोई खाना नहीं बनता'],
    LM4: ['a leaf under the moon and a lamp at night, with no food', 'रात में चाँद और लैंप के नीचे पत्ती, पर कोई खाना नहीं'],
    LM5: ['a cooking pot among the roots, with nothing cooking', 'जड़ों के पास रखा बर्तन, जिसमें कुछ नहीं पकता'],
    LM6: ['a drooping plant in the dark with the sun crossed out', 'अँधेरे में मुरझाता पौधा, और कटा हुआ सूरज'],
    LM7: ['a weak plant given only a glass of water as its meal', 'खाने में सिर्फ़ एक गिलास पानी पाता कमज़ोर पौधा'],
  },
  evaporation: {
    EM1: ['water vanishing with a poof into nowhere', 'पानी का अचानक गायब हो जाना'],
    EM2: ['water hiding inside a cloth that stays soggy', 'कपड़े के अंदर छिपा पानी, और कपड़ा गीला ही'],
    EM3: ['the sun drinking the water through a straw', 'स्ट्रॉ से पानी पीता सूरज'],
    EM4: ['wet clothes stuck in the shade, where only the sun is allowed to dry them', 'छाँव में गीले पड़े कपड़े, मानो सिर्फ़ धूप ही सुखा सकती हो'],
    EM5: ['snow and ice around a cloth that stays frozen and wet', 'बर्फ़ के बीच जमा हुआ गीला कपड़ा'],
    EM6: ['a boiling pot under a washing line', 'कपड़े की रस्सी के नीचे उबलता बर्तन'],
    EM7: ['all the water dripping into the ground while the cloth stays damp', 'सारा पानी ज़मीन में टपकता हुआ, और कपड़ा अब भी नम'],
  },
  friction: {
    FM1: ['a coin gripped tight on a smooth floor, as if smooth meant more friction', 'चिकने फ़र्श पर कसकर पकड़ा सिक्का, मानो चिकनी सतह पर घर्षण ज़्यादा हो'],
    FM2: ['friction pointing forward and speeding up a coin on a rough floor', 'खुरदुरे फ़र्श पर आगे की ओर लगता घर्षण, जो सिक्के को तेज़ करता है'],
    FM3: ['a tired coin stopping all by itself', 'थककर अपने आप रुकता सिक्का'],
    FM4: ['friction acting on a coin floating above the floor', 'फ़र्श से ऊपर तैरते सिक्के पर लगता घर्षण'],
    FM5: ['a coin sliding for ever on glass with zero friction', 'काँच पर बिना घर्षण के हमेशा फिसलता सिक्का'],
    FM6: ['a big downward pull of gravity stopping a sliding coin', 'नीचे की ओर लगता गुरुत्व बल, जो फिसलते सिक्के को रोकता है'],
  },
};

/** What the board will really draw: unknown ids are dropped. */
export function cleanScene(scene) {
  const concept = ITEMS[scene?.concept] ? scene.concept : null;
  const known = (id) => Boolean(concept && id && Object.hasOwn(IDEAS[concept], id));
  const items = concept ? [...new Set(scene.items || [])].filter((i) => Object.hasOwn(ITEMS[concept], i)) : [];
  const wrong = known(scene?.wrong) ? scene.wrong : null;
  const repaired = !wrong && known(scene?.repaired) ? scene.repaired : null;
  return { concept, items, fresh: scene?.fresh || [], wrong, repaired };
}

export function describeScene(scene, lang) {
  const { concept, items, wrong, repaired } = cleanScene(scene);
  const hi = lang === 'hi-IN';
  const code = hi ? 'hi' : 'en';
  if (wrong) {
    const idea = IDEAS[concept][wrong][hi ? 1 : 0];
    return hi ? `चित्र में है: ${idea}। लेकिन यह काम नहीं कर रहा।` : `The drawing shows ${idea}, but it is not working.`;
  }
  const anchor = items.includes(concept === 'friction' ? 'coin' : 'leaf');
  const list = items.map((i) => {
    const forms = ITEMS[concept][i][code];
    return forms[anchor ? 0 : forms.length - 1];
  });
  const drawn = list.length ? (hi ? `चित्र में है: ${list.join('; ')}।` : `The drawing shows ${list.join('; ')}.`) : '';
  if (repaired) return `${drawn} ${hi ? 'अब यह काम कर रहा है।' : 'Now it works.'}`.trim();
  return drawn || (hi ? 'खाली ड्रॉइंग बोर्ड और एक पेंसिल।' : 'A blank drawing board with a pencil.');
}
