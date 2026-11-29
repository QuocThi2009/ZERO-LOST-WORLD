import { clamp } from "../core/math.js";
import { regionText } from "../data/locale.js";

export const WORLD = {
  width: 7200,
  height: 5400,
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
    ...regionText("lost-forest"),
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
    ...regionText("azure-riverbank"),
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
    ...regionText("sunken-ruins"),
    bounds: { x: 0, y: 1800, w: 2400, h: 3600 },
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
    ...regionText("misty-ridge"),
    bounds: { x: 2400, y: 1800, w: 2400, h: 3600 },
    palette: {
      ground: "#3a6e64",
      groundAlt: "#316057",
      tuft: "#518a7d",
      tuftDark: "#274e48",
      accent: "#88ecdc",
      ambient: "rgba(12, 28, 42, 0.14)"
    }
  },
  {
    id: "whispering-valley",
    ...regionText("whispering-valley"),
    bounds: { x: 4800, y: 0, w: 2400, h: 5400 },
    palette: {
      ground: "#628b71", groundAlt: "#567e69", tuft: "#8baa79", tuftDark: "#416951",
      accent: "#c2e9bd", ambient: "rgba(94, 137, 141, 0.07)"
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
  { x1: 1180, y1: 880, x2: 5900, y2: 900, width: 52, style: "dirt" },
  { x1: 5700, y1: 900, x2: 5700, y2: 4900, width: 48, style: "dirt" },
  { x1: 5700, y1: 1140, x2: 6500, y2: 1140, width: 30, style: "dirt" },
  { x1: 5700, y1: 1430, x2: 6500, y2: 1430, width: 30, style: "stone" },
  { x1: 5700, y1: 1750, x2: 6500, y2: 1750, width: 28, style: "dirt" },
  { x1: 5000, y1: 1850, x2: 6100, y2: 1850, width: 38, style: "stone" },
  { x1: 5200, y1: 3600, x2: 6350, y2: 3600, width: 42, style: "stone" },
  { x1: 3550, y1: 3600, x2: 4180, y2: 3600, width: 38, style: "stone" },
  { x1: 4180, y1: 3600, x2: 4320, y2: 3380, width: 30, style: "dirt" },
  { x1: 4320, y1: 3380, x2: 4490, y2: 3480, width: 28, style: "dirt" },
  { x1: 4320, y1: 3380, x2: 4320, y2: 3090, width: 28, style: "stone" },
  { x1: 4320, y1: 3090, x2: 4100, y2: 3360, width: 26, style: "dirt" },
  { x1: 5700, y1: 4790, x2: 6220, y2: 4660, width: 34, style: "dirt" },
  { x1: 6220, y1: 4660, x2: 6800, y2: 4660, width: 36, style: "stone" },
  { x1: 6100, y1: 1850, x2: 6600, y2: 2300, width: 32, style: "dirt" },
  { x1: 6600, y1: 2300, x2: 6750, y2: 4200, width: 28, style: "stone" },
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

// Water terrain metadata:
// - "shallow": walkable wading water with soft splashes
// - "swim": a shallow rim around a safe swimming interior
// - "deep": navigable only by the player's automatically mounted boat
export const WATER_BODIES = [
  // Lost Forest lakes (shallow & swimmable)
  { x: 1480, y: 340, w: 340, h: 210, depth: "swim" },
  { x: 320, y: 1220, w: 280, h: 190, depth: "shallow" },
  // Azure Riverbank deep river + shallow tributary + swimmable lagoon
  { x: 2850, y: 0, w: 220, h: 1520, depth: "deep", points: [[2945, -40, 78], [2925, 250, 82], [2950, 520, 86], [2915, 840, 84], [2940, 1140, 90], [2905, 1560, 82]] },
  { x: 3030, y: 1320, w: 410, h: 240, depth: "shallow", points: [[3032, 1360, 0], [3130, 1405, 58], [3270, 1450, 72], [3440, 1480, 0]] },
  { x: 3940, y: 520, w: 360, h: 240, depth: "swim" },
  // Sunken Ruins deep moats & shallow south-west ruin pool
  { x: 640, y: 2480, w: 180, h: 400, depth: "deep" },
  { x: 1540, y: 2480, w: 180, h: 400, depth: "deep" },
  { x: 260, y: 3060, w: 300, h: 220, depth: "shallow" },
  // Misty Pine Ridge swimmable spring & deep alpine lake
  { x: 3960, y: 2140, w: 320, h: 210, depth: "swim" },
  { x: 3020, y: 3060, w: 340, h: 210, depth: "deep" },
  // A narrow alpine stream runs down from a highland spring.
  { x: 3820, y: 2780, w: 340, h: 590, depth: "shallow", points: [[3940, 2760, 0], [3975, 2880, 24], [3990, 3020, 30], [4030, 3160, 26], [4080, 3320, 0]] },
  // A single connected, variable-width silver stream replaces the overlapping pools.
  { x: 5050, y: 0, w: 720, h: 5400, depth: "swim", points: [[5290, -80, 88], [5380, 520, 106], [5500, 940, 106], [5410, 1440, 118], [5190, 1910, 128], [5120, 2340, 126], [5370, 2830, 126], [5570, 3340, 148], [5740, 3850, 168], [5650, 4290, 128], [5480, 4780, 148], [5590, 5480, 122]] }
];

// Wooden & stone bridges crossing water bodies safely
export const BRIDGES = [
  { x: 2835, y: 855, w: 220, h: 90, dir: "h", style: "wood" },
  { x: 2835, y: 335, w: 220, h: 90, dir: "h", style: "wood" },
  { x: 1515, y: 2635, w: 230, h: 90, dir: "h", style: "stone" },
  { x: 5350, y: 855, w: 300, h: 90, dir: "h", style: "wood" },
  { x: 5060, y: 1795, w: 300, h: 90, dir: "h", style: "stone" }
];

// Stone plaza & ancient ruin floors
export const RUIN_FLOORS = [
  { x: 960, y: 2460, w: 440, h: 440, style: "ruin" },
  { x: 1080, y: 1740, w: 200, h: 120, style: "ruin" },
  { x: 3420, y: 2560, w: 260, h: 240, style: "stone" },
  { x: 5980, y: 3310, w: 360, h: 300, style: "valley" },
  { x: 6450, y: 2260, w: 340, h: 280, style: "valley" }
];
