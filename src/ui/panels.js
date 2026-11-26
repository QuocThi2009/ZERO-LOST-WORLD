import { ITEMS, QUEST_DEFS } from "../data/worldContent.js";
import { BRIDGES, PATHS, REGIONS, WATER_BODIES, WORLD } from "../world/regions.js";

export function createUIPanels({ gameState, player, world }) {
  const questTrackerEl = document.getElementById("questTracker");
  const dialogueEl = document.getElementById("dialogueOverlay");
  const dlgSpeakerEl = document.getElementById("dlgSpeaker");
  const dlgRoleEl = document.getElementById("dlgRole");
  const dlgTextEl = document.getElementById("dlgText");
  const dlgActionsEl = document.getElementById("dlgActions");

  const modalEl = document.getElementById("panelModal");
  const modalTitleEl = document.getElementById("panelTitle");
  const modalBodyEl = document.getElementById("panelBody");
  const modalCloseBtn = document.getElementById("panelCloseBtn");
  const toastHostEl = document.getElementById("toastHost");

  let activePanel = null; // null | "inventory" | "map" | "quest"
  let dialogueOpen = false;
  let activePrimaryAction = null;

  function isOverlayBlocking() {
    return dialogueOpen || activePanel !== null;
  }

  function showToast(message) {
    if (!toastHostEl) return;
    const el = document.createElement("div");
    el.className = "toast-item";
    el.textContent = message;
    toastHostEl.appendChild(el);
    while (toastHostEl.children.length > 4) {
      toastHostEl.removeChild(toastHostEl.firstChild);
    }
    setTimeout(() => {
      el.classList.add("out");
      setTimeout(() => el.remove(), 250);
    }, 2600);
  }

  function openDialogue({ speaker, role, text, actions }) {
    closePanel();
    dialogueOpen = true;
    dlgSpeakerEl.textContent = speaker;
    dlgRoleEl.textContent = role;
    dlgTextEl.textContent = text;
    dlgActionsEl.innerHTML = "";
    activePrimaryAction = null;

    for (let i = 0; i < actions.length; i++) {
      const act = actions[i];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = act.primary ? "ui-btn primary" : "ui-btn";
      btn.textContent = act.label;
      btn.addEventListener("click", act.onClick);
      dlgActionsEl.appendChild(btn);
      if (act.primary && !activePrimaryAction) {
        activePrimaryAction = act.onClick;
      }
    }
    dialogueEl.classList.add("show");
  }

  function closeDialogue() {
    dialogueOpen = false;
    activePrimaryAction = null;
    dialogueEl.classList.remove("show");
  }

  function triggerDialoguePrimary() {
    if (dialogueOpen && typeof activePrimaryAction === "function") {
      activePrimaryAction();
      return true;
    }
    return false;
  }

  function renderInventory() {
    modalTitleEl.textContent = "TÚI ĐỒ (INVENTORY)";
    const entries = Object.entries(gameState.state.inventory).filter(([, count]) => count > 0);
    if (entries.length === 0) {
      modalBodyEl.innerHTML = `<p class="empty-note">Túi đồ đang trống. Hãy khám phá khu rừng, nhấn <b>E</b> để hái thảo mộc, nhặt tinh thể hoặc mở rương!</p>`;
      return;
    }

    const grid = document.createElement("div");
    grid.className = "inv-grid";
    for (let i = 0; i < entries.length; i++) {
      const [id, count] = entries[i];
      const item = ITEMS[id];
      if (!item) continue;
      const card = document.createElement("div");
      card.className = "inv-card";
      card.innerHTML = `
        <div class="inv-head">
          <span class="inv-icon">${item.icon}</span>
          <span class="inv-count">×${count}</span>
        </div>
        <strong class="inv-name" style="color:${item.color}">${item.name}</strong>
        <span class="inv-cat">${item.category}</span>
        <p class="inv-desc">${item.description}</p>
      `;
      grid.appendChild(card);
    }
    modalBodyEl.innerHTML = "";
    modalBodyEl.appendChild(grid);
  }

  function renderQuests() {
    modalTitleEl.textContent = "NHIỆM VỤ (QUESTS)";
    const wrap = document.createElement("div");
    wrap.className = "quest-list";

    for (let i = 0; i < QUEST_DEFS.length; i++) {
      const def = QUEST_DEFS[i];
      const qState = gameState.state.quests[def.id];
      const statusMap = {
        available: "Chưa nhận (Gặp " + def.giver + ")",
        active: "Đang thực hiện",
        ready: "Sẵn sàng trả nhiệm vụ!",
        completed: "Đã hoàn thành ✓"
      };
      const reqHtml = def.requirements
        .map(req => {
          const cur = gameState.getRequirementProgress(req);
          const done = cur >= req.target;
          return `<li class="${done ? "done" : ""}">${req.label}: <b>${cur}/${req.target}</b></li>`;
        })
        .join("");

      const rewardHtml = def.rewards
        .map(rid => `${ITEMS[rid].icon} ${ITEMS[rid].name}`)
        .join(" · ");

      const card = document.createElement("div");
      card.className = `quest-card status-${qState.status}`;
      card.innerHTML = `
        <div class="quest-top">
          <strong>${def.title}</strong>
          <span class="quest-badge">${statusMap[qState.status]}</span>
        </div>
        <p>${def.summary}</p>
        <ul>${reqHtml}</ul>
        <div class="quest-reward">Phần thưởng: <span>${rewardHtml}</span></div>
      `;
      wrap.appendChild(card);
    }
    modalBodyEl.innerHTML = "";
    modalBodyEl.appendChild(wrap);
  }

  function renderMap() {
    modalTitleEl.textContent = "BẢN ĐỒ THẾ GIỚI (MAP)";
    const container = document.createElement("div");
    container.className = "map-wrap";

    const mapCanvas = document.createElement("canvas");
    mapCanvas.width = 480;
    mapCanvas.height = 360;
    mapCanvas.className = "map-canvas";
    const mctx = mapCanvas.getContext("2d");
    const scale = 0.1; // 4800 -> 480, 3600 -> 360

    // Regions base
    for (let i = 0; i < REGIONS.length; i++) {
      const r = REGIONS[i];
      mctx.fillStyle = r.palette.ground;
      mctx.fillRect(r.bounds.x * scale, r.bounds.y * scale, r.bounds.w * scale, r.bounds.h * scale);
    }

    // Roads
    mctx.strokeStyle = "#b59a6a";
    mctx.lineWidth = 4;
    for (let i = 0; i < PATHS.length; i++) {
      const p = PATHS[i];
      mctx.beginPath();
      mctx.moveTo(p.x1 * scale, p.y1 * scale);
      mctx.lineTo(p.x2 * scale, p.y2 * scale);
      mctx.stroke();
    }

    // Water bodies (differentiate shallow/swim vs deep)
    for (let i = 0; i < WATER_BODIES.length; i++) {
      const w = WATER_BODIES[i];
      mctx.fillStyle = w.depth === "deep" ? "#13415c" : "#3fa6ba";
      mctx.fillRect(w.x * scale, w.y * scale, w.w * scale, w.h * scale);
    }

    // Bridges
    mctx.fillStyle = "#b88758";
    for (let i = 0; i < BRIDGES.length; i++) {
      const b = BRIDGES[i];
      mctx.fillRect(b.x * scale, b.y * scale, b.w * scale, b.h * scale);
    }

    // Unexplored fog overlay
    const cell = gameState.state.exploreCellSize * scale;
    mctx.fillStyle = "rgba(10, 20, 24, 0.56)";
    for (let gy = 0; gy < gameState.state.exploreRows; gy++) {
      for (let gx = 0; gx < gameState.state.exploreCols; gx++) {
        if (!gameState.state.exploredGrid[gy * gameState.state.exploreCols + gx]) {
          mctx.fillRect(gx * cell, gy * cell, cell + 0.5, cell + 0.5);
        }
      }
    }

    // Region names
    mctx.font = "bold 10px sans-serif";
    mctx.textAlign = "center";
    for (let i = 0; i < REGIONS.length; i++) {
      const r = REGIONS[i];
      const discovered = gameState.state.discoveredRegions.has(r.id);
      mctx.fillStyle = discovered ? "rgba(235, 250, 242, 0.9)" : "rgba(160, 190, 180, 0.45)";
      mctx.fillText(
        discovered ? r.name : "???",
        (r.bounds.x + r.bounds.w * 0.5) * scale,
        (r.bounds.y + 240) * scale
      );
    }

    // NPCs & active Quest marker
    for (let i = 0; i < world.props.length; i++) {
      const p = world.props[i];
      if (!p.interact) continue;
      if (p.interact.kind === "npc") {
        mctx.fillStyle = "#a8f0bd";
        mctx.beginPath();
        mctx.arc(p.x * scale, p.y * scale, 4.5, 0, Math.PI * 2);
        mctx.fill();
      } else if (p.interact.kind === "chest" && !gameState.state.openedChests.has(p.interact.chestId)) {
        mctx.fillStyle = "#f2cd6d";
        mctx.fillRect(p.x * scale - 2.5, p.y * scale - 2.5, 5, 5);
      } else if (p.interact.kind === "door") {
        mctx.fillStyle = "#e8a878";
        mctx.fillRect(p.x * scale - 3, p.y * scale - 3, 6, 6);
      }
    }

    // Player live marker
    mctx.fillStyle = "#49d9ed";
    mctx.beginPath();
    mctx.arc(player.x * scale, player.y * scale, 5.5, 0, Math.PI * 2);
    mctx.fill();
    mctx.strokeStyle = "#ffffff";
    mctx.lineWidth = 1.5;
    mctx.stroke();

    const legend = document.createElement("div");
    legend.className = "map-legend";
    legend.innerHTML = `
      <span><i style="background:#49d9ed"></i> Bạn</span>
      <span><i style="background:#a8f0bd"></i> NPC</span>
      <span><i style="background:#f2cd6d"></i> Rương</span>
      <span><i style="background:#3fa6ba"></i> Nước nông/bơi</span>
      <span><i style="background:#13415c"></i> Nước sâu (Cần cầu)</span>
    `;

    container.appendChild(mapCanvas);
    container.appendChild(legend);
    modalBodyEl.innerHTML = "";
    modalBodyEl.appendChild(container);
  }

  function openPanel(name) {
    if (dialogueOpen) closeDialogue();
    if (activePanel === name) {
      closePanel();
      return;
    }
    activePanel = name;
    if (name === "inventory") renderInventory();
    else if (name === "map") renderMap();
    else if (name === "quest") renderQuests();
    modalEl.classList.add("show");
  }

  function closePanel() {
    activePanel = null;
    modalEl.classList.remove("show");
  }

  function refreshQuestTracker() {
    if (!questTrackerEl) return;
    const def = gameState.getActiveQuestDef();
    const qState = gameState.state.quests[def.id];
    if (qState.status === "completed") {
      questTrackerEl.innerHTML = `
        <div class="qt-title">✨ Hoàn thành các nhiệm vụ chính</div>
        <div class="qt-line">Tự do khám phá 4 vùng đất!</div>
      `;
      return;
    }
    if (qState.status === "available") {
      questTrackerEl.innerHTML = `
        <div class="qt-title">🧭 Gợi ý mở đầu</div>
        <div class="qt-line">Đến gần <b>${def.giver}</b> và nhấn <b>E</b> để nhận nhiệm vụ</div>
      `;
      return;
    }
    const lines = def.requirements
      .map(req => {
        const cur = gameState.getRequirementProgress(req);
        return `<div class="qt-line">${req.label}: <b>${cur}/${req.target}</b></div>`;
      })
      .join("");
    const readyHint =
      qState.status === "ready"
        ? `<div class="qt-ready">→ Quay lại gặp <b>${def.giver}</b> để nhận thưởng!</div>`
        : "";
    questTrackerEl.innerHTML = `
      <div class="qt-title">📜 ${def.title}</div>
      ${lines}
      ${readyHint}
    `;
  }

  modalCloseBtn?.addEventListener("click", closePanel);
  modalEl?.addEventListener("click", e => {
    if (e.target === modalEl) closePanel();
  });

  refreshQuestTracker();

  return {
    isOverlayBlocking,
    isDialogueOpen: () => dialogueOpen,
    getActivePanel: () => activePanel,
    showToast,
    openDialogue,
    closeDialogue,
    triggerDialoguePrimary,
    openPanel,
    closePanel,
    refreshQuestTracker
  };
}
