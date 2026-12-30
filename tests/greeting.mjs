import test from 'node:test';
import assert from 'node:assert/strict';
import {greeting} from '../src/greeting.mjs';
test('dashboard greeting follows local time boundaries',()=>{
  for(const [hour,expected] of [[0,'evening'],[5,'morning'],[11,'morning'],[12,'afternoon'],[17,'afternoon'],[18,'evening'],[23,'evening']])
    assert.equal(greeting(hour),`Good ${expected}`);
});
