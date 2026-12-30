export const windowMs=72*60*60*1000;
export const ticket=(item,earned,key)=>({item,earned,key,expires:earned+windowMs,status:'ready'});
export function settle(ledger,now){
  let rewards=ledger.rewards;
  if(!rewards){
    // Older wallets recorded claims but not unlock times. Give existing ready
    // rewards one full window on upgrade; never invent dates for old claims.
    rewards=ledger.orders.filter(o=>o.reward).map(o=>({key:o.id,item:o.lines[0].id,claimed:o.at,status:'claimed'}));
    for(const [id,n] of Object.entries(ledger.balances))for(let k=0;k<Math.floor(n/6);k++)rewards.push(ticket(+id,now,`opening:${id}:${k}`));
  }
  const balances={...ledger.balances};rewards=rewards.map(r=>{
    if(r.status!=='ready'||now<r.expires)return r;
    balances[r.item]-=6;return {...r,status:'expired'};
  });return {...ledger,rewards,balances};
}
export function timeLeft(end,now){const seconds=Math.max(0,Math.ceil((end-now)/1000));return seconds?`${Math.floor(seconds/86400)}d ${Math.floor(seconds/3600)%24}h ${Math.floor(seconds/60)%60}m ${seconds%60}s left`:'Expired'}
