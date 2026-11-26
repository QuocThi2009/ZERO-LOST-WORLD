export const INTERIORS = {
  village_home: {
    name: "Nhà của Mira",
    exit: { x: 400, y: 438 },
    spawn: { x: 400, y: 390 }
  },
  village_guest_room: {
    name: "Nhà khách Azure",
    exit: { x: 400, y: 438 },
    spawn: { x: 400, y: 390 }
  }
};

export function drawInterior(ctx, scene) {
  ctx.fillStyle = "#263d38";
  ctx.fillRect(0, 0, 800, 500);
  ctx.fillStyle = "#9a805d";
  ctx.fillRect(28, 34, 744, 438);
  ctx.fillStyle = "#b08f66";
  for (let y = 44; y < 465; y += 48) {
    ctx.fillRect(35, y, 730, 2);
    for (let x = (y % 2 ? 35 : 75); x < 765; x += 82) ctx.fillRect(x, y, 2, 48);
  }
  ctx.fillStyle = "#3b2924";
  ctx.fillRect(0, 0, 800, 36);
  ctx.fillRect(0, 36, 28, 436);
  ctx.fillRect(772, 36, 28, 436);
  ctx.fillStyle = "#d4ba8c";
  ctx.fillRect(34, 38, 732, 7);
  // Loom, shelves and a rug give the room usable landmarks.
  ctx.fillStyle = "#5b392b";
  ctx.fillRect(105, 116, 180, 20);
  ctx.fillRect(112, 136, 12, 86);
  ctx.fillRect(266, 136, 12, 86);
  ctx.fillStyle = "#8e6040";
  ctx.fillRect(122, 91, 145, 25);
  ctx.fillStyle = "#c38b53";
  ctx.fillRect(143, 96, 20, 14);
  ctx.fillRect(178, 96, 20, 14);
  ctx.fillRect(213, 96, 20, 14);
  ctx.fillStyle = "#694b50";
  ctx.fillRect(315, 258, 170, 116);
  ctx.fillStyle = "#9b6f50";
  ctx.fillRect(358, 218, 84, 60);
  ctx.fillStyle = "#d0a15d";
  ctx.fillRect(388, 224, 24, 8);
  // Open doorway with a clear exit point.
  ctx.fillStyle = "#201b1b";
  ctx.fillRect(358, 421, 84, 51);
  ctx.fillStyle = "#53c7b7";
  ctx.fillRect(398, 452, 5, 5);
  ctx.fillStyle = "#e7f4e7";
  ctx.font = "600 13px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(scene?.name || "Nhà trong làng", 400, 72);
  ctx.font = "11px system-ui, sans-serif";
  ctx.fillStyle = "rgba(8, 20, 24, .8)";
  ctx.fillRect(285, 474, 230, 20);
  ctx.fillStyle = "#bcebd8";
  ctx.fillText("E / NÚT TƯƠNG TÁC · RỜI NHÀ", 400, 488);
}
