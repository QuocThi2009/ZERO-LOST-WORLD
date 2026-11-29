import {
  BRIDGES,
  PATHS,
  RUIN_FLOORS,
  WATER_BODIES,
  WORLD,
  getRegionAt
} from "./regions.js";
import { pointToSegmentDist } from "../core/math.js";
import { getWaterOutline, traceWaterPath, waterBounds } from "./waterGeometry.js";

function hash2d(x, y) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

/**
 * Chunk-based ground cache (512x512 chunks with LRU eviction).
 * Keeps VRAM usage small and steady on low-spec PCs and mobile devices.
 */
export class ChunkRenderer {
  constructor(maxCachedChunks = 16) {
    this.size = WORLD.chunkSize;
    this.maxCachedChunks = maxCachedChunks;
    this.cache = new Map();
  }

  _drawChunk(cx, cy) {
    const canvas = document.createElement("canvas");
    canvas.width = this.size;
    canvas.height = this.size;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;

    const worldX = cx * this.size;
    const worldY = cy * this.size;

    // 1. Biome ground tiles (32x32 macro patches with organic border blending)
    const tile = 32;
    for (let ly = 0; ly < this.size; ly += tile) {
      for (let lx = 0; lx < this.size; lx += tile) {
        const wx = worldX + lx + tile * 0.5;
        const wy = worldY + ly + tile * 0.5;
        // Soft jitter near region boundaries (x=2400, y=1800) so regions blend naturally
        const jitterX = (hash2d(Math.floor(wx / tile), Math.floor(wy / tile)) - 0.5) * 140;
        const jitterY = (hash2d(Math.floor(wy / tile) + 99, Math.floor(wx / tile)) - 0.5) * 140;
        const region = getRegionAt(wx + jitterX, wy + jitterY);
        const checker = hash2d(Math.floor(wx / tile) + 17, Math.floor(wy / tile) + 31) > 0.62;
        ctx.fillStyle = checker ? region.palette.groundAlt : region.palette.ground;
        ctx.fillRect(lx, ly, tile, tile);
      }
    }

    // 2. Grass tufts & subtle pixel surface texture
    const tuftStep = 32;
    for (let ly = 0; ly < this.size; ly += tuftStep) {
      for (let lx = 0; lx < this.size; lx += tuftStep) {
        const gx = Math.floor((worldX + lx) / tuftStep);
        const gy = Math.floor((worldY + ly) / tuftStep);
        const r = hash2d(gx, gy);
        if (r < 0.48) {
          const region = getRegionAt(worldX + lx + 16, worldY + ly + 16);
          const ox = Math.floor(hash2d(gx + 5, gy + 11) * 20);
          const oy = Math.floor(hash2d(gx + 19, gy + 3) * 20);
          ctx.fillStyle = r < 0.18 ? region.palette.tuftDark : region.palette.tuft;
          ctx.fillRect(lx + ox, ly + oy, 3, 3);
          ctx.fillRect(lx + ox + 4, ly + oy + 1, 2, 2);
        }
      }
    }

    // 3. Ancient ruin plazas & stone floors
    for (let i = 0; i < RUIN_FLOORS.length; i++) {
      const f = RUIN_FLOORS[i];
      if (
        f.x + f.w < worldX ||
        f.x > worldX + this.size ||
        f.y + f.h < worldY ||
        f.y > worldY + this.size
      ) {
        continue;
      }
      const rx = f.x - worldX;
      const ry = f.y - worldY;
      ctx.fillStyle = "#3f5357";
      ctx.fillRect(rx, ry, f.w, f.h);

      // Stone slab grid
      const slab = 32;
      for (let sy = Math.max(0, Math.floor(-ry / slab) * slab); sy < f.h; sy += slab) {
        if (ry + sy > this.size) break;
        for (let sx = Math.max(0, Math.floor(-rx / slab) * slab); sx < f.w; sx += slab) {
          if (rx + sx > this.size) break;
          const h = hash2d(Math.floor((f.x + sx) / slab), Math.floor((f.y + sy) / slab));
          ctx.fillStyle = h > 0.55 ? "#576e73" : "#4b6065";
          ctx.fillRect(rx + sx + 2, ry + sy + 2, slab - 4, slab - 4);
          if (h > 0.86) {
            ctx.fillStyle = "#3c6f4f";
            ctx.fillRect(rx + sx + 4, ry + sy + 4, 8, 5);
          }
        }
      }
    }

    // 4. Paths & roads intersecting this chunk
    const pxStep = 8;
    for (let ly = 0; ly < this.size; ly += pxStep) {
      for (let lx = 0; lx < this.size; lx += pxStep) {
        const wx = worldX + lx + 4;
        const wy = worldY + ly + 4;
        for (let i = 0; i < PATHS.length; i++) {
          const p = PATHS[i];
          const minX = Math.min(p.x1, p.x2) - p.width;
          const maxX = Math.max(p.x1, p.x2) + p.width;
          const minY = Math.min(p.y1, p.y2) - p.width;
          const maxY = Math.max(p.y1, p.y2) + p.width;
          if (wx < minX || wx > maxX || wy < minY || wy > maxY) continue;

          const d = pointToSegmentDist(wx, wy, p.x1, p.y1, p.x2, p.y2);
          const wobble = (hash2d(Math.floor(wx / 8), Math.floor(wy / 8)) - 0.5) * 10;
          if (d < p.width * 0.5 + wobble) {
            if (p.style === "stone") {
              ctx.fillStyle = d < p.width * 0.35 ? "#677c80" : "#516569";
            } else if (p.style === "sand") {
              ctx.fillStyle = d < p.width * 0.35 ? "#b8ad84" : "#9c926c";
            } else {
              ctx.fillStyle = d < p.width * 0.35 ? "#a98f5f" : "#8e774d";
            }
            ctx.fillRect(lx, ly, pxStep, pxStep);
            break;
          }
        }
      }
    }

    // 5. Water bodies visually differentiated by depth (shallow / swim / deep)
    for (let i = 0; i < WATER_BODIES.length; i++) {
      const w = WATER_BODIES[i];
      const bounds = waterBounds(w);
      if (bounds.x + bounds.w < worldX || bounds.x > worldX + this.size || bounds.y + bounds.h < worldY || bounds.y > worldY + this.size) {
        continue;
      }
      const outline = getWaterOutline(w);
      ctx.save();
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      traceWaterPath(ctx, outline, worldX, worldY);
      ctx.strokeStyle = w.depth === "deep" ? "#657e70" : w.depth === "shallow" ? "#a3a17a" : "#729071";
      ctx.lineWidth = 22;
      ctx.stroke();
      ctx.fillStyle = w.depth === "deep" ? "#164d68" : w.depth === "shallow" ? "#59aeb1" : "#347f96";
      ctx.fill();
      traceWaterPath(ctx, outline, worldX, worldY);
      ctx.clip();
      ctx.fillStyle = w.depth === "deep" ? "rgba(41,130,157,.52)" : "rgba(105,213,205,.2)";
      for (let glint = 0; glint < 10; glint++) {
        const gx = (glint * 73 + Math.floor(bounds.x / 19)) % this.size;
        const gy = (glint * 109 + Math.floor(bounds.y / 13)) % this.size;
        const width = 16 + (glint % 4) * 8;
        ctx.fillRect(gx, gy, width, glint % 3 === 0 ? 3 : 2);
      }
      ctx.fillStyle = "rgba(220,250,211,.34)";
      for (let sparkle = 0; sparkle < 5; sparkle++) {
        const gx = (sparkle * 97 + Math.floor(bounds.y / 23)) % this.size;
        const gy = (sparkle * 61 + Math.floor(bounds.x / 17)) % this.size;
        ctx.fillRect(gx, gy, 10, 2);
      }
      ctx.restore();
    }

    // 6. Bridges drawn OVER water so river crossings look solid & clear
    for (let i = 0; i < BRIDGES.length; i++) {
      const b = BRIDGES[i];
      if (
        b.x + b.w < worldX ||
        b.x > worldX + this.size ||
        b.y + b.h < worldY ||
        b.y > worldY + this.size
      ) {
        continue;
      }
      const rx = b.x - worldX;
      const ry = b.y - worldY;

      // Shadow on water beneath bridge
      ctx.fillStyle = "rgba(10, 24, 34, 0.38)";
      ctx.fillRect(rx + 4, ry + b.h, b.w - 8, 8);

      // Bridge deck base
      const isStone = b.style === "stone";
      ctx.fillStyle = isStone ? "#46585e" : "#573d29";
      ctx.fillRect(rx, ry, b.w, b.h);

      // Planks or stone slabs
      if (isStone) {
        for (let px = 6; px < b.w - 6; px += 22) {
          ctx.fillStyle = px % 44 === 6 ? "#647a80" : "#586d73";
          ctx.fillRect(rx + px, ry + 8, 19, b.h - 16);
        }
        ctx.fillStyle = "#3c4c52";
        ctx.fillRect(rx, ry, b.w, 8);
        ctx.fillRect(rx, ry + b.h - 8, b.w, 8);
        ctx.fillStyle = "#85a0a6";
        ctx.fillRect(rx, ry + 2, b.w, 3);
        ctx.fillRect(rx, ry + b.h - 6, b.w, 3);
      } else {
        for (let px = 6; px < b.w - 6; px += 12) {
          ctx.fillStyle = px % 24 === 6 ? "#8e6644" : "#7b5739";
          ctx.fillRect(rx + px, ry + 8, 9, b.h - 16);
        }

        // Top & bottom wooden railings
        ctx.fillStyle = "#452f1e";
        ctx.fillRect(rx, ry, b.w, 8);
        ctx.fillRect(rx, ry + b.h - 8, b.w, 8);
        ctx.fillStyle = "#a87b53";
        ctx.fillRect(rx, ry + 2, b.w, 3);
        ctx.fillRect(rx, ry + b.h - 6, b.w, 3);
      }
    }

    return canvas;
  }

