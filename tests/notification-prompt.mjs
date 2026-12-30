import test from 'node:test';
import assert from 'node:assert/strict';
import {scheduleNotificationPrompt} from '../src/notification-prompt.mjs';
test('request system permission once after 25s and only in foreground',async()=>{
  let seen,ask,resume,count=0;
  const page={hidden:true,addEventListener:(_,fn)=>resume=fn};
  const args={page,storage:{getItem:()=>seen,setItem:()=>seen=true},check:async()=>({display:'prompt'}),request:async()=>count++,schedule:(fn,delay)=>{assert.equal(delay,25000);ask=fn}};
  scheduleNotificationPrompt(args);assert.equal(count,0);
  await ask();assert.equal(count,0);page.hidden=false;await resume();assert.equal(count,1);
  scheduleNotificationPrompt({...args,schedule:()=>assert.fail('already asked')});
});
for(const display of ['granted','denied'])test(`skip ${display} permission`,async()=>{
  let run,count=0;scheduleNotificationPrompt({storage:{getItem:()=>null},page:{hidden:false},check:async()=>({display}),request:()=>count++,schedule:fn=>run=fn});await run();assert.equal(count,0);
});
