import type { WebSocketServer } from 'ws';
import type WebSocket from 'ws';
import type { WebsocketEvent } from '@genesys-ops/shared';

class WebsocketHub {
  private wss?: WebSocketServer;
  private clients = new Set<WebSocket>();

  attach(wss: WebSocketServer) {
    this.wss = wss;
    wss.on('connection', (socket) => {
      this.clients.add(socket);
      socket.on('close', () => {
        this.clients.delete(socket);
      });
    });
  }

  broadcast(event: WebsocketEvent) {
    if (!this.wss) return;
    const payload = JSON.stringify(event);
    for (const client of this.clients) {
      if (client.readyState === client.OPEN) {
        client.send(payload);
      }
    }
  }
}

export const websocketHub = new WebsocketHub();
