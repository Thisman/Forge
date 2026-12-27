import { defineConfig } from "vite";
import { attachRooms } from "./src/server/socket.ts";
export default defineConfig({
  plugins: [
    {
      name: "forge-rooms",
      configureServer({ httpServer }) {
        if (httpServer) attachRooms(httpServer);
      },
      configurePreviewServer({ httpServer }) {
        attachRooms(httpServer);
      },
    },
  ],
});
