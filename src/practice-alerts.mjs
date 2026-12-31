const examples = [
  [101, 60_000, 'From the café · Coffee & croissant', 'Try a House Cappuccino with a Butter Croissant. '],
  [102, 90_000, 'A treat for you · Iced Matcha', 'Your sample Iced Matcha card has six stamps. View your reward card.']
];
export function upcomingPracticeAlerts(openedAt, now) {
  return examples.filter(([,delay])=>openedAt+delay>now).map(([id,delay,title,body])=>({
    id, channelId:'practice-counter', title, body, extra:{deliveryKey:`${id}:${openedAt}`}, schedule:{at:new Date(openedAt+delay)}
  }));
}

export function inboxMessage(id) {
  const example=examples.find(([key])=>key===Number(id));
  return example && {id:example[0],title:example[2],body:example[3]};
}
export function recordDelivery(entries,id,fresh,reading,key){
  const message=inboxMessage(id);
  if(!message || (key?entries.some(e=>e.key===key):!fresh && entries.some(e=>e.id===message.id)))return entries;
  return [{id:message.id,read:reading,...(key?{key}:{})},...entries];
}
