import { ITEMS, QUEST_DEFS } from "../data/worldContent.js";
import { WORLD } from "../world/regions.js";

const EXPLORE_CELL = 120;
const EXPLORE_COLS = Math.ceil(WORLD.width / EXPLORE_CELL);
const EXPLORE_ROWS = Math.ceil(WORLD.height / EXPLORE_CELL);

export function createGameState() {
  const state = {
    inventory: Object.create(null),
    quests: {
      q1_awakening: { status: "available" },
      q2_ruins: { status: "available" }
    },
    activeQuestId: "q1_awakening",
    openedChests: new Set(),
    collectedNodes: new Set(),
    readTablets: new Set(),
    discoveredRegions: new Set(["lost-forest"]),
    exploredGrid: new Uint8Array(EXPLORE_COLS * EXPLORE_ROWS),
    exploreCellSize: EXPLORE_CELL,
    exploreCols: EXPLORE_COLS,
    exploreRows: EXPLORE_ROWS
  };

  function getItemCount(itemId) {
    return state.inventory[itemId] || 0;
  }

  function addItem(itemId, amount = 1) {
    if (!ITEMS[itemId]) return;
    state.inventory[itemId] = (state.inventory[itemId] || 0) + amount;
    syncQuestReadiness();
  }

  function hasItem(itemId, amount = 1) {
    return getItemCount(itemId) >= amount;
  }

  function getRequirementProgress(req) {
    if (req.type === "item") {
      return Math.min(req.target, getItemCount(req.itemId));
    }
    if (req.type === "tablet") {
      return Math.min(req.target, state.readTablets.size);
    }
    return 0;
  }

  function isQuestCompleteReady(questId) {
    const qState = state.quests[questId];
    if (!qState || qState.status === "completed") return false;
    const def = QUEST_DEFS.find(q => q.id === questId);
    if (!def) return false;
    return def.requirements.every(req => getRequirementProgress(req) >= req.target);
  }

  function syncQuestReadiness() {
    for (let i = 0; i < QUEST_DEFS.length; i++) {
      const def = QUEST_DEFS[i];
      const q = state.quests[def.id];
      if (q.status === "active" && isQuestCompleteReady(def.id)) {
        q.status = "ready";
      }
    }
  }

  function startQuest(questId) {
    const q = state.quests[questId];
    if (!q || q.status !== "available") return false;
    q.status = isQuestCompleteReady(questId) ? "ready" : "active";
    state.activeQuestId = questId;
    return true;
  }

  function completeQuest(questId, player) {
    const def = QUEST_DEFS.find(q => q.id === questId);
    const q = state.quests[questId];
    if (!def || !q || q.status === "completed") return [];
    if (!isQuestCompleteReady(questId)) return [];

    q.status = "completed";
    for (let i = 0; i < def.rewards.length; i++) {
      addItem(def.rewards[i], 1);
    }

    // Apply real gameplay bonuses to player
    if (hasItem("explorer_emblem")) {
      player.speedMultiplier = 1.28;
    } else if (hasItem("wind_charm")) {
      player.speedMultiplier = 1.18;
    }

    // Focus next incomplete quest automatically
    const next = QUEST_DEFS.find(d => state.quests[d.id].status !== "completed");
    if (next) state.activeQuestId = next.id;
    return def.rewards;
  }

  function markExplored(x, y, regionId) {
    state.discoveredRegions.add(regionId);
    const cx = Math.floor(x / EXPLORE_CELL);
    const cy = Math.floor(y / EXPLORE_CELL);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (nx >= 0 && nx < EXPLORE_COLS && ny >= 0 && ny < EXPLORE_ROWS) {
          state.exploredGrid[ny * EXPLORE_COLS + nx] = 1;
        }
      }
    }
  }

  function getActiveQuestDef() {
    return QUEST_DEFS.find(q => q.id === state.activeQuestId) || QUEST_DEFS[0];
  }

  return {
    state,
    getItemCount,
    addItem,
    hasItem,
    getRequirementProgress,
    isQuestCompleteReady,
    syncQuestReadiness,
    startQuest,
    completeQuest,
    markExplored,
    getActiveQuestDef
  };
}
