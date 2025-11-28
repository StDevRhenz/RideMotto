// // useSocket.ts
// import { useState } from "react";
// import { initSocket } from "../../../api/socketClient";

// let socket: any = null; // global singleton

// export const useSocket = () => {
//   const [isConnected, setIsConnected] = useState(false);

//   const connectSocket = () => {
//     if (!socket) {
//       socket = initSocket();
//     }

//     socket.connect?.(); // reconnect if disconnected

//     socket.on("connect", () => setIsConnected(true));
//     socket.on("disconnect", () => setIsConnected(false));
//   };

//   const disconnectSocket = () => {
//     if (socket) {
//       socket.disconnect();
//       setIsConnected(false);
//     }
//   };  

//   return { socket, isConnected, connectSocket, disconnectSocket };
// };
