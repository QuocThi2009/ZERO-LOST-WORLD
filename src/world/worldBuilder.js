import {
  BRIDGES,
  PATHS,
  RUIN_FLOORS,
  SPAWN,
  WATER_BODIES,
  WORLD,
  getRegionAt
} from "./regions.js";
import { SIGN_DATA } from "../data/worldContent.js";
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

export function getWaterState(x, y, pad = 6) {
  if (isOnBridge(x, y, Math.max(0, pad - 4))) return "dry";
  for (let i = 0; i < WATER_BODIES.length; i++) {
    const w = WATER_BODIES[i];
    if (w.depth === "deep") {
      if (rectContains(w, x, y, pad)) return "deep";
    } else if (w.depth === "swim") {
      if (rectContains(w, x, y, 0)) {
        const edge = 24;
        if (
          x - w.x < edge ||
          w.x + w.w - x < edge ||
          y - w.y < edge ||
          w.y + w.h - y < edge
        ) {
          return "shallow";
        }
        return "swim";
      }
    } else if (w.depth === "shallow") {
      if (rectContains(w, x, y, 0)) return "shallow";
    }
  }
  return "dry";
}

export function isDeepWaterBlocked(x, y, pad = 10) {
  return getWaterState(x, y, pad) === "deep";
}

