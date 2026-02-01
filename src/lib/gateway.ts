'use client';

import { nanoid } from './id';

export type GatewayStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

export type GatewayTokenEvent = {
  conversationId: string;
  token: string;
  isFinal?: boolean;
};

export type GatewayMessageEvent = {
  conversationId: string;
  role: 'assistant' | 'user';
  content: string;
  createdAt?: string;
};

type Listener<T> = (payload: T) => void;

export class GatewayClient {
  private socket: WebSocket | null = null;
  private status: GatewayStatus = 'disconnected';
  private reconnectAttempts = 0;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private statusListeners = new Set<Listener<GatewayStatus>>();
  private tokenListeners = new Set<Listener<GatewayTokenEvent>>();
  private messageListeners = new Set<Listener<GatewayMessageEvent>>();
  private historyResolvers = new Map<string, (messages: GatewayMessageEvent[]) => void>();

  constructor(private url: string) {}

  connect() {
    if (this.socket && (this.status === 'connecting' || this.status === 'connected')) {
      return;
    }
    this.setStatus('connecting');
    this.socket = new WebSocket(this.url);

    this.socket.addEventListener('open', () => {
      this.reconnectAttempts = 0;
      this.setStatus('connected');
    });

    this.socket.addEventListener('message', (event) => {
      this.handleMessage(event.data);
    });

    this.socket.addEventListener('close', () => {
      this.setStatus('disconnected');
      this.scheduleReconnect();
    });

    this.socket.addEventListener('error', () => {
      this.setStatus('error');
    });
  }

  disconnect() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
    }
    this.socket?.close();
    this.socket = null;
    this.setStatus('disconnected');
  }

  onStatus(listener: Listener<GatewayStatus>) {
    this.statusListeners.add(listener);
    return () => this.statusListeners.delete(listener);
  }

  onToken(listener: Listener<GatewayTokenEvent>) {
    this.tokenListeners.add(listener);
    return () => this.tokenListeners.delete(listener);
  }

  onMessage(listener: Listener<GatewayMessageEvent>) {
    this.messageListeners.add(listener);
    return () => this.messageListeners.delete(listener);
  }

  sendChat(sessionKey: string, conversationId: string, content: string) {
    const requestId = nanoid();
    this.send({
      type: 'chat.send',
      requestId,
      session: sessionKey,
      conversationId,
      message: content
    });
    return requestId;
  }

  requestHistory(sessionKey: string, conversationId: string) {
    const requestId = nanoid();
    this.send({
      type: 'chat.history',
      requestId,
      session: sessionKey,
      conversationId
    });
    return new Promise<GatewayMessageEvent[]>((resolve) => {
      this.historyResolvers.set(requestId, resolve);
    });
  }

  private handleMessage(raw: string) {
    let data: any;
    try {
      data = JSON.parse(raw);
    } catch (error) {
      return;
    }

    const type = data.type ?? data.event;
    if (type === 'chat.history' && data.requestId) {
      const resolver = this.historyResolvers.get(data.requestId);
      if (resolver) {
        resolver(
          (data.messages ?? []).map((message: any) => ({
            conversationId: data.conversationId ?? message.conversationId,
            role: message.role,
            content: message.content,
            createdAt: message.createdAt
          }))
        );
        this.historyResolvers.delete(data.requestId);
      }
      return;
    }

    if (type === 'chat.token' || type === 'chat.delta' || type === 'chat.stream') {
      const token = data.token ?? data.delta ?? '';
      this.tokenListeners.forEach((listener) =>
        listener({
          conversationId: data.conversationId,
          token,
          isFinal: Boolean(data.isFinal)
        })
      );
      return;
    }

    if (type === 'chat.response' || type === 'chat.message') {
      this.messageListeners.forEach((listener) =>
        listener({
          conversationId: data.conversationId,
          role: data.role ?? 'assistant',
          content: data.content,
          createdAt: data.createdAt
        })
      );
    }
  }

  private send(payload: Record<string, unknown>) {
    if (!this.socket || this.status !== 'connected') {
      return;
    }
    this.socket.send(JSON.stringify(payload));
  }

  private scheduleReconnect() {
    if (this.reconnectTimer) return;
    const delay = Math.min(30000, 1000 * Math.pow(2, this.reconnectAttempts));
    this.reconnectAttempts += 1;
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.connect();
    }, delay);
  }

  private setStatus(status: GatewayStatus) {
    this.status = status;
    this.statusListeners.forEach((listener) => listener(status));
  }
}

let client: GatewayClient | null = null;

export function getGatewayClient() {
  if (client) return client;
  const url = process.env.NEXT_PUBLIC_GATEWAY_URL ?? 'ws://localhost:4440';
  client = new GatewayClient(url);
  return client;
}
