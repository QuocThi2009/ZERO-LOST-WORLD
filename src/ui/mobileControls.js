/**
 * Multi-touch mobile controls: virtual analog joystick on the left,
 * interact + Inventory + Map + Quest buttons on the right.
 */
export function createMobileControls({ input, onInteract, onTogglePanel }) {
  const rootEl = document.getElementById("mobileControls");
  const joyBaseEl = document.getElementById("joyBase");
  const joyKnobEl = document.getElementById("joyKnob");
  const interactBtn = document.getElementById("mobInteractBtn");
  const runBtn = document.getElementById("mobRunBtn");
  const guideEl = document.getElementById("mobileGuide");
  const invBtn = document.getElementById("mobInvBtn");
  const mapBtn = document.getElementById("mobMapBtn");
  const questBtn = document.getElementById("mobQuestBtn");
  const toggleBtn = document.getElementById("touchToggleBtn");

  if (!rootEl || !joyBaseEl || !joyKnobEl) {
    return { setEnabled() {}, updatePrompt() {} };
  }

  let enabled = false;
  let joyPointerId = null;
  let centerX = 0;
  let centerY = 0;
  let maxRadius = 40;

  function setEnabled(flag) {
    enabled = Boolean(flag);
    rootEl.classList.toggle("active", enabled);
    toggleBtn?.classList.toggle("active", enabled);
    if (!enabled) { resetJoystick(); setRunning(false); }
  }

  function resetJoystick() {
    joyPointerId = null;
    joyKnobEl.style.transform = "translate(0px, 0px)";
    input.setVirtualVector(0, 0);
  }

  function updateJoystickFromClient(clientX, clientY) {
    const dx = clientX - centerX;
    const dy = clientY - centerY;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxRadius);
    const nx = dist > 0 ? (dx / dist) * (clamped / maxRadius) : 0;
    const ny = dist > 0 ? (dy / dist) * (clamped / maxRadius) : 0;

    joyKnobEl.style.transform = `translate(${Math.round(nx * maxRadius)}px, ${Math.round(ny * maxRadius)}px)`;

    if (Math.hypot(nx, ny) < 0.16) {
      input.setVirtualVector(0, 0);
    } else {
      input.setVirtualVector(nx, ny);
    }
  }

  joyBaseEl.addEventListener("pointerdown", e => {
    if (joyPointerId !== null) return;
    e.preventDefault();
    joyPointerId = e.pointerId;
    const rect = joyBaseEl.getBoundingClientRect();
    maxRadius = Math.max(20, rect.width * 0.36);
    centerX = rect.left + rect.width * 0.5;
    centerY = rect.top + rect.height * 0.5;
    joyBaseEl.setPointerCapture?.(e.pointerId);
    updateJoystickFromClient(e.clientX, e.clientY);
  });

  joyBaseEl.addEventListener("pointermove", e => {
    if (e.pointerId !== joyPointerId) return;
    e.preventDefault();
    updateJoystickFromClient(e.clientX, e.clientY);
  });

  function endJoystick(e) {
    if (e.pointerId !== joyPointerId) return;
    e.preventDefault();
    resetJoystick();
  }

  joyBaseEl.addEventListener("pointerup", endJoystick);
  joyBaseEl.addEventListener("pointercancel", endJoystick);

  interactBtn?.addEventListener("pointerdown", e => {
    e.preventDefault();
    onInteract?.();
  });
  invBtn?.addEventListener("pointerdown", e => {
    e.preventDefault();
    onTogglePanel?.("inventory");
  });
  mapBtn?.addEventListener("pointerdown", e => {
    e.preventDefault();
    onTogglePanel?.("map");
  });
  questBtn?.addEventListener("pointerdown", e => {
    e.preventDefault();
    onTogglePanel?.("quest");
  });

  function setRunning(value) {
    input.setVirtualRun?.(value);
    runBtn?.classList.toggle("pressed", value);
    runBtn?.setAttribute("aria-pressed", String(value));
  }
  runBtn?.addEventListener("pointerdown", e => { e.preventDefault(); runBtn.setPointerCapture?.(e.pointerId); setRunning(true); });
  runBtn?.addEventListener("pointerup", () => setRunning(false));
  runBtn?.addEventListener("pointercancel", () => setRunning(false));
  runBtn?.addEventListener("lostpointercapture", () => setRunning(false));

  toggleBtn?.addEventListener("click", () => {
    setEnabled(!enabled);
  });

  // Auto-enable on coarse pointer / small touch screens or first touchstart
  const coarse = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
  if (coarse) setEnabled(true);
  window.addEventListener(
    "touchstart",
    () => {
      if (!enabled) setEnabled(true);
    },
    { once: true, passive: true }
  );

  return {
    setEnabled,
    isEnabled: () => enabled,
    updatePrompt(target) {
      if (guideEl && enabled) {
        const text = target ? `Chạm nút tương tác để ${target.interact?.label || "tương tác"}` : "Joystick để di chuyển · giữ CHẠY để tăng tốc";
        if (guideEl.textContent !== text) guideEl.textContent = text;
        guideEl.classList.toggle("has-target", Boolean(target));
      }
      if (!interactBtn) return;
      interactBtn.classList.toggle("ready", Boolean(target));
      if (!target) {
        interactBtn.textContent = "E";
        return;
      }
      const kind = target.interact?.kind;
      interactBtn.textContent =
        kind === "wildlife" ? "🔍" : kind === "npc" ? "💬" : kind === "chest" ? "📦" : kind === "resource" ? "✨" : "📖";
    }
  };
}
