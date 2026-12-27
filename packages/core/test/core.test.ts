import { expect, test } from "vitest";
import { clamp, randomFrom } from "../src/index.ts";
test("bounded values and invalid intervals", () => {
  expect([-1, 1, 5].map((x) => clamp(x, 0, 2))).toEqual([0, 1, 2]);
  expect(() => clamp(0, 2, 1)).toThrow(RangeError);
});
test("repeatable streams", () => {
  const sample = (seed: number) => Array.from({ length: 10 }, randomFrom(seed));
  expect(sample(1)).toEqual(sample(1));
  expect(sample(1)).not.toEqual(sample(2));
});
