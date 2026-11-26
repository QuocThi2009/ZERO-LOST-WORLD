/**
 * Uniform spatial hash grid for fast O(1) local collision & camera viewport queries.
 * Uses a monotonic queryId stamp to deduplicate results without allocating Sets.
 */
export class SpatialGrid {
  constructor(cellSize = 128) {
    this.cellSize = cellSize;
    this.cells = new Map();
    this._queryId = 0;
  }

  clear() {
    this.cells.clear();
  }

  _cellKey(cx, cy) {
    return (cx & 0xffff) | ((cy & 0xffff) << 16);
  }

  insert(item) {
    const hw = item.halfW ?? item.radius ?? 16;
    const hh = item.halfH ?? item.radius ?? 16;
    const minCx = Math.floor((item.x - hw) / this.cellSize);
    const maxCx = Math.floor((item.x + hw) / this.cellSize);
    const minCy = Math.floor((item.y - hh) / this.cellSize);
    const maxCy = Math.floor((item.y + hh) / this.cellSize);

    for (let cy = minCy; cy <= maxCy; cy++) {
      for (let cx = minCx; cx <= maxCx; cx++) {
        const key = this._cellKey(cx, cy);
        let bucket = this.cells.get(key);
        if (!bucket) {
          bucket = [];
          this.cells.set(key, bucket);
        }
        bucket.push(item);
      }
    }
  }

  queryRect(minX, minY, maxX, maxY, out = []) {
    out.length = 0;
    const qId = ++this._queryId;
    const minCx = Math.floor(minX / this.cellSize);
    const maxCx = Math.floor(maxX / this.cellSize);
    const minCy = Math.floor(minY / this.cellSize);
    const maxCy = Math.floor(maxY / this.cellSize);

    for (let cy = minCy; cy <= maxCy; cy++) {
      for (let cx = minCx; cx <= maxCx; cx++) {
        const bucket = this.cells.get(this._cellKey(cx, cy));
        if (!bucket) continue;
        for (let i = 0; i < bucket.length; i++) {
          const item = bucket[i];
          if (item._qId !== qId) {
            item._qId = qId;
            out.push(item);
          }
        }
      }
    }
    return out;
  }
}
