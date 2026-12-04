import test from 'node:test';
import assert from 'node:assert/strict';
import { rankStores, haversine } from '../assets/js/engines/storeRanker.js';

test('haversine sane', () => {
  const d = haversine({lat:-6.1754,lng:106.8272},{lat:-6.2,lng:106.8});
  assert.ok(d > 0 && d < 10);
});

test('rank excludes out of stock last', () => {
  const stores=[{id:'a',latLng:{lat:-6.17,lng:106.82},hours:{open:'10:00',close:'22:00'}},{id:'b',latLng:{lat:-6.18,lng:106.83},hours:{open:'10:00',close:'22:00'}}];
  const inv={'a':{'9':5},'b':{'9':0}};
  const r=rankStores({stores,userLatLng:{lat:-6.1754,lng:106.8272},size:'9',inventory:inv});
  assert.equal(r[0].store.id,'a');
  assert.equal(r[1].store.id,'b');
  assert.equal(r[1].inStock,false);
});

test('closed store scores lower', () => {
  const stores=[{id:'a',latLng:{lat:-6.17,lng:106.82},hours:{open:'10:00',close:'11:00'}},{id:'b',latLng:{lat:-6.18,lng:106.83},hours:{open:'10:00',close:'22:00'}}];
  const inv={'a':{'9':5},'b':{'9':5}};
  const now=new Date(); now.setHours(12,0,0,0);
  const r=rankStores({stores,userLatLng:{lat:-6.1754,lng:106.8272},size:'9',inventory:inv,now});
  assert.equal(r[0].store.id,'b');
});

test('all-zero stock appends out of stock', () => {
  const stores=[{id:'a',latLng:{lat:-6.17,lng:106.82},hours:{open:'10:00',close:'22:00'}}];
  const inv={'a':{'9':0}};
  const r=rankStores({stores,userLatLng:{lat:-6.1754,lng:106.8272},size:'9',inventory:inv});
  assert.equal(r[0].inStock,false);
});

test('overstock tie-break', () => {
  const stores=[{id:'a',latLng:{lat:-6.17,lng:106.82},hours:{open:'10:00',close:'22:00'}},{id:'b',latLng:{lat:-6.17,lng:106.82},hours:{open:'10:00',close:'22:00'}}];
  const inv={'a':{'9':10},'b':{'9':5}};
  const r=rankStores({stores,userLatLng:{lat:-6.1754,lng:106.8272},size:'9',inventory:inv});
  assert.equal(r[0].store.id,'a');
});
