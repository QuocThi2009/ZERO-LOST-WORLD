import { getWaterState } from "../world/worldBuilder.js";
import { isPositionBlocked } from "./player.js";

const SPAWNS = [
  ["rabbit", 720, 550], ["rabbit", 1830, 760], ["rabbit", 2100, 1320], ["rabbit", 3790, 3230],
  ["deer", 850, 1450], ["deer", 4380, 3510], ["deer", 4650, 4580], ["deer", 5880, 3220],
  ["squirrel", 1190, 620], ["squirrel", 1740, 1100], ["squirrel", 2670, 3100],
  ["duck", 1635, 426], ["duck", 4000, 625], ["duck", 4110, 2210], ["duck", 380, 1315],
  ["butterfly", 1050, 1040], ["butterfly", 1420, 410], ["butterfly", 4150, 3410], ["butterfly", 6200, 3030],
  ["songbird", 970, 710], ["songbird", 1930, 620], ["songbird", 4440, 3160],
  ["frog", 430, 1315], ["frog", 3990, 3020], ["frog", 5180, 2340],
  ["turtle", 460, 1315], ["turtle", 5150, 2390]
];

export function createWildlife() {
  return SPAWNS.map(([species, x, y], i) => {
    const aquatic = species === "duck" || species === "turtle";
    const semiAquatic = species === "frog";
    const habitat = aquatic ? getWaterState(x, y, 0) : "land";
    return { id: i, species, x, y, homeX: x, homeY: y, halfW: 7, halfH: 5,
      dirX: i % 2 ? -1 : 1, dirY: 0, speed: species === "deer" ? 0.62 : species === "rabbit" ? 0.8 : species === "songbird" ? 0.52 : 0.36,
      phase: i * 1.73, timer: 30 + (i * 19) % 110, fleeing: 0, frame: 0, aquatic, semiAquatic, habitat };
  });
}

function canMove(animal, x, y, grid) {
  if (isPositionBlocked(x, y, animal, grid)) return false;
  if (animal.aquatic) {
    const state = getWaterState(x, y, 0);
    return state !== "dry" && state !== "deep";
  }
  if (animal.semiAquatic) return getWaterState(x, y, 0) !== "deep";
  return getWaterState(x, y, 0) === "dry";
}

export function updateWildlife(animals, player, grid, dt, cameraBounds) {
  for (const animal of animals) {
    if (animal.x < cameraBounds.left - 160 || animal.x > cameraBounds.right + 160 ||
        animal.y < cameraBounds.top - 160 || animal.y > cameraBounds.bottom + 160) continue;
    animal.phase += dt * (animal.fleeing > 0 ? 0.22 : 0.07);
    animal.frame = Math.floor(animal.phase) % 2;
    animal.timer -= dt;
    animal.fleeing = Math.max(0, animal.fleeing - dt);
    const distance = Math.hypot(animal.x - player.x, animal.y - player.y);
    if (distance < 118 && animal.species !== "turtle") {
      const away = Math.atan2(animal.y - player.y, animal.x - player.x);
      animal.dirX = Math.cos(away); animal.dirY = Math.sin(away); animal.fleeing = 75;
    } else if (animal.timer <= 0) {
      animal.timer = 36 + ((animal.id * 29 + Math.floor(animal.phase * 13)) % 100);
      if (animal.fleeing <= 0 && Math.sin(animal.phase * 0.3) > 0.2) {
        const angle = Math.sin(animal.phase * 1.71 + animal.id) * Math.PI;
        animal.dirX = Math.cos(angle); animal.dirY = Math.sin(angle);
      } else if (animal.fleeing <= 0) { animal.dirX = 0; animal.dirY = 0; }
    }
    if (!animal.dirX && !animal.dirY) continue;
    const scale = animal.fleeing > 0 ? 2 : animal.speed;
    const nx = animal.x + animal.dirX * scale * dt;
    const ny = animal.y + animal.dirY * scale * dt;
    const range = animal.aquatic ? 74 : 130;
    if (Math.hypot(nx - animal.homeX, ny - animal.homeY) > range) {
      const turn = Math.atan2(animal.homeY - animal.y, animal.homeX - animal.x);
      animal.dirX = Math.cos(turn); animal.dirY = Math.sin(turn);
      continue;
    }
    if (canMove(animal, nx, ny, grid)) { animal.x = nx; animal.y = ny; }
    else { animal.dirX *= -1; animal.dirY *= -1; animal.timer = 50; }
  }
}
