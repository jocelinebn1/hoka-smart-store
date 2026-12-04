import test from 'node:test';
import assert from 'node:assert/strict';
import { cosine, updateProfile, matchPercent } from '../assets/js/engines/recommender.js';

test('cosine identical =1', () => assert.equal(cosine([1,2,3],[1,2,3]),1));
test('updateProfile moves toward v', () => {
  const p=[0,0]; const v=[1,1]; const np=updateProfile(p,v,1,0.2);
  assert.ok(np[0]>0 && np[1]>0);
});
test('matchPercent range', () => {
  const m=matchPercent(0.5,0,1); assert.ok(m>=50 && m<=99);
});
