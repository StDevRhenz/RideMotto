import React from 'react';
import {createRoot} from 'react-dom/client';
import App from '../../admin/src/App';
import '../../admin/src/styles/index.css';
import CustomerHome from '../../mobile/src/screens/customer/CustomerHome';
import CustomerLocation from '../../mobile/src/screens/customer/LocateLocation/CustomerLocation';
import CustomerServiceStatus from '../../mobile/src/screens/customer/LocateLocation/CustomerServiceStatus';
import CustomerService from '../../mobile/src/screens/customer/CustomerService/CustomerService';
import CustomerBooking from '../../mobile/src/screens/customer/CustomerService/CustomerBooking';
import CustomerBookingConfirmation from '../../mobile/src/screens/customer/CustomerService/CustomerBookingProcess/CustomerBookingConfirmation';
import CustomerBookingStatus from '../../mobile/src/screens/customer/CustomerService/CustomerBookingProcess/CustomerBookingStatus';
import MechanicHome from '../../mobile/src/screens/mechanic/MechanicHome';
import MechanicReservation from '../../mobile/src/screens/mechanic/MechanicReservation';
const screens={CustomerHome,CustomerLocation,CustomerServiceStatus,CustomerService,CustomerBooking,CustomerBookingConfirmation,CustomerBookingStatus,MechanicHome,MechanicReservation};
const name=new URLSearchParams(location.search).get('screen');
const Screen=screens[name as keyof typeof screens];
if(Screen){
 const style=document.createElement('style');
 style.textContent='@font-face{font-family:Inter;src:local(Arial)}html,body,#root{height:100%;overflow:hidden;font-family:Arial,sans-serif}#root{display:flex;flex-direction:column}*{box-sizing:border-box}';document.head.append(style);
}
createRoot(document.getElementById('root')!).render(Screen?<Screen/>:<App/>);
