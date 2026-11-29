import { WORLD, getRegionAt } from "../world/regions.js";
import { getDeepWaterBodyAt, getWaterState, isDeepWaterBlocked } from "../world/worldBuilder.js";

const COLLIDE_BUF = [];

export function createPlayer(x, y) {
  return {
    x,
    y,
    gender: "female",
    halfW: 9,
    halfH: 8,
    baseSpeed: 3.1,
    speedMultiplier: 1,
    dir: "down",
    moving: false,
    waterState: "dry",
    boat: false,
    stepTimer: 0,
    idleTimer: 0,
    lastStepBeat: -1,
    actionTimer: 0,
    actionType: null
  };
}

export function triggerPlayerAction(player, type = "interact") {
  player.actionType = type;
  player.actionTimer = 18; // ~0.3s at 60fps
}

export function isPositionBlocked(x, y, player, grid, allowDeepWater = false) {
  if (
    x < 18 ||
    y < 18 ||
    x > WORLD.width - 18 ||
    y > WORLD.height - 18
  ) {
    return true;
  }

  if (!allowDeepWater && isDeepWaterBlocked(x, y, player.halfW)) {
    return true;
  }

  grid.queryRect(x - 42, y - 42, x + 42, y + 42, COLLIDE_BUF);
  for (let i = 0; i < COLLIDE_BUF.length; i++) {
    const prop = COLLIDE_BUF[i];
    if (!prop.solid) continue;
    if (
      Math.abs(x - prop.x) < prop.halfW + player.halfW &&
      Math.abs(y - prop.y) < prop.halfH + player.halfH
    ) {
      return true;
    }
  }

  return false;
}

export function updatePlayer(player, input, grid, dt, callbacks = null) {
  if (player.actionTimer > 0) {
    player.actionTimer = Math.max(0, player.actionTimer - dt);
    if (player.actionTimer === 0) {
      player.actionType = null;
    }
  }

  const { dx, dy } = input.getMoveVector();
  player.moving = dx !== 0 || dy !== 0;

  if (dx < 0) player.dir = "left";
  else if (dx > 0) player.dir = "right";
  else if (dy < 0) player.dir = "up";
  else if (dy > 0) player.dir = "down";

  player.boat = Boolean(player.boat && getDeepWaterBodyAt(player.x, player.y, player.halfW));
  player.waterState = player.boat ? "boat" : getWaterState(player.x, player.y, player.halfW);

  if (player.moving) {
    const waterScale = player.boat
      ? 0.92
      : player.waterState === "swim"
        ? 0.66
        : player.waterState === "shallow"
        ? 0.78
        : 1;
    const runScale = !player.boat && input.isRunning?.() ? 1.45 : 1;
    const distStep = player.baseSpeed * player.speedMultiplier * waterScale * runScale * dt;
    const tryStep = (x, y) => {
      if (player.boat) {
        if (getDeepWaterBodyAt(x, y, player.halfW)) {
          if (!isPositionBlocked(x, y, player, grid, true)) { player.x = x; player.y = y; }
          return;
        }
        const shoreState = getWaterState(x, y, player.halfW);
        if (shoreState !== "deep" && !isPositionBlocked(x, y, player, grid)) {
          player.x = x; player.y = y; player.boat = false;
        }
        return;
      }
      if (getDeepWaterBodyAt(x, y, player.halfW)) {
        if (!isPositionBlocked(x, y, player, grid, true)) { player.x = x; player.y = y; player.boat = true; }
        return;
      }
      if (!isPositionBlocked(x, y, player, grid)) { player.x = x; player.y = y; }
    };
    tryStep(player.x + dx * distStep, player.y);
    tryStep(player.x, player.y + dy * distStep);

    player.waterState = player.boat ? "boat" : getWaterState(player.x, player.y, player.halfW);
    const animRate = player.boat ? 0.1 : player.waterState === "swim" ? 0.12 : 0.16;
    player.stepTimer += animRate * dt;
    player.idleTimer = 0;

    const beat = Math.floor(player.stepTimer);
    if (beat !== player.lastStepBeat) {
      player.lastStepBeat = beat;
      if (beat % 2 === 1 && callbacks && typeof callbacks.onStep === "function") {
        callbacks.onStep(player.waterState, player.x, player.y);
      }
    }
  } else {
    player.stepTimer = 0;
    player.lastStepBeat = -1;
    player.idleTimer += 0.025 * dt;
  }

  return getRegionAt(player.x, player.y);
}

export function getPlayerSprite(player, sprites) {
  const bank = sprites.player[player.gender]?.[player.dir] || sprites.player.female[player.dir];
  if (player.actionTimer > 0 && player.waterState !== "swim") {
    const phase = player.actionTimer > 9 ? 1 : 0;
    return bank.interact[phase];
  }
  if (player.boat) {
    return bank.idle[0];
  }
  if (player.waterState === "swim") {
    const phase = player.moving ? Math.floor(player.stepTimer) % 4 : Math.floor(player.idleTimer * 2) % 2;
    return bank.swim[phase];
  }
  if (!player.moving) {
    const blinkCycle = Math.floor(player.idleTimer) % 10;
    return bank.idle[blinkCycle === 9 ? 1 : 0];
  }
  const cycle = Math.floor(player.stepTimer) % 4;
  if (player.waterState === "shallow") {
    return bank.wade[cycle];
  }
  return bank.walk[cycle];
}
