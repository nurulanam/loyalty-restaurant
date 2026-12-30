export function greeting(hour = new Date().getHours()) {
  if (hour < 5 || hour >= 18) return 'Good evening';
  return hour < 12 ? 'Good morning' : 'Good afternoon';
}

export function dashboardActivity(counts,names){
  const ready=counts.reduce((n,c)=>n+Math.floor(c/6),0);
  if(ready)return {text:ready===1?'You have a free item to claim.':`You have ${ready} rewards to claim.`,action:'rewards'};
  const nearest=counts.indexOf(Math.max(...counts));
  if(nearest>=0&&counts[nearest]>0){const left=6-counts[nearest];return {text:`You’re ${left} ${left===1?'stamp':'stamps'} away from a free ${names[nearest]}.`,action:'card',index:nearest}}
  return {text:'Order your first café favorite and collect stamps toward a free treat.',action:'menu'};
}
