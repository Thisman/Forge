import { test, expect } from "vitest";
import { parse, save, initial } from "./store";
test("edits preserve identity and trim input", () => {
  const first = initial[0]!;
  const next = save(initial, { ...first, title: "  New " });
  expect(next).toHaveLength(initial.length);
  expect(next[0]?.title).toBe("New");
  expect(parse(JSON.stringify(next))).toEqual(next);
});
test("invalid data is rejected", () => {
  expect(() => parse("[{}]")).toThrow();
  for (const count of [-1, 1.5, NaN])
    expect(() => save(initial, { ...initial[0]!, count })).toThrow();
});
