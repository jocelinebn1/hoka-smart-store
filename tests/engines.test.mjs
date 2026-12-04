import test from 'node:test';
import assert from 'node:assert/strict';
import { summarizeReviews, validatePercent } from '../assets/js/engines/summarizer.js';
import { tierFor, addPoints } from '../assets/js/engines/rewardsEngine.js';
import { bestValue, compareRows } from '../assets/js/engines/compareEngine.js';
import { parseQuery } from '../assets/js/engines/nlsearch.js';
import { faqSearch } from '../assets/js/engines/chatBasic.js';
import { ownsOrder, TOOLS } from '../assets/js/engines/chatTools.js';

test('summarizer percent within 1', () => {
  const r=[{rating:5,pros:['a'],cons:[]},{rating:2,pros:[],cons:['b']}];
  const s=summarizeReviews(r);
  assert.ok(validatePercent(s.percentPositive,r));
});

test('rewards tier', () => { assert.equal(tierFor(600),'Pacer'); });

test('compare bestValue', () => {
  const p=[{price:100,rating:4,reviewCount:10,line:'x'},{price:200,rating:5,reviewCount:20,line:'y'}];
  assert.ok(bestValue(p));
});

test('nlsearch id', () => { const q=parseQuery('sepatu trail wanita'); assert.equal(q.gender,'women'); assert.equal(q.category,'trail'); });

test('chatBasic faq', () => { const r=faqSearch([{q:'size guide',a:'x'}],'size'); assert.equal(r.length,1); });

test('chatTools ownsOrder', () => { assert.equal(ownsOrder({userId:'u1'}, {id:'u1'}),true); assert.equal(ownsOrder({userId:'u2'},{id:'u1'}),false); });

test('9 tools', () => { assert.equal(TOOLS.length,9); });
