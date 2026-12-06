export const Accuracy={High:4};
export const requestForegroundPermissionsAsync=async()=>({status:'granted'});
export const getCurrentPositionAsync=async()=>({coords:{latitude:14.5995,longitude:120.9842}});
export const watchPositionAsync=async(_:unknown,callback:any)=>{callback(await getCurrentPositionAsync());return {remove:()=>{}};};
