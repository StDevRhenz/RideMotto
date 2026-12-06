import fs from 'node:fs/promises';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import ffmpeg from 'ffmpeg-static';
const root=path.resolve(import.meta.dirname,'..');
const rate=48000;
const tau=Math.PI*2;
function wav(samples){
 const data=Buffer.alloc(44+samples.length*2);
 data.write('RIFF',0);data.writeUInt32LE(data.length-8,4);data.write('WAVEfmt ',8);data.writeUInt32LE(16,16);data.writeUInt16LE(1,20);data.writeUInt16LE(2,22);data.writeUInt32LE(rate,24);data.writeUInt32LE(rate*4,28);data.writeUInt16LE(4,32);data.writeUInt16LE(16,34);data.write('data',36);data.writeUInt32LE(samples.length*2,40);
 for(let i=0;i<samples.length;i++)data.writeInt16LE(Math.round(Math.tanh(samples[i])*32700),44+i*2);
 return data;
}
const music=new Float32Array(60*rate*2);
let seed=42;const noise=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296*2-1;};
const chords=[[146.832,174.614,220,293.665],[130.813,164.814,195.998,261.626],[116.541,146.832,174.614,233.082],[130.813,164.814,195.998,261.626]];
for(let i=0;i<60*rate;i++){
 const t=i/rate; const beat=t%0.5; const eighth=t%0.25;const bar=Math.floor(t/4);const chord=chords[bar%4];
 const ending=Math.min(1,(60-t)/2.5);const intro=Math.min(1,t/1.6);
 const chordEnv=Math.min(1,(t%4)/0.15)*Math.min(1,(4-t%4)/0.8);
 let pad=0;for(let n=0;n<4;n++)pad+=Math.sin(tau*chord[n]*t+0.15*Math.sin(tau*0.12*t+n))*0.025*chordEnv;
 const kick=t>=4?Math.sin(tau*(45*beat+6*(1-Math.exp(-beat*50))))*Math.exp(-beat*22)*0.30:0;
 const hat=t>=8?noise()*Math.exp(-eighth*100)*0.045:0;
 const back=t%1;const snare=t>=8&&back>=0.5?noise()*Math.exp(-(back-0.5)*35)*0.065:0;
 const bass=t>=4?Math.sin(tau*(chord[0]/2)*t)*Math.exp(-beat*6)*0.12:0;
 const note=chord[Math.floor(t*4)%4]*2;
 const arpt=t%0.25;const arp=Math.sin(tau*note*arpt)*Math.exp(-arpt*13)*Math.min(1,arpt*250)*0.065;
 const melodyFreq=[587.33,659.25,698.46,880,783.99,698.46,659.25,523.25][Math.floor(t/2)%8];
 const mt=t%2;const melody=t>=16?Math.sin(tau*melodyFreq*mt)*Math.exp(-mt*2.5)*Math.min(1,mt*60)*0.048:0;
 const body=(kick+hat+snare+bass+pad+arp+melody)*ending*intro;
 music[i*2]=body+pad*Math.sin(tau*0.09*t)*0.2;
 music[i*2+1]=body-pad*Math.sin(tau*0.09*t)*0.2;
}
await fs.mkdir(path.join(root,'public/audio'),{recursive:true});
await fs.writeFile(path.join(root,'public/audio/original-score.wav'),wav(music));
await import('./sfx.mjs');
let source='audio/original-score.wav';let pcm=music;
try{
 await fs.access(path.join(root,'public/audio/soundtrack.mp3'));
 source='audio/soundtrack.mp3';
 const result=spawnSync(ffmpeg,['-v','error','-i',path.join(root,'public',source),'-t','60','-ar',String(rate),'-ac','2','-f','f32le','pipe:1'],{maxBuffer:100*1024*1024});
 if(result.status!==0)throw new Error(result.stderr.toString());
 pcm=new Float32Array(result.stdout.buffer.slice(result.stdout.byteOffset,result.stdout.byteOffset+result.stdout.byteLength));
}catch(e){if(e.code!=='ENOENT')throw e;}
const hop=480;const energy=[];
for(let base=0;base<pcm.length/2;base+=hop){let sum=0;for(let n=0;n<hop&&base+n<pcm.length/2;n++)sum+=pcm[(base+n)*2]**2;energy.push(Math.sqrt(sum/hop));}
const peaks=[];
for(let i=2;i<energy.length-2;i++)if(energy[i]>energy[i-1]&&energy[i]>=energy[i+1]&&energy[i]>0.065){const time=i*hop/rate;if(!peaks.length||time-peaks.at(-1)>0.26)peaks.push(Number(time.toFixed(3)));}
const intervals=peaks.slice(1).map((v,i)=>v-peaks[i]).filter(v=>v>0.35&&v<0.8).sort((a,b)=>a-b);
const median=intervals[Math.floor(intervals.length/2)]||0.5;
const metadata={source,sampleRate:rate,method:'10 ms RMS local maxima, 260 ms refractory window',detectedBpm:Math.round(60/median),beats:peaks,peak:Math.max(...energy),originalScoreBpm:120};
await fs.writeFile(path.join(root,'src/audio.json'),JSON.stringify(metadata,null,2));
await fs.writeFile(path.join(root,'evidence/audio-analysis.json'),JSON.stringify(metadata,null,2));
console.log(`Audio ready: ${source}, ${peaks.length} detected onsets, ${metadata.detectedBpm} BPM`);
