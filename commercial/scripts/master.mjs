import {spawnSync} from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import ffmpeg from 'ffmpeg-static';
import probe from 'ffprobe-static';
export async function master(file){
 const timing=spawnSync(probe.path,['-v','error','-select_streams','v:0','-show_entries','stream=duration','-of','csv=p=0',file],{encoding:'utf8'});
 if(timing.status!==0)throw new Error(timing.stderr);
 const duration=Number(timing.stdout.trim());if(!Number.isFinite(duration))throw new Error('Invalid video duration');
 const analysis=spawnSync(ffmpeg,['-hide_banner','-i',file,'-af','loudnorm=I=-16:TP=-1.5:LRA=9:print_format=json','-f','null','-'],{encoding:'utf8',timeout:300000});
 if(analysis.status!==0)throw new Error(analysis.stderr);
 const match=analysis.stderr.match(/\{\s*"input_i"[\s\S]*?\}/);if(!match)throw new Error('No loudness measurement');
 const m=JSON.parse(match[0]);const temp=file.replace('.mp4','.mastered.mp4');
 const filter=Number.isFinite(Number(m.input_i))?`loudnorm=I=-16:TP=-1.5:LRA=9:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`:'anull';
 const encode=spawnSync(ffmpeg,['-y','-v','error','-i',file,'-map','0:v:0','-map','0:a:0','-c:v','copy','-af',filter,'-ar','48000','-c:a','aac','-b:a','320k','-t',String(duration),'-movflags','+faststart',temp],{encoding:'utf8',timeout:300000});
 if(encode.status!==0)throw new Error(encode.stderr);
 await fs.rename(temp,file);console.log(`MASTERED ${path.basename(file)}: target -16 LUFS / -1.5 dBTP`);
}
if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url){
 for(const name of ['commercial','mobile','admin'])await master(path.resolve(import.meta.dirname,`../../out/ridemotto-${name}.mp4`));
}
