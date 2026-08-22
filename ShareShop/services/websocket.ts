/**
 * WebSocket Service for NEPSE Live Data
 * Provides real-time price updates with fallback to polling
 */

import { NepseStock, LivePrice } from '@/types';

export type DataUpdateCallback = (data: NepseStock | LivePrice) => void;
export type ConnectionStateCallback = (connected: boolean) => void;

interface Subscription {
  symbol: string;
  callbacks: Set<DataUpdateCallback>;
}

export class NepseWebSocketService {
  private socket: WebSocket | null = null;
  private subscriptions: Map<string, Subscription> = new Map();
  private connectionStateCallbacks: Set<ConnectionStateCallback> = new Set();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 3000;
  private reconnectTimeout: NodeJS.Timeout | null = null;
  private messageQueue: any[] = [];
  private connected = false;
  private url: string;

  constructor(url: string = 'wss://nepse-live.example.com') {
    this.url = url;
  }

  /**
   * Connect to WebSocket server
   */
  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        // Check if WebSocket is available
        if (typeof WebSocket === 'undefined') {
          console.warn('WebSocket not available in this environment');
          this.connected = false;
          this.notifyConnectionState(false);
          reject(new Error('WebSocket not available'));
          return;
        }

        this.socket = new WebSocket(this.url);

        this.socket.onopen = () => {
          console.log('NEPSE WebSocket connected');
          this.connected = true;
          this.reconnectAttempts = 0;
          this.notifyConnectionState(true);

          // Send queued messages
          this.messageQueue.forEach(msg => this.socket?.send(msg));
          this.messageQueue = [];

          resolve();
        };

        this.socket.onmessage = (event) => {
          this.handleMessage(event.data);
        };

        this.socket.onerror = (error) => {
          console.error('WebSocket error:', error);
          this.handleError();
          reject(error);
        };

        this.socket.onclose = () => {
          console.log('WebSocket closed');
          this.connected = false;
          this.notifyConnectionState(false);
          this.attemptReconnect();
        };
      } catch (error) {
        console.error('Failed to create WebSocket:', error);
        this.connected = false;
        this.notifyConnectionState(false);
        reject(error);
      }
    });
  }

  /**
   * Subscribe to stock price updates
   */
  subscribe(
    symbol: string,
    callback: DataUpdateCallback
  ): () => void {
    if (!this.subscriptions.has(symbol)) {
      this.subscriptions.set(symbol, { symbol, callbacks: new Set() });

      // Send subscription message if connected
      if (this.connected && this.socket) {
        this.sendMessage({
          type: 'SUBSCRIBE',
          symbol,
        });
      }
    }

    const subscription = this.subscriptions.get(symbol)!;
    subscription.callbacks.add(callback);

    // Return unsubscribe function
    return () => {
      subscription.callbacks.delete(callback);

      // Clean up if no more subscribers
      if (subscription.callbacks.size === 0) {
        this.subscriptions.delete(symbol);
        if (this.connected && this.socket) {
          this.sendMessage({
            type: 'UNSUBSCRIBE',
            symbol,
          });
        }
      }
    };
  }

  /**
   * Subscribe to connection state changes
   */
  onConnectionStateChange(callback: ConnectionStateCallback): () => void {
    this.connectionStateCallbacks.add(callback);
    return () => this.connectionStateCallbacks.delete(callback);
  }

  /**
   * Get current connection state
   */
  isConnected(): boolean {
    return this.connected && this.socket?.readyState === WebSocket.OPEN;
  }

  /**
   * Disconnect WebSocket
   */
  disconnect(): void {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }

    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }

    this.subscriptions.clear();
    this.connectionStateCallbacks.clear();
    this.connected = false;
  }

  // ============================================================================
  // PRIVATE METHODS
  // ============================================================================

  private handleMessage(data: string): void {
    try {
      const message = JSON.parse(data);

      if (message.type === 'PRICE_UPDATE') {
        this.notifySubscribers(message.symbol, message.data);
      }
    } catch (error) {
      console.error('Error parsing WebSocket message:', error);
    }
  }

  private handleError(): void {
    this.connected = false;
    this.notifyConnectionState(false);
  }

  private notifySubscribers(symbol: string, data: NepseStock | LivePrice): void {
    const subscription = this.subscriptions.get(symbol);
    if (subscription) {
      subscription.callbacks.forEach(callback => callback(data));
    }
  }

  private notifyConnectionState(connected: boolean): void {
    this.connectionStateCallbacks.forEach(callback => callback(connected));
  }

  private sendMessage(message: any): void {
    if (this.isConnected()) {
      this.socket!.send(JSON.stringify(message));
    } else {
      // Queue message for later
      this.messageQueue.push(JSON.stringify(message));
    }
  }

  private attemptReconnect(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);

      console.log(
        `Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts}) in ${delay}ms`
      );

      this.reconnectTimeout = setTimeout(() => {
        this.connect().catch(() => {
          // Retry will happen automatically
        });
      }, delay);
    } else {
      console.warn('Max reconnection attempts reached');
      this.notifyConnectionState(false);
    }
  }
}

