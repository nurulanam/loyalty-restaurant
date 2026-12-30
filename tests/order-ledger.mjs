import test from 'node:test';import assert from 'node:assert/strict';import {finishOrder,redeemItem} from '../src/order-ledger.mjs';
test('six unlocks, seven retains, claiming costs exactly six and preserves order history',()=>{
 let start={balances:{1:5},orders:[]},order={id:'first',table:3,lines:[{id:1,qty:1}]};let first=finishOrder(start,order,true);assert.deepEqual(first.unlocked,[1]);let second=finishOrder(first.ledger,{...order,id:'second'},true);assert.deepEqual(second.unlocked,[]);assert.equal(second.ledger.balances[1],7);let claimed=redeemItem(second.ledger,1);assert.equal(claimed.balances[1],1);assert.deepEqual(claimed.orders.map(o=>o.id),['second','first']);assert.equal(redeemItem(claimed,1),null);
});
