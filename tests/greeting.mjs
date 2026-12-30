import test from 'node:test';
import assert from 'node:assert/strict';
import {greeting} from '../src/greeting.mjs';
test('dashboard greeting follows local time boundaries',()=>{
  for(const [hour,expected] of [[0,'evening'],[5,'morning'],[11,'morning'],[12,'afternoon'],[17,'afternoon'],[18,'evening'],[23,'evening']])
    assert.equal(greeting(hour),`Good ${expected}`);
});
import {dashboardActivity} from '../src/greeting.mjs';
test('dashboard activity links to the menu, nearest individual card, or earned rewards',()=>{
 const names=['Coffee','Tea'];assert.equal(dashboardActivity([0,0],names).action,'menu');assert.deepEqual(dashboardActivity([3,5],names),{text:'You’re 1 stamp away from a free Tea.',action:'card',index:1});assert.equal(dashboardActivity([5,6],names).action,'rewards');
});
