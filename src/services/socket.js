import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

class SocketService {
  constructor() {
    this.socket = null;
    this.listeners = new Map();
  }

  connect() {
    if (this.socket?.connected) return;

    this.socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling']
    });

    this.socket.on('connect', () => {
      console.log('🔌 Socket connected:', this.socket.id);
      
      // Rejoin rooms after reconnect
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      if (user.id && user.role) {
        this.join(user.id, user.role);
      }
    });

    this.socket.on('disconnect', () => {
      console.log('🔌 Socket disconnected');
    });

    this.socket.on('connect_error', (error) => {
      console.error('🔌 Socket connection error:', error);
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  join(userId, role) {
    if (this.socket?.connected) {
      this.socket.emit('join', userId, role);
    }
  }

  // Appointment events
  onAppointmentNew(callback) {
    this.socket?.on('appointment:new', callback);
  }

  onAppointmentUpdated(callback) {
    this.socket?.on('appointment:updated', callback);
  }

  onAppointmentCancelled(callback) {
    this.socket?.on('appointment:cancelled', callback);
  }

  // Drug verification events
  onDrugVerification(callback) {
    this.socket?.on('drug:verification', callback);
  }

  onDrugAlert(callback) {
    this.socket?.on('drug:alert', callback);
  }

  // Notification events
  onNotification(callback) {
    this.socket?.on('notification:new', callback);
  }

  // Emit events
  emitAppointmentCreated(appointment) {
    this.socket?.emit('appointment:created', appointment);
  }

  emitAppointmentUpdated(appointment) {
    this.socket?.emit('appointment:updated', appointment);
  }

  emitAppointmentCancelled(appointmentId) {
    this.socket?.emit('appointment:cancelled', appointmentId);
  }

  emitDrugVerified(drugData) {
    this.socket?.emit('drug:verified', drugData);
  }

  emitNotification(data) {
    this.socket?.emit('notification:send', data);
  }

  // Remove listeners
  removeAllListeners() {
    this.socket?.removeAllListeners();
  }
}

export const socketService = new SocketService();
export default socketService;
