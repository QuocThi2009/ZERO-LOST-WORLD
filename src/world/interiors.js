export const INTERIORS = {
  village_home: { name: "Nhà của Mira", style: "cottage", exit: { x: 400, y: 438 }, spawn: { x: 400, y: 390 } },
  village_guest_room: { name: "Nhà khách Suối Ngọc", style: "guest", exit: { x: 400, y: 438 }, spawn: { x: 400, y: 390 } },
  village_stone_home: { name: "Nhà đá ven làng", style: "stone", exit: { x: 400, y: 438 }, spawn: { x: 400, y: 390 } },
  village_shop: { name: "Tiệm tạp hóa", style: "shop", exit: { x: 400, y: 438 }, spawn: { x: 400, y: 390 } },
  village_tall_home: { name: "Nhà hai tầng", style: "tall", exit: { x: 400, y: 438 }, spawn: { x: 400, y: 390 } },
  village_riverside_home: { name: "Nhà ven sông", style: "riverside", exit: { x: 400, y: 438 }, spawn: { x: 400, y: 390 } },
  valley_riverside_home: { name: "Nhà bên suối bạc", style: "riverside", exit: { x: 400, y: 438 }, spawn: { x: 400, y: 390 } },
  valley_stone_home: { name: "Nhà đá Thung Lũng Thì Thầm", style: "stone", exit: { x: 400, y: 438 }, spawn: { x: 400, y: 390 } },
  valley_shop: { name: "Quầy hàng thung lũng", style: "shop", exit: { x: 400, y: 438 }, spawn: { x: 400, y: 390 } },
  valley_cave: { name: "Hang vọng âm", style: "cave", exit: { x: 400, y: 438 }, spawn: { x: 400, y: 390 } },
  valley_hall: { name: "Nhà hội đồng thung lũng", style: "stone", exit: { x: 400, y: 438 }, spawn: { x: 400, y: 390 } },
  valley_cafe: { name: "Quán ven suối", style: "shop", exit: { x: 400, y: 438 }, spawn: { x: 400, y: 390 } },
  valley_warehouse: { name: "Nhà kho Thung Lũng Thì Thầm", style: "riverside", exit: { x: 400, y: 438 }, spawn: { x: 400, y: 390 } },
  valley_rest_stop: { name: "Trạm nghỉ bên đường", style: "cottage", exit: { x: 400, y: 438 }, spawn: { x: 400, y: 390 } },
  abandoned_home: { name: "Nhà của xóm cũ", style: "abandoned", exit: { x: 400, y: 438 }, spawn: { x: 400, y: 390 } },
  abandoned_storehouse: { name: "Kho lương bỏ hoang", style: "abandoned", exit: { x: 400, y: 438 }, spawn: { x: 400, y: 390 } },
  ridge_hollow: { name: "Hõm Đá Mạch Gió", style: "cave", exit: { x: 400, y: 438 }, spawn: { x: 400, y: 390 } }
};

const FURNITURE = [
  { x: 180, y: 171, halfW: 78, halfH: 43, target: { x: 180, y: 220, kind: "bed", label: "Nghỉ đến buổi sáng" } },
  { x: 410, y: 205, halfW: 76, halfH: 40, target: { x: 410, y: 254, kind: "table", label: "Đọc ghi chú" } },
  { x: 615, y: 136, halfW: 51, halfH: 37, target: { x: 615, y: 184, kind: "shelf", label: "Tra cứu kệ sách" } },
  { x: 564, y: 329, halfW: 45, halfH: 35, target: { x: 564, y: 373, kind: "hearth", label: "Xem bếp lửa" } },
  { x: 290, y: 315, halfW: 34, halfH: 26, target: { x: 290, y: 352, kind: "chest", label: "Kiểm tra rương đồ" } }
];
const SHOP_FURNITURE = [...FURNITURE, { x: 710, y: 295, halfW: 50, halfH: 30 }];
const CAVE_FURNITURE = [{ x: 600, y: 225, halfW: 42, halfH: 26, target: { x: 600, y: 264, kind: "caveChest", label: "Mở rương trong hang" } }];
const ABANDONED_FURNITURE = [
  { x: 410, y: 205, halfW: 76, halfH: 40, target: { x: 410, y: 254, kind: "table", label: "Đọc trang nhật ký" } },
  { x: 290, y: 315, halfW: 34, halfH: 26, target: { x: 290, y: 352, kind: "chest", label: "Xem chiếc rương cũ" } }
];

export function getInteriorFurniture(style) {
  return style === "shop" ? SHOP_FURNITURE : style === "cave" ? CAVE_FURNITURE : style === "abandoned" ? ABANDONED_FURNITURE : FURNITURE;
}

