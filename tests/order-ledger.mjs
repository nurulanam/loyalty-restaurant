import test from 'node:test';import assert from 'node:assert/strict';import {finishOrder,redeemItem} from '../src/order-ledger.mjs';
test('six unlocks, seven retains, claiming costs exactly six and preserves order history',()=>{
 let start={balances:{1:5},orders:[]},order={id:'first',table:3,lines:[{id:1,qty:1}]};let first=finishOrder(start,order,true);assert.deepEqual(first.unlocked,[1]);let second=finishOrder(first.ledger,{...order,id:'second'},true);assert.deepEqual(second.unlocked,[]);assert.equal(second.ledger.balances[1],7);let claimed=redeemItem(second.ledger,1);assert.equal(claimed.balances[1],1);assert.deepEqual(claimed.orders.map(o=>o.id),['second','first']);assert.equal(redeemItem(claimed,1),null);
});
import {placeReward} from '../src/order-ledger.mjs';
test('table reward order costs six, earns no stamps and cannot replay',()=>{
 const ledger={balances:{1:13},orders:[]},product={id:1,name:'Coffee'};
 assert.equal(placeReward(ledger,product,0,'a',1),null);
 const next=placeReward(ledger,product,3,'a',1);assert.equal(next.balances[1],7);assert.equal(next.orders[0].table,3);assert.equal(next.orders[0].lines[0].unit,0);assert.equal(next.orders[0].earned,false);assert.equal(placeReward(next,product,3,'a',2),null);
});
import {settle,windowMs} from '../src/reward-window.mjs';
test('independent 72-hour deadlines preserve extra stamps and prevent a late claim',()=>{
 let ledger={balances:{1:5},orders:[]};const buy=(id,at,qty)=>ledger=finishOrder(ledger,{id,at,lines:[{id:1,qty}]},true).ledger;
 buy('a',100,1);buy('b',200,7);const product={id:1,name:'Coffee'};
 assert.equal(ledger.rewards.length,2);const first=ledger.rewards[0];assert.equal(first.expires,100+windowMs);
 assert.equal(placeReward(ledger,product,2,'late',first.expires,first.key),null);
 ledger=settle(ledger,first.expires);assert.equal(ledger.balances[1],7);assert.equal(ledger.rewards[0].status,'expired');
 ledger=placeReward(ledger,product,2,'valid',first.expires);assert.equal(ledger.balances[1],1);assert.equal(ledger.rewards[1].status,'claimed');
});
