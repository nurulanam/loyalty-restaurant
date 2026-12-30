import test from 'node:test';import assert from 'node:assert/strict';import {customize,cafeMenu} from '../src/cafe-menu.mjs';
test('coffee recipe and size determine price and separate bag lines',()=>{const p=cafeMenu.products[0],regular=customize(p,[0,0]),large=customize(p,[1,1]);assert.equal(large.unit,280);assert.equal(large.details,'Latte · Large');assert.notEqual(large.key,regular.key);assert.throws(()=>customize(p,[10,0]));});
import {creditItems} from '../src/cafe-menu.mjs';
test('order completion credits units to the corresponding item across customizations',()=>{
 const before={1:4,2:2,3:6};assert.deepEqual(creditItems(before,[{id:1,qty:2},{id:1,qty:1},{id:6,qty:2}]),{1:7,2:2,3:6,6:2});assert.equal(before[1],4);assert.throws(()=>creditItems(before,[{id:6,qty:-1}]));
});
