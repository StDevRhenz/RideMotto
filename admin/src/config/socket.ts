import { io, Socket } from 'socket.io-client';

const BASE_URL = import.meta.env.VITE_BASE_URL || 'http://localhost:5000';
const socketUrl = BASE_URL.startsWith('http') ? new URL(BASE_URL).origin : BASE_URL;

let socket: Socket | null = null;

export function getAdminSocket(): Socket {
  if (!socket) {
    socket = io(socketUrl, {
      autoConnect: true,
      transports: ['websocket', 'polling'],
    });
  }
  return socket;
}

export function disconnectAdminSocket(): void {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
