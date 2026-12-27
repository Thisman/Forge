import { createServer } from "node:http";
import { resolve } from "node:path";
import { existsSync } from "node:fs";
import sirv from "sirv";
import { attachRooms } from "./socket.ts";

const dist = resolve(import.meta.dirname, "../../dist");
if (!existsSync(resolve(dist, "index.html")))
  throw new Error("Сначала запустите pnpm build");
const server = createServer(sirv(dist, { etag: true }));
server.on("upgrade", (req, socket) => {
  if (req.url !== "/rooms") socket.destroy();
});
attachRooms(server);
const host = process.env.HOST || "127.0.0.1";
const port = Number(process.env.PORT || 3000);
server.listen(port, host, () => console.log("http://" + host + ":" + port));
