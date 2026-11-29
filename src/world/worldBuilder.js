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
import { distanceToWaterEdge, pointInWater } from "./waterGeometry.js";
import { getWaterOutline } from "./waterGeometry.js";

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
    const waterContains = (extra = 0) => pointInWater(w, x, y, extra);
    if (w.depth === "deep") {
      if (waterContains(pad)) return "deep";
    } else if (w.depth === "swim") {
      if (waterContains()) return distanceToWaterEdge(w, x, y) < 24 ? "shallow" : "swim";
    } else if (w.depth === "shallow") {
      if (waterContains()) return "shallow";
    }
  }
  return "dry";
}

export function isDeepWaterBlocked(x, y, pad = 10) {
  return getWaterState(x, y, pad) === "deep";
}

export function getDeepWaterBodyAt(x, y, pad = 0) {
  for (let i = WATER_BODIES.length - 1; i >= 0; i--) {
    const body = WATER_BODIES[i];
    if (body.depth === "deep" && !isOnBridge(x, y, pad) && pointInWater(body, x, y, pad)) return body;
  }
  return null;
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
    // Azure Village grows into a walkable cluster of distinct homes and shops.
    { spriteKey: "village-stone-house", x: 3825, y: 1120, halfW: 45, halfH: 27, sortOffset: 5, placeRadius: 61, solid: true },
    { spriteKey: "village-shop", x: 4070, y: 1170, halfW: 45, halfH: 27, sortOffset: 5, placeRadius: 61, solid: true },
    { spriteKey: "village-tall-house", x: 4330, y: 1115, halfW: 46, halfH: 29, sortOffset: 5, placeRadius: 62, solid: true },
    { spriteKey: "village-riverside-house", x: 4540, y: 880, halfW: 46, halfH: 27, sortOffset: 5, placeRadius: 62, solid: true },
    { spriteKey: "signpost", x: 3825, y: 1186, halfW: 10, halfH: 8, sortOffset: 6, placeRadius: 20, solid: false,
      interact: { kind: "door", interiorId: "village_stone_home", label: "Vào nhà đá" } },
    { spriteKey: "signpost", x: 4070, y: 1236, halfW: 10, halfH: 8, sortOffset: 6, placeRadius: 20, solid: false,
      interact: { kind: "door", interiorId: "village_shop", label: "Vào tiệm tạp hóa" } },
    { spriteKey: "signpost", x: 4330, y: 1181, halfW: 10, halfH: 8, sortOffset: 6, placeRadius: 20, solid: false,
      interact: { kind: "door", interiorId: "village_tall_home", label: "Vào nhà hai tầng" } },
    { spriteKey: "signpost", x: 4540, y: 946, halfW: 10, halfH: 8, sortOffset: 6, placeRadius: 20, solid: false,
      interact: { kind: "door", interiorId: "village_riverside_home", label: "Vào nhà ven sông" } },

    // Whispering Valley: a small river village, its guide, old runestones and sealed echo cave.
    { spriteKey: "village-riverside-house", x: 5890, y: 1020, halfW: 46, halfH: 27, sortOffset: 5, placeRadius: 62, solid: true },
    { spriteKey: "village-stone-house", x: 6120, y: 970, halfW: 45, halfH: 27, sortOffset: 5, placeRadius: 61, solid: true },
    { spriteKey: "village-shop", x: 6350, y: 1020, halfW: 45, halfH: 27, sortOffset: 5, placeRadius: 61, solid: true },
    { spriteKey: "village-hall", x: 5840, y: 1370, halfW: 48, halfH: 30, sortOffset: 5, placeRadius: 68, solid: true },
    { spriteKey: "village-cafe", x: 6420, y: 1370, halfW: 45, halfH: 28, sortOffset: 5, placeRadius: 63, solid: true },
    { spriteKey: "village-warehouse", x: 6500, y: 1650, halfW: 48, halfH: 28, sortOffset: 5, placeRadius: 65, solid: true },
    { spriteKey: "village-rest-stop", x: 5840, y: 1700, halfW: 43, halfH: 25, sortOffset: 5, placeRadius: 58, solid: true },
    { spriteKey: "valley-garden", x: 6180, y: 1700, halfW: 48, halfH: 18, sortOffset: 5, placeRadius: 60, solid: false },
    { spriteKey: "valley-plaza", x: 6130, y: 1250, halfW: 58, halfH: 14, sortOffset: 3, placeRadius: 76, solid: false },
    { spriteKey: "valley-ruin", x: 6400, y: 2390, halfW: 55, halfH: 24, sortOffset: 8, placeRadius: 72, solid: true },
    { spriteKey: "signpost", x: 5840, y: 1434, halfW: 10, halfH: 8, sortOffset: 6, placeRadius: 20, solid: false,
      interact: { kind: "door", interiorId: "valley_hall", label: "Vào nhà hội đồng" } },
    { spriteKey: "signpost", x: 6420, y: 1434, halfW: 10, halfH: 8, sortOffset: 6, placeRadius: 20, solid: false,
      interact: { kind: "door", interiorId: "valley_cafe", label: "Vào quán ven suối" } },
    { spriteKey: "signpost", x: 6500, y: 1714, halfW: 10, halfH: 8, sortOffset: 6, placeRadius: 20, solid: false,
      interact: { kind: "door", interiorId: "valley_warehouse", label: "Vào nhà kho" } },
    { spriteKey: "signpost", x: 5840, y: 1758, halfW: 10, halfH: 8, sortOffset: 6, placeRadius: 20, solid: false,
      interact: { kind: "door", interiorId: "valley_rest_stop", label: "Vào trạm nghỉ" } },
    { spriteKey: "signpost", x: 5890, y: 1086, halfW: 10, halfH: 8, sortOffset: 6, placeRadius: 20, solid: false,
      interact: { kind: "door", interiorId: "valley_riverside_home", label: "Vào nhà bên suối bạc" } },
    { spriteKey: "signpost", x: 6120, y: 1036, halfW: 10, halfH: 8, sortOffset: 6, placeRadius: 20, solid: false,
      interact: { kind: "door", interiorId: "valley_stone_home", label: "Vào nhà đá" } },
    { spriteKey: "signpost", x: 6350, y: 1086, halfW: 10, halfH: 8, sortOffset: 6, placeRadius: 20, solid: false,
      interact: { kind: "door", interiorId: "valley_shop", label: "Vào cửa hàng thung lũng" } },
    { spriteKey: "npc-eira", x: 5790, y: 840, halfW: 11, halfH: 9, sortOffset: 10, placeRadius: 26, solid: true,
      npcLabel: "Eira", interact: { kind: "npc", npcId: "eira", label: "Nói chuyện với Eira" } },

    // The abandoned hamlet and its overgrown square on the valley's east bank.
    { spriteKey: "abandoned-house", x: 6280, y: 4470, halfW: 43, halfH: 24, sortOffset: 6, placeRadius: 58, solid: true },
    { spriteKey: "abandoned-house", x: 6740, y: 4460, halfW: 43, halfH: 24, sortOffset: 6, placeRadius: 58, solid: true },
    { spriteKey: "abandoned-house", x: 6320, y: 4850, halfW: 43, halfH: 24, sortOffset: 6, placeRadius: 58, solid: true },
    { spriteKey: "village-warehouse", x: 6740, y: 4850, halfW: 45, halfH: 25, sortOffset: 6, placeRadius: 60, solid: true },
    { spriteKey: "valley-plaza", x: 6500, y: 4660, halfW: 56, halfH: 12, sortOffset: 3, placeRadius: 72, solid: false },
    { spriteKey: "village-well", x: 6470, y: 4475, halfW: 18, halfH: 15, sortOffset: 8, placeRadius: 32, solid: true },
    { spriteKey: "ancient-oak", x: 6550, y: 4840, halfW: 34, halfH: 23, sortOffset: 12, placeRadius: 50, solid: true },
    { spriteKey: "broken-fence", x: 6170, y: 4490, halfW: 18, halfH: 7, sortOffset: 5, placeRadius: 20, solid: false },
    { spriteKey: "broken-fence", x: 6850, y: 4560, halfW: 18, halfH: 7, sortOffset: 5, placeRadius: 20, solid: false },
    { spriteKey: "broken-fence", x: 6630, y: 4880, halfW: 18, halfH: 7, sortOffset: 5, placeRadius: 20, solid: false },
    { spriteKey: "npc-an", x: 6145, y: 4610, halfW: 11, halfH: 9, sortOffset: 10, placeRadius: 26, solid: true,
      npcLabel: "An", interact: { kind: "npc", npcId: "an", label: "Trò chuyện với An" } },
    { spriteKey: "npc-lam", x: 1390, y: 720, halfW: 11, halfH: 9, sortOffset: 10, placeRadius: 26, solid: true,
      npcLabel: "Lâm", interact: { kind: "npc", npcId: "lam", label: "Trò chuyện với Lâm" } },
    { spriteKey: "signpost", x: 6095, y: 4510, halfW: 10, halfH: 8, sortOffset: 6, placeRadius: 20, solid: false,
      interact: { kind: "sign", signId: "sign_abandoned_hamlet", title: "Xóm Cũ Bên Suối", text: "Những mái nhà im lìm từ ngày dòng suối đổi dòng. Người ở lại gửi ký ức vào nhật ký, rồi theo con đường phía tây rời đi.", label: "Đọc bảng gỗ cũ" } },
    { spriteKey: "signpost", x: 6280, y: 4538, halfW: 10, halfH: 8, sortOffset: 6, placeRadius: 20, solid: false,
      interact: { kind: "door", interiorId: "abandoned_home", label: "Vào căn nhà bỏ hoang" } },
    { spriteKey: "signpost", x: 6740, y: 4528, halfW: 10, halfH: 8, sortOffset: 6, placeRadius: 20, solid: false,
      interact: { kind: "door", interiorId: "abandoned_storehouse", label: "Vào nhà kho cũ" } },
    { spriteKey: "old-journal", x: 6400, y: 4405, halfW: 9, halfH: 7, sortOffset: 4, placeRadius: 18, solid: false,
      interact: { kind: "resource", nodeId: "journal_hamlet_1", itemId: "old_journal", amount: 1, label: "Nhặt nhật ký cũ" } },
    { spriteKey: "old-journal", x: 6810, y: 4770, halfW: 9, halfH: 7, sortOffset: 4, placeRadius: 18, solid: false,
      interact: { kind: "resource", nodeId: "journal_hamlet_2", itemId: "old_journal", amount: 1, label: "Nhặt nhật ký cũ" } },

    // The ridge trail, lookout and its ranger lead to an alpine crystal hollow.
    { spriteKey: "mountain-range", x: 2780, y: 3960, halfW: 134, halfH: 54, sortOffset: 14, placeRadius: 160, solid: true },
    { spriteKey: "mountain-range", x: 3150, y: 4400, halfW: 134, halfH: 54, sortOffset: 14, placeRadius: 160, solid: true },
    { spriteKey: "mountain-range", x: 3670, y: 3320, halfW: 134, halfH: 54, sortOffset: 14, placeRadius: 160, solid: true },
    { spriteKey: "mountain-range", x: 3760, y: 4140, halfW: 134, halfH: 54, sortOffset: 14, placeRadius: 160, solid: true },
    { spriteKey: "waterfall", x: 4030, y: 3170, halfW: 18, halfH: 12, sortOffset: 10, placeRadius: 32, solid: false },
    { spriteKey: "mountain-lookout", x: 4490, y: 3480, halfW: 22, halfH: 14, sortOffset: 9, placeRadius: 38, solid: true },
    { spriteKey: "campfire", x: 4380, y: 3580, halfW: 15, halfH: 10, sortOffset: 4, placeRadius: 28, solid: true },
    { spriteKey: "npc-tala", x: 4360, y: 3530, halfW: 11, halfH: 9, sortOffset: 10, placeRadius: 26, solid: true,
      npcLabel: "Tala", interact: { kind: "npc", npcId: "tala", label: "Trò chuyện với Tala" } },
    { spriteKey: "signpost", x: 4400, y: 3500, halfW: 10, halfH: 8, sortOffset: 6, placeRadius: 20, solid: false,
      interact: { kind: "sign", signId: "sign_ridge_overlook", title: "Chòi Ngắm Mây", text: "Lối mòn phía bắc dẫn lên hõm tinh thể. Đi theo vệt đá xanh và tránh những sườn núi dựng đứng.", label: "Đọc biển chỉ đường" } },
    { spriteKey: "signpost", x: 4300, y: 3070, halfW: 10, halfH: 8, sortOffset: 6, placeRadius: 20, solid: false,
      interact: { kind: "door", interiorId: "ridge_hollow", requiredQuest: "q7_alpine_spring", label: "Vào hang Mạch Gió" } },
    { spriteKey: "signpost", x: 4100, y: 3360, halfW: 10, halfH: 8, sortOffset: 6, placeRadius: 20, solid: false,
      interact: { kind: "sign", signId: "sign_alpine_waterfall", title: "Thác Mạch Nguồn", text: "Dòng nước khởi nguồn từ hõm đá trên đỉnh gió. Vệt đá xanh quanh thác dẫn tới chòi ngắm mây.", label: "Đọc biển bên thác" } },
    { spriteKey: "crystal", x: 4210, y: 3095, halfW: 12, halfH: 10, sortOffset: 4, placeRadius: 24, solid: false,
      interact: { kind: "resource", nodeId: "alpine_crystal_1", itemId: "alpine_crystal", amount: 1, label: "Thu thập tinh thể đỉnh gió" } },
    ...[
      { id: "tablet_valley_west", x: 5050, y: 1530, title: "Bia Đá Thì Thầm · Bờ Tây" },
      { id: "tablet_valley_spring", x: 6040, y: 2490, title: "Bia Đá Thì Thầm · Mạch Suối" },
      { id: "tablet_valley_east", x: 6510, y: 3660, title: "Bia Đá Thì Thầm · Bờ Đông" }
    ].map(stone => ({ spriteKey: "tablet", x: stone.x, y: stone.y, halfW: 13, halfH: 9, sortOffset: 6, placeRadius: 26, solid: true,
      interact: { kind: "tablet", tabletId: stone.id, title: stone.title,
        text: "Những nét khắc kể về ba âm vang có thể đánh thức mạch nước sâu bên dưới thung lũng.", label: "Đọc bia đá thung lũng" } })),
    { spriteKey: "hollow-seed", x: 6350, y: 2760, halfW: 11, halfH: 8, sortOffset: 4, placeRadius: 24, solid: false,
      interact: { kind: "resource", nodeId: "hollow_seed_1", itemId: "hollow_seed", amount: 1, label: "Nhặt Hạt Giống Thì Thầm" } },
    { spriteKey: "signpost", x: 6720, y: 4270, halfW: 10, halfH: 8, sortOffset: 6, placeRadius: 20, solid: false,
      interact: { kind: "door", interiorId: "valley_cave", requiredQuest: "q5_whispering_valley", label: "Vào Hang Vọng Âm" } },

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

  // Small, sparse bank details follow the actual shoreline instead of using
  // a dense decorative scatter. The normal is tested against the water mask.
  for (let wi = 0; wi < WATER_BODIES.length; wi++) {
    const outline = getWaterOutline(WATER_BODIES[wi]);
    const stride = outline.length > 90 ? 9 : 5;
    for (let oi = 0; oi < outline.length; oi += stride) {
      const a = outline[(oi + outline.length - 1) % outline.length];
      const b = outline[oi];
      const c = outline[(oi + 1) % outline.length];
      const tx = c[0] - a[0];
      const ty = c[1] - a[1];
      const len = Math.max(1, Math.hypot(tx, ty));
      for (const side of [-1, 1]) {
        const x = b[0] + (-ty / len) * 26 * side;
        const y = b[1] + (tx / len) * 26 * side;
        if (pointInWater(WATER_BODIES[wi], x, y, 8) || isNearRoadOrLandmark(x, y, 26) || hasPropConflict(x, y, 18)) continue;
        const roll = rng();
        const spriteKey = roll < 0.56 ? "bank-reeds" : roll < 0.84 ? "bank-blossom" : "bank-rock";
        addProp({ spriteKey, x, y, halfW: 8, halfH: 6, sortY: y + 3, placeRadius: 15, solid: spriteKey === "bank-rock" });
      }
    }
  }

  // 2. Seeded biome trees across the expanded world.
  let attempts = 0;
  let treeCount = 0;
  while (treeCount < 700 && attempts < 12000) {
    attempts++;
    const x = 70 + rng() * (WORLD.width - 140);
    const y = 70 + rng() * (WORLD.height - 140);
    if (isInWater(x, y, 36)) continue;
    if (isNearRoadOrLandmark(x, y, 44)) continue;
    if (hasPropConflict(x, y, 38)) continue;

    const region = getRegionAt(x, y);
    let spriteKey = "tree-oak-0";
    if (region.id === "lost-forest") {
      spriteKey = rng() < 0.18 ? "tree-maple" : rng() < 0.55 ? "tree-oak-0" : "tree-oak-1";
    } else if (region.id === "azure-riverbank") {
      spriteKey = x > 3900 && rng() < 0.28 ? "tree-palm" : rng() < 0.65 ? "tree-willow" : "tree-oak-1";
    } else if (region.id === "sunken-ruins") {
      spriteKey = rng() < 0.35 ? "tree-maple" : rng() < 0.7 ? "tree-oak-0" : "tree-pine-1";
    } else if (region.id === "whispering-valley") {
      spriteKey = rng() < 0.58 ? "tree-spirit" : rng() < 0.78 ? "tree-willow" : "tree-oak-0";
    } else {
      spriteKey = rng() < 0.12 ? "tree-maple" : rng() < 0.78 ? "tree-pine-0" : "tree-pine-1";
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
  while (rockCount < 210 && attempts < 7000) {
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
