import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
const root=path.resolve(import.meta.dirname,'..');
const repo=path.resolve(root,'..');
const files=[
 'mobile/src/screens/customer/CustomerHome.tsx',
 'mobile/src/screens/customer/LocateLocation/CustomerLocation.tsx',
 'mobile/src/screens/customer/LocateLocation/CustomerServiceStatus.tsx',
 'mobile/src/screens/customer/CustomerService/CustomerService.tsx',
 'mobile/src/screens/customer/CustomerService/CustomerBooking.tsx',
 'mobile/src/screens/customer/CustomerService/CustomerBookingProcess/CustomerBookingConfirmation.tsx',
 'mobile/src/screens/customer/CustomerService/CustomerBookingProcess/CustomerBookingPayment.tsx',
 'mobile/src/screens/customer/CustomerService/CustomerBookingProcess/CustomerBookingStatus.tsx',
 'mobile/src/screens/customer/CustomerHistory.tsx',
 'mobile/src/screens/mechanic/MechanicHome.tsx',
 'mobile/src/screens/mechanic/MechanicReservation.tsx',
 'mobile/src/screens/mechanic/MechanicHistory.tsx',
 ...['ViewDashboard','ViewBookings','ViewGPSTracking','ViewProducts','ViewServices','ViewUsers'].map(f=>`admin/src/views/${f}.tsx`),
 'mobile/assets/logo/logo.svg','mobile/assets/logo/logoRider.svg','mobile/assets/logo/icon.png','mobile/assets/icons/Motorcycle Icon.json','mobile/assets/icons/splash-icon.png','admin/src/assets/logo.svg','admin/src/assets/logo2.svg'
];
const hash=async file=>createHash('sha256').update(await fs.readFile(file)).digest('hex');
const source=await Promise.all(files.map(async file=>({file,sha256:await hash(path.join(repo,file))})));
const entries=await fs.readdir(path.join(root,'public/captures'),{withFileTypes:true});
const captures=await Promise.all(entries.filter(entry=>entry.isFile()).map(async entry=>({file:`public/captures/${entry.name}`,sha256:await hash(path.join(root,'public/captures',entry.name))})));
const audio=JSON.parse(await fs.readFile(path.join(root,'src/audio.json'),'utf8'));
const sync=[4,9,17,25,34,42,50,56].map(time=>({cutSeconds:time,nearestOnset:audio.beats.reduce((p,c)=>Math.abs(c-time)<Math.abs(p-time)?c:p),errorMs:Math.round(Math.min(...audio.beats.map(t=>Math.abs(t-time)))*1000)}));
await fs.writeFile(path.join(root,'evidence/source-manifest.json'),JSON.stringify({source,captures},null,2));
await fs.writeFile(path.join(root,'evidence/audio-sync.json'),JSON.stringify(sync,null,2));
console.log(`Hashed ${source.length} original files and ${captures.length} captures. Scene-cut onset alignment recorded.`);
