// The farm itself: what the turkey runs past and into. Hazards and treats are
// placed ahead in metres of track, and the world turns them into screen
// positions as the run scrolls. Each stage has its own dangers — fences and
// hay in the farmyard, the barn adds low beams to slide under, and the kitchen
// brings the oven and the carving knives the turkey is running from.

import { RUN, SPAWN, STAGES, TRACK_LENGTH } from './config.js';

export const PX_PER_METRE = 10;

export const KIND_FENCE = 'fence';
export const KIND_HAY = 'hay';
export const KIND_PUMPKIN = 'pumpkin';
export const KIND_BEAM = 'beam';
export const KIND_OVEN = 'oven';
export const KIND_KNIFE = 'knife';
export const KIND_CORN = 'corn';
export const KIND_FEATHER = 'feather';

const HAZARDS = [KIND_FENCE, KIND_HAY, KIND_PUMPKIN, KIND_BEAM, KIND_OVEN, KIND_KNIFE];

export function stageAt(distance) {
  for (const stage of STAGES) {
    if (distance < stage.to) return stage;
  }
  return STAGES[STAGES.length - 1];
}

export function stageIndexAt(distance) {
  for (let i = 0; i < STAGES.length; i += 1) {
    if (distance < STAGES[i].to) return i;
  }
  return STAGES.length - 1;
}

function hazardForStage(random, stageIndex) {
  if (stageIndex === 0) return random.pick([KIND_FENCE, KIND_FENCE, KIND_HAY, KIND_PUMPKIN]);
  if (stageIndex === 1) return random.pick([KIND_FENCE, KIND_HAY, KIND_BEAM, KIND_PUMPKIN, KIND_KNIFE]);
  return random.pick([KIND_OVEN, KIND_KNIFE, KIND_KNIFE, KIND_BEAM, KIND_HAY, KIND_FENCE]);
}

// Screen geometry of each kind, relative to the ground line.
export function hazardBox(kind) {
  switch (kind) {
    case KIND_FENCE:
      return { width: 46, height: 54, y: RUN.groundY - 54 };
    case KIND_HAY:
      return { width: 62, height: 66, y: RUN.groundY - 66 };
    case KIND_PUMPKIN:
      return { width: 44, height: 36, y: RUN.groundY - 36 };
    case KIND_BEAM:
      // A low beam: the turkey slides under it. Its underside sits just
      // below the standing turkey's head, above a sliding turkey's back.
      return { width: 58, height: 34, y: RUN.groundY - 92 };
    case KIND_OVEN:
      return { width: 72, height: 88, y: RUN.groundY - 88 };
    case KIND_KNIFE:
      // A carving knife sailing at head height: slide under it. Its band
      // crosses the standing turkey's head and clears a sliding turkey.
      return { width: 52, height: 20, y: RUN.groundY - 72 };
    default:
      return { width: 40, height: 40, y: RUN.groundY - 40 };
  }
}

function makeHazard(random, kind, atMetres) {
  const box = hazardBox(kind);
  return {
    kind,
    at: atMetres,
    width: box.width,
    height: box.height,
    y: box.y,
    active: true,
    passed: false,
    wobble: random.range(0, Math.PI * 2),
  };
}

function makePickup(random, kind, atMetres, heightAboveGround) {
  return {
    kind,
    at: atMetres,
    width: 30,
    height: 30,
    y: RUN.groundY - heightAboveGround,
    active: true,
    wobble: random.range(0, Math.PI * 2),
  };
}

export function createLevel(random) {
  const level = {
    items: [],
    nextSpawnAt: SPAWN.firstHazardAt,
    spawned: 0,
  };

  level.reset = () => {
    level.items = [];
    level.nextSpawnAt = SPAWN.firstHazardAt;
    level.spawned = 0;
  };

  // Lay down the next stretch of track: a hazard, sometimes with corn to
  // chase over it, sometimes a second hazard close behind for a double jump.
  level.spawnAhead = (distance) => {
    while (level.nextSpawnAt < distance + 140 && level.nextSpawnAt < TRACK_LENGTH - 40) {
      const at = level.nextSpawnAt;
      const stageIndex = stageIndexAt(at);
      const kind = hazardForStage(random, stageIndex);
      level.items.push(makeHazard(random, kind, at));

      // Corn tempts the player over the hazard, or along the ground after it.
      if (random.chance(0.55)) {
        const arc = kind === KIND_KNIFE || kind === KIND_BEAM ? 30 : 120;
        level.items.push(makePickup(random, KIND_CORN, at + 3, arc));
        level.items.push(makePickup(random, KIND_CORN, at + 6, arc + 20));
      } else if (random.chance(0.3)) {
        level.items.push(makePickup(random, KIND_CORN, at + 9, 30));
      }
      // A golden feather, rare, high up: worth a full jump.
      if (random.chance(0.12)) {
        level.items.push(makePickup(random, KIND_FEATHER, at + 5, 170));
      }
      // Sometimes a second hazard follows, far enough behind the first
      // that the turkey can land and jump again.
      let lastAt = at;
      if (random.chance(0.3) && at + 30 < TRACK_LENGTH - 40) {
        level.items.push(makeHazard(random, hazardForStage(random, stageIndex), at + 30));
        lastAt = at + 30;
      }

      // The next stretch starts after the furthest hazard just placed,
      // never inside it: a gap counted from the first hazard would let a
      // second hazard land on top of the next stretch's first.
      level.nextSpawnAt = lastAt + random.range(SPAWN.minGap, SPAWN.maxGap) / PX_PER_METRE;
      level.spawned += 1;
    }
  };

  // Screen x of a track item, from the distance already covered.
  level.screenX = (item, distance) => 150 + (item.at - distance) * PX_PER_METRE;

  level.cull = (distance) => {
    level.items = level.items.filter((item) => item.at > distance - 30);
  };

  return level;
}

export function isHazard(kind) {
  return HAZARDS.includes(kind);
}
