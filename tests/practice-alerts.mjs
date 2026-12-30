import test from 'node:test';
import assert from 'node:assert/strict';
import {upcomingPracticeAlerts} from '../src/practice-alerts.mjs';
test('practice deadlines use launch time, not permission grant time',()=>{
  const opened=1000;
  assert.deepEqual(upcomingPracticeAlerts(opened,opened+26000).map(n=>[n.id,+n.schedule.at]),[[101,61000],[102,91000]]);
  assert.deepEqual(upcomingPracticeAlerts(opened,opened+65000).map(n=>n.id),[102]);
  assert.deepEqual(upcomingPracticeAlerts(opened,opened+91000),[]);
});
