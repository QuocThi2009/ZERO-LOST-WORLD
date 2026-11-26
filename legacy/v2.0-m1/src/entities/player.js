import { WORLD, getRegionAt } from "../world/regions.js";
import { isInWater } from "../world/worldBuilder.js";

const COLLIDE_BUF = [];

export function createPlayer(x, y) {
  return {
    x,
    y,
    halfW: 9,
    halfH: 8,
    speed: 3.1,
    dir: "down",
    moving: false,
    stepTimer: 0
  };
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

  if (isInWater(x, y, player.halfW)) {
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

export function updatePlayer(player, input, grid, dt) {
  const { dx, dy } = input.getMoveVector();
  player.moving = dx !== 0 || dy !== 0;

  if (dx < 0) player.dir = "left";
  else if (dx > 0) player.dir = "right";
  else if (dy < 0) player.dir = "up";
  else if (dy > 0) player.dir = "down";

  if (player.moving) {
    const distStep = player.speed * dt;
    const nextX = player.x + dx * distStep;
    if (!isPositionBlocked(nextX, player.y, player, grid)) {
      player.x = nextX;
    }

    const nextY = player.y + dy * distStep;
    if (!isPositionBlocked(player.x, nextY, player, grid)) {
      player.y = nextY;
    }

    player.stepTimer += 0.16 * dt;
  } else {
    player.stepTimer = 0;
  }

  return getRegionAt(player.x, player.y);
}

export function getPlayerSprite(player, sprites) {
  const frames = sprites.player[player.dir];
  if (!player.moving) return frames[0];
  const cycle = Math.floor(player.stepTimer) % 4;
  if (cycle === 1) return frames[1];
  if (cycle === 3) return frames[2];
  return frames[0];
}
