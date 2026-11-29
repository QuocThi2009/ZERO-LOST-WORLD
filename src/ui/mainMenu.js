export function createMainMenu({ saveSystem, audio, mobile, onStart, onContinue, onPause, onResume }) {
  const root = document.getElementById("mainMenu");
  const continueBtn = document.getElementById("menuContinue");
  const settings = document.getElementById("menuSettings");
  const status = document.getElementById("menuStatus");
  const genderButtons = [...document.querySelectorAll("[data-character]")];
  let selectedCharacter = "female";
  let hasSession = false;

  const refresh = () => { continueBtn.disabled = !saveSystem.hasSave(); };
  function chooseCharacter(value) {
    selectedCharacter = value;
    for (const button of genderButtons) button.classList.toggle("selected", button.dataset.character === value);
  }
  function open() {
    root.classList.add("show");
    document.body.classList.add("menu-open");
    root.setAttribute("aria-hidden", "false");
    refresh();
  }
  function close() {
    root.classList.remove("show");
    document.body.classList.remove("menu-open");
    root.setAttribute("aria-hidden", "true");
  }
  function beginNew() {
    if (saveSystem.hasStoredSave() && !window.confirm("Bắt đầu game mới sẽ thay dữ liệu lưu hiện tại khi game tự lưu. Bạn muốn tiếp tục?")) return;
    status.textContent = "";
    onStart(selectedCharacter, true);
    hasSession = true;
    close();
  }

  for (const button of genderButtons) button.addEventListener("click", () => chooseCharacter(button.dataset.character));
  document.getElementById("menuPlay")?.addEventListener("click", () => {
    if (hasSession) { onResume?.(); close(); return; }
    beginNew();
  });
  document.getElementById("menuNewGame")?.addEventListener("click", beginNew);
  continueBtn?.addEventListener("click", () => {
    const save = saveSystem.read();
    if (!save) { refresh(); status.textContent = "Chưa có dữ liệu lưu hợp lệ."; return; }
    if (onContinue(save)) { hasSession = true; chooseCharacter(save.player.gender || "female"); close(); }
    else status.textContent = "Không thể tải dữ liệu lưu này.";
  });
  document.getElementById("menuSettingsBtn")?.addEventListener("click", () => settings.classList.toggle("show"));
  document.getElementById("settingsClose")?.addEventListener("click", () => settings.classList.remove("show"));
  const volume = document.getElementById("menuVolume");
  const mute = document.getElementById("menuMute");
  const touch = document.getElementById("menuTouch");
  const coordinates = document.getElementById("menuCoordinates");
  const coordinatesHud = document.getElementById("secondaryHud");
  const savedSettings = saveSystem.readSettings();
  const settingsState = { ...savedSettings };
  const persistSettings = patch => {
    Object.assign(settingsState, patch);
    saveSystem.writeSettings(settingsState);
  };
  if (savedSettings.volume != null) { volume.value = String(savedSettings.volume); audio.setVolume(savedSettings.volume); }
  if (savedSettings.muted != null) audio.setMuted(savedSettings.muted);
  if (savedSettings.touch != null) mobile.setEnabled(savedSettings.touch);
  mute.checked = audio.isMuted();
  touch.checked = mobile.isEnabled();
  coordinates.checked = savedSettings.showOptionalHud !== false && savedSettings.showCoordinates !== false;
  coordinatesHud.hidden = !coordinates.checked;
  volume?.addEventListener("input", () => {
    audio.unlock(); audio.setVolume(volume.value); mute.checked = audio.isMuted();
    persistSettings({ volume: Number(volume.value), muted: audio.isMuted(), touch: touch.checked });
  });
  mute?.addEventListener("change", () => {
    audio.setMuted(mute.checked);
    persistSettings({ volume: Number(volume.value), muted: mute.checked, touch: touch.checked });
  });
  touch?.addEventListener("change", () => {
    mobile.setEnabled(touch.checked);
    persistSettings({ volume: Number(volume.value), muted: mute.checked, touch: touch.checked });
  });
  coordinates?.addEventListener("change", () => {
    coordinatesHud.hidden = !coordinates.checked;
    persistSettings({ showOptionalHud: coordinates.checked, showCoordinates: coordinates.checked });
  });
  document.getElementById("btnMenu")?.addEventListener("click", () => { onPause(); open(); });
  document.body.classList.toggle("menu-open", root.classList.contains("show"));
  chooseCharacter(selectedCharacter);
  refresh();
  return {
    open, close, refresh,
    openSettings() { onPause?.(); open(); settings.classList.add("show"); },
    setHasSession(value) { hasSession = Boolean(value); },
    selectedCharacter: () => selectedCharacter,
    showStatus(message) { status.textContent = message; }
  };
}
