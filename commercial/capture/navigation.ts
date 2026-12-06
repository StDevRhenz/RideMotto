import {useEffect} from 'react';
import {services,users} from './data.mjs';
const query=new URLSearchParams(location.search);
const params={services:[services[0]],selectedMechanic:users[1],selectedDate:'2026-12-08',selectedTime:'10:00 AM',paymentMethod:'Cash',price:450,tracking_id:8100,payment_method:'Cash',payment_status:'Paid',mechanic_name:'Marco Santos',rescue_fee:90,service_fee:150};
const nav={navigate:(name:string)=>{location.href=`/?screen=${name}`;},goBack:()=>history.back(),reset:()=>{location.href='/?screen=CustomerHome';}};
export const useNavigation=()=>nav;
export const useRoute=()=>({params,name:query.get('screen')});
export const useFocusEffect=(effect:any)=>useEffect(effect,[effect]);
