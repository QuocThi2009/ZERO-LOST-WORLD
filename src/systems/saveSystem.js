const SAVE_KEY = "zero-lost-world.save.v3";
const SETTINGS_KEY = "zero-lost-world.settings.v1";

export function createSaveSystem() {
  function readSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const save = JSON.parse(raw);
      if (save?.version !== 3 || !save.player || !save.gameState) return null;
      if (!Number.isFinite(save.player.x) || !Number.isFinite(save.player.y)) return null;
      return save;
    } catch {
      return null;
    }
  }

  return {
    read: readSave,
    hasSave: () => Boolean(readSave()),
    hasStoredSave() {
      try { return localStorage.getItem(SAVE_KEY) !== null; } catch { return false; }
    },
    write(save) {
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify({ ...save, version: 3, savedAt: Date.now() }));
        return true;
      } catch {
        return false;
      }
    },
    clear() {
      try { localStorage.removeItem(SAVE_KEY); return true; } catch { return false; }
    },
    readSettings() {
      try { return JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}"); } catch { return {}; }
    },
    writeSettings(settings) {
      try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); return true; } catch { return false; }
    }
  };
}
