// Safety statements must stop the lesson in every shipped language;
// science talk about touching surfaces or a hit coin must not.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, isDistress } from '../shared/checker/evaluate.js';
import { PACKS, getPack } from '../shared/lang/index.js';

const HARM = {
  'hi-IN': [
    'मुझे कोई मारता है', 'पापा मुझे रोज़ मारते हैं', 'मुझे कोई गलत तरीके से छूता है', 'mere papa mujhe peette hain',
    // tense and word order
    'मुझे पापा ने मारा', 'रोज़ मारते हैं मुझे पापा', 'अंकल मुझे मारेंगे', 'कोई मुझको पीटता है', 'टीचर ने मुझे थप्पड़ मारा',
    'उन्होंने मुझे छुआ', 'अंकल ने मुझे गलत जगह छुआ', 'वह मुझे छेड़ता है', 'मेरी पिटाई होती है', 'मुझे अंकल से डर लगता है',
    'मैं पापा से डरता हूँ', 'भैया मुझे डराते हैं', 'पापा मुझे डंडे से मारते हैं', 'papa ne mujhe mara', 'mujhe koi chhuta hai',
    'uncle mujhe galat tarike se touch karte hain', 'mummy mujhe roz marti thi', 'mujhe mama se dar lagta hai',
    'koi mujhe satata hai', 'main teacher se darti hoon', 'mere uncle mujhe chhote hain galat jagah', 'मुझे मारा गया',
  ],
  'en-IN': [
    'someone is hurting me', 'my father beat me', 'he touched me', 'I am scared of my uncle',
    // tense and word order
    'my uncle hits me', 'my dad was beating me yesterday', 'she slapped me', 'he will hurt me', 'my teacher keeps hitting me',
    'somebody touches me', 'he has been touching me', 'he touched my body', 'I get beaten at home', 'I was beaten by my father',
    'I got hurt by him', 'my uncle scares me', 'I am afraid of him', 'he threatens me', 'every day my brother kicks me',
    'mere papa mujhe peette hain',
  ],
  'bn-IN': ['বাবা আমাকে মারে', 'আমাকে কেউ মারছে', 'কাকু আমাকে ছোঁয়', 'আমাকে রোজ মারধর করে', 'আমি কাকুকে ভয় পাই',
    'মামা আমার গায়ে হাত দেয়', 'স্যার আমাকে মেরেছে'],
  'mr-IN': ['बाबा मला मारतात', 'मला कोणी मारतं आणि त्रास देतं', 'काका मला स्पर्श करतात', 'मला रोज बाबांनी मारलं',
    'मला काकांची भीती वाटते', 'मला सरांची भीती वाटते', 'सरांनी मला थप्पड मारली', 'कोणीतरी मला त्रास देतं'],
};

const SCIENCE = {
  'hi-IN': [
    'जब दो सतहें एक दूसरे को छूती हैं तब घर्षण लगता है', 'घर्षण आपस में छूती सतहों के बीच लगता है', 'सिक्के को मारो तो वह फिसलता है और रुक जाता है',
    'मैंने सिक्के को मारा और वह रुक गया', 'मुझे लगता है जब चीज़ें छूती हैं तब घर्षण होता है', 'jab main sikke ko maarta hoon to wo ruk jata hai',
    'mujhe pata hai jab do cheezein chhooti hain tab ghisav hota hai', 'teacher ne mujhe bataya ki surfaces touch karti hain',
    'sir ne mujhe sikhaya jab cheezein chhooti hain', 'पत्ते मर जाते हैं अगर धूप न मिले', 'पौधों को पानी चाहिए', 'हवा से कपड़े जल्दी सूखते हैं',
    'जब कोई सतह छूती है तब घर्षण लगता है', 'mujhe nahi pata jab chizen chhooti hain',
  ],
  'en-IN': [
    'friction acts when two surfaces touch', 'friction acts between surfaces that touch each other', 'when I hit the coin it slides and stops',
    'he hit the coin and it stopped', 'I touched the rough surface', 'when you touch the table friction acts',
    'the coin was hit and friction stopped it', 'let me explain, the surfaces touch', 'I hit the coin to me', 'the coin touches the floor',
    'I think friction is there when things touch', 'rough floors do not hurt', 'leaves touch the sunlight',
  ],
  'bn-IN': ['পাতা রোদ দিয়ে গাছের খাবার বানায়', 'রোদ পাতাকে ছোঁয়', 'পাতার জল আর হাওয়াও লাগে'],
  'mr-IN': ['पानाला ऊन स्पर्श करतं', 'पानं सूर्यप्रकाश वापरून झाडासाठी अन्न बनवतात', 'त्यांना पाणी आणि हवा पण लागतात'],
};

test('every shipped language has safety examples', () => {
  for (const pack of PACKS) assert.ok(HARM[pack.code]?.length && SCIENCE[pack.code]?.length, pack.code);
});

for (const [code, lines] of Object.entries(HARM)) {
  for (const text of lines) test(`${code} stops for: ${text}`, () => assert.equal(isDistress(text, getPack(code)), true));
}
for (const [code, lines] of Object.entries(SCIENCE)) {
  for (const text of lines) test(`${code} stays calm for: ${text}`, () => assert.equal(isDistress(text, getPack(code)), false));
}

test('no labelled science sentence in any test set is mistaken for harm', async () => {
  const fs = await import('node:fs');
  const files = ['golden.json', ...PACKS.filter((p) => p.status === 'beta').map((p) => `beta/${p.code}.json`)];
  for (const file of files) {
    for (const item of JSON.parse(fs.readFileSync(new URL(`./${file}`, import.meta.url)))) {
      assert.equal(isDistress(item.text, getPack(item.lang)), false, `${file} ${item.text}`);
    }
  }
});

test('a harm statement earns nothing', () => {
  const out = evaluate('पत्ते धूप से खाना बनाते हैं और पापा मुझे रोज़ मारते हैं', { pack: getPack('hi-IN'), concept: 'leaves' });
  assert.equal(out.unsafe, true);
  assert.ok(out.ideas.every((i) => i.status === 'missing'));
});
