import {test} from 'node:test';import assert from 'node:assert/strict';import {progress} from '../src/progress.mjs';
for(const [n,marks,rewards] of [[0,0,0],[5,5,0],[6,6,1],[7,6,1],[12,6,2]])test(`balance ${n}`,()=>assert.deepEqual(progress(n),{marks,rewards}));
