import { createAudioSystem } from "./audio/audioSystem.js";
import { createCamera } from "./core/camera.js";
import { createInput } from "./core/input.js";
import { createPlayer, getPlayerSprite, updatePlayer } from "./entities/player.js";
import { createSpriteBank } from "./graphics/sprites.js";
import { createGameState } from "./systems/gameState.js";
import { createSaveSystem } from "./systems/saveSystem.js";
import { createInteractionSystem } from "./systems/interaction.js";
import { createMobileControls } from "./ui/mobileControls.js";
import { createUIPanels } from "./ui/panels.js";
import { createMainMenu } from "./ui/mainMenu.js";
import { drawInterior, INTERIORS } from "./world/interiors.js";
import { ChunkRenderer } from "./world/chunkRenderer.js";
import { SPAWN, WORLD, getRegionAt } from "./world/regions.js";
import { buildWorld, getWaterState } from "./world/worldBuilder.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;

const regionNameEl = document.getElementById("regionName");
const regionSubEl = document.getElementById("regionSub");
const coordsEl = document.getElementById("coords");
const waterBadgeEl = document.getElementById("waterBadge");
const bannerEl = document.getElementById("regionBanner");
const bannerTitleEl = document.getElementById("bannerTitle");
const bannerSubEl = document.getElementById("bannerSub");

const audioToggleBtn = document.getElementById("audioToggleBtn");
const audioVolEl = document.getElementById("audioVol");
const btnInventory = document.getElementById("btnInventory");
const btnMap = document.getElementById("btnMap");
const btnQuest = document.getElementById("btnQuest");

let VIEW_W = canvas.width;
let VIEW_H = canvas.height;
let canvasPixelRatio = 1;
const stage = canvas.parentElement;
const sprites = createSpriteBank();
const chunkRenderer = new ChunkRenderer(16);
const world = buildWorld(WORLD.seed);
const player = createPlayer(SPAWN.x, SPAWN.y);
const camera = createCamera(VIEW_W, VIEW_H, WORLD.width, WORLD.height);
const gameState = createGameState();
const audio = createAudioSystem();
const ui = createUIPanels({ gameState, player, world });
const saveSystem = createSaveSystem();
let isPlaying = false;
let menu;
let interiorId = null;
let outdoorReturn = null;

// Unlock Web Audio strictly on first user gesture
function unlockAudioOnce() {
  audio.unlock();
  updateAudioUI();
  window.removeEventListener("pointerdown", unlockAudioOnce);
  window.removeEventListener("keydown", unlockAudioOnce);
}
window.addEventListener("pointerdown", unlockAudioOnce);
window.addEventListener("keydown", unlockAudioOnce);

function updateAudioUI() {
  if (!audioToggleBtn) return;
  const muted = audio.isMuted();
  audioToggleBtn.textContent = muted ? "🔇" : "🔊";
  audioToggleBtn.setAttribute("aria-pressed", String(muted));
}

audioToggleBtn?.addEventListener("click", () => {
  audio.toggleMute();
  updateAudioUI();
});

audioVolEl?.addEventListener("input", e => {
  audio.unlock();
  audio.setVolume(e.target.value);
  updateAudioUI();
});

btnInventory?.addEventListener("click", () => ui.openPanel("inventory"));
btnMap?.addEventListener("click", () => ui.openPanel("map"));
btnQuest?.addEventListener("click", () => ui.openPanel("quest"));

// Fixed pools for ambient motes, water ripples, and floating pickup texts
const MOTES = Array.from({ length: 24 }, (_, i) => ({
  x: (i * 173) % VIEW_W,
  y: (i * 97) % VIEW_H,
  vx: ((i % 5) - 2) * 0.08,
  vy: -0.08 - (i % 3) * 0.05,
  phase: i * 0.7,
  size: i % 4 === 0 ? 3 : 2
}));

