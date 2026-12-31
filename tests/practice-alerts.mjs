import test from 'node:test';
import assert from 'node:assert/strict';
import {upcomingPracticeAlerts} from '../src/practice-alerts.mjs';
test('practice deadlines use launch time, not permission grant time',()=>{
  const opened=1000;
  assert.deepEqual(upcomingPracticeAlerts(opened,opened+26000).map(n=>[n.id,+n.schedule.at]),[[101,61000],[102,91000]]);
  assert.deepEqual(upcomingPracticeAlerts(opened,opened+65000).map(n=>n.id),[102]);
  assert.deepEqual(upcomingPracticeAlerts(opened,opened+91000),[]);
});
import {recordDelivery} from '../src/practice-alerts.mjs';
test('inbox tracks deliveries, keeps read status on resume and updates an open inbox',()=>{
  const offer=recordDelivery([],101,true,false);assert.deepEqual(offer,[{id:101,read:false}]);
  const read=[{id:101,read:true}];assert.equal(recordDelivery(read,101,false,false),read);
  assert.deepEqual(recordDelivery(read,102,true,true),[{id:102,read:true},...read]);
  assert.deepEqual(recordDelivery(read,101,true,false),[...offer,...read]);
  assert.equal(recordDelivery(read,999,true,false),read);
});
test('distinct launches accumulate history without duplicating the same delivery',()=>{let entries=[];for(let i=0;i<12;i++)entries=recordDelivery(entries,101,true,false,`101:${i}`);assert.equal(entries.length,12);assert.equal(entries[0].key,'101:11');assert.equal(recordDelivery(entries,101,false,false,'101:11'),entries)});
