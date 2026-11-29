import { createAudioSystem } from "./audio/audioSystem.js";
import { createCamera } from "./core/camera.js";
import { createInput } from "./core/input.js";
import { createPlayer, getPlayerSprite, isPositionBlocked, triggerPlayerAction, updatePlayer } from "./entities/player.js";
import { createSpriteBank } from "./graphics/sprites.js";
import { createGameState } from "./systems/gameState.js";
import { createSaveSystem } from "./systems/saveSystem.js";
import { createInteractionSystem } from "./systems/interaction.js";
import { createMobileControls } from "./ui/mobileControls.js";
import { createUIPanels } from "./ui/panels.js";
import { createMainMenu } from "./ui/mainMenu.js";
import { drawInterior, getInteriorFurniture, getInteriorTarget, INTERIORS } from "./world/interiors.js";
import { ChunkRenderer } from "./world/chunkRenderer.js";
import { SPAWN, WATER_BODIES, WORLD, REGIONS, getRegionAt } from "./world/regions.js";
import { buildWorld, getDeepWaterBodyAt, getWaterState } from "./world/worldBuilder.js";
import { getWaterOutline, pointInWater, traceWaterPath, waterBounds } from "./world/waterGeometry.js";
import { ITEMS, QUEST_DEFS } from "./data/worldContent.js";
import { WORLD_TEXT } from "./data/locale.js";
import { createAdminStudio } from "./admin/adminStudio.js";
import { createWildlife, updateWildlife } from "./entities/wildlife.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;
const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || false;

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
const worldClockEl = document.getElementById("worldClock");

let VIEW_W = canvas.width;
let VIEW_H = canvas.height;
let canvasPixelRatio = 1;
const stage = canvas.parentElement;
const sprites = createSpriteBank();
const chunkRenderer = new ChunkRenderer(16);
const world = buildWorld(WORLD.seed);
const player = createPlayer(SPAWN.x, SPAWN.y);
const wildlife = createWildlife();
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
const BIRDS = Array.from({ length: 8 }, (_, i) => ({ x: (i * 587 + 340) % WORLD.width, y: (i * 421 + 260) % WORLD.height, speed: 0.22 + (i % 3) * 0.07, phase: i * 1.7 }));
const FISH = WATER_BODIES.filter((water, i) => water.depth !== "deep" && (!water.points || i % 2 === 0)).flatMap(water =>
  [0, 1].map(lane => {
    const point = water.points?.[Math.min(water.points.length - 1, 1 + lane * Math.max(1, Math.floor((water.points.length - 2) * 0.6)))];
    const x = point ? point[0] : water.x + water.w * (0.3 + lane * 0.35);
    const y = point ? point[1] : water.y + water.h * (0.35 + lane * 0.3);
    const radius = point?.[2] || water.w * 0.34;
    return { water, x, y, minX: x - radius * 0.48, maxX: x + radius * 0.48, speed: lane ? -0.12 : 0.1 };
  })
);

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
  if (prefersReducedMotion) return;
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
  onEnterInterior: enterInterior,
  onSave: () => saveProgress()
});

let nearestTarget = null;

function findOutdoorTarget() {
  let best = interaction.findNearest();
  let bestDistance = best ? Math.hypot(player.x - best.x, player.y - best.y) : 56;
  for (const animal of wildlife) {
    const distance = Math.hypot(player.x - animal.x, player.y - animal.y);
    if (distance >= Math.min(48, bestDistance)) continue;
    const name = WORLD_TEXT.wildlife[animal.species] || "động vật";
    best = { x: animal.x, y: animal.y, interact: { kind: "wildlife", species: animal.species, label: `Quan sát ${name}` } };
    bestDistance = distance;
  }
  return best;
}