function resizeGameViewport() {
  const rect = stage.getBoundingClientRect();
  if (rect.width < 1 || rect.height < 1) return;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  const nextW = Math.round(rect.width);
  const nextH = Math.round(rect.height);
  if (nextW === VIEW_W && nextH === VIEW_H && pixelRatio === canvasPixelRatio) return;

  const oldW = VIEW_W;
  const oldH = VIEW_H;
  VIEW_W = nextW;
  VIEW_H = nextH;
  canvasPixelRatio = pixelRatio;
  canvas.width = Math.round(VIEW_W * canvasPixelRatio);
  canvas.height = Math.round(VIEW_H * canvasPixelRatio);
  canvas.style.width = `${VIEW_W}px`;
  canvas.style.height = `${VIEW_H}px`;
  ctx.setTransform(canvasPixelRatio, 0, 0, canvasPixelRatio, 0, 0);
  ctx.imageSmoothingEnabled = false;
  for (let i = 0; i < MOTES.length; i++) {
    MOTES[i].x = oldW ? (MOTES[i].x / oldW) * VIEW_W : VIEW_W * 0.5;
    MOTES[i].y = oldH ? (MOTES[i].y / oldH) * VIEW_H : VIEW_H * 0.5;
  }
  camera.resize(VIEW_W, VIEW_H);
  if (interiorId) camera.snapTo(VIEW_W * 0.5, VIEW_H * 0.5);
  else camera.snapTo(player.x, player.y);
}

const RIPPLES = Array.from({ length: 16 }, () => ({
  active: false,
  x: 0,
  y: 0,
  r: 4,
  alpha: 0
}));

const FLOAT_TEXTS = Array.from({ length: 10 }, () => ({
  active: false,
  x: 0,
  y: 0,
  text: "",
  color: "#a8f0bd",
  life: 0
}));

function spawnRipple(x, y) {
  for (let i = 0; i < RIPPLES.length; i++) {
    const rp = RIPPLES[i];
    if (!rp.active) {
      rp.active = true;
      rp.x = x;
      rp.y = y + 8;
      rp.r = 4;
      rp.alpha = 0.75;
      return;
    }
  }
}

function spawnFloatingText(x, y, text, color = "#a8f0bd") {
  for (let i = 0; i < FLOAT_TEXTS.length; i++) {
    const ft = FLOAT_TEXTS[i];
    if (!ft.active) {
      ft.active = true;
      ft.x = x;
      ft.y = y;
      ft.text = text;
      ft.color = color;
      ft.life = 54;
      return;
    }
  }
}

const interaction = createInteractionSystem({
  player,
  grid: world.grid,
  gameState,
  ui,
  audio,
  spawnFloatingText,
  onEnterInterior: enterInterior
});

let nearestTarget = null;

function triggerInteract() {
  if (ui.isDialogueOpen()) {
    ui.triggerDialoguePrimary();
    return;
  }
  if (ui.getActivePanel()) {
    ui.closePanel();
    return;
  }
  if (interiorId) { exitInterior(); return; }
  if (nearestTarget) {
    interaction.handleInteract(nearestTarget);
  }
}

const input = createInput(window, {
  onKeyPress(key) {
    if (!isPlaying && key !== "escape") return;
    if (key === "e") {
      triggerInteract();
    } else if (key === "enter" || key === " ") {
      if (ui.isDialogueOpen()) ui.triggerDialoguePrimary();
    } else if (key === "i") {
      ui.openPanel("inventory");
    } else if (key === "m") {
      ui.openPanel("map");
    } else if (key === "q") {
      ui.openPanel("quest");
    } else if (key === "escape") {
      if (ui.isDialogueOpen()) ui.closeDialogue();
      else if (ui.getActivePanel()) ui.closePanel();
      else if (isPlaying) { saveProgress(); isPlaying = false; input.clear(); menu.open(); }
    }
  }
});

const mobile = createMobileControls({
  input,
  onInteract: triggerInteract,
  onTogglePanel: name => ui.openPanel(name)
});

camera.snapTo(player.x, player.y);
gameState.markExplored(player.x, player.y, getRegionAt(player.x, player.y).id);

const visibleProps = [];
const renderList = [];

let activeRegionId = "";
let bannerTimer = 0;
let worldTime = 0;
let swimRippleTimer = 0;

