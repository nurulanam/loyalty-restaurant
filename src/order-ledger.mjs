import {creditItems} from './cafe-menu.mjs';
export function finishOrder(ledger,order,earn){
  const balances=earn?creditItems(ledger.balances,order.lines):ledger.balances;
  const unlocked=Object.keys(balances).map(Number).filter(id=>Math.floor(balances[id]/6)>Math.floor((ledger.balances[id]||0)/6));
  return {ledger:{balances,orders:[{...order,earned:earn},...ledger.orders]},unlocked};
}
export function redeemItem(ledger,id){
  if(!(ledger.balances[id]>=6))return null;
  return {...ledger,balances:{...ledger.balances,[id]:ledger.balances[id]-6}};
}
export const tableNumbers=Array.from({length:12},(_,i)=>i+1);
export function placeReward(ledger,product,table,id,at){
  if(!tableNumbers.includes(table)||ledger.orders.some(o=>o.id===id))return null;
  const claimed=redeemItem(ledger,product.id);if(!claimed)return null;
  const order={id,at,table,reward:true,earned:false,lines:[{id:product.id,name:product.name,qty:1,unit:0,details:'Six-stamp reward'}]};
  return {...claimed,orders:[order,...claimed.orders]};
}
