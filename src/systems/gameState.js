import { ITEMS, QUEST_DEFS } from "../data/worldContent.js";
import { WORLD } from "../world/regions.js";

const EXPLORE_CELL = 120;
const EXPLORE_COLS = Math.ceil(WORLD.width / EXPLORE_CELL);
const EXPLORE_ROWS = Math.ceil(WORLD.height / EXPLORE_CELL);
const WILDLIFE_SPECIES = new Set(["rabbit", "deer", "squirrel", "duck", "butterfly", "turtle", "frog", "songbird"]);

export function createGameState() {
  const state = {
    inventory: Object.create(null),
    quests: Object.fromEntries(QUEST_DEFS.map(quest => [quest.id, { status: "available" }])),
    activeQuestId: "q1_awakening",
    openedChests: new Set(),
    collectedNodes: new Set(),
    readTablets: new Set(),
    observedWildlife: new Set(),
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

  function removeItem(itemId, amount = 1) {
    if (!ITEMS[itemId] || !Number.isInteger(amount) || amount <= 0 || getItemCount(itemId) < amount) return false;
    const remaining = getItemCount(itemId) - amount;
    if (remaining > 0) state.inventory[itemId] = remaining;
    else delete state.inventory[itemId];
    syncQuestReadiness();
    return true;
  }

  function hasItem(itemId, amount = 1) {
    return getItemCount(itemId) >= amount;
  }

  function observeWildlife(species) {
    if (!WILDLIFE_SPECIES.has(species) || state.observedWildlife.has(species)) return false;
    state.observedWildlife.add(species);
    syncQuestReadiness();
    return true;
  }

  function getRequirementProgress(req) {
    if (req.type === "item") {
      return Math.min(req.target, getItemCount(req.itemId));
    }
    if (req.type === "tablet") {
      return Math.min(req.target, state.readTablets.size);
    }
    if (req.type === "tablets") {
      const count = req.tabletIds?.reduce((total, id) => total + Number(state.readTablets.has(id)), 0) || 0;
      return Math.min(req.target, count);
    }
    if (req.type === "regions") {
      const count = req.regionIds?.reduce((total, id) => total + Number(state.discoveredRegions.has(id)), 0) || 0;
      return Math.min(req.target, count);
    }
    if (req.type === "wildlife") return Math.min(req.target, state.observedWildlife.size);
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
      } else if (q.status === "ready" && !isQuestCompleteReady(def.id)) {
        q.status = "active";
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
    const discoveredNewRegion = !state.discoveredRegions.has(regionId);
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
    if (discoveredNewRegion) syncQuestReadiness();
  }

  function getActiveQuestDef() {
    return QUEST_DEFS.find(q => q.id === state.activeQuestId) || QUEST_DEFS[0];
  }

  function serialize() {
    return {
      inventory: { ...state.inventory },
      quests: Object.fromEntries(Object.entries(state.quests).map(([id, quest]) => [id, { ...quest }])),
      activeQuestId: state.activeQuestId,
      openedChests: [...state.openedChests],
      collectedNodes: [...state.collectedNodes],
      readTablets: [...state.readTablets],
      observedWildlife: [...state.observedWildlife],
      discoveredRegions: [...state.discoveredRegions],
      exploredGrid: Array.from(state.exploredGrid)
    };
  }

  function restore(snapshot) {
    if (!snapshot || typeof snapshot !== "object") return false;
    for (const key of Object.keys(state.inventory)) delete state.inventory[key];
    for (const [id, count] of Object.entries(snapshot.inventory || {})) {
      if (ITEMS[id] && Number.isFinite(count) && count > 0) state.inventory[id] = Math.floor(count);
    }
    for (const def of QUEST_DEFS) {
      const saved = snapshot.quests?.[def.id]?.status;
      state.quests[def.id].status = ["available", "active", "ready", "completed"].includes(saved) ? saved : "available";
    }
    const active = snapshot.activeQuestId;
    state.activeQuestId = state.quests[active] ? active : QUEST_DEFS.find(q => state.quests[q.id].status !== "completed")?.id || QUEST_DEFS[0].id;
    const restoreSet = (target, values) => {
      target.clear();
      if (Array.isArray(values)) for (const value of values) if (typeof value === "string") target.add(value);
    };
    restoreSet(state.openedChests, snapshot.openedChests);
    restoreSet(state.collectedNodes, snapshot.collectedNodes);
    restoreSet(state.readTablets, snapshot.readTablets);
    restoreSet(state.observedWildlife, snapshot.observedWildlife?.filter(species => WILDLIFE_SPECIES.has(species)));
    restoreSet(state.discoveredRegions, snapshot.discoveredRegions);
    state.discoveredRegions.add("lost-forest");
    state.exploredGrid.fill(0);
    if (Array.isArray(snapshot.exploredGrid)) {
      for (let i = 0; i < Math.min(snapshot.exploredGrid.length, state.exploredGrid.length); i++) {
        state.exploredGrid[i] = snapshot.exploredGrid[i] ? 1 : 0;
      }
    }
    syncQuestReadiness();
    return true;
  }

  function reset() {
    for (const key of Object.keys(state.inventory)) delete state.inventory[key];
    for (const def of QUEST_DEFS) state.quests[def.id] = { status: "available" };
    state.activeQuestId = QUEST_DEFS[0].id;
    state.openedChests.clear(); state.collectedNodes.clear(); state.readTablets.clear(); state.observedWildlife.clear();
    state.discoveredRegions.clear(); state.discoveredRegions.add("lost-forest");
    state.exploredGrid.fill(0);
  }

  return {
    state,
    getItemCount,
    addItem,
    removeItem,
    hasItem,
    observeWildlife,
    getRequirementProgress,
    isQuestCompleteReady,
    syncQuestReadiness,
    startQuest,
    completeQuest,
    markExplored,
    getActiveQuestDef,
    serialize,
    restore,
    reset
  };
}