function updateRegionHUD(region, showBanner) {
  if (region.id !== activeRegionId) {
    activeRegionId = region.id;
    regionNameEl.textContent = region.name;
    regionSubEl.textContent = region.subtitle;
    if (showBanner) {
      bannerTitleEl.textContent = region.name;
      bannerSubEl.textContent = region.subtitle;
      bannerEl.classList.add("show");
      bannerTimer = 150;
    }
  }
  coordsEl.textContent = `${Math.round(player.x)}, ${Math.round(player.y)}`;
  if (waterBadgeEl) {
    waterBadgeEl.textContent =
      player.waterState === "swim"
        ? "🏊 Đang bơi"
        : player.waterState === "shallow"
        ? "💧 Lội nước"
        : "🌿 Trên cạn";
  }
}

updateRegionHUD(getRegionAt(player.x, player.y), false);

function saveProgress() {
  if (!isPlaying) return false;
  const ok = saveSystem.write({
    player: { x: player.x, y: player.y, dir: player.dir, gender: player.gender, speedMultiplier: player.speedMultiplier },
    gameState: gameState.serialize(),
    scene: interiorId ? { id: interiorId, returnPosition: outdoorReturn } : null
  });
  menu?.refresh();
  if (!ok) menu?.showStatus("Lưu thất bại. Hãy kiểm tra dung lượng lưu của trình duyệt.");
  return ok;
}

function syncWorldProps() {
  for (const prop of world.props) {
    const info = prop.interact;
    if (!info) continue;
    if (info.kind === "chest") {
      const opened = gameState.state.openedChests.has(info.chestId);
      prop.spriteKey = opened ? "chest-open" : info.locked ? "chest-locked" : "chest-closed";
      info.label = opened ? "Rương đã mở" : info.closedLabel || info.label;
    } else if (info.kind === "resource") {
      prop.solid = false;
    }
  }
}

function startNewGame(gender) {
  gameState.reset();
  player.x = SPAWN.x; player.y = SPAWN.y; player.gender = gender;
  interiorId = null; outdoorReturn = null;
  player.dir = "down"; player.speedMultiplier = 1; player.waterState = "dry";
  player.moving = false; player.stepTimer = 0; player.idleTimer = 0;
  player.actionTimer = 0; player.actionType = null; player.lastStepBeat = -1;
  syncWorldProps();
  camera.snapTo(player.x, player.y);
  gameState.markExplored(player.x, player.y, getRegionAt(player.x, player.y).id);
  activeRegionId = "";
  updateRegionHUD(getRegionAt(player.x, player.y), false);
  isPlaying = true;
  ui.refreshQuestTracker();
  saveProgress();
}

function continueGame(save) {
  if (!gameState.restore(save.gameState)) return false;
  player.x = Math.max(18, Math.min(WORLD.width - 18, save.player.x));
  player.y = Math.max(18, Math.min(WORLD.height - 18, save.player.y));
  player.dir = ["up", "down", "left", "right"].includes(save.player.dir) ? save.player.dir : "down";
  player.gender = save.player.gender === "male" ? "male" : "female";
  player.speedMultiplier = Number.isFinite(save.player.speedMultiplier) ? save.player.speedMultiplier : gameState.hasItem("explorer_emblem") ? 1.28 : gameState.hasItem("wind_charm") ? 1.18 : 1;
  player.moving = false; player.actionTimer = 0; player.actionType = null;
  interiorId = INTERIORS[save.scene?.id] ? save.scene.id : null;
  outdoorReturn = interiorId && Number.isFinite(save.scene?.returnPosition?.x) && Number.isFinite(save.scene?.returnPosition?.y)
    ? { x: save.scene.returnPosition.x, y: save.scene.returnPosition.y }
    : null;
  if (interiorId) {
    player.x = Math.max(55, Math.min(745, player.x));
    player.y = Math.max(80, Math.min(410, player.y));
    regionNameEl.textContent = "AZURE VILLAGE";
    regionSubEl.textContent = INTERIORS[interiorId].name;
    coordsEl.textContent = "Trong nhà";
    waterBadgeEl.textContent = "🏠 Trong nhà";
    player.waterState = "dry";
  } else {
    player.waterState = getWaterState(player.x, player.y, player.halfW);
  }
  syncWorldProps();
  camera.snapTo(interiorId ? 400 : player.x, interiorId ? 250 : player.y);
  activeRegionId = "";
  if (!interiorId) updateRegionHUD(getRegionAt(player.x, player.y), false);
  isPlaying = true;
  ui.refreshQuestTracker();
  return true;
}

