import {ticket,settle} from './reward-window.mjs';
import {creditItems} from './cafe-menu.mjs';
export function finishOrder(ledger,order,earn){
  const now=order.at??Date.now();ledger=settle(ledger,now);
  const balances=earn?creditItems(ledger.balances,order.lines):ledger.balances;
  const unlocked=Object.keys(balances).map(Number).filter(id=>Math.floor(balances[id]/6)>Math.floor((ledger.balances[id]||0)/6));
  const rewards=[...ledger.rewards];for(const id of unlocked)for(let k=Math.floor((ledger.balances[id]||0)/6);k<Math.floor(balances[id]/6);k++)rewards.push(ticket(id,now,`${order.id}:${id}:${k}`));
  return {ledger:{balances,rewards,orders:[{...order,earned:earn},...ledger.orders]},unlocked};
}
export function redeemItem(ledger,id){
  if(!(ledger.balances[id]>=6))return null;
  return {...ledger,balances:{...ledger.balances,[id]:ledger.balances[id]-6}};
}
export const tableNumbers=Array.from({length:12},(_,i)=>i+1);
export function placeReward(ledger,product,table,id,at,key){
  ledger=settle(ledger,at);const selected=ledger.rewards.find(r=>r.item===product.id&&r.status==='ready'&&(!key||r.key===key));if(!selected)return null;
  if(!tableNumbers.includes(table)||ledger.orders.some(o=>o.id===id))return null;
  const claimed=redeemItem(ledger,product.id);if(!claimed)return null;
  const order={id,at,table,reward:true,earned:false,lines:[{id:product.id,name:product.name,qty:1,unit:0,details:'Six-stamp reward'}]};
  return {...claimed,rewards:claimed.rewards.map(r=>r===selected?{...r,status:'claimed',claimed:at}:r),orders:[order,...claimed.orders]};
}
