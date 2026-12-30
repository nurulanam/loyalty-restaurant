import {test} from 'node:test';import assert from 'node:assert/strict';import {pullPhase} from '../src/pull.mjs';
test('pull starts deliberately and arms only past the release threshold',()=>{for(const [y,p] of [[4,'idle'],[24,'pull'],[83,'pull'],[84,'ready']])assert.equal(pullPhase(1,y),p)});
test('horizontal and upward gestures are left to the browser',()=>{assert.equal(pullPhase(90,85),'cancel');assert.equal(pullPhase(0,-50),'cancel')});
