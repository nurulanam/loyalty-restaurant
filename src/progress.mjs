export function progress(n){return {marks:Math.min(6,n),rewards:Math.floor(n/6)}}

// Balances are unspent stamps. Rewards are earned per item, never pooled.
export function score(counts) {
  return {
    stamps: counts.reduce((sum, n) => sum + n, 0),
    rewards: counts.reduce((sum, n) => sum + progress(n).rewards, 0),
    collecting: counts.filter(n => n % 6 > 0).length,
  };
}

export function showsStampCard(balance, filter){
  if(!(balance>0))return false;
  if(filter==='Reward ready')return balance>=6;
  if(filter==='In progress')return balance%6>0;
  return true;
}
