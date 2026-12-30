import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

export const androidAlerts = Capacitor.getPlatform() === 'android';
export const checkAlerts = () => LocalNotifications.checkPermissions();
export const requestAlerts = () => LocalNotifications.requestPermissions();
const channelId = 'practice-counter';
export async function sendPracticeAlerts() {
  let { display } = await LocalNotifications.checkPermissions();
  if (display !== 'granted') ({ display } = await LocalNotifications.requestPermissions());
  if (display !== 'granted') return {sent: false, message: 'Not sent. To allow alerts, open Android Settings → Apps → Table Club Practice → Notifications.'};
  await LocalNotifications.createChannel({ id: channelId, name: 'Practice offers and rewards', importance: 3 });
  const { channels } = await LocalNotifications.listChannels();
  if (channels.some(c => c.id === channelId && c.importance === 0)) return {sent: false, message: 'The practice notification channel is off. Enable it in Android notification settings.'};
  await LocalNotifications.schedule({notifications: [
    {id: 101, channelId, title: 'Practice offer · New café pairing', body: 'Try a House Cappuccino with a Butter Croissant. Demo offer only.'},
    {id: 102, channelId, title: 'Practice reward · Congratulations!', body: 'Your sample Iced Matcha card has six stamps. One practice treat is ready.'}
  ]});
  return {sent: true, message: 'Sent. Swipe down to see your two practice alerts.'};
}
