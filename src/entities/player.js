import { WORLD, getRegionAt } from "../world/regions.js";
import { getWaterState, isDeepWaterBlocked } from "../world/worldBuilder.js";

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

export function isPositionBlocked(x, y, player, grid) {
  if (
    x < 18 ||
    y < 18 ||
    x > WORLD.width - 18 ||
    y > WORLD.height - 18
  ) {
    return true;
  }

  if (isDeepWaterBlocked(x, y, player.halfW)) {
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

  player.waterState = getWaterState(player.x, player.y, player.halfW);

  if (player.moving) {
    const waterScale =
      player.waterState === "swim"
        ? 0.66
        : player.waterState === "shallow"
        ? 0.78
        : 1;
    const distStep = player.baseSpeed * player.speedMultiplier * waterScale * dt;

    const nextX = player.x + dx * distStep;
    if (!isPositionBlocked(nextX, player.y, player, grid)) {
      player.x = nextX;
    }

    const nextY = player.y + dy * distStep;
    if (!isPositionBlocked(player.x, nextY, player, grid)) {
      player.y = nextY;
    }

    player.waterState = getWaterState(player.x, player.y, player.halfW);
    const animRate = player.waterState === "swim" ? 0.12 : 0.16;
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
