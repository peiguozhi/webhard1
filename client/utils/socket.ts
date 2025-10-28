import { io, Socket } from 'socket.io-client';
import { OrderSummary } from '@/types';

class SocketService {
  private socket: Socket | null = null;
  private listeners: Map<string, ((data: any) => void)[]> = new Map();

  connect(url: string): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.socket = io(url, {
          transports: ['websocket'],
          timeout: 5000
        });

        this.socket.on('connect', () => {
          console.log('Socket connected');
          resolve();
        });

        this.socket.on('disconnect', () => {
          console.log('Socket disconnected');
        });

        this.socket.on('connect_error', (error: Error) => {
          console.error('Socket connection error:', error);
          reject(error);
        });

        // Listen for all events
        this.socket.onAny((event: string, data: any) => {
          if (this.listeners.has(event)) {
            this.listeners.get(event)?.forEach(callback => callback(data));
          }
        });
      } catch (error: any) {
        reject(error);
      }
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.listeners.clear();
  }

  onNewOrder(callback: (order: OrderSummary) => void): void {
    this.addListener('newOrder', callback);
  }

  private addListener(event: string, callback: (data: any) => void): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)?.push(callback);
  }

  removeListener(event: string, callback: (data: any) => void): void {
    if (this.listeners.has(event)) {
      const callbacks = this.listeners.get(event)?.filter(cb => cb !== callback);
      if (callbacks?.length) {
        this.listeners.set(event, callbacks);
      } else {
        this.listeners.delete(event);
      }
    }
  }
}

export default new SocketService();