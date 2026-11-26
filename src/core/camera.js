import { clamp, lerp } from "./math.js";

export function createCamera(viewW, viewH, worldW, worldH) {
  const camera = {
    x: 0,
    y: 0,
    viewW,
    viewH,
    worldW,
    worldH,

    snapTo(targetX, targetY) {
      this.x = clamp(targetX - this.viewW * 0.5, 0, this.worldW - this.viewW);
      this.y = clamp(targetY - this.viewH * 0.5, 0, this.worldH - this.viewH);
    },

    resize(viewW, viewH) {
      const targetX = this.x + this.viewW * 0.5;
      const targetY = this.y + this.viewH * 0.5;
      this.viewW = viewW;
      this.viewH = viewH;
      this.snapTo(targetX, targetY);
    },

    follow(targetX, targetY, dt) {
      const desiredX = clamp(
        targetX - this.viewW * 0.5,
        0,
        this.worldW - this.viewW
      );
      const desiredY = clamp(
        targetY - this.viewH * 0.5,
        0,
        this.worldH - this.viewH
      );
      const smooth = 1 - Math.exp(-0.18 * dt);
      this.x = lerp(this.x, desiredX, smooth);
      this.y = lerp(this.y, desiredY, smooth);
    }
  };

  return camera;
}
