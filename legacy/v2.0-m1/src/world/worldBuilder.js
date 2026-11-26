import {
  BRIDGES,
  PATHS,
  RUIN_FLOORS,
  SPAWN,
  WATER_BODIES,
  WORLD,
  getRegionAt
} from "./regions.js";
import { createRng, pointToSegmentDist, rectContains } from "../core/math.js";
import { SpatialGrid } from "../core/spatialGrid.js";

export function isOnBridge(x, y, pad = 0) {
  for (let i = 0; i < BRIDGES.length; i++) {
    // Player stays safely inside bridge deck width
    const b = BRIDGES[i];
    if (
      x - pad >= b.x &&
      x + pad <= b.x + b.w &&
      y - pad >= b.y + 6 &&
      y + pad <= b.y + b.h - 6
    ) {
      return true;
    }
  }
  return false;
}

export function isInWater(x, y, pad = 10) {
  if (isOnBridge(x, y, Math.max(0, pad - 4))) return false;
  for (let i = 0; i < WATER_BODIES.length; i++) {
    if (rectContains(WATER_BODIES[i], x, y, pad)) return true;
  }
  return false;
}

function isNearRoadOrLandmark(x, y, margin = 46) {
  if (Math.hypot(x - SPAWN.x, y - SPAWN.y) < 130) return true;

  for (let i = 0; i < PATHS.length; i++) {
    const p = PATHS[i];
    if (pointToSegmentDist(x, y, p.x1, p.y1, p.x2, p.y2) < p.width * 0.5 + margin) {
      return true;
    }
  }

  for (let i = 0; i < BRIDGES.length; i++) {
    if (rectContains(BRIDGES[i], x, y, margin + 20)) return true;
  }

  for (let i = 0; i < RUIN_FLOORS.length; i++) {
    if (rectContains(RUIN_FLOORS[i], x, y, margin)) return true;
  }

  return false;
}

