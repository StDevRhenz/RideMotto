import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
const root=path.resolve(import.meta.dirname,'..');
const timing=JSON.parse(await fs.readFile(path.join(root,'src/timing.json'),'utf8'));
const sfx=JSON.parse(await fs.readFile(path.join(root,'evidence/sfx-sync.json'),'utf8'));
const dest=path.join(root,'evidence/motion-review');await fs.mkdir(dest,{recursive:true});
const browser=await chromium.launch();const page=await browser.newPage({viewport:{width:1920,height:1080}});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
const missing=[];page.on('response',r=>{if(r.status()>=400&&r.url().includes('/public/'))missing.push({url:r.url(),status:r.status()});});
const result={fullVideoRender:false,variants:{},errors,missingAssets:missing};
for(const variant of ['commercial','mobile','admin']){
 const id={commercial:'RideMottoCommercial',mobile:'RideMottoMobile',admin:'RideMottoAdmin'}[variant];
 await page.goto(`http://127.0.0.1:3100/${id}`,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>typeof window.remotion_setFrame==='function');
 const cuts=timing.cuts[variant];const frames=new Set([60,(variant==='commercial'?3600:1800)-30]);
 for(const cut of cuts.slice(1))for(const offset of [-1,0,15,30])frames.add(cut.start*60+offset);
 for(const event of timing.events[variant]){
  const start=cuts.find(c=>c.scene===event.scene).start*60;
  for(const offset of [-2,0,16])frames.add(start+event.frame+offset);
  const sound=sfx.variants[variant].cues.find(c=>c.target===event.target&&c.frame===start+event.frame);
  if(!sound)throw new Error(`Missing synchronized SFX: ${variant}/${event.target}`);
 }
 const checks=[];
 for(const frame of [...frames].sort((a,b)=>a-b)){
  const active=[...cuts].reverse().find(c=>c.start*60<=frame);const local=frame-active.start*60;
  await page.evaluate(({id,frame})=>window.remotion_setFrame(frame,id,0),{id,frame});
  await page.waitForFunction(({scene,local})=>[...document.querySelectorAll('[data-scene]')].some(e=>e.dataset.scene===scene&&Number(e.dataset.localFrame)===local),{scene:active.scene,local});
  await page.waitForFunction(()=>[...document.images].every(img=>img.complete&&img.naturalWidth>0));
  await page.waitForTimeout(70);
  const scenes=await page.locator('[data-scene]').evaluateAll(es=>es.map(e=>({scene:e.dataset.scene,frame:Number(e.dataset.localFrame)})));
  if(!scenes.length)throw new Error(`Empty frame ${variant}/${frame}`);
  const actions=timing.events[variant].filter(e=>e.scene===active.scene&&e.frame===local);
  for(const action of actions){
   const scene=page.locator(`[data-scene="${active.scene}"]`).last();
   if(action.kind==='tap'){
    const tap=scene.locator(`[data-tap-frame="${action.frame}"]`);if(await tap.count()!==1)throw new Error(`Tap absent: ${variant}/${action.target}`);
    const target=await tap.evaluate(el=>({x:Number(el.dataset.targetX),y:Number(el.dataset.targetY)}));
    if(target.x!==action.x||target.y!==action.y)throw new Error(`Tap coordinates differ: ${action.target}`);
   }
   if(action.kind==='click'){
    const cursor=scene.locator(`[data-click-frame="${action.frame}"]`);if(await cursor.count()!==1)throw new Error(`Cursor absent: ${action.target}`);
    const position=await cursor.evaluate(el=>({left:parseFloat(el.style.left)+2,top:parseFloat(el.style.top)+2,x:Number(el.dataset.targetX),y:Number(el.dataset.targetY)}));
    if(Math.abs(position.left-position.x)>0.01||Math.abs(position.top-position.y)>0.01)throw new Error(`Cursor has not reached target before click: ${action.target}`);
   }
  }
  const file=`${variant}-${String(frame).padStart(4,'0')}.png`;
  await page.screenshot({path:path.join(dest,file)});
  checks.push({frame,scene:active.scene,localFrame:local,mountedScenes:scenes,events:actions.map(e=>e.target),screenshot:file});
 }
 await page.evaluate(({id})=>window.remotion_setFrame(0,id,0),{id});
 await page.keyboard.press('Space');await page.waitForTimeout(1100);await page.keyboard.press('Space');
 const playback=await page.locator('[data-scene]').evaluateAll(es=>es.map(e=>({scene:e.dataset.scene,frame:Number(e.dataset.localFrame)})));
 if(!playback.some(s=>s.frame>0))throw new Error(`Playback did not advance: ${id}`);
 result.variants[variant]={id,durationFrames:variant==='commercial'?3600:1800,fps:60,width:1920,height:1080,boundariesChecked:cuts.length-1,frames:checks,playback};
 console.log(`PASS ${id}: ${checks.length} Studio frames, ${cuts.length-1} scene boundaries, ${timing.events[variant].length} event/SFX pairs, playback advances.`);
}
const baseline=JSON.parse(await fs.readFile(path.join(root,'evidence/enhancement-baseline.json'),'utf8'));
for(const [file,expected] of Object.entries(baseline)){
 const actual=crypto.createHash('sha256').update(await fs.readFile(path.resolve(root,'..',file))).digest('hex');
 if(actual!==expected)throw new Error(`Protected asset changed: ${file}`);
}
result.protectedAssets='SHA-256 unchanged: soundtrack, audio metadata, official SVGs, screenshots, existing MP4s';
await fs.writeFile(path.join(dest,'verification.json'),JSON.stringify(result,null,2));
await browser.close();if(errors.length||missing.length)throw new Error(JSON.stringify({errors,missing}));
