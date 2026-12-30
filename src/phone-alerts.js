import { upcomingPracticeAlerts } from './practice-alerts.mjs';
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

export const androidAlerts = Capacitor.getPlatform() === 'android';
export const checkAlerts = () => LocalNotifications.checkPermissions();
export const requestAlerts = () => LocalNotifications.requestPermissions();
export async function schedulePracticeAlerts(openedAt) {
  if(!androidAlerts || import.meta.env.MODE!=='usb')return;
  if((await checkAlerts()).display!=='granted')return;
  await LocalNotifications.createChannel({id:'practice-counter',name:'Practice offers and rewards',importance:3});
  const notifications=upcomingPracticeAlerts(openedAt,Date.now());
  if(notifications.length)await LocalNotifications.schedule({notifications});
}
