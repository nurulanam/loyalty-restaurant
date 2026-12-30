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
  assert.deepEqual(recordDelivery(read,101,true,false),offer);
  assert.equal(recordDelivery(read,999,true,false),read);
});