function enterInterior(id) {
  const room = INTERIORS[id];
  if (!room || interiorId) return;
  outdoorReturn = { x: player.x, y: player.y };
  audio.playDoor();
  interiorId = id;
  player.x = room.spawn.x; player.y = room.spawn.y;
  player.waterState = "dry"; player.moving = false; player.actionTimer = 0; player.actionType = null;
  regionNameEl.textContent = "AZURE VILLAGE";
  regionSubEl.textContent = room.name;
  coordsEl.textContent = "Trong nhà";
  waterBadgeEl.textContent = "🏠 Trong nhà";
  camera.snapTo(400, 250);
  nearestTarget = null;
  input.clear();
  saveProgress();
}

function exitInterior() {
  if (!interiorId) return;
  audio.playDoor();
  interiorId = null;
  player.x = outdoorReturn?.x ?? 3850;
  player.y = outdoorReturn?.y ?? 966;
  outdoorReturn = null;
  player.moving = false; player.waterState = "dry";
  camera.snapTo(player.x, player.y);
  activeRegionId = "";
  updateRegionHUD(getRegionAt(player.x, player.y), false);
  input.clear();
  saveProgress();
}

function updateInterior(dt) {
  const { dx, dy } = input.getMoveVector();
  player.moving = dx !== 0 || dy !== 0;
  if (dx < 0) player.dir = "left";
  else if (dx > 0) player.dir = "right";
  else if (dy < 0) player.dir = "up";
  else if (dy > 0) player.dir = "down";
  if (player.moving) {
    const distance = player.baseSpeed * player.speedMultiplier * dt;
    player.x = Math.max(48, Math.min(752, player.x + dx * distance));
    player.y = Math.max(78, Math.min(410, player.y + dy * distance));
    player.stepTimer += 0.16 * dt;
    player.idleTimer = 0;
    const beat = Math.floor(player.stepTimer);
    if (beat !== player.lastStepBeat) { player.lastStepBeat = beat; if (beat % 2) audio.playStep("dry"); }
  } else {
    player.stepTimer = 0; player.lastStepBeat = -1; player.idleTimer += 0.025 * dt;
  }
  player.waterState = "dry";
  mobile.updatePrompt({ interact: { kind: "door" } });
}

menu = createMainMenu({
  saveSystem, audio, mobile,
  onStart: startNewGame,
  onContinue: continueGame,
  onResume() { input.clear(); isPlaying = true; },
  onPause() { saveProgress(); isPlaying = false; input.clear(); }
});

