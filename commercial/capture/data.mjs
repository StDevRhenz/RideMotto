export const users = [
  {user_id:9001,firstname:'Alex',lastname:'Reyes',role:'customer',email:'rhenzganotice@example.invalid',phone:'DEMO ACCOUNT',image_url:'/demo-media/default.jpg'},
  {user_id:9002,mechanic_id:9002,firstname:'Marco',lastname:'Santos',role:'mechanic',specialty:'Motorcycle specialist',availability:'Available',email:'marco@example.invalid',phone:'DEMO ACCOUNT',image_url:'/demo-media/default.jpg'},
  {user_id:9003,mechanic_id:9003,firstname:'Jamie',lastname:'Cruz',role:'mechanic',specialty:'General maintenance',availability:'Available',email:'jamie@example.invalid',phone:'DEMO ACCOUNT',image_url:'/demo-media/default.jpg'},
  {user_id:9004,firstname:'Sam',lastname:'Garcia',role:'customer',email:'sam@example.invalid',phone:'DEMO ACCOUNT'},
  {user_id:9005,firstname:'Alex',lastname:'Lim',role:'admin',email:'admin@example.invalid',phone:'DEMO ACCOUNT'}
];
export const services = [
  {service_id:1,name:'CVT Cleaning',description:'Keep your transmission performing smoothly.',price:450,image_url:'/demo-media/cvt_cleaning_service.png',availability:true,discount_type:'none'},
  {service_id:2,name:'PMS Package',description:'Preventive maintenance for your next ride.',price:1200,image_url:'/demo-media/pms_package_service.png',availability:true,discount_type:'none'},
  {service_id:3,name:'Deep Cleaning',description:'Care for every detail of your motorcycle.',price:650,image_url:'/demo-media/deep_cleaning_service.png',availability:true,discount_type:'none'},
  {service_id:4,name:'Magneto Cleaning',description:'Specialist care for reliable performance.',price:350,image_url:'/demo-media/magneto_cleaning_service.png',availability:true,discount_type:'none'}
];
export const products = [
  {product_id:1,productname:'RCB Dual Shock',description:'Motorcycle suspension',price:3200,quantity:14,category:'Suspension',image_url:'/demo-media/rcb-dualshock.jpg',availability:true,discount_type:'none'},
  {product_id:2,productname:'JVT CVT Set',description:'Transmission components',price:1800,quantity:22,category:'Transmission',image_url:'/demo-media/jvt-cvt.jpg',availability:true,discount_type:'none'},
  {product_id:3,productname:'Streetking Side Mirror',description:'Motorcycle accessories',price:750,quantity:18,category:'Accessories',image_url:'/demo-media/streetking-sidemirror.jpg',availability:true,discount_type:'none'},
  {product_id:4,productname:'Sun Racing CVT',description:'Transmission components',price:2100,quantity:9,category:'Transmission',image_url:'/demo-media/sunracing-cvt.jpg',availability:true,discount_type:'none'}
];
export const appointments = Array.from({length:18},(_,i)=>({
  appointment_id:7100+i,customer_id:i%2?9004:9001,customer_firstname:i%2?'Sam':'Alex',customer_lastname:i%2?'Garcia':'Reyes',mechanic_id:9002,mechanic_firstname:'Marco',mechanic_lastname:'Santos',
  schedule_date:`2026-12-${String(7+i%12).padStart(2,'0')}T00:00:00`,schedule_time:`${String(9+i%7).padStart(2,'0')}:00:00`,status:i<5?'Confirmed':i<8?'Pending':'Completed',
  services:[{appointment_service_id:i+1,service_id:1,service_name:'CVT Cleaning',service_description:services[0].description,price:450,service_image_url:services[0].image_url}],total_price:450,service_price:450,
  payment_method:'Cash',payment_status:i<8?'Unpaid':'Paid',created_at:`2026-12-${String(1+i%5).padStart(2,'0')}T09:00:00`,updated_at:'2026-12-06T10:00:00'
}));
export const rescues = Array.from({length:5},(_,i)=>({tracking_id:8100+i,customer_id:9001,mechanic_id:9002,customer_lat:14.5995,customer_long:120.9842,mechanic_lat:14.607,mechanic_long:120.990,
  customer_firstname:'Alex',customer_lastname:'Reyes',mechanic_firstname:'Marco',mechanic_lastname:'Santos',customer_phone:'DEMO ACCOUNT',mechanic_phone:'DEMO ACCOUNT',
  status:i?'Completed':'en route',problem_description:'Rear tire needs assistance',problem_type:'Flat Tire',vehicle_type:'Motorcycle',vehicle_unit:'Honda Click 125i',
  created_at:'2026-12-06T09:00:00',updated_at:'2026-12-06T09:30:00',rescue_fee:90,service_fee:150,payment_status:'Paid'}));
export const request={customerId:'9001',customerName:'Alex Reyes',lat:14.5995,lng:120.9842,problem:'Rear tire needs assistance',problemType:'Flat Tire',vehicleType:'Motorcycle',vehicleUnit:'Honda Click 125i',distance:1.2,phone:'DEMO ACCOUNT'};
export const slots=['09:00 AM','10:00 AM','11:00 AM','01:00 PM','02:00 PM','03:00 PM'].map((time,i)=>({time,available:i!==2,count:i===2?5:1,remaining:i===2?0:4}));
export function apiResponse(path){
  if(path.includes('getAllUsersAccount'))return {data:users};
  if(path.includes('getAllAppointments'))return {appointment:appointments};
  if(path.includes('getUnavailableDates'))return [];
  if(path.includes('getAvailableAppointments'))return {date:'2026-12-08',slots};
  if(path.includes('recent-rescues'))return {data:rescues};
  if(path.includes('active-jobs'))return {data:[rescues[0]]};
  if(path.includes('need-rescue'))return {data:[{...rescues[0],customer_lat:14.5176,customer_long:121.0509,tracking_id:8200,status:'requesting',customer_id:9004,customer_firstname:'Sam',customer_lastname:'Garcia'}]};
  if(path.includes('active-mechanics'))return {data:users.filter(u=>u.role==='mechanic').map(u=>({...u,lat:14.607,lng:120.990,socket_id:'local-demo',connected_at:'2026-12-06T09:00:00',last_activity:'2026-12-06T09:30:00'}))};
  if(path.includes('selectServices'))return {services,mechanics:users.filter(u=>u.role==='mechanic')};
  if(path.includes('getAllProduct'))return {products};
  return {data:[],message:'Isolated demonstration'};
}