function triggerInteract() {
  if (ui.isDialogueOpen()) {
    ui.triggerDialoguePrimary();
    return;
  }
  if (ui.getActivePanel()) {
    ui.closePanel();
    return;
  }
  if (interiorId) { interactInterior(nearestTarget); return; }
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
let worldTime = 6000;
let worldTimeScale = 1;
let environmentEffectsEnabled = !prefersReducedMotion;
const debugView = { enabled: false, collisions: false, objects: false, fps: false };
let displayedFps = 60;
let swimRippleTimer = 0;
let boatRippleTimer = 0;
let autosaveTimer = 0;

function updateRegionHUD(region, showBanner) {
  if (region.id !== activeRegionId) {
    activeRegionId = region.id;
    regionNameEl.textContent = region.name;
    if (regionSubEl) regionSubEl.textContent = region.subtitle;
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
        : player.waterState === "boat"
        ? "🛶 Đang chèo thuyền"
        : player.waterState === "shallow"
        ? "💧 Lội nước"
        : "🌿 Trên cạn";
  }
}

function updateWorldClock() {
  if (!worldClockEl) return;
  const phase = ((worldTime % 18000) + 18000) % 18000;
  const hour = Math.floor(phase / 750);
  const minute = Math.floor((phase % 750) / 12.5);
  const icon = hour < 6 || hour >= 19 ? "☾" : hour < 7 || hour >= 17 ? "☀" : "☼";
  const label = `${icon} ${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
  if (worldClockEl.textContent !== label) worldClockEl.textContent = label;
}

updateRegionHUD(getRegionAt(player.x, player.y), false);

function saveProgress(force = false) {
  if (!isPlaying && !force) return false;
  const ok = saveSystem.write({
    player: { x: player.x, y: player.y, dir: player.dir, gender: player.gender, speedMultiplier: player.speedMultiplier, boat: player.boat },
    gameState: gameState.serialize(),
    worldTime,
    worldTimeScale,
    environmentEffectsEnabled,
    scene: interiorId ? { id: interiorId, returnPosition: outdoorReturn } : null
  });
  menu?.refresh();
  if (!ok) menu?.showStatus("Lưu thất bại. Hãy kiểm tra dung lượng lưu của trình duyệt.");
  return ok;
}

window.addEventListener("pagehide", () => saveProgress());
document.addEventListener("visibilitychange", () => { if (document.hidden) saveProgress(); });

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
  worldTime = 6000;
  worldTimeScale = 1;
  environmentEffectsEnabled = !prefersReducedMotion;
  player.x = SPAWN.x; player.y = SPAWN.y; player.gender = gender;
  interiorId = null; outdoorReturn = null;
  player.dir = "down"; player.speedMultiplier = 1; player.waterState = "dry"; player.boat = false;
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
  worldTime = Number.isFinite(save.worldTime) ? save.worldTime : 6000;
  worldTimeScale = Number.isFinite(save.worldTimeScale) ? Math.max(0, Math.min(8, save.worldTimeScale)) : 1;
  environmentEffectsEnabled = save.environmentEffectsEnabled !== false && !prefersReducedMotion;
  player.x = Math.max(18, Math.min(WORLD.width - 18, save.player.x));
  player.y = Math.max(18, Math.min(WORLD.height - 18, save.player.y));
  player.dir = ["up", "down", "left", "right"].includes(save.player.dir) ? save.player.dir : "down";
  player.gender = save.player.gender === "male" ? "male" : "female";
  player.boat = Boolean(save.player.boat && getDeepWaterBodyAt(player.x, player.y, player.halfW));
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
    if (regionSubEl) regionSubEl.textContent = INTERIORS[interiorId].name;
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
  if (regionSubEl) regionSubEl.textContent = room.name;
  coordsEl.textContent = "Trong nhà";
  waterBadgeEl.textContent = "🏠 Trong nhà";
  camera.snapTo(400, 250);
  nearestTarget = null;
  input.clear();
  saveProgress();
}

function interactInterior(target) {
  if (!target?.interact) return;
  const kind = target.interact.kind;
  if (kind === "exit") { exitInterior(); return; }
  triggerPlayerAction(player, "interact");
  audio.playInteract();
  if (kind === "bed") {
    const phase = (worldTime % 18000) / 18000;
    worldTime += ((0.25 - phase + 1) % 1) * 18000;
    updateWorldClock(); saveProgress();
    ui.showToast("Bạn đã nghỉ ngơi. Ánh ban mai dịu dàng tràn qua khung cửa sổ.");
    return;
  }
  if (kind === "chest") { ui.openPanel("inventory"); return; }
  if (kind === "caveChest") {
    const chestId = interiorId === "ridge_hollow" ? "ridge_echo_cache" : "valley_cave_cache";
    if (gameState.state.openedChests.has(chestId)) { ui.showToast("Chiếc rương trong hang đã trống."); return; }
    gameState.state.openedChests.add(chestId);
    const rewardItem = interiorId === "ridge_hollow" ? "alpine_crystal" : "relic_shard";
    gameState.addItem(rewardItem, 2); audio.playChest();
    ui.showToast(interiorId === "ridge_hollow" ? "Bạn tìm thấy 2 Tinh Thể Đỉnh Gió trong hõm đá." : "Bạn tìm thấy 2 Mảnh Cổ Vật trong hang vọng âm.");
    ui.refreshQuestTracker(); saveProgress(); return;
  }
  if (kind === "shop") {
    const canTrade = gameState.getItemCount("wild_berry") >= 2;
    ui.openDialogue({ speaker: "Quầy hàng Azure", role: "Đổi vật phẩm",
      text: canTrade ? "Hai quả mọng đổi lấy một tinh thể lam. Giao dịch này giúp bổ sung năng lượng cho chuyến đi." : "Hãy mang đến hai quả mọng để đổi lấy một tinh thể lam.",
      actions: canTrade ? [{ label: "Đổi 2 quả mọng", primary: true, onClick: () => {
        if (gameState.removeItem("wild_berry", 2)) { gameState.addItem("azure_crystal", 1); ui.showToast("Đã đổi quả mọng lấy tinh thể lam."); ui.refreshQuestTracker(); saveProgress(); }
        ui.closeDialogue();
      } }, { label: "Để sau", onClick: () => ui.closeDialogue() }] : [{ label: "Đã hiểu", primary: true, onClick: () => ui.closeDialogue() }] });
    return;
  }
  const notes = {
    table: { title: "Ghi chú bên bàn", text: "Dòng suối quanh làng ánh bạc khi nắng sớm chạm mặt nước. Mira thường để lại ghi chú về mùa quả mọng ở đây." },
    shelf: { title: "Kệ sách trong làng", text: "Sách cũ kể về rừng sương, bờ sông xanh, tàn tích cổ, đồi thông và thung lũng thì thầm." },
    hearth: { title: "Bếp lửa ấm áp", text: "Ấm trà nhỏ tỏa hương thảo mộc. Ngọn lửa sưởi căn phòng và khẽ hắt bóng lên những thanh xà gỗ." }
  }[kind];
  const abandonedNotes = {
    table: { title: "Trang nhật ký cuối", text: "Nước đã lên đến bậc cửa. Chúng tôi gửi hai cuốn sổ lại cho người sau, rồi men theo đường đá về phía tây." },
    shelf: { title: "Kệ sách phủ bụi", text: "Một cuốn sách ghi tên các gia đình bên dòng suối. Những trang cuối nhắc đến cây cổ thụ giữa quảng trường." },
    hearth: { title: "Bếp tro nguội", text: "Tro đã lạnh từ lâu, nhưng chiếc ấm còn nguyên. Xóm làng dường như rời đi vội vã mà không mang theo nhiều đồ đạc." }
  };
  const readableNote = INTERIORS[interiorId]?.style === "abandoned" ? abandonedNotes[kind] : notes;
  if (readableNote) ui.openDialogue({ speaker: INTERIORS[interiorId]?.name || "Ngôi nhà", role: readableNote.title, text: readableNote.text,
    actions: [{ label: "Đóng", primary: true, onClick: () => ui.closeDialogue() }] });
}

function indoorPositionBlocked(x, y) {
  if (x < 48 || x > 752 || y < 78 || y > 410) return true;
  const furniture = getInteriorFurniture(INTERIORS[interiorId]?.style);
  for (let i = 0; i < furniture.length; i++) {
    const item = furniture[i];
    if (Math.abs(x - item.x) < item.halfW + player.halfW && Math.abs(y - item.y) < item.halfH + player.halfH) return true;
  }
  return false;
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
    const distance = player.baseSpeed * player.speedMultiplier * (input.isRunning?.() ? 1.45 : 1) * dt;
    const nextX = Math.max(48, Math.min(752, player.x + dx * distance));
    const nextY = Math.max(78, Math.min(410, player.y + dy * distance));
    if (!indoorPositionBlocked(nextX, player.y)) player.x = nextX;
    if (!indoorPositionBlocked(player.x, nextY)) player.y = nextY;
    player.stepTimer += 0.16 * dt;
    player.idleTimer = 0;
    const beat = Math.floor(player.stepTimer);
    if (beat !== player.lastStepBeat) { player.lastStepBeat = beat; if (beat % 2) audio.playStep("dry"); }
  } else {
    player.stepTimer = 0; player.lastStepBeat = -1; player.idleTimer += 0.025 * dt;
  }
  player.waterState = "dry";
  nearestTarget = getInteriorTarget(player.x, player.y, 62, INTERIORS[interiorId]?.style);
  mobile.updatePrompt(nearestTarget);
}

menu = createMainMenu({
  saveSystem, audio, mobile,
  onStart: startNewGame,
  onContinue: continueGame,
  onResume() { input.clear(); isPlaying = true; },
  onPause() { saveProgress(); isPlaying = false; input.clear(); }
});

document.getElementById("btnSettingsHud")?.addEventListener("click", () => menu.openSettings());
document.getElementById("btnRailToggle")?.addEventListener("click", () => {
  const collapsed = document.body.classList.toggle("tool-rail-collapsed");
  document.getElementById("btnRailToggle")?.setAttribute("aria-expanded", String(!collapsed));
});

function applyAdminCommand(action, payload) {
  const teleport = (tx, ty) => {
    const nx = Math.max(24, Math.min(WORLD.width - 24, tx));
    const ny = Math.max(24, Math.min(WORLD.height - 24, ty));
    if (getWaterState(nx, ny, player.halfW) !== "dry" || isPositionBlocked(nx, ny, player, world.grid)) return false;
    interiorId = null; outdoorReturn = null; player.x = nx; player.y = ny; player.moving = false; player.boat = false; player.waterState = "dry";
    camera.snapTo(player.x, player.y); activeRegionId = "";
    gameState.markExplored(player.x, player.y, getRegionAt(player.x, player.y).id);
    updateRegionHUD(getRegionAt(player.x, player.y), true); return true;
  };
  let message = "Lệnh quản trị đã áp dụng.";
  switch (action) {
    case "player.speed_up": player.speedMultiplier = Math.min(3, player.speedMultiplier + 0.2); message = `Tốc độ di chuyển: ×${player.speedMultiplier.toFixed(2)}`; break;
    case "player.speed_down": player.speedMultiplier = Math.max(0.5, player.speedMultiplier - 0.2); message = `Tốc độ di chuyển: ×${player.speedMultiplier.toFixed(2)}`; break;
    case "player.teleport": if (!teleport(payload.x, payload.y)) return "Không thể dịch chuyển vào nước hoặc vật cản."; break;
    case "player.spawn": if (!teleport(SPAWN.x, SPAWN.y)) return "Điểm ban đầu đang bị chặn."; break;
    case "inventory.add": gameState.addItem(payload.itemId, payload.amount); break;
    case "inventory.remove": if (!gameState.removeItem(payload.itemId, payload.amount)) return "Không đủ vật phẩm để xóa số lượng đã chọn."; break;
    case "inventory.unlock": for (const item of Object.values(ITEMS)) if (!gameState.hasItem(item.id)) gameState.addItem(item.id, 1); break;
    case "world.time": worldTime = payload.time; updateWorldClock(); break;
    case "world.time_rate": worldTimeScale = payload.rate; message = `Tốc độ thời gian: ×${payload.rate}.`; break;
    case "world.region": {
      const locations = { "lost-forest": [SPAWN.x, SPAWN.y], "azure-riverbank": [3600, 1030], "sunken-ruins": [1280, 2940], "misty-ridge": [3550, 3300], "whispering-valley": [6050, 1240] };
      const destination = locations[payload.regionId];
      if (!destination || !teleport(destination[0], destination[1])) return "Không tìm được vị trí an toàn trong biome này.";
      break;
    }
    case "world.unlock": {
      const region = REGIONS.find(entry => entry.id === payload.regionId);
      if (!region) return "Không tìm thấy biome đã chọn.";
      gameState.markExplored(region.bounds.x + region.bounds.w / 2, region.bounds.y + region.bounds.h / 2, region.id); break;
    }
    case "world.effects": environmentEffectsEnabled = !environmentEffectsEnabled; message = `Hiệu ứng môi trường: ${environmentEffectsEnabled ? "bật" : "tắt"}.`; break;
    case "quest.complete": {
      const def = QUEST_DEFS.find(quest => quest.id === payload.questId);
      if (!def) return "Không tìm thấy nhiệm vụ.";
      const state = gameState.state.quests[def.id];
      if (state.status !== "completed") for (const itemId of def.rewards) gameState.addItem(itemId, 1);
      state.status = "completed";
      gameState.state.activeQuestId = QUEST_DEFS.find(quest => gameState.state.quests[quest.id].status !== "completed")?.id || QUEST_DEFS[0].id;
      break;
    }
    case "quest.unlock": gameState.state.quests[payload.questId].status = "active"; gameState.state.activeQuestId = payload.questId; gameState.syncQuestReadiness(); break;
    case "quest.reset": gameState.state.quests[payload.questId].status = "available"; gameState.state.activeQuestId = payload.questId; break;
    case "debug.enabled": debugView.enabled = !debugView.enabled; message = `Thông tin debug: ${debugView.enabled ? "bật" : "tắt"}.`; break;
    case "debug.collision": debugView.collisions = !debugView.collisions; message = `Vùng collision: ${debugView.collisions ? "bật" : "tắt"}.`; break;
    case "debug.objects": debugView.objects = !debugView.objects; message = `Theo dõi NPC/object: ${debugView.objects ? "bật" : "tắt"}.`; break;
    case "debug.fps": debugView.fps = !debugView.fps; message = `Hiển thị FPS: ${debugView.fps ? "bật" : "tắt"}.`; break;
    default: return "Lệnh này chưa được hỗ trợ.";
  }
  syncWorldProps(); saveProgress(true); ui.refreshQuestTracker(); return message;
}

createAdminStudio({
  onApply: applyAdminCommand, items: ITEMS, quests: QUEST_DEFS, regions: REGIONS,
  onPause() { const wasPlaying = isPlaying; if (wasPlaying) { saveProgress(); isPlaying = false; input.clear(); } return wasPlaying; },
  onResume() { input.clear(); isPlaying = true; }
});

function update(dt) {
  worldTime += dt * worldTimeScale;
  updateWorldClock();

  if (interiorId) {
    if (!ui.isOverlayBlocking()) updateInterior(dt);
    else player.moving = false;
    nearestTarget = ui.isOverlayBlocking() ? null : getInteriorTarget(player.x, player.y, 62, INTERIORS[interiorId]?.style);
    mobile.updatePrompt(nearestTarget);
    ui.updateMapPlayer();
    if (isPlaying && !ui.isOverlayBlocking()) {
      autosaveTimer += dt;
      if (autosaveTimer >= 900) { autosaveTimer = 0; saveProgress(); }
    }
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
    if (!prefersReducedMotion) updateWildlife(wildlife, player, world.grid, dt, { left: camera.x, top: camera.y, right: camera.x + VIEW_W, bottom: camera.y + VIEW_H });
    audio.setWaterAmbience(player.waterState);
    updateRegionHUD(region, true);

    if (player.waterState === "swim") {
      swimRippleTimer += dt;
      if (swimRippleTimer > 22) {
        swimRippleTimer = 0;
        spawnRipple(player.x, player.y);
      }
    }
    if (player.boat && player.moving) {
      boatRippleTimer += dt;
      if (boatRippleTimer > 9) {
        boatRippleTimer = 0;
        const wake = { up: [0, 22], down: [0, -22], left: [22, 0], right: [-22, 0] }[player.dir];
        spawnRipple(player.x + wake[0], player.y + wake[1]);
      }
    }
  } else {
    player.moving = false;
  }

  nearestTarget = ui.isOverlayBlocking() ? null : findOutdoorTarget();
  mobile.updatePrompt(nearestTarget);
  ui.updateMapPlayer();

  if (!interiorId) camera.follow(player.x, player.y, dt);

  if (isPlaying && !ui.isOverlayBlocking()) {
    autosaveTimer += dt;
    if (autosaveTimer >= 900) { autosaveTimer = 0; saveProgress(); }
  }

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

  for (let i = 0; environmentEffectsEnabled && i < MOTES.length; i++) {
    const m = MOTES[i];
    m.x += m.vx * dt;
    m.y += m.vy * dt;
    m.phase += 0.03 * dt;
    if (m.x < 0) m.x += VIEW_W;
    if (m.x >= VIEW_W) m.x -= VIEW_W;
    if (m.y < 0) m.y += VIEW_H;
    if (m.y >= VIEW_H) m.y -= VIEW_H;
  }
  if (environmentEffectsEnabled) {
    for (const bird of BIRDS) {
      bird.x += bird.speed * dt; bird.phase += 0.09 * dt;
      if (bird.x >= WORLD.width + 20) bird.x = -20;
    }
    for (const fish of FISH) {
      fish.x += fish.speed * dt;
      if (fish.x > fish.maxX) fish.speed = -Math.abs(fish.speed);
      if (fish.x < fish.minX) fish.speed = Math.abs(fish.speed);
    }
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
    if (nearestTarget) {
      ctx.fillStyle = "rgba(250,255,248,.94)";
      ctx.fillRect(sceneOffsetX + 300 * sceneScale, sceneOffsetY + 468 * sceneScale, 200 * sceneScale, 22 * sceneScale);
      ctx.fillStyle = "#315b54"; ctx.font = `${Math.max(9, 11 * sceneScale)}px system-ui, sans-serif`; ctx.textAlign = "center";
      ctx.fillText(`[E] ${nearestTarget.interact.label}`, sceneOffsetX + 400 * sceneScale, sceneOffsetY + 484 * sceneScale);
    }
    return;
  }
  const camX = Math.round(camera.x);
  const camY = Math.round(camera.y);

  // 1. Pre-baked terrain chunks (grass, paths, ruins, water tiers, bridges)
  chunkRenderer.draw(ctx, camX, camY, VIEW_W, VIEW_H);

  if (environmentEffectsEnabled) {
    for (let i = 0; i < WATER_BODIES.length; i++) {
      const water = WATER_BODIES[i]; const bounds = waterBounds(water);
      if (bounds.x + bounds.w < camX || bounds.x > camX + VIEW_W || bounds.y + bounds.h < camY || bounds.y > camY + VIEW_H) continue;
      ctx.save(); traceWaterPath(ctx, getWaterOutline(water), camX, camY); ctx.clip();
      ctx.fillStyle = water.depth === "deep" ? "rgba(174,238,238,.26)" : "rgba(218,255,226,.34)";
      for (let glint = 0; glint < 5; glint++) {
        const x = bounds.x - camX + ((worldTime * 0.24 + glint * 67 + i * 29) % Math.max(1, bounds.w));
        const y = bounds.y - camY + ((glint * 41 + worldTime * 0.08) % Math.max(1, bounds.h));
        ctx.fillRect(Math.round(x), Math.round(y), 14 + (glint % 2) * 8, 2);
      }
      ctx.restore();
    }
  }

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
  for (const animal of wildlife) {
    if (animal.x >= camX - 36 && animal.x <= camX + VIEW_W + 36 && animal.y >= camY - 36 && animal.y <= camY + VIEW_H + 36) {
      renderList.push({ isWildlife: true, animal, sortY: animal.y + 10 });
    }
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
      if (player.boat) {
        const boat = sprites.player[player.gender]?.[player.dir]?.boat?.[Math.floor(player.stepTimer) % 2];
        if (boat) ctx.drawImage(boat.canvas, Math.round(player.x - boat.anchorX - camX), Math.round(player.y - boat.anchorY - camY));
      }
      const sprite = getPlayerSprite(player, sprites);
      ctx.drawImage(
        sprite.canvas,
        Math.round(player.x - sprite.anchorX - camX),
        Math.round(player.y - sprite.anchorY - camY)
      );
    } else if (item.isWildlife) {
      const animal = item.animal;
      const sprite = sprites.wildlife[animal.species][animal.frame];
      ctx.drawImage(sprite.canvas, Math.round(animal.x - sprite.anchorX - camX), Math.round(animal.y - sprite.anchorY - camY + Math.sin(animal.phase * 0.3) * (animal.species === "butterfly" ? 2 : 0)));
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

  const phase = ((worldTime % 18000) + 18000) % 18000 / 18000;
  const daylight = Math.max(0, Math.sin((phase - 0.25) * Math.PI * 2));
  const night = 1 - daylight;
  if (night > 0.35) {
    for (let i = 0; i < visibleProps.length; i++) {
      const house = visibleProps[i];
      if (!house.spriteKey.startsWith("village-")) continue;
      const x = Math.round(house.x - camX); const y = Math.round(house.y - camY);
      ctx.globalAlpha = night * 0.55; ctx.fillStyle = "#f4ce75";
      if (house.spriteKey === "village-house") { ctx.fillRect(x - 23, y - 33, 7, 6); ctx.fillRect(x + 9, y - 33, 7, 6); }
      else { ctx.fillRect(x - 25, y - 34, 8, 6); ctx.fillRect(x + 24, y - 34, 8, 6); }
      ctx.globalAlpha = 1;
    }
  }

  if (environmentEffectsEnabled) {
    for (const bird of BIRDS) {
      const x = Math.round(bird.x - camX); const y = Math.round(bird.y - camY + Math.sin(bird.phase) * 2);
      if (x < -8 || y < -8 || x > VIEW_W + 8 || y > VIEW_H + 8) continue;
      const wing = Math.round(Math.sin(bird.phase * 1.7) * 2);
      ctx.fillStyle = "#f3f6df"; ctx.fillRect(x, y, 5, 2); ctx.fillRect(x - 2, y - Math.abs(wing), 3, 1); ctx.fillRect(x + 4, y - Math.abs(wing), 3, 1);
    }
    for (const fish of FISH) {
      const x = Math.round(fish.x - camX); const y = Math.round(fish.y - camY);
      if (x < -8 || y < -5 || x > VIEW_W + 8 || y > VIEW_H + 5 || !pointInWater(fish.water, fish.x, fish.y)) continue;
      ctx.fillStyle = "rgba(229,250,211,.78)"; ctx.fillRect(x, y, 7, 3); ctx.fillRect(fish.speed > 0 ? x - 2 : x + 7, y + 1, 2, 2);
      ctx.fillStyle = "rgba(255,255,255,.65)"; ctx.fillRect(x + 4, y, 1, 1);
    }
  }

  if (debugView.collisions) {
    ctx.strokeStyle = "rgba(238,70,74,.72)"; ctx.lineWidth = 1;
    for (let i = 0; i < visibleProps.length; i++) {
      const prop = visibleProps[i]; if (!prop.solid) continue;
      ctx.strokeRect(Math.round(prop.x - prop.halfW - camX), Math.round(prop.y - prop.halfH - camY), prop.halfW * 2, prop.halfH * 2);
    }
  }
  if (debugView.enabled || debugView.objects || debugView.fps) {
    const lines = [];
    if (debugView.enabled) lines.push(`X ${Math.round(player.x)} · Y ${Math.round(player.y)} · ${getRegionAt(player.x, player.y).id}`);
    if (debugView.objects) lines.push(`Gần nhất: ${nearestTarget?.interact?.label || "không có mục tiêu"}`);
    if (debugView.fps) lines.push(`${Math.round(displayedFps)} FPS`);
    ctx.fillStyle = "rgba(24,53,56,.86)"; ctx.fillRect(8, 56, 270, lines.length * 16 + 8);
    ctx.fillStyle = "#eaffed"; ctx.font = "11px ui-monospace,monospace"; ctx.textAlign = "left";
    for (let i = 0; i < lines.length; i++) ctx.fillText(lines[i], 16, 72 + i * 16);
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

  const dawnDistance = Math.min(Math.abs(phase - 0.25), Math.abs(phase - 0.75));
  const dawn = Math.max(0, 1 - dawnDistance * 10);
  ctx.fillStyle = `rgba(26, 43, 91, ${(night * 0.17).toFixed(3)})`;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = `rgba(255, 184, 107, ${(dawn * 0.035).toFixed(3)})`;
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
    displayedFps += ((dt > 0 ? 60 / dt : 60) - displayedFps) * 0.12;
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
