import {chromium} from 'playwright';
import {spawnSync} from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import ffmpeg from 'ffmpeg-static';
const root=path.resolve(import.meta.dirname,'..');
const browser=await chromium.launch();
const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,recordVideo:{dir:path.join(root,'evidence/navigation'),size:{width:390,height:844}}});
await context.route('**/*',async route=>{
 const url=new URL(route.request().url());
 if(url.hostname.endsWith('tile.openstreetmap.org')){
  try{await route.fulfill({body:await fs.readFile(path.join(root,'capture/tiles',url.pathname.replaceAll('/','_'))),contentType:'image/png'});}catch{await route.abort();}return;
 }
 if(url.hostname!=='127.0.0.1'){await route.abort();return;}
 await route.continue();
});
const page=await context.newPage();
await page.goto('http://127.0.0.1:3200/?screen=CustomerLocation',{waitUntil:'networkidle'});
await page.waitForTimeout(1000);
const start=Date.now();
await page.getByText('Pin this Location',{exact:true}).click();
await page.waitForTimeout(800);
await page.getByText('Motorcycle',{exact:true}).click();
await page.getByPlaceholder('e.g. Honda Click 125i, Toyota Vios').fill('Honda Click 125i');
await page.getByText('Honda Click 125i',{exact:true}).last().click();
await page.getByText('Select a problem...',{exact:true}).click();
await page.getByText('Flat Tire',{exact:true}).click();
await page.waitForTimeout(650);
await page.getByText('Confirm Request',{exact:true}).click();
await page.waitForTimeout(3000);
const file=await page.video().path();await context.close();await browser.close();
const result=spawnSync(ffmpeg,['-y','-v','error','-i',file,'-vf','scale=780:1688:flags=lanczos','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-an',path.join(root,'public/captures/mobile-request.mp4')],{encoding:'utf8'});
if(result.status!==0)throw new Error(result.stderr);
await fs.mkdir(path.join(root,'public/captures/request-frames'),{recursive:true});
const frames=spawnSync(ffmpeg,['-y','-v','error','-i',path.join(root,'public/captures/mobile-request.mp4'),'-vf','fps=60','-q:v','3',path.join(root,'public/captures/request-frames/frame-%04d.jpg')],{encoding:'utf8'});
if(frames.status!==0)throw new Error(frames.stderr);
await fs.writeFile(path.join(root,'evidence/interaction-recording.json'),JSON.stringify({source:file,output:'public/captures/mobile-request.mp4',workflow:'Click Pin this Location → fill actual request component → confirm into local search demo state',elapsedMs:Date.now()-start,backend:'No backend. Local adapters only.'},null,2));
console.log('Recorded authentic local UI interaction.');
