import test from 'node:test';
import assert from 'node:assert/strict';
import {cardMessage} from '../src/card-copy.mjs';
test('remaining stamps use singular and plural',()=>{
  assert.match(cardMessage(5,'cappuccino',true),/^1 more stamp for/);
  assert.match(cardMessage(0,'croissant',true),/^6 more stamps for/);
});
test('claim instructions are only shown for earned live rewards',()=>{
  assert.match(cardMessage(6,'matcha',true),/claim a free matcha/);
  assert.match(cardMessage(6,'matcha',false),/can’t be redeemed/);
  assert.match(cardMessage(undefined,'matcha',true),/^Refresh your wallet/);
});
