const OUTLINE_CACHE = new WeakMap();
const BOUNDS_CACHE = new WeakMap();

function makeOrganicOutline(body, padding = 0) {
  if (body.points?.length > 1) {
    const centers = [];
    const points = body.points;
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[Math.max(0, i - 1)];
      const b = points[i];
      const c = points[i + 1];
      const d = points[Math.min(points.length - 1, i + 2)];
      for (let step = 0; step < 6; step++) {
        const t = step / 6;
        const t2 = t * t;
        const t3 = t2 * t;
        const interpolate = (axis) => 0.5 * ((2 * b[axis]) + (-a[axis] + c[axis]) * t + (2 * a[axis] - 5 * b[axis] + 4 * c[axis] - d[axis]) * t2 + (-a[axis] + 3 * b[axis] - 3 * c[axis] + d[axis]) * t3);
        centers.push([interpolate(0), interpolate(1), interpolate(2)]);
      }
    }
    centers.push(points[points.length - 1]);
    const left = [];
    const right = [];
    for (let i = 0; i < centers.length; i++) {
      const prev = centers[Math.max(0, i - 1)];
      const next = centers[Math.min(centers.length - 1, i + 1)];
      const dx = next[0] - prev[0];
      const dy = next[1] - prev[1];
      const length = Math.max(1, Math.hypot(dx, dy));
      const radius = Math.max(2, centers[i][2] + padding);
      const nx = -dy / length * radius;
      const ny = dx / length * radius;
      left.push([centers[i][0] + nx, centers[i][1] + ny]);
      right.push([centers[i][0] - nx, centers[i][1] - ny]);
    }
    return left.concat(right.reverse());
  }

  // Hand-shaped, deterministic shoreline: irregular enough to avoid perfect
  // geometric ovals while remaining stable across chunks, reloads and saves.
  const phase = ((body.x * 13 + body.y * 7) % 97) / 97 * Math.PI * 2;
  const rx = body.w * 0.5 + padding;
  const ry = body.h * 0.5 + padding;
  const cx = body.x + body.w * 0.5;
  const cy = body.y + body.h * 0.5;
  const outline = [];
  for (let i = 0; i < 36; i++) {
    const angle = i / 36 * Math.PI * 2;
    const wave = 1 + 0.065 * Math.sin(angle * 3 + phase) + 0.032 * Math.sin(angle * 7 - phase * 1.4) + 0.018 * Math.cos(angle * 11 + phase);
    outline.push([cx + Math.cos(angle) * rx * wave, cy + Math.sin(angle) * ry * wave]);
  }
  return outline;
}

export function getWaterOutline(body, padding = 0) {
  if (padding === 0) {
    let outline = OUTLINE_CACHE.get(body);
    if (!outline) { outline = makeOrganicOutline(body); OUTLINE_CACHE.set(body, outline); }
    return outline;
  }
  return makeOrganicOutline(body, padding);
}

export function waterBounds(body) {
  const cached = BOUNDS_CACHE.get(body);
  if (cached) return cached;
  if (!body.points?.length) { const bounds = { x: body.x, y: body.y, w: body.w, h: body.h }; BOUNDS_CACHE.set(body, bounds); return bounds; }
  const radii = body.points.map(point => point[2]);
  const minX = Math.min(...body.points.map((point, i) => point[0] - radii[i]));
  const maxX = Math.max(...body.points.map((point, i) => point[0] + radii[i]));
  const minY = Math.min(...body.points.map((point, i) => point[1] - radii[i]));
  const maxY = Math.max(...body.points.map((point, i) => point[1] + radii[i]));
  const bounds = { x: Math.min(minX, body.x), y: Math.min(minY, body.y), w: Math.max(maxX, body.x + body.w) - Math.min(minX, body.x), h: Math.max(maxY, body.y + body.h) - Math.min(minY, body.y) };
  BOUNDS_CACHE.set(body, bounds);
  return bounds;
}

function distanceToSegment(x, y, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const lengthSquared = dx * dx + dy * dy;
  const t = lengthSquared ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / lengthSquared)) : 0;
  return Math.hypot(x - (a[0] + t * dx), y - (a[1] + t * dy));
}

export function pointInWater(body, x, y, padding = 0) {
  const bounds = waterBounds(body);
  if (x < bounds.x - padding || x > bounds.x + bounds.w + padding || y < bounds.y - padding || y > bounds.y + bounds.h + padding) return false;
  const outline = getWaterOutline(body);
  let inside = false;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const a = outline[i];
    const b = outline[j];
    if ((a[1] > y) !== (b[1] > y) && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) inside = !inside;
  }
  if (inside || padding <= 0) return inside;
  for (let i = 0; i < outline.length; i++) {
    if (distanceToSegment(x, y, outline[i], outline[(i + 1) % outline.length]) <= padding) return true;
  }
  return false;
}

export function distanceToWaterEdge(body, x, y) {
  const outline = getWaterOutline(body);
  let nearest = Infinity;
  for (let i = 0; i < outline.length; i++) nearest = Math.min(nearest, distanceToSegment(x, y, outline[i], outline[(i + 1) % outline.length]));
  return nearest;
}

export function traceWaterPath(ctx, outline, offsetX = 0, offsetY = 0) {
  ctx.beginPath();
  ctx.moveTo(outline[0][0] - offsetX, outline[0][1] - offsetY);
  for (let i = 1; i < outline.length; i++) ctx.lineTo(outline[i][0] - offsetX, outline[i][1] - offsetY);
  ctx.closePath();
}
