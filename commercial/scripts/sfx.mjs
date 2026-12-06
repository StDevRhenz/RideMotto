import fs from 'node:fs/promises';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
const timing=JSON.parse(await fs.readFile(path.join(root,'src/timing.json'),'utf8'));
const rate=48000;const samplesPerFrame=rate/60;const tau=Math.PI*2;
let seed=617;const noise=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296*2-1;};
const report={sampleRate:rate,fps:60,samplesPerFrame,variants:{}};
for(const variant of ['commercial','mobile','admin']){
 const cuts=timing.cuts[variant];const duration=variant==='commercial'?60:30;
 const samples=new Float32Array(duration*rate*2);const cues=[];
 for(const cut of cuts){
  const frame=cut.start*60;
  if(cut.transition!=='none')cues.push({frame,kind:cut.transition==='wipe'||cut.transition==='rise'?'swipe':cut.transition==='match'||cut.transition==='dissolve'?'air':'whoosh',target:`${cut.scene} transition`,pan:cut.transition==='wipe'?0.5:-0.25});
  if(['meet','ecosystem','close'].includes(cut.scene)){
   if(frame>=18)cues.push({frame:frame-18,kind:'riser',target:`${cut.scene} anticipation`,anchorFrame:frame});
   cues.push({frame:frame+30,kind:'impact',target:`${cut.scene} reveal settled`});
  }
 }
 for(const event of timing.events[variant]){
  const cut=cuts.find(c=>c.scene===event.scene);
  cues.push({...event,frame:cut.start*60+event.frame});
 }
 for(const [index,cue] of cues.entries()){
  const length={click:0.065,tap:0.095,confirm:0.48,swipe:0.38,air:0.28,whoosh:0.5,riser:0.3,impact:0.5}[cue.kind];
  const start=cue.frame*samplesPerFrame;let filtered=0;
  for(let n=0;n<Math.round(length*rate);n++){
   const at=start+n;if(at>=samples.length/2)break;
   const t=n/rate;const u=t/length;const attack=Math.min(1,n/24);let value=0;
   filtered=filtered*0.86+noise()*0.14;
   if(cue.kind==='click')value=(Math.sin(tau*1750*t)*0.095+filtered*0.2)*Math.exp(-t*75)*attack;
   if(cue.kind==='tap')value=(Math.sin(tau*(720*t+35*t*t))*0.14+filtered*0.09)*Math.exp(-t*55)*attack;
   if(cue.kind==='confirm')value=(Math.sin(tau*880*t)*Math.exp(-t*11)+(t>=0.09?Math.sin(tau*1108.73*(t-0.09))*Math.exp(-(t-0.09)*12)*0.65:0))*0.095*attack;
   if(cue.kind==='impact')value=(Math.sin(tau*(48*t+0.8*(1-Math.exp(-t*30))))*0.20+filtered*0.05)*Math.exp(-t*12)*attack;
   if(['swipe','air','whoosh','riser'].includes(cue.kind)){
    const envelope=cue.kind==='riser'?Math.sin(Math.PI*u/2)**2*Math.min(1,(1-u)*25):Math.sin(Math.PI*u)**2;
    const gain={swipe:0.15,air:0.07,whoosh:0.16,riser:0.09}[cue.kind];
    value=(filtered+Math.sin(tau*(260*t+160*t*t))*0.10)*envelope*gain;
   }
   const pan=(cue.pan??(index%2?0.15:-0.15))*Math.sin(Math.PI*u);
   samples[at*2]+=value*(1-pan);samples[at*2+1]+=value*(1+pan);
  }
 }
 let peak=0;for(const value of samples)peak=Math.max(peak,Math.abs(value));
 const gain=peak>0.7?0.7/peak:1;
 const wav=Buffer.alloc(44+samples.length*2);
 wav.write('RIFF',0);wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(2,22);wav.writeUInt32LE(rate,24);wav.writeUInt32LE(rate*4,28);wav.writeUInt16LE(4,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(samples.length*2,40);
 for(let i=0;i<samples.length;i++)wav.writeInt16LE(Math.round(samples[i]*gain*32767),44+i*2);
 await fs.writeFile(path.join(root,`public/audio/sfx-${variant}.wav`),wav);
 report.variants[variant]={durationFrames:duration*60,peakDbfs:20*Math.log10(peak*gain),cues:cues.sort((a,b)=>a.frame-b.frame)};
 console.log(`${variant}: ${cues.length} frame-aligned SFX cues, peak ${(20*Math.log10(peak*gain)).toFixed(2)} dBFS`);
}
await fs.writeFile(path.join(root,'evidence/sfx-sync.json'),JSON.stringify(report,null,2));
