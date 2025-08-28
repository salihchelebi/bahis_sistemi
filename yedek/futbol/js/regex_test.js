import { SampleData } from './sampleData.js';
import { parseAllMarkets } from './eFootball.js';

const res = parseAllMarkets(SampleData.text, console.log);
console.log('--- RESULT ---');
console.log(JSON.stringify({ms:res.ms, ou:res.ou, tt:res.tt}, null, 2));
