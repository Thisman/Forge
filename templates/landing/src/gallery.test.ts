import { test, expect } from "vitest";
import { slide, prints } from "./gallery";
test("carousel wraps both ways", () => {
  expect(slide(0, -1)).toBe(prints.length - 1);
  expect(slide(prints.length - 1, 1)).toBe(0);
});
