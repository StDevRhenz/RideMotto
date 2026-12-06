import fs from 'node:fs/promises';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import ffmpeg from 'ffmpeg-static';
import probe from 'ffprobe-static';
const root=path.resolve(import.meta.dirname,'..');
const results=[];
for(const [name,duration] of [['commercial',60],['mobile',30],['admin',30]]){
 const file=path.resolve(root,`../out/ridemotto-${name}.mp4`);
 const metadata=spawnSync(probe.path,['-v','error','-show_streams','-show_format','-of','json',file],{encoding:'utf8'});
 if(metadata.status!==0)throw new Error(metadata.stderr);
 const info=JSON.parse(metadata.stdout);const video=info.streams.find(s=>s.codec_type==='video');const audio=info.streams.find(s=>s.codec_type==='audio');
 if(video.width!==1920||video.height!==1080||video.r_frame_rate!=='60/1'||Number(video.nb_frames)!==duration*60||Math.abs(Number(info.format.duration)-duration)>0.05||!audio)throw new Error(`Invalid output: ${name}`);
 const decode=spawnSync(ffmpeg,['-v','error','-i',file,'-f','null','-'],{encoding:'utf8',timeout:300000});
 if(decode.status!==0||decode.stderr.trim())throw new Error(`Decode failed: ${decode.stderr}`);
 const loudness=spawnSync(ffmpeg,['-hide_banner','-i',file,'-af','loudnorm=print_format=json','-f','null','-'],{encoding:'utf8',timeout:300000});
 const match=loudness.stderr.match(/\{\s*"input_i"[\s\S]*?\}/);const measured=match?JSON.parse(match[0]):null;
 if(loudness.status!==0||!measured||Number(measured.input_tp)>-0.1)throw new Error(`Audio peak verification failed: ${name}`);
 results.push({file,width:video.width,height:video.height,fps:video.r_frame_rate,frames:video.nb_frames,duration:info.format.duration,videoCodec:video.codec_name,audioCodec:audio.codec_name,audioSampleRate:audio.sample_rate,fullDecode:'pass',loudness:measured,size:info.format.size});
 console.log(`PASS ${name}: ${video.nb_frames} frames, ${info.format.duration}s, complete A/V decode; loudness ${measured?.input_i} LUFS, peak ${measured?.input_tp} dBTP`);
}
await fs.writeFile(path.join(root,'evidence/verification.json'),JSON.stringify(results,null,2));
