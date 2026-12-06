import React,{forwardRef,useEffect,useImperativeHandle,useRef} from 'react';
import L from 'leaflet';
import '../../admin/node_modules/leaflet/dist/leaflet.css';
export const PROVIDER_GOOGLE='demo';
export const Marker=()=>null;
export const Circle=()=>null;
export const Polyline=()=>null;
export default forwardRef(function DemoMap({style}:any,ref){
 const host=useRef<HTMLDivElement>(null);
 useImperativeHandle(ref,()=>({animateToRegion:()=>{},fitToCoordinates:()=>{}}));
 useEffect(()=>{
  const map=L.map(host.current!,{zoomControl:false,attributionControl:true}).setView([14.603,120.986],14);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap contributors',maxZoom:19}).addTo(map);
  L.circleMarker([14.5995,120.9842],{radius:10,color:'#fff',weight:4,fillColor:'#2F398A',fillOpacity:1}).addTo(map);
  L.circleMarker([14.607,120.990],{radius:8,color:'#fff',weight:3,fillColor:'#16a34a',fillOpacity:1}).addTo(map);
  L.polyline([[14.5995,120.9842],[14.603,120.9842],[14.607,120.990]],{color:'#2F398A',weight:4}).addTo(map);
  return ()=>map.remove();
 },[]);
 return <div ref={host} style={{flex:1,minHeight:400,...style,isolation:'isolate',zIndex:0}}/>;
});
