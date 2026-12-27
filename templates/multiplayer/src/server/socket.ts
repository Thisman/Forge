import { WebSocketServer, WebSocket } from "ws";
import type { IncomingMessage } from "node:http";
import type { Duplex } from "node:stream";
import { Rooms, type Peer } from "./rooms.ts";

interface UpgradeServer {
  on(
    event: "upgrade",
    listener: (req: IncomingMessage, socket: Duplex, head: Buffer) => void,
  ): unknown;
  once(event: "close", listener: () => void): unknown;
}
export function attachRooms(server: UpgradeServer) {
  const rooms = new Rooms();
  const wss = new WebSocketServer({ noServer: true, maxPayload: 1024 });
  const pending = new Set<WebSocket>();
  server.on("upgrade", (req, socket, head) => {
    if (req.url !== "/rooms") return;
    if (
      !req.headers.origin ||
      !["http://" + req.headers.host, "https://" + req.headers.host].includes(
        req.headers.origin,
      )
    ) {
      socket.destroy();
      return;
    }
    wss.handleUpgrade(req, socket, head, (ws) => {
      const peer: Peer = (reply) => {
        if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(reply));
      };
      ws.on("error", () => ws.terminate());
      ws.on("close", () => {
        pending.delete(ws);
        rooms.leave(peer);
      });
      ws.on("pong", () => pending.delete(ws));
      ws.on("message", (data, binary) => {
        if (binary) return ws.close(1003);
        rooms.receive(peer, data.toString());
      });
    });
  });
  const heartbeat = setInterval(() => {
    for (const ws of wss.clients) {
      if (pending.has(ws)) ws.terminate();
      else if (ws.readyState === WebSocket.OPEN) {
        pending.add(ws);
        ws.ping();
      }
    }
  }, 20000);
  heartbeat.unref();
  server.once("close", () => {
    clearInterval(heartbeat);
    wss.close();
  });
}
