/** Deterministic [0,1) stream for reproducible simulations. */
export function randomFrom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function clamp(value: number, min: number, max: number) {
  if (min > max) throw new RangeError("Invalid interval");
  return Math.min(max, Math.max(min, value));
}
