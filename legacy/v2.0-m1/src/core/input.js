const PREVENT_KEYS = new Set([
  "arrowup",
  "arrowdown",
  "arrowleft",
  "arrowright",
  " "
]);

export function createInput(target = window) {
  const keys = Object.create(null);

  function onKeyDown(e) {
    const key = e.key.toLowerCase();
    if (PREVENT_KEYS.has(key) && typeof e.preventDefault === "function") {
      e.preventDefault();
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
  }

  target.addEventListener("keydown", onKeyDown);
  target.addEventListener("keyup", onKeyUp);
  target.addEventListener("blur", clear);

  return {
    isDown(key) {
      return Boolean(keys[key]);
    },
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
