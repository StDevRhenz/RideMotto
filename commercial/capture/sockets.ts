import {useState} from 'react';
import {request} from './data.mjs';
const assignedMechanic={mechanicName:'Marco Santos',shopName:'RideMotto demo',phone:'DEMO ACCOUNT'};
const mechanicLocation={latitude:14.607,longitude:120.990};
export const useCustomerSocket=()=>{
 const mode=new URLSearchParams(location.search).get('state');
 const [waiting,setWaiting]=useState(mode==='search');
 return {isSocketReady:true,isWaitingForMechanic:waiting,assignedMechanic:['accepted','arrived'].includes(mode||'')?assignedMechanic:null,
 mechanicLocation:['accepted','arrived'].includes(mode||'')?mechanicLocation:null,completionData:null,setCompletionData:()=>{},isArrived:mode==='arrived',
 requestAssistance:()=>setWaiting(true),cancelRequest:()=>setWaiting(false),sendLocation:()=>{}};
};
export const useMechanicSocket=()=>{
 const mode=new URLSearchParams(location.search).get('state');
 const [accepted,setAccepted]=useState(['accepted','arrived'].includes(mode||''));
 const [arrived,setArrived]=useState(mode==='arrived');
 return {isSocketReady:true,customerRequests:accepted?[]:[request],activeCustomer:accepted?request:null,customerLocation:{latitude:14.5995,longitude:120.9842},isOnTheWay:accepted,isArrived:arrived,completedFees:null,
 acceptRequest:()=>setAccepted(true),finishJob:()=>{},sendLocation:()=>{},updateStatusArrived:()=>setArrived(true)};
};
