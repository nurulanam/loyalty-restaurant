const examples = [
  [101, 60_000, 'Practice offer · New café pairing', 'Try a House Cappuccino with a Butter Croissant. Demo offer only.'],
  [102, 90_000, 'Practice reward · Congratulations!', 'Your sample Iced Matcha card has six stamps. One practice treat is ready.']
];
export function upcomingPracticeAlerts(openedAt, now) {
  return examples.filter(([,delay])=>openedAt+delay>now).map(([id,delay,title,body])=>({
    id, channelId:'practice-counter', title, body, schedule:{at:new Date(openedAt+delay)}
  }));
}

export function inboxMessage(id) {
  const example=examples.find(([key])=>key===Number(id));
  return example && {id:example[0],title:example[2],body:example[3]};
}
export function recordDelivery(entries,id,fresh,reading){
  const message=inboxMessage(id);
  if(!message || (!fresh && entries.some(e=>e.id===message.id)))return entries;
  return [{id:message.id,read:reading},...entries.filter(e=>e.id!==message.id)];
}