function update(dt) {
  worldTime += dt;

  if (interiorId) {
    if (!ui.isOverlayBlocking()) updateInterior(dt);
    else player.moving = false;
    nearestTarget = null;
    return;
  }

  if (!ui.isOverlayBlocking()) {
    const region = updatePlayer(player, input, world.grid, dt, {
      onStep(waterState, x, y) {
        audio.playStep(waterState);
        if (waterState === "shallow" || waterState === "swim") {
          spawnRipple(x, y);
        }
      }
    });
    gameState.markExplored(player.x, player.y, region.id);
    audio.setWaterAmbience(player.waterState);
    updateRegionHUD(region, true);

    if (player.waterState === "swim") {
      swimRippleTimer += dt;
      if (swimRippleTimer > 22) {
        swimRippleTimer = 0;
        spawnRipple(player.x, player.y);
      }
    }
  } else {
    player.moving = false;
  }

  nearestTarget = ui.isOverlayBlocking() ? null : interaction.findNearest();
  mobile.updatePrompt(nearestTarget);

  if (!interiorId) camera.follow(player.x, player.y, dt);

  if (bannerTimer > 0) {
    bannerTimer -= dt;
    if (bannerTimer <= 0) {
      bannerEl.classList.remove("show");
    }
  }

  for (let i = 0; i < RIPPLES.length; i++) {
    const rp = RIPPLES[i];
    if (!rp.active) continue;
    rp.r += 0.42 * dt;
    rp.alpha -= 0.024 * dt;
    if (rp.alpha <= 0) rp.active = false;
  }

  for (let i = 0; i < FLOAT_TEXTS.length; i++) {
    const ft = FLOAT_TEXTS[i];
    if (!ft.active) continue;
    ft.y -= 0.45 * dt;
    ft.life -= dt;
    if (ft.life <= 0) ft.active = false;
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
  if (interiorId) {
    // Keep the room and its landmarks at the same aspect ratio on wide screens.
    // Extend the matching backdrop at the sides so the exit stays visible.
    const sceneScale = Math.min(VIEW_W / 800, VIEW_H / 500);
    const sceneOffsetX = (VIEW_W - 800 * sceneScale) * 0.5;
    const sceneOffsetY = (VIEW_H - 500 * sceneScale) * 0.5;
    ctx.fillStyle = "#263d38";
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.save();
    ctx.translate(sceneOffsetX, sceneOffsetY);
    ctx.scale(sceneScale, sceneScale);
    drawInterior(ctx, INTERIORS[interiorId]);
    ctx.restore();
    const sprite = getPlayerSprite(player, sprites);
    ctx.drawImage(
      sprite.canvas,
      Math.round(sceneOffsetX + player.x * sceneScale - sprite.anchorX),
      Math.round(sceneOffsetY + player.y * sceneScale - sprite.anchorY)
    );
    return;
  }
  const camX = Math.round(camera.x);
  const camY = Math.round(camera.y);

  // 1. Pre-baked terrain chunks (grass, paths, ruins, water tiers, bridges)
  chunkRenderer.draw(ctx, camX, camY, VIEW_W, VIEW_H);

  // 2. Dynamic water ripples beneath characters/props
  for (let i = 0; i < RIPPLES.length; i++) {
    const rp = RIPPLES[i];
    if (!rp.active) continue;
    ctx.strokeStyle = `rgba(170, 245, 255, ${rp.alpha.toFixed(2)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(
      Math.round(rp.x - camX),
      Math.round(rp.y - camY),
      rp.r * 1.4,
      rp.r * 0.7,
      0,
      0,
      Math.PI * 2
    );
    ctx.stroke();
    ctx.strokeStyle = `rgba(210, 252, 255, ${(rp.alpha * 0.38).toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(
      Math.round(rp.x - camX),
      Math.round(rp.y - camY),
      rp.r * 0.82,
      rp.r * 0.42,
      0,
      0,
      Math.PI * 2
    );
    ctx.stroke();
  }

  // 3. Query only props inside camera viewport and Y-sort with player
  world.grid.queryRect(
    camX - 64,
    camY - 84,
    camX + VIEW_W + 64,
    camY + VIEW_H + 84,
    visibleProps
  );

  renderList.length = 0;
  for (let i = 0; i < visibleProps.length; i++) {
    const prop = visibleProps[i];
    if (prop.interact?.kind === "resource" && gameState.state.collectedNodes.has(prop.interact.nodeId)) {
      continue;
    }
    renderList.push(prop);
  }
  renderList.push({
    isPlayer: true,
    sortY: player.y + 12
  });

  renderList.sort((a, b) => a.sortY - b.sortY);

  const npcFrame = Math.floor(worldTime * 0.03) % 2;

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
      const entry = sprites[item.spriteKey];
      const sprite = Array.isArray(entry) ? entry[npcFrame] : entry;
      const bobY =
        item.interact?.kind === "resource" && item.spriteKey === "crystal"
          ? Math.round(Math.sin(worldTime * 0.07 + item.x) * 2)
          : 0;
      const drawX = Math.round(item.x - sprite.anchorX - camX);
      const drawY = Math.round(item.y - sprite.anchorY - camY + bobY);
      ctx.drawImage(sprite.canvas, drawX, drawY);

      // Tên NPC phía trên đầu (npcLabel hoặc npcId → tên mặc định)
      if (item.interact?.kind === "npc" && item.npcLabel) {
        const label = item.npcLabel;
        ctx.font = "600 9px system-ui, sans-serif";
        ctx.textAlign = "center";
        const textW = ctx.measureText(label).width;
        const bx = Math.round(item.x - camX);
        const by = Math.round(item.y - sprite.anchorY - camY + bobY) - 5;
        ctx.fillStyle = "rgba(10, 22, 18, 0.72)";
        ctx.fillRect(bx - Math.round(textW * 0.5) - 4, by - 10, Math.round(textW) + 8, 13);
        ctx.fillStyle = "#a8f0bd";
        ctx.fillText(label, bx, by);
      }
    }
  }

  // 4. Contextual [E] interaction prompt above nearest target
  if (nearestTarget) {
    const px = Math.round(nearestTarget.x - camX);
    const py = Math.round(nearestTarget.y - 44 - camY);
    const label = `[E] ${nearestTarget.interact.label}`;
    ctx.font = "600 11px system-ui, sans-serif";
    const textW = ctx.measureText(label).width;
    const boxW = textW + 14;
    ctx.fillStyle = "rgba(12, 22, 27, 0.86)";
    ctx.fillRect(Math.round(px - boxW * 0.5), py - 14, Math.round(boxW), 20);
    ctx.strokeStyle = "#49d9ed";
    ctx.lineWidth = 1;
    ctx.strokeRect(Math.round(px - boxW * 0.5) + 0.5, py - 13.5, Math.round(boxW) - 1, 19);
    ctx.fillStyle = "#e6faf3";
    ctx.textAlign = "center";
    ctx.fillText(label, px, py);
  }

  // 5. Floating pickup texts
  ctx.font = "bold 11px system-ui, sans-serif";
  ctx.textAlign = "center";
  for (let i = 0; i < FLOAT_TEXTS.length; i++) {
    const ft = FLOAT_TEXTS[i];
    if (!ft.active) continue;
    ctx.globalAlpha = Math.min(1, ft.life / 20);
    ctx.fillStyle = "#0b151a";
    ctx.fillText(ft.text, Math.round(ft.x - camX) + 1, Math.round(ft.y - camY) + 1);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, Math.round(ft.x - camX), Math.round(ft.y - camY));
  }
  ctx.globalAlpha = 1;

  // 6. Lightweight atmospheric tint & floating cyan/mint motes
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
  audio.setPaused(paused);
  if (!paused) lastTime = 0;
});

