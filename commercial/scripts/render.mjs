import {bundle} from '@remotion/bundler';
import {getCompositions,renderMedia,renderStill} from '@remotion/renderer';
import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import {master} from './master.mjs';
const root=path.resolve(import.meta.dirname,'..');
const out=path.resolve(root,'../out');
const evidence=path.join(root,'evidence/frames');await fs.mkdir(evidence,{recursive:true});await fs.mkdir(out,{recursive:true});
console.log('Bundling campaign…');
const serveUrl=await bundle({entryPoint:path.join(root,'src/index.ts'),publicDir:path.join(root,'public'),outDir:path.join(root,'build')});
const browserExecutable=process.env.REMOTION_BROWSER_EXECUTABLE||path.resolve(path.dirname(chromium.executablePath()),'../../chromium_headless_shell-1194/chrome-win/headless_shell.exe');
const compositions=await getCompositions(serveUrl,{browserExecutable});
await fs.writeFile(path.join(root,'evidence/compositions.json'),JSON.stringify(compositions,null,2));
const samples={RideMottoCommercial:[90,390,630,810,1080,1290,1450,1560,1710,1830,1950,2130,2440,2580,2700,2820,2940,3180,3450],RideMottoMobile:[90,270,435,690,825,975,1125,1320,1690],RideMottoAdmin:[90,300,660,960,1230,1470,1730]};
const names={RideMottoCommercial:'commercial',RideMottoMobile:'mobile',RideMottoAdmin:'admin'};
for(const composition of compositions){
 if(process.argv.includes('--stills')){
  for(const frame of samples[composition.id]){
   await renderStill({serveUrl,composition,frame,output:path.join(evidence,`${names[composition.id]}-${String(frame).padStart(4,'0')}.png`),browserExecutable,imageFormat:'png'});
   console.log(`STILL ${composition.id} ${frame}`);
  }
 }else{
  console.log(`Rendering ${composition.id}…`);let last=-1;
  await renderMedia({serveUrl,composition,codec:'h264',audioCodec:'aac',audioBitrate:'320k',crf:17,pixelFormat:'yuv420p',outputLocation:path.join(out,`ridemotto-${names[composition.id]}.mp4`),browserExecutable,concurrency:4,timeoutInMilliseconds:90000,onProgress:({progress})=>{const bucket=Math.floor(progress*10);if(bucket!==last){last=bucket;console.log(`${composition.id} ${bucket*10}%`);}}});
  await master(path.join(out,`ridemotto-${names[composition.id]}.mp4`));
  console.log(`COMPLETE ${composition.id}`);
 }
}
