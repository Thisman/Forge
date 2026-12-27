import { browserConfig } from "@forge/testing";
const config = browserConfig(4374);
if (process.env.FORGE_TEST_PRODUCTION === "1") {
  config.webServer = {
    command: "pnpm start",
    url: "http://127.0.0.1:4374",
    env: { HOST: "127.0.0.1", PORT: "4374" },
  };
}
export default config;
