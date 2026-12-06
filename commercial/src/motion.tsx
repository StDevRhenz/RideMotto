import React from 'react';
import {AbsoluteFill,Img,interpolate,spring,staticFile,useCurrentFrame} from 'remotion';
export const C={blue:'#2F398A',accent:'#DFE2FF',dark:'#111827',white:'#FFFFFF'};
export const ease=(frame:number,start:number,end:number,a=0,b=1)=>interpolate(frame,[start,end],[a,b],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:t=>t*t*(3-2*t)});
export const enter=(frame:number,delay=0)=>spring({frame:frame-delay,fps:60,config:{damping:22,stiffness:110,mass:1.1}});
type DeviceCamera={duration:number;interactions:number[];settleFrame?:number};
const cameraMotion=(frame:number,settleFrame=24)=>{
 const lock=ease(frame,0,settleFrame);
 return {lock,weight:ease(frame,0,8)*(1-lock)};
};
export const Capture:React.FC<{name:string;previous?:string;changeAt?:number;style?:React.CSSProperties}>=({name,previous,changeAt=0,style})=>{
 const f=useCurrentFrame();const p=previous?ease(f,changeAt,changeAt+10):1;
 return <div data-capture={name} data-previous={previous} data-reveal-frame={changeAt} style={{position:'relative',...style}}>{previous&&p<1&&<Img src={staticFile(`captures/${previous}.png`)} style={{position:'absolute',top:0,width:'100%',display:'block'}}/>}<Img src={staticFile(`captures/${name}.png`)} style={{width:'100%',display:'block',opacity:p}}/></div>;
};
export type TransitionKind='none'|'match'|'zoom'|'pull'|'wipe'|'rise'|'dissolve';
export const SceneTransition:React.FC<{kind:TransitionKind;durationInFrames?:number;children:React.ReactNode}>=({kind,durationInFrames=30,children})=>{
 const f=useCurrentFrame();const p=ease(f,0,durationInFrames);let style:React.CSSProperties={};
 if(kind==='wipe')style={clipPath:`inset(0 ${(1-p)*100}% 0 0)`};
 if(kind==='zoom')style={clipPath:`circle(${p*150}% at 74% 53%)`,transform:`scale(${1.065-0.065*p})`,filter:`blur(${(1-p)*1.4}px)`};
 if(kind==='pull')style={clipPath:`inset(0 0 ${(1-p)*100}% 0)`,transform:`scale(${0.96+0.04*p}) translateY(${(1-p)*26}px)`};
 if(kind==='rise')style={clipPath:`inset(${(1-p)*100}% 0 0 0)`,transform:`translateY(${(1-p)*22}px)`};
 if(kind==='dissolve')style={opacity:ease(f,0,12)};
 return <AbsoluteFill data-transition={kind} style={{...style,transformOrigin:'62% 54%',willChange:'transform, opacity, clip-path'}}>{children}</AbsoluteFill>;
};
export const Tap:React.FC<{x:number;y:number;at:number}>=({x,y,at})=>{
 const f=useCurrentFrame();const age=f-at;if(age<0||age>20)return null;
 const p=ease(age,0,20);
 return <div data-tap-frame={at} data-target-x={x} data-target-y={y} style={{position:'absolute',left:`${x/390*100}%`,top:`${y/844*100}%`,width:34,height:34,marginLeft:-17,marginTop:-17,borderRadius:'50%',border:'2px solid white',boxShadow:'0 0 0 2px #2F398A80',background:'#DFE2FF50',opacity:1-p,transform:`scale(${0.72+p*0.8})`,pointerEvents:'none'}}/>;
};
export const MaskText:React.FC<{children:React.ReactNode;delay?:number;size?:number;color?:string;style?:React.CSSProperties;kinetic?:{at:number;until:number}}>=({children,delay=0,size=104,color=C.dark,style,kinetic})=>{
 const f=useCurrentFrame();
 if(kinetic&&typeof children==='string'){
  const start=kinetic.at+delay;const reveal=ease(f,start,start+20);const exit=ease(f,kinetic.until-12,kinetic.until);
  const words=children.split(' ');
  return <div data-kinetic-headline={children} style={{overflow:'hidden',paddingBottom:10,...style}}><div style={{fontSize:size,fontWeight:650,lineHeight:1.04,letterSpacing:-size*0.055,color,opacity:1-exit,transform:`translateY(calc(${(1-reveal)*112}% - ${exit*8}px))`}}>{words.map((word,index)=>{
   const emphasis=/help|breakdown|service|clarity|control|connected|partner|moving|road|confirm/i.test(word);
   const progress=ease(f,start+index*2,start+index*2+(emphasis?24:20));
   return <React.Fragment key={index}><span style={{display:'inline-block',opacity:progress,transform:`translateY(${(1-progress)*(emphasis?10:6)}px)`}}>{word}</span>{index<words.length-1?' ':''}</React.Fragment>;
  })}</div></div>;
 }
 const p=spring({frame:f-delay,fps:60,durationInFrames:22,config:{damping:24,stiffness:180,mass:0.8}});
 return <div style={{overflow:'hidden',paddingBottom:10,...style}}><div style={{fontSize:size,fontWeight:650,lineHeight:1.04,letterSpacing:-size*0.055,color,transform:`translateY(${(1-p)*112}%)`}}>{children}</div></div>;
};
export const Eyebrow:React.FC<{children:React.ReactNode;light?:boolean}>=({children,light})=><div style={{fontSize:21,fontWeight:600,letterSpacing:4,textTransform:'uppercase',color:light?C.accent:C.blue,marginBottom:28}}>{children}</div>;
export const Phone:React.FC<{name:string;previous?:string;changeAt?:number;x:number;y?:number;height?:number;rotate?:number;delay?:number;from?:{x:number;y:number;height:number;rotate:number};camera?:DeviceCamera;children?:React.ReactNode}>=({name,previous,changeAt,x,y=135,height=810,rotate=0,delay=0,from,camera,children})=>{
 const f=useCurrentFrame();const p=enter(f,delay);const w=height*390/844;
 const travel=ease(f,0,camera?(camera.settleFrame??24):30);const currentHeight=from?from.height+(height-from.height)*travel:height;
 const pose=camera?cameraMotion(f,camera.settleFrame):null;const side=x>960?1:-1;const roll=from?from.rotate+(rotate-from.rotate)*travel:rotate;
 const transform=pose?`perspective(2400px) translate3d(0px,${(from?0:(1-p)*190)*(1-pose.lock)}px,${pose.weight*24}px) rotateX(${(1-pose.lock)*(1-p)*2+pose.weight*1.8}deg) rotateY(${(from?0:(1-p)*16)*(1-pose.lock)-side*pose.weight*4}deg) rotateZ(${roll*(1-pose.lock)*(1-pose.weight*0.3)}deg) scale(${1+((from?1:0.94+0.06*p)-1)*(1-pose.lock)})`:`perspective(2000px) translateY(${(from?0:(1-p)*190)+Math.sin(f/100)*4}px) rotateY(${from?0:(1-p)*16}deg) rotate(${roll}deg) scale(${from?1:0.94+0.06*p})`;
 return <div data-cinematic={camera?'phone':undefined} data-camera-lock={pose?.lock} style={{position:'absolute',left:from?from.x+(x-from.x)*travel:x,top:from?from.y+(y-from.y)*travel:y,width:from?currentHeight*390/844+22:w+22,height:currentHeight+22,padding:10,borderRadius:49,background:camera?'linear-gradient(125deg,#68758a,#151b26 18%,#111827 72%,#46536a)':'#131720',boxShadow:camera?`3px 3px 0 #202a3b, 0 ${38+(pose?.weight??0)*8}px 80px #11182738, 0 12px 24px #11182718, inset 0 0 0 1px #b9c5d8, inset 2px 1px 0 #ffffff40`:'0 35px 75px #11182730, inset 0 0 0 2px #667084',transform,transformStyle:camera?'preserve-3d':undefined,opacity:from?1:ease(f,delay,camera?.settleFrame??delay+20)}}>
  <div style={{position:'relative',width:'100%',height:'100%',borderRadius:38,overflow:'hidden',background:'#fff'}}><Capture name={name} previous={previous} changeAt={changeAt}/>{children}</div>
  <div style={{position:'absolute',left:'36%',top:12,width:'28%',height:7,borderRadius:8,background:'#141821'}}/>
 </div>;
};
export const Browser:React.FC<{name:string;x?:number;y?:number;width?:number;zoom?:number;origin?:string;scroll?:number;navigation?:{previous:string;at:number;x:number;y:number};from?:{x:number;y:number;width:number};camera?:DeviceCamera;children?:React.ReactNode}>=({name,x=390,y=260,width=1430,zoom=1,origin='55% 25%',scroll,navigation,from,camera,children})=>{
 const f=useCurrentFrame();const p=enter(f,10);
 const travel=ease(f,0,camera?(camera.settleFrame??24):30);const currentWidth=from?from.width+(width-from.width)*travel:width;
 const pose=camera?cameraMotion(f,camera.settleFrame):null;
 const transform=pose?`perspective(2600px) translate3d(0px,${(from?0:(1-p)*100)*(1-pose.lock)}px,${pose.weight*12}px) rotateX(${(from?0:(1-p)*7)*(1-pose.lock)+pose.weight}deg) rotateY(${-pose.weight*1.6}deg)`:`perspective(2200px) translateY(${from?0:(1-p)*100}px) rotateX(${from?0:(1-p)*7}deg)`;
 return <div data-cinematic={camera?'browser':undefined} data-camera-lock={pose?.lock} style={{position:'absolute',left:from?from.x+(x-from.x)*travel:x,top:from?from.y+(y-from.y)*travel:y,width:currentWidth,borderRadius:19,overflow:'hidden',background:'white',border:camera?'1px solid #b9c4d4':'1px solid #d0d3e1',boxShadow:camera?'2px 3px 0 #c3cad7, 0 46px 86px #11182730, 0 12px 26px #11182714, inset 0 1px 0 #ffffff':'0 40px 80px #11182725',transform,transformStyle:camera?'preserve-3d':undefined,opacity:from?1:ease(f,8,camera?.settleFrame??30)}}>
  <div style={{height:43,display:'flex',alignItems:'center',gap:7,padding:'0 20px',background:'#f5f6f9',borderBottom:'1px solid #dce0ea'}}>{['#d4d7e0','#d4d7e0','#d4d7e0'].map((c,i)=><span key={i} style={{width:9,height:9,background:c,borderRadius:'50%'}}/>)}<div style={{marginLeft:20,fontSize:13,color:'#737c90'}}>RideMotto / Administration</div>{!camera&&<div style={{marginLeft:'auto',fontSize:12,color:'#737c90'}}>DEMO WORKSPACE</div>}</div>
  <div style={{height:currentWidth*0.625,overflow:'hidden',position:'relative'}}><AbsoluteFill style={{transform:`scale(${zoom})`,transformOrigin:origin}}><Capture name={name} previous={navigation?.previous} changeAt={navigation?navigation.at+6:0}/>{navigation&&<><div style={{position:'absolute',left:'1%',top:`${(navigation.y-20)/1000*100}%`,width:'16.3%',height:'4%',borderRadius:7,background:'#2F398A',opacity:f>=navigation.at&&f<navigation.at+6?0.16:0}}/><Cursor x={navigation.x*currentWidth/1600} y={navigation.y*currentWidth/1600} at={navigation.at}/></>}</AbsoluteFill>{scroll!==undefined&&<div style={{position:'absolute',left:'18.25%',right:0,top:currentWidth*0.05,bottom:0,overflow:'hidden'}}><Capture name="admin-dashboard-content" style={{transform:`translateY(${-scroll*currentWidth/1600}px)`}}/></div>}{children}</div>
 </div>;
};
export const Cursor:React.FC<{x:number;y:number;at?:number}>=({x,y,at=80})=>{
 const f=useCurrentFrame();const p=ease(f,at-28,at-2);const age=f-at;const click=age>=0&&age<6?Math.sin((age+1)/7*Math.PI):0;
 return <div data-click-frame={at} data-target-x={x} data-target-y={y} style={{position:'absolute',left:x+(1-p)*140-2,top:y+(1-p)*90-2,opacity:ease(f,at-30,at-20)*ease(f,at+30,at+45,1,0),transform:`scale(${1-click*0.12})`,transformOrigin:'2px 2px',pointerEvents:'none'}}><svg width="29" height="36" viewBox="0 0 29 36"><path d="M2 2V29L9 22L15 34L21 31L15 20L26 19Z" fill="#111827" stroke="white" strokeWidth="2"/></svg></div>;
};
export const Road:React.FC<{dark?:boolean;camera?:DeviceCamera}>=({dark,camera})=>{
 const f=useCurrentFrame();return <AbsoluteFill style={{overflow:'hidden',pointerEvents:'none'}}><svg width="1920" height="1080" style={{opacity:dark?0.16:0.38}}><g fill="none" stroke={dark?C.accent:'#b7bee9'} strokeWidth="2" transform={`translate(${ease(camera?Math.min(f,24):f,0,600,60,-20)} 0)`}><path d="M900 -200 C700 220 1860 250 1600 750 S700 950 1100 1400"/><path d="M950 -200 C750 220 1910 250 1650 750 S750 950 1200 1400"/><path d="M1000 -200 C800 220 1960 250 1700 750 S800 950 1200 1400"/></g></svg></AbsoluteFill>;
};
