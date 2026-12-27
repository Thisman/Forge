import { expect, test } from "vitest";
import { exposeDebug } from "../src/index.ts";
test("debug handles cannot overwrite another owner", () => {
  const host = {};
  const release = exposeDebug(host, { score: 0 });
  expect(() => exposeDebug(host, {})).toThrow();
  release();
  exposeDebug(host, { score: 2 });
  release();
  expect(Reflect.get(host, "__forge").score).toBe(2);
});