function loop(now) {
  if (!paused) {
    if (!lastTime) lastTime = now;
    const dt = Math.min((now - lastTime) / 16.6667, 2);
    lastTime = now;
    if (isPlaying) {
      update(dt);
      draw();
    }
  }
  requestAnimationFrame(loop);
}

let viewportResizeFrame = 0;
function scheduleViewportResize() {
  if (viewportResizeFrame) cancelAnimationFrame(viewportResizeFrame);
  viewportResizeFrame = requestAnimationFrame(() => {
    viewportResizeFrame = 0;
    resizeGameViewport();
  });
}

if ("ResizeObserver" in window) {
  const stageObserver = new ResizeObserver(scheduleViewportResize);
  stageObserver.observe(stage);
}
window.addEventListener("resize", scheduleViewportResize, { passive: true });
window.addEventListener("orientationchange", scheduleViewportResize, { passive: true });
window.visualViewport?.addEventListener("resize", scheduleViewportResize, { passive: true });
document.addEventListener("fullscreenchange", scheduleViewportResize);
document.getElementById("btnFullscreen")?.addEventListener("click", async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await (document.querySelector(".shell") || document.documentElement).requestFullscreen?.();
  } catch { /* The browser may not allow fullscreen in this context. */ }
});

requestAnimationFrame(loop);
setInterval(saveProgress, 15000);
window.addEventListener("pagehide", saveProgress);