// ============================================================================
// POLLING SERVICE (FALLBACK)
// ============================================================================

export class NepsePollingService {
  private intervals: Map<string, NodeJS.Timeout> = new Map();
  private callbacks: Map<string, Set<DataUpdateCallback>> = new Map();
  private pollInterval: number;

  constructor(pollInterval: number = 3000) {
    this.pollInterval = pollInterval;
  }

  subscribe(symbol: string, callback: DataUpdateCallback): () => void {
    if (!this.callbacks.has(symbol)) {
      this.callbacks.set(symbol, new Set());
      this.startPolling(symbol);
    }

    this.callbacks.get(symbol)!.add(callback);

    return () => {
      this.callbacks.get(symbol)?.delete(callback);
      if (this.callbacks.get(symbol)?.size === 0) {
        this.stopPolling(symbol);
      }
    };
  }

  private startPolling(symbol: string): void {
    if (this.intervals.has(symbol)) return;

    const interval = setInterval(async () => {
      try {
        // Fetch latest data
        const response = await fetch(`/api/nepse/stocks/${symbol}`);
        const data = await response.json();

        // Notify all callbacks
        this.callbacks.get(symbol)?.forEach(callback => callback(data));
      } catch (error) {
        console.error(`Error polling ${symbol}:`, error);
      }
    }, this.pollInterval);

    this.intervals.set(symbol, interval);
  }

  private stopPolling(symbol: string): void {
    const interval = this.intervals.get(symbol);
    if (interval) {
      clearInterval(interval);
      this.intervals.delete(symbol);
    }
  }

  destroy(): void {
    this.intervals.forEach(interval => clearInterval(interval));
    this.intervals.clear();
    this.callbacks.clear();
  }
}

// ============================================================================
// HYBRID SERVICE (WebSocket + Polling Fallback)
// ============================================================================

export class NepseLiveDataService {
  private websocket: NepseWebSocketService;
  private polling: NepsePollingService;
  private useWebSocket = true;
  private subscriptions: Map<string, () => void> = new Map();

  constructor(wsUrl?: string) {
    this.websocket = new NepseWebSocketService(wsUrl);
    this.polling = new NepsePollingService();

    // Try to connect to WebSocket, fall back to polling if it fails
    this.websocket
      .connect()
      .then(() => {
        console.log('Using WebSocket for live data');
        this.useWebSocket = true;
      })
      .catch(() => {
        console.log('WebSocket failed, falling back to polling');
        this.useWebSocket = false;
      });

    // Monitor connection state and switch if needed
    this.websocket.onConnectionStateChange((connected) => {
      if (!connected && this.useWebSocket) {
        console.log('WebSocket disconnected, switching to polling');
        this.useWebSocket = false;
      } else if (connected && !this.useWebSocket) {
        console.log('WebSocket reconnected, switching back');
        this.useWebSocket = true;
      }
    });
  }

  subscribe(symbol: string, callback: DataUpdateCallback): () => void {
    const unsubscribe = this.useWebSocket
      ? this.websocket.subscribe(symbol, callback)
      : this.polling.subscribe(symbol, callback);

    this.subscriptions.set(symbol, unsubscribe);

    return () => {
      unsubscribe();
      this.subscriptions.delete(symbol);
    };
  }

  isConnected(): boolean {
    return this.websocket.isConnected();
  }

  destroy(): void {
    this.subscriptions.forEach(unsubscribe => unsubscribe());
    this.subscriptions.clear();
    this.websocket.disconnect();
    this.polling.destroy();
  }
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

let liveDataService: NepseLiveDataService | null = null;

export const getNepseLiveDataService = (): NepseLiveDataService => {
  if (!liveDataService) {
    liveDataService = new NepseLiveDataService();
  }
  return liveDataService;
};

export const destroyNepseLiveDataService = (): void => {
  if (liveDataService) {
    liveDataService.destroy();
    liveDataService = null;
  }
};
