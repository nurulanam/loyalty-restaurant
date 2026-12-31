import { upcomingPracticeAlerts } from './practice-alerts.mjs';
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

export const androidAlerts = Capacitor.getPlatform() === 'android';
export const checkAlerts = () => LocalNotifications.checkPermissions();
export const requestAlerts = () => LocalNotifications.requestPermissions();
export async function schedulePracticeAlerts(openedAt) {
  if(!androidAlerts || import.meta.env.MODE!=='usb')return;
  if((await checkAlerts()).display!=='granted')return;
  await LocalNotifications.createChannel({id:'practice-counter',name:'Café offers and rewards',importance:3});
  const notifications=upcomingPracticeAlerts(openedAt,Date.now());
  if(notifications.length)await LocalNotifications.schedule({notifications});
}

// Android may deliver while the WebView is asleep. Merge active tray messages
// on resume as well as listening for new deliveries while the app is running.
export async function observePracticeAlerts(onDelivery,onTap){
  if(!androidAlerts || import.meta.env.MODE!=='usb')return;
  await LocalNotifications.addListener('localNotificationReceived',n=>onDelivery(n?.id,true,n?.extra?.deliveryKey));
  await LocalNotifications.addListener('localNotificationActionPerformed',event=>{
    if(onDelivery(event.notification?.id,false,event.notification?.extra?.deliveryKey))onTap();
  });
  const sync=async()=>{
    if(document.hidden)return;
    const {notifications}=await LocalNotifications.getDeliveredNotifications();
    for(const n of notifications)onDelivery(n.id,false,n.extra?.deliveryKey);
  };
  document.addEventListener('visibilitychange',()=>sync().catch(()=>{}));
  await sync();
}
