import {users} from './data.mjs';
const user=users[location.search.includes('mechanic')?1:0];
const state={user,setUser:()=>{}};
export const useAuthStore=Object.assign((selector:any)=>selector?selector(state):state,{getState:()=>state});