export function isInWater(x, y, pad = 10) {
  return getWaterState(x, y, pad) !== "dry";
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
    if (prop.interact?.kind === "chest") prop.interact.closedLabel = prop.interact.label;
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

  // 1. Hand-placed world landmarks, NPCs, signs, chests, tablets & gatherable resources
  const landmarks = [
    {
      spriteKey: "village-house", x: 3850, y: 900, halfW: 40, halfH: 24,
      sortOffset: 4, placeRadius: 55, solid: true
    },
    { spriteKey: "village-house", x: 4040, y: 865, halfW: 40, halfH: 24, sortOffset: 4, placeRadius: 55, solid: true },
    { spriteKey: "village-house", x: 4225, y: 900, halfW: 40, halfH: 24, sortOffset: 4, placeRadius: 55, solid: true },
    {
      spriteKey: "signpost", x: 3850, y: 966, halfW: 10, halfH: 8,
      sortOffset: 6, placeRadius: 20, solid: false,
      interact: { kind: "door", interiorId: "village_home", label: "Vào nhà của Mira" }
    },
    {
      spriteKey: "signpost", x: 4040, y: 931, halfW: 10, halfH: 8,
      sortOffset: 6, placeRadius: 20, solid: false,
      interact: { kind: "door", interiorId: "village_guest_room", label: "Vào nhà khách" }
    },
    // Lost Forest camp & Guide NPC Kai
    { spriteKey: "campfire", x: 1110, y: 810, halfW: 15, halfH: 10, sortOffset: 4, placeRadius: 28, solid: true },
    {
      spriteKey: "npc-kai",
      x: 1135,
      y: 845,
      halfW: 11,
      halfH: 9,
      sortOffset: 10,
      placeRadius: 26,
      solid: true,
      interact: { kind: "npc", npcId: "kai", label: "Nói chuyện với Kai" }
    },
    // Sunken Ruins Scholar NPC Lyra
    {
      spriteKey: "npc-lyra",
      x: 1130,
      y: 2610,
      halfW: 11,
      halfH: 9,
      sortOffset: 10,
      placeRadius: 26,
      solid: true,
      interact: { kind: "npc", npcId: "lyra", label: "Nói chuyện với Lyra" }
    },
    // NPC ToHie – người sống lâu nhất Rừng Sương, đứng gần lều phía Tây Bắc
    {
      spriteKey: "npc-tohie",
      x: 1055,
      y: 760,
      halfW: 11,
      halfH: 9,
      sortOffset: 10,
      placeRadius: 26,
      solid: true,
      npcLabel: "ToHie",
      interact: { kind: "npc", npcId: "tohie", label: "Nói chuyện với ToHie" }
    },

    // Azure Village: Mira and the seasonal berry gathering activity
    {
      spriteKey: "npc-mira",
      x: 3700,
      y: 920,
      halfW: 11,
      halfH: 9,
      sortOffset: 10,
      placeRadius: 26,
      solid: true,
      npcLabel: "Mira",
      interact: { kind: "npc", npcId: "mira", label: "Nói chuyện với Mira" }
    },

    // Sunken Ruins central plaza pillars & decorative beacon
    { spriteKey: "ruin-pillar", x: 1010, y: 2510, halfW: 15, halfH: 12, sortOffset: 8, placeRadius: 34, solid: true },
    { spriteKey: "ruin-pillar", x: 1350, y: 2510, halfW: 15, halfH: 12, sortOffset: 8, placeRadius: 34, solid: true },
    { spriteKey: "ruin-pillar", x: 1010, y: 2850, halfW: 15, halfH: 12, sortOffset: 8, placeRadius: 34, solid: true },
    { spriteKey: "ruin-pillar", x: 1350, y: 2850, halfW: 15, halfH: 12, sortOffset: 8, placeRadius: 34, solid: true },
    { spriteKey: "ruin-pillar", x: 1180, y: 2680, halfW: 15, halfH: 12, sortOffset: 8, placeRadius: 34, solid: true },

    // Ancient Tablets (readable lore + Quest 2 progress)
    {
      spriteKey: "tablet",
      x: 1085,
      y: 2555,
      halfW: 13,
      halfH: 9,
      sortOffset: 6,
      placeRadius: 26,
      solid: true,
      interact: {
        kind: "tablet",
        tabletId: "tablet_ruins",
        title: "Bia Đá Quảng Trường Cổ",
        text: "“Khi ánh sáng xanh lam thức tỉnh ở bốn miền, dòng chảy cổ sẽ nối liền những vùng đất thất lạc.”",
        label: "Đọc Bia Đá Cổ"
      }
    },
    {
      spriteKey: "tablet",
      x: 3630,
      y: 2610,
      halfW: 13,
      halfH: 9,
      sortOffset: 6,
      placeRadius: 26,
      solid: true,
      interact: {
        kind: "tablet",
        tabletId: "tablet_ridge",
        title: "Bia Đá Đồi Thông Gió",
        text: "“Từ đỉnh gió nhìn xuống bờ suối ngọc, lữ khách mang Bùa Gió sẽ bước đi nhẹ như sương.”",
        label: "Đọc Bia Đá Cổ"
      }
    },

    // Misty Pine Ridge camp
    { spriteKey: "campfire", x: 3500, y: 2620, halfW: 15, halfH: 10, sortOffset: 4, placeRadius: 28, solid: true },

    // Chests across regions (unlocked & locked)
    {
      spriteKey: "chest-closed",
      x: 465,
      y: 1180,
      halfW: 14,
      halfH: 10,
      sortOffset: 5,
      placeRadius: 26,
      solid: true,
      interact: {
        kind: "chest",
        chestId: "chest_forest",
        locked: false,
        rewards: [
          { itemId: "herb", amount: 2 },
          { itemId: "azure_crystal", amount: 1 }
        ],
        label: "Mở Rương Gỗ"
      }
    },
    {
      spriteKey: "chest-closed",
      x: 4120,
      y: 640,
      halfW: 14,
      halfH: 10,
      sortOffset: 5,
      placeRadius: 26,
      solid: true,
      interact: {
        kind: "chest",
        chestId: "chest_lagoon",
        locked: false,
        rewards: [
          { itemId: "azure_crystal", amount: 2 },
          { itemId: "relic_shard", amount: 1 }
        ],
        label: "Mở Rương Đầm Ngọc"
      }
    },
    {
      spriteKey: "chest-locked",
      x: 1295,
      y: 2555,
      halfW: 14,
      halfH: 10,
      sortOffset: 5,
      placeRadius: 26,
      solid: true,
      interact: {
        kind: "chest",
        chestId: "chest_ruins_locked",
        locked: true,
        requiredItem: "ancient_key",
        rewards: [
          { itemId: "relic_shard", amount: 2 },
          { itemId: "azure_crystal", amount: 2 }
        ],
        label: "Mở Rương Cổ (Cần Chìa Khóa)"
      }
    },
    {
      spriteKey: "chest-closed",
      x: 3575,
      y: 2690,
      halfW: 14,
      halfH: 10,
      sortOffset: 5,
      placeRadius: 26,
      solid: true,
      interact: {
        kind: "chest",
        chestId: "chest_ridge",
        locked: false,
        rewards: [
          { itemId: "relic_shard", amount: 1 },
          { itemId: "herb", amount: 2 }
        ],
        label: "Mở Rương Tiếp Tế"
      }
    }
  ];

  // Add readable signposts
  for (let i = 0; i < SIGN_DATA.length; i++) {
    const s = SIGN_DATA[i];
    landmarks.push({
      spriteKey: "signpost",
      x: s.x,
      y: s.y,
      halfW: 11,
      halfH: 8,
      sortOffset: 6,
      placeRadius: 24,
      solid: true,
      interact: {
        kind: "sign",
        signId: s.id,
        title: s.title,
        text: s.text,
        label: "Đọc Biển Báo"
      }
    });
  }

  // Add collectible Forest Herbs & Azure Crystals (placed on walkable ground, shallow streams, and swimmable lakes)
  const resourceNodes = [
    // Herbs around Lost Forest & Misty Ridge
    { id: "herb_1", itemId: "herb", spriteKey: "herb", x: 1030, y: 760, label: "Hái Thảo Mộc Rừng" },
    { id: "herb_2", itemId: "herb", spriteKey: "herb", x: 1320, y: 970, label: "Hái Thảo Mộc Rừng" },
    { id: "herb_3", itemId: "herb", spriteKey: "herb", x: 890, y: 1040, label: "Hái Thảo Mộc Rừng" },
    { id: "herb_4", itemId: "herb", spriteKey: "herb", x: 390, y: 1280, label: "Hái Thảo Mộc Ven Hồ" },
    { id: "herb_5", itemId: "herb", spriteKey: "herb", x: 1410, y: 510, label: "Hái Thảo Mộc Rừng" },
    { id: "herb_6", itemId: "herb", spriteKey: "herb", x: 3420, y: 2440, label: "Hái Thảo Mộc Đồi Thông" },

    // Azure Crystals in shallow ponds, swimmable lakes, riverbanks & ruins
    { id: "cry_1", itemId: "azure_crystal", spriteKey: "crystal", x: 1620, y: 445, label: "Nhặt Tinh Thể Lam" },
    { id: "cry_2", itemId: "azure_crystal", spriteKey: "crystal", x: 455, y: 1325, label: "Nhặt Tinh Thể Lam" },
    { id: "cry_3", itemId: "azure_crystal", spriteKey: "crystal", x: 1750, y: 830, label: "Nhặt Tinh Thể Lam" },
    { id: "cry_4", itemId: "azure_crystal", spriteKey: "crystal", x: 3120, y: 1440, label: "Nhặt Tinh Thể Suối" },
    { id: "cry_5", itemId: "azure_crystal", spriteKey: "crystal", x: 3990, y: 630, label: "Nhặt Tinh Thể Đầm Ngọc" },
    { id: "cry_6", itemId: "azure_crystal", spriteKey: "crystal", x: 410, y: 3170, label: "Nhặt Tinh Thể Cổ" },
    { id: "cry_7", itemId: "azure_crystal", spriteKey: "crystal", x: 4120, y: 2245, label: "Nhặt Tinh Thể Suối Lạnh" },
    { id: "berry_1", itemId: "wild_berry", spriteKey: "berry-bush", x: 3940, y: 1010, label: "Hái Quả Mọng" },
    { id: "berry_2", itemId: "wild_berry", spriteKey: "berry-bush", x: 4060, y: 1040, label: "Hái Quả Mọng" },
    { id: "berry_3", itemId: "wild_berry", spriteKey: "berry-bush", x: 4180, y: 980, label: "Hái Quả Mọng" },
    { id: "berry_4", itemId: "wild_berry", spriteKey: "berry-bush", x: 4300, y: 1060, label: "Hái Quả Mọng" }
  ];

  for (let i = 0; i < resourceNodes.length; i++) {
    const r = resourceNodes[i];
    landmarks.push({
      spriteKey: r.spriteKey,
      x: r.x,
      y: r.y,
      halfW: 11,
      halfH: 8,
      sortOffset: 4,
      placeRadius: 24,
      solid: false,
      interact: {
        kind: "resource",
        nodeId: r.id,
        itemId: r.itemId,
        amount: 1,
        label: r.label
      }
    });
  }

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
