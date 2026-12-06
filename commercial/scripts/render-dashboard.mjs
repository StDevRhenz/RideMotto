import {bundle} from '@remotion/bundler';
import {selectComposition,renderMedia,renderStill} from '@remotion/renderer';
import {chromium} from 'playwright';
import {spawnSync} from 'node:child_process';
import ffmpeg from 'ffmpeg-static';
import fs from 'node:fs/promises';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
const evidence=path.join(root,'evidence/dashboard-revision');await fs.mkdir(evidence,{recursive:true});
const serveUrl=await bundle({entryPoint:path.join(root,'src/index.ts'),publicDir:path.join(root,'public'),outDir:path.join(root,'build-dashboard')});
const browserExecutable=path.resolve(path.dirname(chromium.executablePath()),'../../chromium_headless_shell-1194/chrome-win/headless_shell.exe');
for(const [id,name,start,end] of [['RideMottoCommercial','commercial',2040,2520],['RideMottoAdmin','admin',180,540]]){
 const composition=await selectComposition({serveUrl,id,browserExecutable});
 const segment=path.join(evidence,`${name}-dashboard.mp4`);
 console.log(`Rendering revised ${name} dashboard`);
 await renderMedia({serveUrl,composition,codec:'h264',crf:17,outputLocation:segment,browserExecutable,concurrency:3,frameRange:[start,end-1],muted:true});
 const original=path.resolve(root,`../out/ridemotto-${name}.mp4`);const temp=original.replace('.mp4','.revised.mp4');
 const filter=`[0:v]trim=start_frame=0:end_frame=${start},setpts=PTS-STARTPTS[a];[1:v]setpts=PTS-STARTPTS[b];[0:v]trim=start_frame=${end}:end_frame=${composition.durationInFrames},setpts=PTS-STARTPTS[c];[a][b][c]concat=n=3:v=1:a=0[v]`;
 const result=spawnSync(ffmpeg,['-y','-v','error','-i',original,'-i',segment,'-filter_complex',filter,'-map','[v]','-map','0:a:0','-c:v','libx264','-preset','fast','-crf','17','-pix_fmt','yuv420p','-r','60','-c:a','copy','-movflags','+faststart',temp],{encoding:'utf8',timeout:300000});
 if(result.status!==0)throw new Error(result.stderr);
 await fs.rename(temp,original);console.log(`UPDATED ${name}: ${start}–${end-1}, original soundtrack retained.`);
 for(const frame of name==='commercial'?[2130,2440]:[300])await renderStill({serveUrl,composition,frame,browserExecutable,output:path.join(root,`evidence/frames/${name}-${String(frame).padStart(4,'0')}.png`),imageFormat:'png'});
}
