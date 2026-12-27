import { test, expect } from "vitest";
import { round, step } from "./game";
test("idle clock and loss", () => {
  const state = round(1);
  step(state, state.ship, 1);
  expect(state.seconds).toBe(20);
  state.playing = true;
  for (let i = 0; i < 201; i++) step(state, state.ship, 0.1);
  expect(state.seconds).toBe(0);
});
test("all targets reachable and win freezes the clock", () => {
  const state = round(42);
  state.playing = true;
  for (let i = 0; i < 1000 && state.stars.length; i++)
    step(state, state.stars[0]!, 1 / 60);
  expect(state.stars).toHaveLength(0);
  const left = state.seconds;
  step(state, state.ship, 1);
  expect(state.seconds).toBe(left);
});
