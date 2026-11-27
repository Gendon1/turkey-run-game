// The world: one run of Gobble Getaway, from the farmyard gate to the woods.
// It owns the turkey, the farmer, the level and the score, and advances them
// in fixed steps. It never draws anything and never touches the network —
// the renderer paints whatever state this holds.

import { LIVES, RUN, SCORE, STAGES, TRACK_LENGTH } from './config.js';
import { createTurkey } from './turkey.js';
import { createFarmer } from './farmer.js';
import { createLevel, isHazard, KIND_CORN, KIND_FEATHER, PX_PER_METRE, stageAt } from './level.js';

export const EVENT_NONE = 0;
export const EVENT_JUMP = 1;
export const EVENT_LAND = 2;
export const EVENT_CORN = 4;
export const EVENT_FEATHER = 8;
export const EVENT_HIT = 16;
export const EVENT_SPOTTED = 32;
export const EVENT_ESCAPED = 64;
export const EVENT_CAUGHT = 128;
export const EVENT_OVER = EVENT_ESCAPED | EVENT_CAUGHT;

function boxesOverlap(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function createWorld(random, audio) {
  const turkey = createTurkey();
  const farmer = createFarmer();
  const level = createLevel(random);

  const world = {
    turkey,
    farmer,
    level,
    distance: 0,
    score: 0,
    lives: LIVES,
    speed: RUN.startSpeed,
    stage: STAGES[0],
    over: false,
    escaped: false,
    caught: false,
    cleanStreak: 0,
    cornCollected: 0,
    feathersCollected: 0,
    hazardsCleared: 0,
    time: 0,
    flash: 0,
    message: '',
    messageTimer: 0,
  };

  world.reset = () => {
    turkey.reset();
    farmer.reset();
    level.reset();
    world.distance = 0;
    world.score = 0;
    world.lives = LIVES;
    world.speed = RUN.startSpeed;
    world.stage = STAGES[0];
    world.over = false;
    world.escaped = false;
    world.caught = false;
    world.cleanStreak = 0;
    world.cornCollected = 0;
    world.feathersCollected = 0;
    world.hazardsCleared = 0;
    world.time = 0;
    world.flash = 0;
    world.message = '';
    world.messageTimer = 0;
  };

  function showMessage(text, seconds) {
    world.message = text;
    world.messageTimer = seconds;
  }

  // One fixed step. `jump` and `slide` are the player's held inputs, `attract`
  // is true on the title screen, where the world idles as a backdrop.
  // Returns a bitmask of events for the main loop to sound and announce.
  world.step = (dt, jump, slide, attract) => {
    let events = EVENT_NONE;
    world.time += dt;
    if (world.flash > 0) world.flash -= dt;
    if (world.messageTimer > 0) world.messageTimer -= dt;

    // The pace grows with distance, up to the top speed.
    const ramp = Math.min(1, world.distance / 900);
    world.speed = RUN.startSpeed + (RUN.topSpeed - RUN.startSpeed) * ramp;

    if (attract) {
      // Title-screen backdrop: the turkey jogs in place and the farm
      // scrolls by. No hazards here — they would pass straight through
      // the bird while nobody is playing.
      turkey.runCycle += dt * 14;
      world.distance += (world.speed * dt) / PX_PER_METRE;
      level.cull(world.distance);
      return events;
    }
    if (world.over) return events;

    if (jump) turkey.pressJump();
    if (slide) turkey.pressSlide();
    const move = turkey.step(dt, jump, slide);
    if (move === 'jump') {
      events |= EVENT_JUMP;
      audio.jump();
    } else if (move === 'land') {
      events |= EVENT_LAND;
    }

    world.distance += (world.speed * dt) / PX_PER_METRE;
    world.score += (world.speed * dt * SCORE.perMetre) / PX_PER_METRE;
    level.spawnAhead(world.distance);
    level.cull(world.distance);

    const stage = stageAt(world.distance);
    if (stage !== world.stage) {
      world.stage = stage;
      showMessage(stage.name, 2.2);
      events |= EVENT_SPOTTED;
      audio.spotted();
    }

    const body = turkey.bodyBox();
    const turkeyScreenX = turkey.x;

    for (const item of level.items) {
      if (!item.active) continue;
      const x = level.screenX(item, world.distance);
      const box = { x, y: item.y, width: item.width, height: item.height };
      if (isHazard(item.kind)) {
        if (boxesOverlap(body, box)) {
          item.active = false;
          world.lives -= 1;
          world.flash = 0.45;
          world.cleanStreak = 0;
          farmer.stumble();
          events |= EVENT_HIT;
          audio.thud();
          showMessage(world.lives > 0 ? 'Ouch! The farmer is gaining!' : '', 1.2);
          if (world.lives <= 0 || farmer.caught()) {
            world.over = true;
            world.caught = true;
            events |= EVENT_CAUGHT;
            audio.caught();
          }
          break;
        }
        if (!item.passed && x + item.width < turkeyScreenX) {
          item.passed = true;
          world.hazardsCleared += 1;
          world.cleanStreak += 1;
          world.score += SCORE.cleanStretchBonus * 0.2;
          if (world.cleanStreak > 0 && world.cleanStreak % 6 === 0) {
            farmer.recover();
            world.score += SCORE.cleanStretchBonus;
          }
        }
      } else if (item.kind === KIND_CORN || item.kind === KIND_FEATHER) {
        const pickupBox = { x: box.x - 4, y: box.y - 4, width: box.width + 8, height: box.height + 8 };
        if (boxesOverlap(body, pickupBox)) {
          item.active = false;
          if (item.kind === KIND_CORN) {
            world.score += SCORE.corn;
            world.cornCollected += 1;
            events |= EVENT_CORN;
            audio.corn();
          } else {
            world.score += SCORE.feather;
            world.feathersCollected += 1;
            events |= EVENT_FEATHER;
            audio.feather();
          }
        }
      }
    }

    farmer.step(dt, world.speed);

    if (!world.over && world.distance >= TRACK_LENGTH) {
      world.over = true;
      world.escaped = true;
      events |= EVENT_ESCAPED;
      audio.escaped();
      showMessage('You made it to the woods!', 3);
    }

    return events;
  };

  return world;
}
