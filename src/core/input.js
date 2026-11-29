const PREVENT_KEYS = new Set([
  "arrowup",
  "arrowdown",
  "arrowleft",
  "arrowright",
  " "
]);

export function createInput(target = window, handlers = {}) {
  const keys = Object.create(null);
  let virtualX = 0;
  let virtualY = 0;
  let virtualRun = false;

  function onKeyDown(e) {
    const key = e.key.toLowerCase();
    if (PREVENT_KEYS.has(key) && typeof e.preventDefault === "function") {
      e.preventDefault();
    }
    if (!e.repeat && typeof handlers.onKeyPress === "function") {
      handlers.onKeyPress(key);
    }
    keys[key] = true;
  }

  function onKeyUp(e) {
    keys[e.key.toLowerCase()] = false;
  }

  function clear() {
    for (const k of Object.keys(keys)) {
      keys[k] = false;
    }
    virtualX = 0;
    virtualY = 0;
    virtualRun = false;
  }

  target.addEventListener("keydown", onKeyDown);
  target.addEventListener("keyup", onKeyUp);
  target.addEventListener("blur", clear);

  return {
    isDown(key) {
      return Boolean(keys[key]);
    },
    setVirtualVector(vx, vy) {
      virtualX = vx;
      virtualY = vy;
    },
    setVirtualRun(value) { virtualRun = Boolean(value); },
    isRunning() { return virtualRun || Boolean(keys.shift); },
    getMoveVector() {
      let dx = 0;
      let dy = 0;
      if (keys.w || keys.arrowup) dy -= 1;
      if (keys.s || keys.arrowdown) dy += 1;
      if (keys.a || keys.arrowleft) dx -= 1;
      if (keys.d || keys.arrowright) dx += 1;

      if (dx !== 0 && dy !== 0) {
        dx *= Math.SQRT1_2;
        dy *= Math.SQRT1_2;
      }

      if (dx === 0 && dy === 0 && (virtualX !== 0 || virtualY !== 0)) {
        dx = virtualX;
        dy = virtualY;
      }
      return { dx, dy };
    },
    clear,
    destroy() {
      target.removeEventListener("keydown", onKeyDown);
      target.removeEventListener("keyup", onKeyUp);
      target.removeEventListener("blur", clear);
    }
  };
}
