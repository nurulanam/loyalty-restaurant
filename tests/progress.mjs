import {test} from 'node:test';import assert from 'node:assert/strict';import {progress} from '../src/progress.mjs';
for(const [n,marks,rewards] of [[0,0,0],[5,5,0],[6,6,1],[7,6,1],[12,6,2]])test(`balance ${n}`,()=>assert.deepEqual(progress(n),{marks,rewards}));
import {score} from '../src/progress.mjs';
test('practice score counts only item-specific rewards',()=>assert.deepEqual(score([4,2,6]),{stamps:12,rewards:1,collecting:2}));
test('multiple rewards and leftover stamps on one card',()=>assert.deepEqual(score([0,13,0]),{stamps:13,rewards:2,collecting:1}));
import {showsStampCard} from '../src/progress.mjs';
test('only stamped products enter the collection and its filters',()=>{
 for(const filter of ['All cards','Reward ready','In progress'])for(const n of [0,undefined])assert.equal(showsStampCard(n,filter),false);
 assert.equal(showsStampCard(1,'All cards'),true);assert.equal(showsStampCard(1,'Reward ready'),false);assert.equal(showsStampCard(6,'In progress'),false);assert.equal(showsStampCard(7,'In progress'),true);assert.equal(showsStampCard(7,'Reward ready'),true);
});
