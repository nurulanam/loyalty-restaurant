import test from 'node:test';
import assert from 'node:assert/strict';
import {maybeOfferNotifications} from '../src/notification-intro.mjs';
test('first prompt is remembered; grants and denials are never re-prompted', async()=>{
  const saved=new Map();let count=0;
  const run=display=>maybeOfferNotifications({storage:{getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)},check:async()=>({display}),show:()=>{count++;return true}});
  await run('granted');await run('denied');assert.equal(count,0);
  await run('prompt');await run('prompt');assert.equal(count,1);
});
