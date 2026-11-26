import { clamp } from "../core/math.js";

export const WORLD = {
  width: 4800,
  height: 3600,
  chunkSize: 512,
  seed: 202602
};

export const SPAWN = {
  x: 1180,
  y: 880
};

export const REGIONS = [
  {
    id: "lost-forest",
    name: "LOST FOREST",
    subtitle: "Khu rừng cổ thụ phủ sương sớm",
    bounds: { x: 0, y: 0, w: 2400, h: 1800 },
    palette: {
      ground: "#4d8453",
      groundAlt: "#45794c",
      tuft: "#639f64",
      tuftDark: "#386841",
      accent: "#a8f0bd",
      ambient: "rgba(16, 40, 30, 0.08)"
    }
  },
  {
    id: "azure-riverbank",
    name: "AZURE RIVERBANK",
    subtitle: "Dòng suối ngọc và bờ đá xanh lam",
    bounds: { x: 2400, y: 0, w: 2400, h: 1800 },
    palette: {
      ground: "#437d68",
      groundAlt: "#3b715e",
      tuft: "#589a81",
      tuftDark: "#2d5d4e",
      accent: "#49d9ed",
      ambient: "rgba(12, 42, 52, 0.08)"
    }
  },
  {
    id: "sunken-ruins",
    name: "SUNKEN RUINS",
    subtitle: "Tàn tích đá cổ khắc ánh sáng cyan",
    bounds: { x: 0, y: 1800, w: 2400, h: 1800 },
    palette: {
      ground: "#3b6757",
      groundAlt: "#335a4c",
      tuft: "#4d7f6c",
      tuftDark: "#294b40",
      accent: "#6ae6f5",
      ambient: "rgba(12, 30, 38, 0.14)"
    }
  },
  {
    id: "misty-ridge",
    name: "MISTY PINE RIDGE",
    subtitle: "Đồi thông gió lạnh và vách đá cao",
    bounds: { x: 2400, y: 1800, w: 2400, h: 1800 },
    palette: {
      ground: "#3a6e64",
      groundAlt: "#316057",
      tuft: "#518a7d",
      tuftDark: "#274e48",
      accent: "#88ecdc",
      ambient: "rgba(12, 28, 42, 0.14)"
    }
  }
];

export function getRegionAt(x, y) {
  const cx = clamp(x, 0, WORLD.width - 1);
  const cy = clamp(y, 0, WORLD.height - 1);
  for (let i = 0; i < REGIONS.length; i++) {
    const b = REGIONS[i].bounds;
    if (cx >= b.x && cx < b.x + b.w && cy >= b.y && cy < b.y + b.h) {
      return REGIONS[i];
    }
  }
  return REGIONS[0];
}

// Interconnected road network linking all 4 regions in a full loop
export const PATHS = [
  // Lost Forest center -> East into Azure Riverbank (across main bridge)
  { x1: 1180, y1: 880, x2: 3550, y2: 900, width: 52, style: "dirt" },
  // Lost Forest center -> West glade & North clearing
  { x1: 420, y1: 880, x2: 1180, y2: 880, width: 46, style: "dirt" },
  { x1: 1180, y1: 340, x2: 1180, y2: 880, width: 46, style: "dirt" },
  // Lost Forest -> South into Sunken Ruins
  { x1: 1180, y1: 880, x2: 1180, y2: 2680, width: 52, style: "dirt" },
  // Azure Riverbank North bridge route
  { x1: 2300, y1: 380, x2: 3550, y2: 380, width: 44, style: "sand" },
  { x1: 3550, y1: 380, x2: 3550, y2: 900, width: 48, style: "sand" },
  // Azure Riverbank -> South into Misty Pine Ridge
  { x1: 3550, y1: 900, x2: 3550, y2: 2680, width: 52, style: "stone" },
  // Sunken Ruins -> East into Misty Pine Ridge
  { x1: 1180, y1: 2680, x2: 3550, y2: 2680, width: 52, style: "stone" }
];

// Water bodies with depth tiers:
// - "shallow": wadeable with foot splashes
// - "swim": shallow rim + swimmable deep cyan interior
// - "deep": rushing/abyssal water requiring a bridge to cross
export const WATER_BODIES = [
  // Lost Forest lakes (shallow & swimmable)
  { x: 1480, y: 340, w: 340, h: 210, depth: "swim" },
  { x: 320, y: 1220, w: 280, h: 190, depth: "shallow" },
  // Azure Riverbank deep river + shallow tributary + swimmable lagoon
  { x: 2860, y: 0, w: 170, h: 1520, depth: "deep" },
  { x: 2860, y: 1360, w: 520, h: 160, depth: "shallow" },
  { x: 3940, y: 520, w: 360, h: 240, depth: "swim" },
  // Sunken Ruins deep moats & shallow south-west ruin pool
  { x: 640, y: 2480, w: 180, h: 400, depth: "deep" },
  { x: 1540, y: 2480, w: 180, h: 400, depth: "deep" },
  { x: 260, y: 3060, w: 300, h: 220, depth: "shallow" },
  // Misty Pine Ridge swimmable spring & deep alpine lake
  { x: 3960, y: 2140, w: 320, h: 210, depth: "swim" },
  { x: 3020, y: 3060, w: 340, h: 210, depth: "deep" }
];

// Wooden & stone bridges crossing water bodies safely
export const BRIDGES = [
  { x: 2835, y: 855, w: 220, h: 90, dir: "h", style: "wood" },
  { x: 2835, y: 335, w: 220, h: 90, dir: "h", style: "wood" },
  { x: 1515, y: 2635, w: 230, h: 90, dir: "h", style: "stone" }
];

// Stone plaza & ancient ruin floors
export const RUIN_FLOORS = [
  { x: 960, y: 2460, w: 440, h: 440, style: "ruin" },
  { x: 1080, y: 1740, w: 200, h: 120, style: "ruin" },
  { x: 3420, y: 2560, w: 260, h: 240, style: "stone" }
];
