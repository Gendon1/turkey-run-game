// The screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh world for a fixed number of steps, steered by a
// simple autopilot, so the frame is what a real run looks like and the same
// seed always gives the same frame. The play pilot looks ahead and keeps its
// lives; the end pilot is careless, so it is caught, as a hurried player is.

import { MOVES, RUN, STEP } from './config.js';
import { EVENT_OVER } from './world.js';
import { isHazard, KIND_BEAM, KIND_KNIFE } from './level.js';
import { SCREEN_ESCAPED, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 6;
const PLAY_SECONDS = 16;
const END_LIMIT_SECONDS = 600;
// The autopilot's jump: how far ahead, in seconds, the next hazard must be
// before the bird commits to jumping it. The hop's high window sits just
// after takeoff, so the commit comes late — a fifth of a second out.
const JUMP_REACH_SECONDS = 0.2;
const HORIZON_PLAY = 0.3;
// The end scene's pilot is a hurried bird: it jumps far too late and never
// slides, so it is caught — as a careless player is.
const HORIZON_END = 0.05;
const JUMP_REACH_END = 0.08;

// Screen x of a hazard the bird is about to meet, in seconds of running.
// Measured to the turkey's body front, not its centre: the bird collides
// when a hazard reaches its front, so a trigger measured to the middle
// would fire a fifth of a second too late.
function secondsToHazard(world, item) {
  const x = world.level.screenX(item, world.distance);
  const body = world.turkey.bodyBox();
  const speed = world.speed;
  if (speed <= 0) return Infinity;
  return (x - (body.x + body.width)) / speed;
}

function autopilot(world, horizon, jumpReach, canSlide) {
  const turkey = world.turkey;
  let nearest = null;
  let nearestSeconds = Infinity;
  for (const item of world.level.items) {
    if (!item.active || !isHazard(item.kind)) continue;
    const seconds = secondsToHazard(world, item);
    if (seconds > 0 && seconds < nearestSeconds) {
      nearestSeconds = seconds;
      nearest = item;
    }
  }
  if (!nearest) return { jump: false, slide: false };
  // A knife or a beam at head height: slide under it on the ground. In the
  // air the bird is already above the band, so it just keeps flying.
  if (nearest.kind === KIND_KNIFE || nearest.kind === KIND_BEAM) {
    if (canSlide && turkey.onGround && nearestSeconds < horizon) return { jump: false, slide: true };
    return { jump: false, slide: false };
  }
  // On the ground: jump when the hazard is a hop away.
  if (turkey.onGround) {
    return nearestSeconds < jumpReach ? { jump: true, slide: false } : { jump: false, slide: false };
  }
  // In the air and falling: if touchdown is near and a hazard will be in
  // range the moment the bird lands, press now — the jump buffer fires
  // the jump on landing, so the next hop starts without losing a step.
  if (turkey.vy > 0) {
    const feetAboveGround = RUN.groundY - RUN.height - turkey.y;
    const fallTime =
      (turkey.vy + Math.sqrt(turkey.vy * turkey.vy + 2 * MOVES.gravity * Math.max(0, feetAboveGround))) /
      MOVES.gravity;
    if (fallTime < 0.3 && nearestSeconds - fallTime < jumpReach + 0.1) {
      return { jump: true, slide: false };
    }
  }
  return { jump: false, slide: false };
}

// Set `world` to the named scene and return the screen to draw over it.
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    // Title: let the backdrop scroll a little so the farm is alive.
    for (let index = 0; index < START_SECONDS / STEP; index += 1) {
      world.step(STEP, false, false, true);
    }
    // Freeze the clock where the "press SPACE" prompt is lit, so the
    // title frame always shows it.
    world.time = 0.4;
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const limit = name === 'end' ? END_LIMIT_SECONDS : PLAY_SECONDS;
  const horizon = name === 'end' ? HORIZON_END : HORIZON_PLAY;
  const jumpReach = name === 'end' ? JUMP_REACH_END : JUMP_REACH_SECONDS;
  const canSlide = name !== 'end';
  for (let index = 0; index < limit / STEP; index += 1) {
    const pilot = autopilot(world, horizon, jumpReach, canSlide);
    const events = world.step(STEP, pilot.jump, pilot.slide, false);
    if (events & EVENT_OVER) break;
  }
  // Same frozen clock on the end screen, so its restart prompt is lit.
  world.time = 0.4;
  if (world.escaped) return { screen: SCREEN_ESCAPED, best: Math.floor(world.score) };
  if (world.over) return { screen: SCREEN_OVER, best: Math.floor(world.score) };
  return { screen: SCREEN_PLAY, best: Math.floor(world.score) };
}
