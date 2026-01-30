/**
 * Socket client configuration for real-time communication.
 * Features:
 * - Socket.IO connection setup
 * - Server URL configuration
 * - Connection management
 *
 */
import { io, type Socket } from 'socket.io-client';
import { BASE_SERVER_URL } from './constants';
let socketInstance: Socket | null = null;
/**
 * Returns a singleton socket instance
 * @returns {Socket}
 */
export const getSocket = (): Socket => {
  if (!socketInstance) {
    socketInstance = io(BASE_SERVER_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });
  }

  // Ensure we are connected
  if (!socketInstance.connected) {
    socketInstance.connect();
  }

  return socketInstance;
};
