import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import {apiResponse,users} from '../capture/data.mjs';
const root=path.resolve(import.meta.dirname,'..');
const dest=path.join(root,'public/captures');
await fs.mkdir(dest,{recursive:true});
await fs.mkdir(path.join(root,'evidence/navigation'),{recursive:true});
await fs.mkdir(path.join(root,'capture/tiles'),{recursive:true});
const browser=await chromium.launch({headless:true});
const context=await browser.newContext({viewport:{width:1600,height:1000},deviceScaleFactor:1.5,recordVideo:{dir:path.join(root,'evidence/navigation'),size:{width:1600,height:1000}}});
const network=[];const errors=[];
await context.route('**/*',async route=>{
 const url=new URL(route.request().url());
 if(url.hostname.endsWith('tile.openstreetmap.org')){
  const file=path.join(root,'capture/tiles',url.pathname.replaceAll('/','_'));
  try {await route.fulfill({body:await fs.readFile(file),contentType:'image/png'});}
  catch{try{const res=await route.fetch();const body=await res.body();await fs.writeFile(file,body);await route.fulfill({response:res,body});}catch{await route.abort();}}
  return;
 }
 if(url.hostname!=='127.0.0.1'&&url.hostname!=='localhost'){network.push({url:url.origin,blocked:true});await route.abort();return;}
 if(url.pathname.startsWith('/demo-api')){network.push({path:url.pathname,method:route.request().method(),local:true});await route.fulfill({json:apiResponse(url.pathname)});return;}
 await route.continue();
});
await context.addInitScript(({user})=>{
 localStorage.setItem('auth_token','fictional-demo-token');
 localStorage.setItem('auth-storage',JSON.stringify({state:{user,token:'fictional-demo-token',refreshToken:'fictional-demo-token'},version:0}));
 const RealDate=Date; const fixed=new RealDate('2026-12-06T10:00:00+08:00').getTime();const started=RealDate.now();
 window.Date=class extends RealDate{constructor(...args){super(...(args.length?args:[fixed+RealDate.now()-started]));}static now(){return fixed+RealDate.now()-started;}};
 window.WebSocket=class{static OPEN=1;static CLOSED=3;readyState=3;addEventListener(){}removeEventListener(){}send(){}close(){}};
},{user:users[4]});
const page=await context.newPage();
page.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.message);});
const shot=async(name)=>{await page.waitForTimeout(1300);await page.screenshot({path:path.join(dest,`${name}.png`)});console.log('CAPTURE',name);};
const go=async(url)=>{await page.goto(`http://127.0.0.1:3200${url}`,{waitUntil:'networkidle'});};
for(const [route,name] of (process.argv.includes('--mobile-only')?[]:[['dashboard','admin-dashboard'],['appointments','admin-appointments'],['rescuemonitoring','admin-gps'],['products','admin-products'],['services','admin-services'],['users','admin-users']])){
 if(route==='dashboard')await go('/dashboard');else{
  const label={appointments:'Appointments',rescuemonitoring:'Rescue Monitoring',products:'Products',services:'Services',users:'Users'}[route];
  await page.locator('nav').getByText(label,{exact:true}).click();
 }
 await shot(name);
 if(route==='dashboard'){
  await page.mouse.move(1100,750);await page.mouse.wheel(0,480);await shot('admin-dashboard-detail');await page.mouse.wheel(0,-480);
  const content=page.getByRole('heading',{name:'Recent Rescue Bookings',exact:true}).locator('../../..');
  await content.evaluate(el=>{for(let parent=el.parentElement;parent;parent=parent.parentElement)if(getComputedStyle(parent).overflowY==='auto')parent.style.overflow='visible';});
  await content.screenshot({path:path.join(dest,'admin-dashboard-content.png')});
  console.log('CAPTURE admin-dashboard-content');
  await go('/dashboard');
 }
 if(process.argv.includes('--dashboard-only'))break;
}
if(!process.argv.includes('--admin-only')&&!process.argv.includes('--dashboard-only')){
await page.setViewportSize({width:390,height:844});
await go('/?screen=CustomerHome');await shot('customer-home');
await page.getByText("Stranded? We'll send help to your location.",{exact:true}).click();
await shot('customer-location');
await page.getByText('Pin this Location',{exact:true}).click();await shot('customer-request');
await page.getByText('Motorcycle',{exact:true}).click();
await page.getByPlaceholder('e.g. Honda Click 125i, Toyota Vios').fill('Honda Click 125i');
await page.getByText('Honda Click 125i',{exact:true}).last().click();
await page.getByText('Select a problem...',{exact:true}).click();
await page.getByText('Flat Tire',{exact:true}).click();
await shot('customer-request-filled');
await go('/?screen=CustomerLocation&state=search');await shot('customer-search');
await go('/?screen=CustomerLocation&state=accepted');await shot('customer-accepted');
await go('/?screen=CustomerLocation&state=arrived');await shot('customer-arrived');
await go('/?screen=MechanicHome&role=mechanic');await shot('mechanic-home');
await page.getByText('Alex Reyes',{exact:true}).click();await shot('mechanic-request');
await go('/?screen=MechanicHome&role=mechanic&state=accepted');await shot('mechanic-accepted');
await page.getByText('Mark as Arrived',{exact:true}).click();await shot('mechanic-arrived');
await go('/?screen=CustomerServiceStatus');await shot('customer-completed');
await go('/?screen=CustomerService');await shot('customer-services');
await go('/?screen=CustomerBooking');await shot('customer-booking');
await page.getByText('Any',{exact:true}).click();await shot('customer-mechanics');
await page.getByText('Marco Santos (Motorcycle specialist)',{exact:true}).click();
await page.mouse.move(200,640);await page.mouse.wheel(0,400);await shot('customer-calendar');
const day=page.getByText('8',{exact:true});if(await day.count())await day.last().click();
await page.mouse.wheel(0,300);await shot('customer-slots');
await go('/?screen=CustomerBookingConfirmation');await shot('customer-confirmation');
await go('/?screen=CustomerBookingStatus');await shot('customer-pending');
await go('/?screen=MechanicReservation&role=mechanic');await shot('mechanic-appointments');
}
await context.close();await browser.close();
await fs.writeFile(path.join(root,'evidence/capture-report.json'),JSON.stringify({capturedAt:new Date().toISOString(),mode:'Original components, isolated fixture API and native web adapters',network,errors},null,2));
if(errors.length)process.exitCode=1;
