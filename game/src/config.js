// Gobble Getaway — tuning constants. Every number that shapes how the run feels
// lives here, so the world, the farmer and the renderer all agree on one set of
// rules. Distances are in metres, the track is 1500 m from the farmyard gate to
// the safety of the woods, and the turkey runs left to right across the screen.

export const STEP = 1 / 60;
export const TRACK_LENGTH = 1500;
export const BEST_KEY = 'gobble-getaway-best';

// The canvas is a fixed logical field; the renderer scales it to the window.
export const FIELD = { width: 960, height: 540 };

// How fast the turkey covers ground, and how that pace grows as it runs.
export const RUN = {
  startSpeed: 210,
  topSpeed: 330,
  // metres of track per second at which the speed stops growing
  rampMetres: 900,
  // the turkey's ground line and body size
  groundY: 452,
  width: 58,
  height: 62,
};

// Jump and slide: the two moves the player has against what the farm throws.
// The jump is a strong hop — high enough to clear the oven, short enough to
// land and read the next hazard. Holding jump floats a little longer, for a
// higher arc over the tallest hazards.
export const MOVES = {
  jumpVelocity: 800,
  gravity: 1750,
  slideSeconds: 0.8,
  slideHeight: 34,
};

// Lives, and how far the farmer starts behind the turkey.
export const LIVES = 3;
export const FARMER = {
  startGap: 150,
  catchGap: 26,
  // metres the farmer gains when the turkey stumbles, and loses when it
  // strings together clean jumps and corn
  stumbleGain: 46,
  recoverGain: 14,
};

// The three stretches of the escape, each with its own look and dangers.
export const STAGES = [
  { name: 'The Farmyard', from: 0, to: 500, sky: '#f7c873', ground: '#b97e46' },
  { name: 'The Barn', from: 500, to: 1000, sky: '#e8a35c', ground: '#8a5a34' },
  { name: 'The Kitchen', from: 1000, to: 1500, sky: '#d97b4f', ground: '#6e4630' },
];

// Spawning: how close together the hazards may sit, per stage. The gap is
// always longer than one jump's travel, so the bird is back on the ground
// with time to read the next hazard before it arrives.
export const SPAWN = {
  minGap: 320,
  maxGap: 480,
  firstHazardAt: 260,
};

// Scoring: corn is the steady drip, a golden feather is the rare prize,
// and every clean stretch of ground adds a little for staying alive.
export const SCORE = {
  corn: 50,
  feather: 150,
  perMetre: 1,
  cleanStretchBonus: 25,
};
