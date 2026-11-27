// A small seeded random source, so a run can be replayed exactly from its
// seed. The screenshot scenes and any curious player can fix the seed in the
// address bar (?seed=7) and see the same farm, the same hazards, the same run.

export function createRandom(seed) {
  // Mulberry32: tiny, fast, and good enough for placing fences and corn.
  let state = (seed >>> 0) || 0x9e3779b9;
  function next() {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  }
  return {
    next,
    range(low, high) {
      return low + (high - low) * next();
    },
    int(low, high) {
      return Math.floor(this.range(low, high + 1));
    },
    pick(list) {
      return list[Math.floor(next() * list.length)];
    },
    chance(probability) {
      return next() < probability;
    },
  };
}
