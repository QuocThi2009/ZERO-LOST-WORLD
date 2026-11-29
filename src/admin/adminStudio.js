const GROUPS = [
  { title: "A · Người chơi", buttons: [["player.speed_up", "Tăng tốc"], ["player.speed_down", "Giảm tốc"], ["player.invincible", "Bất tử (game chưa có chiến đấu)", true], ["player.heal", "Hồi máu / năng lượng (chưa có trong game)", true], ["player.teleport", "Dịch chuyển tới tọa độ"], ["player.spawn", "Về điểm ban đầu"]] },
  { title: "B · Túi đồ", buttons: [["inventory.add", "Thêm vật phẩm"], ["inventory.remove", "Xóa vật phẩm"], ["inventory.unlock", "Mở khóa toàn bộ vật phẩm"], ["inventory.money", "Thêm tiền (game chưa có tiền tệ)", true]] },
  { title: "C · Thế giới", buttons: [["world.time", "Đặt thời gian trong ngày"], ["world.time_rate", "Đặt tốc độ thời gian"], ["world.region", "Dịch chuyển đến biome"], ["world.unlock", "Mở khóa biome đã chọn"], ["world.effects", "Bật / tắt hiệu ứng môi trường"]] },
  { title: "D · Nhiệm vụ", buttons: [["quest.complete", "Hoàn thành nhiệm vụ"], ["quest.unlock", "Mở khóa nhiệm vụ"], ["quest.reset", "Đặt lại nhiệm vụ"]] },
  { title: "E · Gỡ lỗi", buttons: [["debug.enabled", "Bật / tắt thông tin debug"], ["debug.collision", "Bật / tắt vùng collision"], ["debug.objects", "Theo dõi NPC / object"], ["debug.fps", "Bật / tắt FPS"]] }
];