export function buildWorld(seed = WORLD.seed) {
  const rng = createRng(seed);
  const grid = new SpatialGrid(128);
  const props = [];
  const nearby = [];
  let nextId = 1;

  function addProp(prop) {
    prop.id = nextId++;
    props.push(prop);
    grid.insert(prop);
  }

  function hasPropConflict(x, y, minRadius) {
    grid.queryRect(x - minRadius, y - minRadius, x + minRadius, y + minRadius, nearby);
    for (let i = 0; i < nearby.length; i++) {
      const other = nearby[i];
      if (Math.hypot(x - other.x, y - other.y) < minRadius + (other.placeRadius || 24)) {
        return true;
      }
    }
    return false;
  }

  // 1. Hand-placed world landmarks across all 4 interconnected regions
  const landmarks = [
    // Lost Forest camp & crossroads signpost
    { spriteKey: "campfire", x: 1110, y: 810, halfW: 15, halfH: 10, sortOffset: 4, placeRadius: 28, solid: true },
    { spriteKey: "signpost", x: 1245, y: 830, halfW: 11, halfH: 8, sortOffset: 6, placeRadius: 24, solid: true },
    { spriteKey: "signpost", x: 2350, y: 845, halfW: 11, halfH: 8, sortOffset: 6, placeRadius: 24, solid: true },
    { spriteKey: "signpost", x: 1125, y: 1765, halfW: 11, halfH: 8, sortOffset: 6, placeRadius: 24, solid: true },

    // Azure Riverbank crystal shrines & bridge marker
    { spriteKey: "signpost", x: 3110, y: 845, halfW: 11, halfH: 8, sortOffset: 6, placeRadius: 24, solid: true },
    { spriteKey: "crystal", x: 3880, y: 580, halfW: 12, halfH: 10, sortOffset: 6, placeRadius: 26, solid: true },
    { spriteKey: "crystal", x: 3480, y: 310, halfW: 12, halfH: 10, sortOffset: 6, placeRadius: 26, solid: true },
    { spriteKey: "crystal", x: 2770, y: 1410, halfW: 12, halfH: 10, sortOffset: 6, placeRadius: 26, solid: true },

    // Sunken Ruins central plaza pillars
    { spriteKey: "ruin-pillar", x: 1010, y: 2510, halfW: 15, halfH: 12, sortOffset: 8, placeRadius: 34, solid: true },
    { spriteKey: "ruin-pillar", x: 1350, y: 2510, halfW: 15, halfH: 12, sortOffset: 8, placeRadius: 34, solid: true },
    { spriteKey: "ruin-pillar", x: 1010, y: 2850, halfW: 15, halfH: 12, sortOffset: 8, placeRadius: 34, solid: true },
    { spriteKey: "ruin-pillar", x: 1350, y: 2850, halfW: 15, halfH: 12, sortOffset: 8, placeRadius: 34, solid: true },
    { spriteKey: "crystal", x: 1180, y: 2680, halfW: 12, halfH: 10, sortOffset: 6, placeRadius: 30, solid: true },

    // Misty Pine Ridge lookout camp & ancient marker
    { spriteKey: "campfire", x: 3500, y: 2620, halfW: 15, halfH: 10, sortOffset: 4, placeRadius: 28, solid: true },
    { spriteKey: "ruin-pillar", x: 3630, y: 2610, halfW: 15, halfH: 12, sortOffset: 8, placeRadius: 34, solid: true },
    { spriteKey: "crystal", x: 3910, y: 2110, halfW: 12, halfH: 10, sortOffset: 6, placeRadius: 26, solid: true }
  ];

  for (let i = 0; i < landmarks.length; i++) {
    const lm = landmarks[i];
    addProp({
      ...lm,
      sortY: lm.y + lm.sortOffset
    });
  }

  // 2. Seeded biome trees across all 4 regions (~420 trees)
  let attempts = 0;
  let treeCount = 0;
  while (treeCount < 420 && attempts < 8000) {
    attempts++;
    const x = 70 + rng() * (WORLD.width - 140);
    const y = 70 + rng() * (WORLD.height - 140);
    if (isInWater(x, y, 36)) continue;
    if (isNearRoadOrLandmark(x, y, 44)) continue;
    if (hasPropConflict(x, y, 38)) continue;

    const region = getRegionAt(x, y);
    let spriteKey = "tree-oak-0";
    if (region.id === "lost-forest") {
      spriteKey = rng() < 0.55 ? "tree-oak-0" : "tree-oak-1";
    } else if (region.id === "azure-riverbank") {
      spriteKey = rng() < 0.65 ? "tree-willow" : "tree-oak-1";
    } else if (region.id === "sunken-ruins") {
      spriteKey = rng() < 0.7 ? "tree-oak-0" : "tree-pine-1";
    } else {
      spriteKey = rng() < 0.78 ? "tree-pine-0" : "tree-pine-1";
    }

    addProp({
      spriteKey,
      x,
      y,
      halfW: 17,
      halfH: 13,
      sortY: y + 7,
      placeRadius: 34,
      solid: true
    });
    treeCount++;
  }

  // 3. Seeded biome rocks & ruin rubble (~130 rocks)
  attempts = 0;
  let rockCount = 0;
  while (rockCount < 130 && attempts < 4000) {
    attempts++;
    const x = 60 + rng() * (WORLD.width - 120);
    const y = 60 + rng() * (WORLD.height - 120);
    if (isInWater(x, y, 26)) continue;
    if (isNearRoadOrLandmark(x, y, 32)) continue;
    if (hasPropConflict(x, y, 28)) continue;

    const region = getRegionAt(x, y);
    const spriteKey =
      region.id === "sunken-ruins" || region.id === "misty-ridge"
        ? rng() < 0.65
          ? "rock-2"
          : "rock-1"
        : rng() < 0.5
        ? "rock-0"
        : "rock-1";

    addProp({
      spriteKey,
      x,
      y,
      halfW: 15,
      halfH: 10,
      sortY: y + 4,
      placeRadius: 22,
      solid: true
    });
    rockCount++;
  }

  return {
    seed,
    grid,
    props
  };
}
