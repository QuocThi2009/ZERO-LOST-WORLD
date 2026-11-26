import { createCamera } from "./core/camera.js";
import { createInput } from "./core/input.js";
import { createPlayer, getPlayerSprite, updatePlayer } from "./entities/player.js";
import { createSpriteBank } from "./graphics/sprites.js";
import { ChunkRenderer } from "./world/chunkRenderer.js";
import { SPAWN, WORLD, getRegionAt } from "./world/regions.js";
import { buildWorld } from "./world/worldBuilder.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;

const regionNameEl = document.getElementById("regionName");
const regionSubEl = document.getElementById("regionSub");
const coordsEl = document.getElementById("coords");
const bannerEl = document.getElementById("regionBanner");
const bannerTitleEl = document.getElementById("bannerTitle");
const bannerSubEl = document.getElementById("bannerSub");

const VIEW_W = canvas.width;
const VIEW_H = canvas.height;

const sprites = createSpriteBank();
const chunkRenderer = new ChunkRenderer(16);
const world = buildWorld(WORLD.seed);
const player = createPlayer(SPAWN.x, SPAWN.y);
const camera = createCamera(VIEW_W, VIEW_H, WORLD.width, WORLD.height);
const input = createInput(window);

camera.snapTo(player.x, player.y);

// Fixed ambient mote pool (zero GC allocation during loop)
const MOTES = Array.from({ length: 24 }, (_, i) => ({
  x: (i * 173) % VIEW_W,
  y: (i * 97) % VIEW_H,
  vx: ((i % 5) - 2) * 0.08,
  vy: -0.08 - (i % 3) * 0.05,
  phase: i * 0.7,
  size: i % 4 === 0 ? 3 : 2
}));

const visibleProps = [];
const renderList = [];

let activeRegionId = "";
let bannerTimer = 0;

function updateRegionHUD(region, showBanner) {
  if (region.id !== activeRegionId) {
    activeRegionId = region.id;
    regionNameEl.textContent = region.name;
    regionSubEl.textContent = region.subtitle;
    if (showBanner) {
      bannerTitleEl.textContent = region.name;
      bannerSubEl.textContent = region.subtitle;
      bannerEl.classList.add("show");
      bannerTimer = 150; // ~2.5s at 60fps
    }
  }
  coordsEl.textContent = `${Math.round(player.x)}, ${Math.round(player.y)}`;
}

updateRegionHUD(getRegionAt(player.x, player.y), false);

function update(dt) {
  const region = updatePlayer(player, input, world.grid, dt);
  camera.follow(player.x, player.y, dt);
  updateRegionHUD(region, true);

  if (bannerTimer > 0) {
    bannerTimer -= dt;
    if (bannerTimer <= 0) {
      bannerEl.classList.remove("show");
    }
  }

  for (let i = 0; i < MOTES.length; i++) {
    const m = MOTES[i];
    m.x += m.vx * dt;
    m.y += m.vy * dt;
    m.phase += 0.03 * dt;
    if (m.x < 0) m.x += VIEW_W;
    if (m.x >= VIEW_W) m.x -= VIEW_W;
    if (m.y < 0) m.y += VIEW_H;
    if (m.y >= VIEW_H) m.y -= VIEW_H;
  }
}

function draw() {
  const camX = Math.round(camera.x);
  const camY = Math.round(camera.y);

  // 1. Pre-baked terrain chunks (grass, paths, ruins, water, bridges)
  chunkRenderer.draw(ctx, camX, camY, VIEW_W, VIEW_H);

  // 2. Query only props inside camera viewport + padding and Y-sort with player
  world.grid.queryRect(
    camX - 64,
    camY - 84,
    camX + VIEW_W + 64,
    camY + VIEW_H + 84,
    visibleProps
  );

  renderList.length = 0;
  for (let i = 0; i < visibleProps.length; i++) {
    renderList.push(visibleProps[i]);
  }
  renderList.push({
    isPlayer: true,
    sortY: player.y + 12
  });

  renderList.sort((a, b) => a.sortY - b.sortY);

  for (let i = 0; i < renderList.length; i++) {
    const item = renderList[i];
    if (item.isPlayer) {
      const sprite = getPlayerSprite(player, sprites);
      ctx.drawImage(
        sprite.canvas,
        Math.round(player.x - sprite.anchorX - camX),
        Math.round(player.y - sprite.anchorY - camY)
      );
    } else {
      const sprite = sprites[item.spriteKey];
      ctx.drawImage(
        sprite.canvas,
        Math.round(item.x - sprite.anchorX - camX),
        Math.round(item.y - sprite.anchorY - camY)
      );
    }
  }

  // 3. Lightweight atmospheric tint & floating cyan/mint motes
  const region = getRegionAt(player.x, player.y);
  ctx.fillStyle = region.palette.ambient;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  ctx.fillStyle = region.palette.accent;
  for (let i = 0; i < MOTES.length; i++) {
    const m = MOTES[i];
    ctx.globalAlpha = 0.2 + 0.25 * (0.5 + 0.5 * Math.sin(m.phase));
    ctx.fillRect(Math.round(m.x), Math.round(m.y), m.size, m.size);
  }
  ctx.globalAlpha = 1;
}

let lastTime = 0;
let paused = false;

document.addEventListener("visibilitychange", () => {
  paused = document.hidden;
  if (!paused) lastTime = 0;
});

function loop(now) {
  if (!paused) {
    if (!lastTime) lastTime = now;
    const dt = Math.min((now - lastTime) / 16.6667, 2);
    lastTime = now;
    update(dt);
    draw();
  }
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
