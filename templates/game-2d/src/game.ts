import { clamp, randomFrom } from "@forge/core";
export type Point = { x: number; y: number };
export const width = 800,
  height = 500,
  goal = 6;
export function round(seed: number) {
  const rng = randomFrom(seed);
  const stars = Array.from({ length: goal }, (_, i) => ({
    x: 85 + (i % 3) * 260 + rng() * 110,
    y: 68 + Math.floor(i / 3) * 280 + rng() * 84,
  }));
  return { ship: { x: 400, y: 250 }, stars, seconds: 20, playing: false };
}
export type State = ReturnType<typeof round>;
export function step(state: State, target: Point, dt: number) {
  if (!state.playing || state.stars.length === 0 || state.seconds === 0) return;
  const { ship } = state;
  const dx = target.x - ship.x,
    dy = target.y - ship.y;
  const travel = Math.min(1, (dt * 330) / (Math.hypot(dx, dy) || 1));
  ship.x = clamp(ship.x + dx * travel, 18, width - 18);
  ship.y = clamp(ship.y + dy * travel, 18, height - 18);
  state.stars = state.stars.filter(
    (s) => Math.hypot(ship.x - s.x, ship.y - s.y) > 32,
  );
  state.seconds = Math.max(0, state.seconds - dt);
}
