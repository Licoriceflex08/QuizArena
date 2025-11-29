import { io } from 'socket.io-client';

// Connect to backend port 3001
const URL = 'http://localhost:3001';

export const socket = io(URL, {
  autoConnect: true, // Auto-connect immediately
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
  reconnectionAttempts: 5
});