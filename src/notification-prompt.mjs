// Keep the existing key so people who previously dismissed onboarding aren't asked again.
const key = 'tableclub.notifications.intro.v1';
export function scheduleNotificationPrompt({storage, check, request, page=document, schedule=setTimeout}) {
  if(storage.getItem(key))return;
  async function ask(){
    try {
      if(storage.getItem(key))return;
      if(page.hidden){page.addEventListener('visibilitychange', ask, {once:true});return}
      const {display}=await check();
      if(display!=='prompt' && display!=='prompt-with-rationale')return;
      if(page.hidden){page.addEventListener('visibilitychange', ask, {once:true});return}
      storage.setItem(key,'seen');
      await request();
    }catch{/* Optional permission must never interrupt the wallet. */}
  }
  schedule(ask,25_000);
}