export function createAdminStudio({ onApply, items, quests, regions, onPause, onResume }) {
  const gate = document.getElementById("adminGate");
  const status = document.getElementById("adminGateStatus");
  const form = document.getElementById("adminLoginForm");
  const password = document.getElementById("adminPassword");
  const passwordToggle = document.getElementById("adminPasswordToggle");
  const loginButton = document.getElementById("adminLoginButton");
  const studio = document.getElementById("adminStudio");
  const studioStatus = document.getElementById("adminStudioStatus");
  const tools = document.getElementById("adminTools");
  if (!gate || !studio || !form || !tools) return { isAuthenticated: () => false };

  let configured = false;
  let authenticated = false;
  let busy = false;
  let resumeAfterAdmin = false;

  const addField = (parent, labelText, id, control) => {
    const label = document.createElement("label");
    label.htmlFor = id; label.textContent = labelText;
    control.id = id; parent.append(label, control);
    return control;
  };
  const makeSelect = (id, label, entries) => {
    const select = document.createElement("select");
    for (const [value, text] of entries) {
      const option = document.createElement("option"); option.value = value; option.textContent = text; select.appendChild(option);
    }
    return addField(fields, label, id, select);
  };

  const fields = document.createElement("div"); fields.className = "admin-fields";
  const itemSelect = makeSelect("adminItem", "Vật phẩm", Object.values(items).map(item => [item.id, `${item.name} (${item.id})`]));
  const quantity = document.createElement("input"); quantity.type = "number"; quantity.min = "1"; quantity.max = "999"; quantity.value = "1";
  addField(fields, "Số lượng", "adminQuantity", quantity);
  const x = document.createElement("input"); x.type = "number"; x.step = "1"; x.value = "1180";
  addField(fields, "Tọa độ X", "adminX", x);
  const y = document.createElement("input"); y.type = "number"; y.step = "1"; y.value = "880";
  addField(fields, "Tọa độ Y", "adminY", y);
  const time = document.createElement("input"); time.type = "number"; time.min = "0"; time.max = "17999"; time.value = "6000";
  addField(fields, "Thời gian (0–17999)", "adminTime", time);
  const timeRate = document.createElement("input"); timeRate.type = "number"; timeRate.min = "0"; timeRate.max = "8"; timeRate.step = "0.25"; timeRate.value = "1";
  addField(fields, "Tốc độ thời gian", "adminTimeRate", timeRate);
  const regionSelect = makeSelect("adminRegion", "Biome", regions.map(region => [region.id, region.name]));
  const questSelect = makeSelect("adminQuest", "Nhiệm vụ", quests.map(quest => [quest.id, quest.title]));

  for (const group of GROUPS) {
    const section = document.createElement("section"); section.className = "admin-tool-group";
    const heading = document.createElement("h3"); heading.textContent = group.title; section.appendChild(heading);
    const actions = document.createElement("div"); actions.className = "admin-tool-actions";
    for (const [action, label, unsupported] of group.buttons) {
      const button = document.createElement("button"); button.type = "button"; button.dataset.action = action; button.textContent = label;
      if (unsupported) { button.disabled = true; button.title = "Tính năng này chưa tồn tại trong gameplay hiện tại."; }
      actions.appendChild(button);
    }
    section.appendChild(actions); tools.appendChild(section);
  }
  tools.prepend(fields);

  function setGate(show) {
    gate.classList.toggle("show", show);
    gate.setAttribute("aria-hidden", String(!show));
    if (!show) {
      password.value = ""; password.type = "password";
      if (passwordToggle) { passwordToggle.textContent = "Hiện"; passwordToggle.setAttribute("aria-label", "Hiện mật khẩu"); }
      if (!authenticated && resumeAfterAdmin) { resumeAfterAdmin = false; onResume?.(); }
    }
  }
  function setStudio(show) {
    studio.classList.toggle("show", show);
    studio.setAttribute("aria-hidden", String(!show));
  }
  function endpoint(path) { return new URL(`./api/admin/${path}`, document.baseURI); }
  async function readJson(response) {
    try { return await response.json(); } catch { return null; }
  }
  async function openGate() {
    if (!resumeAfterAdmin) resumeAfterAdmin = onPause?.() === true;
    if (authenticated) { setStudio(true); return; }
    setGate(true); status.textContent = "Đang kiểm tra dịch vụ xác thực máy chủ…";
    password.disabled = true; loginButton.disabled = true;
    try {
      const response = await fetch(endpoint("status"), { credentials: "same-origin", cache: "no-store" });
      const data = await readJson(response);
      configured = Boolean(response.ok && data?.authConfigured === true);
      if (!configured) {
        status.textContent = "ZERO ADMIN STUDIO chưa được cấu hình backend xác thực. Mật khẩu không được gửi hoặc lưu trong trình duyệt.";
        return;
      }
      status.textContent = "Nhập mật khẩu quản trị. Máy chủ sẽ xác thực và tạo cookie phiên bảo mật.";
      password.disabled = false; loginButton.disabled = false; password.focus();
    } catch {
      configured = false;
      status.textContent = "Không kết nối được backend xác thực. Studio bị khóa an toàn.";
    }
  }
  document.addEventListener("keydown", event => {
    if (event.altKey && event.shiftKey && event.key.toLowerCase() === "a") { event.preventDefault(); event.stopPropagation(); openGate(); }
    if (event.key === "Escape" && gate.classList.contains("show")) setGate(false);
  });
  document.getElementById("adminGateClose")?.addEventListener("click", () => setGate(false));
  document.getElementById("adminStudioClose")?.addEventListener("click", () => {
    setStudio(false); if (resumeAfterAdmin) { resumeAfterAdmin = false; onResume?.(); }
  });
  passwordToggle?.addEventListener("click", () => {
    const reveal = password.type === "password"; password.type = reveal ? "text" : "password";
    passwordToggle.textContent = reveal ? "Ẩn" : "Hiện"; passwordToggle.setAttribute("aria-label", reveal ? "Ẩn mật khẩu" : "Hiện mật khẩu");
  });
  form.addEventListener("submit", async event => {
    event.preventDefault(); if (busy || !configured || !password.value) return;
    busy = true; loginButton.disabled = true; status.textContent = "Đang xác thực…";
    try {
      const response = await fetch(endpoint("session"), { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: password.value }) });
      const data = await readJson(response);
      if (!response.ok || data?.authenticated !== true) throw new Error(data?.message || "Mật khẩu không đúng hoặc phiên bị từ chối.");
      authenticated = true; setGate(false); setStudio(true); studioStatus.textContent = "Đã xác thực với máy chủ. Mỗi thao tác tiếp tục được máy chủ kiểm tra quyền.";
    } catch (error) {
      status.textContent = responseMessage(error); password.select();
    } finally { busy = false; loginButton.disabled = !configured; }
  });

  async function execute(action) {
    if (!authenticated || busy) return;
    const payload = {
      itemId: itemSelect.value,
      amount: Math.max(1, Math.min(999, Math.floor(Number(quantity.value) || 1))),
      x: Number(x.value), y: Number(y.value),
      time: Math.max(0, Math.min(17999, Number(time.value) || 0)),
      rate: Math.max(0, Math.min(8, Number(timeRate.value) || 0)),
      regionId: regionSelect.value, questId: questSelect.value
    };
    if (["player.teleport", "inventory.remove", "inventory.unlock", "quest.reset"].includes(action) && !window.confirm("Xác nhận thao tác quản trị này?") ) return;
    busy = true; studioStatus.textContent = "Đang gửi lệnh để máy chủ kiểm tra quyền…";
    try {
      const response = await fetch(endpoint("command"), { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, payload }) });
      const data = await readJson(response);
      if (!response.ok || data?.authorized !== true || data?.approved !== true) throw new Error(data?.message || "Máy chủ chưa phê duyệt thao tác.");
      const result = onApply(action, payload);
      studioStatus.textContent = result || "Đã áp dụng lệnh quản trị.";
    } catch (error) { studioStatus.textContent = responseMessage(error); }
    finally { busy = false; }
  }
  tools.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");
    if (button && !button.disabled) execute(button.dataset.action);
  });
  document.getElementById("adminLogout")?.addEventListener("click", async () => {
    try { await fetch(endpoint("session"), { method: "DELETE", credentials: "same-origin", cache: "no-store" }); }
    finally { authenticated = false; setStudio(false); studioStatus.textContent = "Đã đăng xuất."; if (resumeAfterAdmin) { resumeAfterAdmin = false; onResume?.(); } }
  });
  return { isAuthenticated: () => authenticated };
}

function responseMessage(error) {
  return error instanceof TypeError ? "Backend chưa sẵn sàng hoặc không kết nối được. Studio bị khóa an toàn." : error.message;
}
