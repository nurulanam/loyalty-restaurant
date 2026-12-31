// One completed order counts once, regardless of line count or stamp balance.
export function membership(count){
  if(!Number.isSafeInteger(count)||count<0)return null;
  const [tier,next,goal]=count>=25?['Gold',null,25]:count>=10?['Silver','Gold',25]:count>=1?['Bronze','Silver',10]:['New member','Bronze',1];
  return {tier,next,goal,count,value:Math.min(count,goal),remaining:Math.max(goal-count,0)};
}
