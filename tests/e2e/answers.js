// A child's winning answers per language and concept. Steps: teach, idea ids, mistake, why.
// Beta packs keep theirs in tests/beta/<code>.e2e.json.
import fs from 'node:fs';

const beta = new URL('../beta/', import.meta.url);
const extra = Object.fromEntries(
  (fs.existsSync(beta) ? fs.readdirSync(beta) : [])
    .filter((f) => f.endsWith('.e2e.json'))
    .map((f) => [f.replace('.e2e.json', ''), { leaves: JSON.parse(fs.readFileSync(new URL(f, beta))) }]),
);

export default {
  ...extra,
  'hi-IN': {
    leaves: { teach: 'पत्ते धूप से खाना बनाते हैं', L1: 'खाना बनाती हैं', L2: 'धूप', L3: 'पानी और हवा', mistake: 'नहीं गलत है', why: 'क्योंकि पत्ते धूप से खाना बनाते हैं' },
    evaporation: { teach: 'पानी भाप बन जाता है', E1: 'भाप', E2: 'हवा में', E3: 'धूप से', mistake: 'नहीं पानी भाप बनकर हवा में जाता है', why: 'पानी भाप बन जाता है' },
    friction: { teach: 'जब दो चीज़ें रगड़ती हैं तब घर्षण लगता है', F1: 'जब चीज़ें छूती हैं', F2: 'रोकता है', F3: 'खुरदरे कपड़े पर', mistake: 'गलत चिकने फर्श पर घर्षण कम होता है', why: 'चिकने फर्श पर घर्षण कम होता है' },
  },
  'en-IN': {
    leaves: { teach: 'leaves make food using sunlight', L1: 'they make food', L2: 'sunlight', L3: 'water and air', mistake: 'no that is wrong', why: 'because leaves make food using sunlight' },
    evaporation: { teach: 'water turns into vapour', E1: 'vapour', E2: 'into the air', E3: 'heat and wind', mistake: 'no the water goes into the air', why: 'the water becomes vapour' },
    friction: { teach: 'friction acts when two things touch', F1: 'when things touch', F2: 'it stops the coin', F3: 'on the rough cloth', mistake: 'no smooth floors have less friction', why: 'smooth floors have less friction' },
  },
};
