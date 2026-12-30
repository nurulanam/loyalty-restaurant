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