  _getChunk(cx, cy) {
    const key = `${cx},${cy}`;
    if (this.cache.has(key)) {
      const hit = this.cache.get(key);
      // Refresh LRU order
      this.cache.delete(key);
      this.cache.set(key, hit);
      return hit;
    }

    const chunk = this._drawChunk(cx, cy);
    this.cache.set(key, chunk);
    if (this.cache.size > this.maxCachedChunks) {
      const oldestKey = this.cache.keys().next().value;
      this.cache.delete(oldestKey);
    }
    return chunk;
  }

  draw(ctx, camX, camY, viewW, viewH) {
    const startCx = Math.max(0, Math.floor(camX / this.size));
    const endCx = Math.min(
      Math.floor((WORLD.width - 1) / this.size),
      Math.floor((camX + viewW) / this.size)
    );
    const startCy = Math.max(0, Math.floor(camY / this.size));
    const endCy = Math.min(
      Math.floor((WORLD.height - 1) / this.size),
      Math.floor((camY + viewH) / this.size)
    );

    for (let cy = startCy; cy <= endCy; cy++) {
      for (let cx = startCx; cx <= endCx; cx++) {
        const chunk = this._getChunk(cx, cy);
        const worldX = cx * this.size;
        const worldY = cy * this.size;
        const sx = Math.max(0, camX - worldX);
        const sy = Math.max(0, camY - worldY);
        const ex = Math.min(this.size, camX + viewW - worldX);
        const ey = Math.min(this.size, camY + viewH - worldY);
        const sw = ex - sx;
        const sh = ey - sy;
        if (sw <= 0 || sh <= 0) continue;

        ctx.drawImage(
          chunk,
          sx,
          sy,
          sw,
          sh,
          worldX + sx - camX,
          worldY + sy - camY,
          sw,
          sh
        );
      }
    }
  }
}