export function getInteriorTarget(x, y, maxDistance = 62, style) {
  let best = null;
  let bestDistance = maxDistance;
  const exitDistance = Math.hypot(x - 400, y - 438);
  if (exitDistance <= 42) { best = { x: 400, y: 438, interact: { kind: "exit", label: "Trở ra làng" } }; bestDistance = exitDistance; }
  const furnitureSet = style === "cave" ? CAVE_FURNITURE : style === "abandoned" ? ABANDONED_FURNITURE : FURNITURE;
  for (const furniture of furnitureSet) {
    const target = furniture.target;
    const distance = Math.hypot(x - target.x, y - target.y);
    if (distance < bestDistance) { best = { x: target.x, y: target.y, interact: target }; bestDistance = distance; }
  }
  if (style === "shop") {
    const cashier = { x: 710, y: 342, kind: "shop", label: "Đổi 2 quả mọng lấy 1 tinh thể lam" };
    const distance = Math.hypot(x - cashier.x, y - cashier.y);
    if (distance < bestDistance) best = { x: cashier.x, y: cashier.y, interact: cashier };
  }
  return best;
}

export function drawInterior(ctx, scene) {
  const palette = {
    cottage: { wall: "#b98959", floor: "#bd9866", trim: "#714b35", rug: "#b86a54", window: "#9cd9d0" },
    guest: { wall: "#bd9a70", floor: "#c9ad7d", trim: "#76563b", rug: "#688f83", window: "#a5e3df" },
    stone: { wall: "#9c9d88", floor: "#adad94", trim: "#626956", rug: "#a87757", window: "#95cfce" },
    shop: { wall: "#dbb976", floor: "#c89a5b", trim: "#83553c", rug: "#ad6652", window: "#9bd7c9" },
    tall: { wall: "#c3a47d", floor: "#bb9564", trim: "#664b3c", rug: "#7d698f", window: "#a2dad8" },
    riverside: { wall: "#aed0bd", floor: "#bdac7b", trim: "#537263", rug: "#498d88", window: "#8ed9df" },
    cave: { wall: "#65766f", floor: "#465f5e", trim: "#273f45", rug: "#477f83", window: "#9cd9d0" },
    abandoned: { wall: "#8b846e", floor: "#988568", trim: "#625542", rug: "#817056", window: "#819f91" }
  }[scene?.style] || { wall: "#b98959", floor: "#bd9866", trim: "#714b35", rug: "#b86a54", window: "#9cd9d0" };

  ctx.fillStyle = "#628477"; ctx.fillRect(0, 0, 800, 500);
  // Warm plaster wall and plank floor.
  ctx.fillStyle = palette.wall; ctx.fillRect(24, 30, 752, 442);
  ctx.fillStyle = palette.floor; ctx.fillRect(30, 190, 740, 276);
  ctx.fillStyle = palette.trim;
  ctx.fillRect(0, 0, 800, 33); ctx.fillRect(0, 32, 24, 440); ctx.fillRect(776, 32, 24, 440);
  ctx.fillRect(24, 184, 752, 8);
  for (let y = 218; y < 466; y += 34) {
    ctx.fillStyle = "rgba(95,65,43,.22)"; ctx.fillRect(30, y, 740, 2);
    for (let x = ((y / 34) % 2) * 55 + 36; x < 770; x += 110) ctx.fillRect(x, y - 32, 2, 34);
  }
  // Window with a view of the village, framed by curtains.
  ctx.fillStyle = palette.trim; ctx.fillRect(330, 58, 142, 94);
  ctx.fillStyle = palette.window; ctx.fillRect(338, 66, 126, 78);
  ctx.fillStyle = "#d5f2d1"; ctx.fillRect(342, 70, 116, 30);
  ctx.fillStyle = "#79b985"; ctx.fillRect(342, 112, 116, 32);
  ctx.fillStyle = "#e9d2a3"; ctx.fillRect(398, 66, 5, 78); ctx.fillRect(338, 103, 126, 4);
  ctx.fillStyle = "#d17e68"; ctx.fillRect(326, 57, 9, 100); ctx.fillRect(467, 57, 9, 100);
  // Bed, quilt, pillow and soft cast shadow.
  ctx.fillStyle = "rgba(57,39,30,.22)"; ctx.fillRect(93, 166, 176, 76);
  ctx.fillStyle = palette.trim; ctx.fillRect(92, 128, 176, 94);
  ctx.fillStyle = "#eee2c5"; ctx.fillRect(99, 135, 162, 77);
  ctx.fillStyle = palette.rug; ctx.fillRect(108, 160, 144, 48);
  ctx.fillStyle = "#fbefd2"; ctx.fillRect(108, 137, 42, 20);
  ctx.fillStyle = "#edc978"; ctx.fillRect(108, 177, 144, 6);
  // Table, papers, mug and bench.
  ctx.fillStyle = "rgba(57,39,30,.2)"; ctx.fillRect(340, 247, 166, 66);
  ctx.fillStyle = palette.trim; ctx.fillRect(342, 202, 136, 18); ctx.fillRect(351, 220, 12, 54); ctx.fillRect(457, 220, 12, 54);
  ctx.fillStyle = "#d8b67c"; ctx.fillRect(370, 195, 66, 7);
  ctx.fillStyle = "#f3e5c5"; ctx.fillRect(386, 190, 26, 5); ctx.fillStyle = "#5a9b90"; ctx.fillRect(416, 189, 7, 9);
  ctx.fillStyle = palette.trim; ctx.fillRect(367, 276, 86, 10); ctx.fillRect(376, 286, 7, 16); ctx.fillRect(438, 286, 7, 16);
  // Bookcase with colored spines.
  ctx.fillStyle = palette.trim; ctx.fillRect(575, 91, 80, 94); ctx.fillRect(569, 88, 92, 8);
  ctx.fillStyle = "#c9a56d"; ctx.fillRect(581, 132, 68, 5); ctx.fillRect(581, 165, 68, 5);
  for (const [x, color, h] of [[585,"#bf7057",27],[596,"#75a78a",31],[609,"#e0c070",25],[620,"#758cae",30],[634,"#c27775",26]]) {
    ctx.fillStyle = color; ctx.fillRect(x, 103 + (31-h), 8, h);
  }
  // Hearth, kettle and small floating chimney glow.
  ctx.fillStyle = palette.trim; ctx.fillRect(532, 304, 66, 55); ctx.fillRect(524, 298, 82, 10);
  ctx.fillStyle = "#e5d3a8"; ctx.fillRect(540, 315, 50, 38); ctx.fillStyle = "#844d38"; ctx.fillRect(548, 322, 34, 26);
  ctx.fillStyle = "#f2a04b"; ctx.fillRect(559, 329, 12, 16); ctx.fillStyle = "#ffe18c"; ctx.fillRect(563, 333, 5, 10);
  // Storage chest and framed wall art.
  ctx.fillStyle = palette.trim; ctx.fillRect(263, 304, 55, 38); ctx.fillStyle = "#b5814f"; ctx.fillRect(267, 307, 47, 30);
  ctx.fillStyle = "#e4c875"; ctx.fillRect(284, 316, 8, 10);
  ctx.fillStyle = palette.trim; ctx.fillRect(70, 54, 54, 54); ctx.fillStyle = "#e2ca92"; ctx.fillRect(76, 60, 42, 42);
  ctx.fillStyle = "#80ae86"; ctx.fillRect(81, 84, 32, 12); ctx.fillStyle = "#6d9dac"; ctx.fillRect(81, 75, 32, 9);
  // A shop counter and wares distinguish the trading house.
  if (scene?.style === "shop") {
    ctx.fillStyle = "#80553a"; ctx.fillRect(663, 270, 96, 52); ctx.fillRect(657, 263, 108, 12);
    ctx.fillStyle = "#e2b95d"; ctx.fillRect(673, 250, 15, 13); ctx.fillStyle = "#7fb795"; ctx.fillRect(704, 247, 17, 16); ctx.fillStyle = "#cf7d6a"; ctx.fillRect(735, 253, 14, 10);
  }
  if (scene?.style === "cave") {
    ctx.fillStyle = "#263d42"; ctx.fillRect(24, 30, 752, 442);
    ctx.fillStyle = "#526661"; ctx.fillRect(24, 30, 752, 168);
    ctx.fillStyle = "#3d5353"; ctx.fillRect(24, 198, 752, 274);
    // Layered rock ledges, mineral seams and a warm cache light.
    ctx.fillStyle = "#31494a"; ctx.fillRect(24, 30, 90, 66); ctx.fillRect(686, 30, 90, 82);
    ctx.fillStyle = "#708076"; ctx.fillRect(94, 73, 80, 8); ctx.fillRect(634, 88, 120, 7);
    ctx.fillStyle = "#74b9aa"; ctx.fillRect(175, 110, 26, 4); ctx.fillRect(622, 132, 34, 4);
    ctx.fillStyle = "#91d6bf"; ctx.fillRect(187, 106, 5, 11); ctx.fillRect(637, 128, 5, 12);
    ctx.fillStyle = "rgba(141, 221, 190, .15)"; ctx.fillRect(151, 98, 66, 52); ctx.fillRect(600, 117, 72, 54);
    ctx.fillStyle = "#263e42"; ctx.fillRect(554, 194, 92, 62);
    ctx.fillStyle = "#887454"; ctx.fillRect(548, 218, 102, 40); ctx.fillRect(557, 207, 84, 13);
    ctx.fillStyle = "#d7b96f"; ctx.fillRect(592, 222, 18, 21); ctx.fillStyle = "#f3e2a0"; ctx.fillRect(598, 225, 7, 11);
    ctx.fillStyle = "#91b5a3"; ctx.fillRect(332, 310, 12, 4); ctx.fillRect(457, 338, 10, 4); ctx.fillRect(388, 286, 8, 3);
    ctx.fillStyle = "rgba(136,205,183,.12)"; ctx.fillRect(302, 245, 195, 125);
  }
  // Open doorway stays clear so the player can always leave.
  ctx.fillStyle = "#3b2924"; ctx.fillRect(358, 421, 84, 51); ctx.fillStyle = "#bd9a70"; ctx.fillRect(366, 426, 68, 46);
  ctx.fillStyle = "#edcd76"; ctx.fillRect(426, 450, 4, 4);
  ctx.fillStyle = "#fbf1d4"; ctx.font = "600 13px system-ui, sans-serif"; ctx.textAlign = "center";
  ctx.fillText(scene?.name || "Nhà trong làng", 400, 50);
}
