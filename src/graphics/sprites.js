function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  return { canvas: c, ctx };
}

function px(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function softShadow(ctx, cx, cy, rx, ry, alpha = 0.28) {
  ctx.fillStyle = `rgba(10, 22, 18, ${alpha})`;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function buildOakTree(variant) {
  const { canvas, ctx } = makeCanvas(64, 76);
  // Directional drop shadow
  softShadow(ctx, 34, 65, 21, 8, 0.28);

  // Trunk with bark shading
  px(ctx, 27, 46, 10, 20, "#463122");
  px(ctx, 29, 46, 5, 19, "#654731");
  px(ctx, 26, 63, 12, 3, "#362519");

  const dark = variant === 0 ? "#183e2b" : "#1c4731";
  const mid = variant === 0 ? "#286843" : "#2e754b";
  const lit = variant === 0 ? "#3f8d58" : "#499c62";
  const top = variant === 0 ? "#65b876" : "#74c583";

  // Layered canopy clusters (modern pixel art depth, no harsh black outlines)
  px(ctx, 10, 22, 44, 28, dark);
  px(ctx, 14, 14, 36, 32, dark);
  px(ctx, 18, 9, 28, 12, dark);

  px(ctx, 12, 20, 40, 23, mid);
  px(ctx, 16, 12, 32, 24, mid);
  px(ctx, 21, 8, 22, 10, mid);

  // Lit upper-left leaf clusters
  px(ctx, 14, 17, 22, 14, lit);
  px(ctx, 20, 10, 20, 14, lit);
  px(ctx, 34, 23, 15, 12, lit);

  // Crisp pixel leaf highlights
  px(ctx, 17, 15, 8, 5, top);
  px(ctx, 23, 11, 10, 4, top);
  px(ctx, 36, 23, 6, 4, top);
  px(ctx, 27, 29, 5, 3, top);

  return { canvas, anchorX: 32, anchorY: 63, w: 64, h: 76 };
}

function buildWillowTree() {
  const { canvas, ctx } = makeCanvas(64, 78);
  softShadow(ctx, 34, 67, 22, 8, 0.26);

  px(ctx, 27, 45, 10, 22, "#463529");
  px(ctx, 29, 45, 4, 21, "#674f3d");

  // Blue-green / teal foliage for Azure Riverbank
  px(ctx, 9, 18, 46, 28, "#174642");
  px(ctx, 14, 10, 36, 28, "#174642");
  px(ctx, 11, 16, 42, 22, "#246b61");
  px(ctx, 17, 10, 30, 20, "#246b61");
  px(ctx, 14, 14, 24, 14, "#358d7f");
  px(ctx, 20, 10, 18, 9, "#4cb19f");
  // Hanging vine tips
  px(ctx, 11, 38, 4, 12, "#1f5b53");
  px(ctx, 19, 40, 4, 11, "#246b61");
  px(ctx, 41, 39, 4, 12, "#1f5b53");
  px(ctx, 49, 37, 4, 10, "#174642");

  return { canvas, anchorX: 32, anchorY: 65, w: 64, h: 78 };
}

function buildPineTree(variant) {
  const { canvas, ctx } = makeCanvas(56, 84);
  softShadow(ctx, 30, 73, 18, 7, 0.28);

  px(ctx, 24, 54, 8, 19, "#3d2a20");
  px(ctx, 26, 54, 3, 18, "#593e2f");

  const dark = variant === 0 ? "#173b3a" : "#153437";
  const mid = variant === 0 ? "#245b56" : "#215152";
  const lit = variant === 0 ? "#367f75" : "#34726f";
  const top = "#59a89a";

  // 3-tier pine silhouette
  // Bottom tier
  px(ctx, 8, 44, 40, 14, dark);
  px(ctx, 11, 41, 34, 13, mid);
  px(ctx, 14, 41, 16, 8, lit);
  // Middle tier
  px(ctx, 12, 29, 32, 14, dark);
  px(ctx, 15, 26, 26, 13, mid);
  px(ctx, 17, 26, 13, 8, lit);
  // Top tier
  px(ctx, 18, 15, 20, 14, dark);
  px(ctx, 21, 10, 14, 15, mid);
  px(ctx, 24, 6, 8, 9, lit);
  px(ctx, 25, 7, 4, 5, top);
  px(ctx, 19, 27, 6, 3, top);
  px(ctx, 15, 42, 6, 3, top);

  return { canvas, anchorX: 28, anchorY: 71, w: 56, h: 84 };
}

function buildMapleTree() {
  const { canvas, ctx } = makeCanvas(66, 78);
  softShadow(ctx, 35, 68, 22, 8, 0.28);
  px(ctx, 30, 43, 9, 25, "#553825");
  for (const [x,y,w,h,c] of [
    [8,25,48,29,"#87513a"],[15,14,37,34,"#a95f3e"],[21,8,27,23,"#c17845"],
    [12,22,35,20,"#d18b4d"],[22,12,23,18,"#dfa45a"],[17,18,9,8,"#e8bd70"],[38,25,10,7,"#e8bd70"]
  ]) px(ctx,x,y,w,h,c);
  return { canvas, anchorX: 33, anchorY: 66, w: 66, h: 78 };
}

function buildSpiritTree() {
  const { canvas, ctx } = makeCanvas(82, 104);
  softShadow(ctx, 43, 91, 29, 9, 0.27);
  px(ctx, 37, 55, 12, 34, "#544333"); px(ctx, 41, 52, 6, 38, "#82694d");
  for (const [x,y,w,h,c] of [
    [9,32,64,35,"#315c50"],[17,19,49,42,"#3f7661"],[25,10,35,27,"#568e70"],
    [13,28,39,24,"#6ca982"],[25,16,31,25,"#82bc8d"],[30,12,18,12,"#b6dba0"],
    [17,38,13,9,"#b6dba0"],[54,31,12,9,"#a4d498"],[35,25,5,4,"#e4d88e"]
  ]) px(ctx,x,y,w,h,c);
  px(ctx, 24, 47, 6, 4, "#9bd9b5"); px(ctx, 56, 50, 5, 4, "#9bd9b5");
  return { canvas, anchorX: 41, anchorY: 88, w: 82, h: 104 };
}

function buildHollowSeed() {
  const { canvas, ctx } = makeCanvas(32, 34);
  softShadow(ctx, 16, 27, 11, 4, 0.2);
  px(ctx, 14, 20, 4, 7, "#527c4d");
  px(ctx, 10, 11, 12, 12, "#6fb87d"); px(ctx, 12, 8, 8, 15, "#a7dd96");
  px(ctx, 14, 10, 4, 11, "#e0e9a2"); px(ctx, 15, 12, 2, 6, "#fff3bd");
  px(ctx, 7, 14, 3, 4, "#8acb83"); px(ctx, 22, 14, 3, 4, "#8acb83");
  return { canvas, anchorX: 16, anchorY: 26, w: 32, h: 34 };
}

function buildBoatFrame(dir, phase) {
  const vertical = dir === "up" || dir === "down";
  const { canvas, ctx } = makeCanvas(vertical ? 38 : 48, vertical ? 48 : 32);
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  softShadow(ctx, cx + 2, cy + 5, vertical ? 12 : 20, vertical ? 20 : 11, 0.25);
  ctx.fillStyle = "#573d29"; ctx.beginPath();
  if (vertical) {
    ctx.moveTo(cx, 2); ctx.lineTo(cx + 14, 10); ctx.lineTo(cx + 12, canvas.height - 9);
    ctx.lineTo(cx, canvas.height - 2); ctx.lineTo(cx - 12, canvas.height - 9); ctx.lineTo(cx - 14, 10);
  } else {
    ctx.moveTo(2, cy); ctx.lineTo(10, cy - 12); ctx.lineTo(canvas.width - 10, cy - 10);
    ctx.lineTo(canvas.width - 2, cy); ctx.lineTo(canvas.width - 10, cy + 10); ctx.lineTo(10, cy + 12);
  }
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#a87b53";
  if (vertical) { ctx.fillRect(cx - 8, 10, 16, canvas.height - 20); ctx.fillStyle = "#d0a36b"; ctx.fillRect(cx - 5, 12, 3, canvas.height - 25); }
  else { ctx.fillRect(10, cy - 7, canvas.width - 20, 14); ctx.fillStyle = "#d0a36b"; ctx.fillRect(12, cy - 4, canvas.width - 25, 3); }
  ctx.fillStyle = "#e5c77e";
  if (vertical) ctx.fillRect(cx + (phase ? 4 : -5), cy - 4, 3, 4);
  else ctx.fillRect(cx - 2, cy + (phase ? 3 : -5), 4, 3);
  return { canvas, anchorX: cx, anchorY: cy, w: canvas.width, h: canvas.height };
}

function buildPalmTree() {
  const { canvas, ctx } = makeCanvas(74, 84);
  softShadow(ctx, 39, 75, 25, 7, 0.24);
  px(ctx, 35, 30, 7, 44, "#745137");
  px(ctx, 38, 27, 5, 44, "#a4774e");
  for (const [x,y,w,h,c] of [
    [8,16,27,6,"#2e785d"],[13,9,24,6,"#3a966d"],[36,15,30,6,"#2b765c"],
    [39,9,22,6,"#48a878"],[19,21,22,6,"#357f5e"],[29,6,8,19,"#55aa75"],
    [5,23,28,5,"#3b9169"],[43,23,25,5,"#32845f"]
  ]) px(ctx,x,y,w,h,c);
  px(ctx,33,10,4,12,"#e4c66f");
  return { canvas, anchorX: 38, anchorY: 73, w: 74, h: 84 };
}

function buildRock(variant) {
  const { canvas, ctx } = makeCanvas(38, 30);
  softShadow(ctx, 20, 22, 15, 5, 0.26);

  const base = variant === 2 ? "#4a5c63" : "#566660";
  const mid = variant === 2 ? "#677c84" : "#74867e";
  const hi = variant === 2 ? "#8da6ae" : "#9cb0a5";

  px(ctx, 5, 11, 28, 12, base);
  px(ctx, 8, 7, 22, 13, base);
  px(ctx, 7, 9, 22, 9, mid);
  px(ctx, 10, 6, 16, 6, mid);
  px(ctx, 10, 7, 10, 4, hi);
  px(ctx, 21, 10, 5, 3, hi);

  if (variant === 1) {
    // Subtle moss patch
    px(ctx, 8, 10, 7, 3, "#4b8559");
    px(ctx, 10, 9, 4, 2, "#6ab074");
  }

  return { canvas, anchorX: 19, anchorY: 21, w: 38, h: 30 };
}

function buildRuinPillar() {
  const { canvas, ctx } = makeCanvas(44, 68);
  softShadow(ctx, 23, 58, 16, 6, 0.3);

  // Pedestal
  px(ctx, 8, 48, 28, 11, "#3b4c52");
  px(ctx, 10, 46, 24, 8, "#566b73");
  px(ctx, 11, 46, 12, 3, "#78929b");

  // Stone column
  px(ctx, 13, 14, 18, 34, "#42555c");
  px(ctx, 15, 14, 12, 32, "#5f767e");
  px(ctx, 15, 14, 5, 30, "#7c98a1");

  // Broken top + moss
  px(ctx, 11, 10, 22, 6, "#566b73");
  px(ctx, 13, 8, 12, 4, "#7c98a1");
  px(ctx, 24, 10, 7, 3, "#498057");

  // Glowing cyan rune glyph
  px(ctx, 19, 22, 6, 14, "#1d4e5c");
  px(ctx, 20, 23, 4, 12, "#49d9ed");
  px(ctx, 21, 25, 2, 8, "#c9fbff");

  return { canvas, anchorX: 22, anchorY: 56, w: 44, h: 68 };
}

function buildSignpost() {
  const { canvas, ctx } = makeCanvas(32, 40);
  softShadow(ctx, 17, 34, 10, 4, 0.25);

  px(ctx, 14, 18, 4, 16, "#4d3624");
  px(ctx, 15, 18, 2, 15, "#6b4b32");

  px(ctx, 5, 7, 22, 12, "#593e2a");
  px(ctx, 6, 8, 20, 10, "#8c6545");
  px(ctx, 7, 9, 18, 2, "#ab7f59");
  // Little engraved cyan directional notch
  px(ctx, 9, 12, 10, 2, "#49d9ed");
  px(ctx, 9, 15, 13, 1, "#593e2a");

  return { canvas, anchorX: 16, anchorY: 33, w: 32, h: 40 };
}

function buildCampfire() {
  const { canvas, ctx } = makeCanvas(36, 32);
  softShadow(ctx, 18, 22, 14, 6, 0.3);

  // Stone ring
  px(ctx, 7, 17, 6, 5, "#647472");
  px(ctx, 23, 17, 6, 5, "#647472");
  px(ctx, 11, 20, 14, 5, "#51605f");
  px(ctx, 12, 13, 12, 4, "#6f807d");

  // Crossed logs
  px(ctx, 11, 16, 14, 4, "#4b3321");
  px(ctx, 13, 15, 10, 3, "#6d4a30");

  // Warm embers & crisp flame
  px(ctx, 14, 8, 8, 9, "#e67337");
  px(ctx, 15, 6, 6, 8, "#f7b348");
  px(ctx, 17, 9, 3, 5, "#fff2b2");

  return { canvas, anchorX: 18, anchorY: 22, w: 36, h: 32 };
}

function buildCrystalCluster() {
  const { canvas, ctx } = makeCanvas(34, 38);
  softShadow(ctx, 17, 29, 11, 4, 0.24);

  // Ambient cyan halo
  ctx.fillStyle = "rgba(73, 217, 237, 0.18)";
  ctx.beginPath();
  ctx.arc(17, 20, 14, 0, Math.PI * 2);
  ctx.fill();

  // Side shards
  px(ctx, 9, 17, 5, 11, "#228fa6");
  px(ctx, 10, 18, 2, 8, "#6ee7f7");
  px(ctx, 20, 18, 5, 10, "#228fa6");
  px(ctx, 21, 19, 2, 7, "#6ee7f7");

  // Main tall crystal
  px(ctx, 14, 8, 6, 21, "#27aac4");
  px(ctx, 15, 6, 4, 22, "#49d9ed");
  px(ctx, 16, 8, 2, 14, "#d6fcff");

  return { canvas, anchorX: 17, anchorY: 28, w: 34, h: 38 };
}

function buildPlayerBaseFrame(dir, mode, phase, gender = "male") {
  // 32x44 crisp modern pixel-art character: blue hoodie, black hair, backpack
  const { canvas, ctx } = makeCanvas(32, 44);
  const isSwim = mode === "swim";
  const isWade = mode === "wade";
  const isInteract = mode === "interact";
  const shirt = gender === "female" ? ["#48294f", "#75427a", "#a65e9b"] : ["#152a43", "#26466d", "#345e8f"];
  const skin = gender === "female" ? "#f2c19d" : "#ebb992";
  const skinShade = gender === "female" ? "#dfa984" : "#d9a27b";
  const hair = gender === "female" ? ["#35223e", "#49304f", "#62446b"] : ["#191b26", "#232736", "#2d3245"];

  // Smooth natural bobbing & delayed hair/backpack motion
  let bob = 0;
  let hairShift = 0;
  let packShift = 0;
  if (mode === "idle") {
    bob = phase === 1 ? 0.5 : 0;
    hairShift = 0;
  } else if (mode === "walk" || isWade) {
    bob = phase === 1 || phase === 3 ? -1 : 0;
    hairShift = phase === 2 ? 1 : phase === 0 ? 0 : -1;
    packShift = phase === 1 || phase === 3 ? 1 : 0;
  } else if (isSwim) {
    bob = phase === 1 || phase === 2 ? 1 : 0;
    hairShift = phase === 2 ? 1 : 0;
  } else if (isInteract) {
    bob = phase === 1 ? 1 : 0;
    hairShift = 1;
  }

  // Shadow (hidden when swimming; water ring drawn dynamically in main.js)
  if (!isSwim) {
    softShadow(ctx, 16, 39, 10, 3.5, isWade ? 0.16 : 0.32);
  }

  ctx.save();
  ctx.translate(0, Math.round(bob + (isSwim ? 6 : 0)));
  if (dir === "left") {
    ctx.translate(32, 0);
    ctx.scale(-1, 1);
  }

  if (isSwim) {
    // Swimming torso & head immersed in water with animated arm stroke
    const stroke = phase; // 0..3
    // Water foam halo under chest
    px(ctx, 6, 22, 20, 4, "rgba(138, 231, 242, 0.55)");
    px(ctx, 8, 24, 16, 3, "rgba(73, 217, 237, 0.45)");

    // Backpack top peeking out when swimming away/side
    if (dir === "up") {
      px(ctx, 10, 15, 12, 8, "#493728");
      px(ctx, 11, 16, 10, 6, "#78583d");
    } else if (dir === "right" || dir === "left") {
      px(ctx, 7, 16, 4, 7, "#654a34");
    }

    // Upper hoodie shoulders
    px(ctx, 9, 15, 14, 9, shirt[0]);
    px(ctx, 10, 16, 12, 7, shirt[1]);
    px(ctx, 11, 16, 10, 4, shirt[2]);

    // Animated swim arms
    if (dir === "right" || dir === "left") {
      const reach = stroke === 1 ? 6 : stroke === 2 ? 4 : stroke === 3 ? 1 : 2;
      px(ctx, 16 + reach, 18, 6, 3, "#213d5e");
      px(ctx, 21 + reach, 18, 3, 2, skin);
    } else {
      const leftY = stroke === 1 ? 12 : stroke === 2 ? 15 : 19;
      const rightY = stroke === 3 ? 12 : stroke === 0 ? 15 : 19;
      px(ctx, 6, leftY, 3, 6, "#213d5e");
      px(ctx, 6, leftY + (leftY < 16 ? 0 : 4), 3, 2, skin);
      px(ctx, 23, rightY, 3, 6, "#213d5e");
      px(ctx, 23, rightY + (rightY < 16 ? 0 : 4), 3, 2, skin);
    }
  } else {
    // 4-phase stride calculation
    let walkA = 0;
    let walkB = 0;
    if (mode === "walk" || isWade) {
      walkA = phase === 1 ? 2 : phase === 3 ? -1 : 0;
      walkB = phase === 3 ? 2 : phase === 1 ? -1 : 0;
    }

    // Boots & dark pants
    const legH = isWade ? 5 : 8;
    px(ctx, 10, 27, 5, legH + walkA, "#1b2436");
    px(ctx, 17, 27, 5, legH + walkB, "#1b2436");
    if (!isWade) {
      px(ctx, 9, 34 + walkA, 6, 4, "#798396");
      px(ctx, 10, 34 + walkA, 4, 2, "#a7b1c4");
      px(ctx, 17, 34 + walkB, 6, 4, "#798396");
      px(ctx, 18, 34 + walkB, 4, 2, "#a7b1c4");
    } else {
      // Subtle cyan water rim over submerged boots
      px(ctx, 8, 31, 16, 3, "rgba(122, 232, 245, 0.7)");
    }

    // Explorer backpack with subtle bounce
    if (dir !== "up") {
      px(ctx, 6, 15 + packShift, 5, 12, "#493728");
      px(ctx, 7, 16 + packShift, 3, 9, "#78583d");
      px(ctx, 7, 17 + packShift, 3, 2, "#9f7a58");
    }

    // Blue hoodie torso
    px(ctx, 9, 15, 14, 14, shirt[0]);
    px(ctx, 10, 16, 12, 11, shirt[1]);
    px(ctx, 11, 16, 10, 6, shirt[2]);

    // Arm swing / interact reach
    const armA = mode === "walk" || isWade ? (phase === 1 ? -2 : phase === 3 ? 2 : 0) : 0;
    const armB = -armA;
    if (isInteract) {
      if (dir === "right" || dir === "left") {
        px(ctx, 21, 17, 6, 4, "#213d5e");
        px(ctx, 26, 17, 3, 3, skin);
      } else {
        px(ctx, 7, 17, 3, 9, "#213d5e");
        px(ctx, 22, 16, 4, 7, "#213d5e");
        px(ctx, 23, 22, 3, 3, skin);
      }
    } else {
      px(ctx, 7, 17 + armA, 3, 9, "#213d5e");
      px(ctx, 22, 17 + armB, 3, 9, "#213d5e");
      px(ctx, 7, 25 + armA, 3, 2, skin);
      px(ctx, 22, 25 + armB, 3, 2, skin);
    }

    if (dir === "up") {
      px(ctx, 10, 15 + packShift, 12, 12, "#493728");
      px(ctx, 11, 16 + packShift, 10, 10, "#78583d");
      px(ctx, 12, 17 + packShift, 8, 2, "#a37e5a");
      px(ctx, 14, 21 + packShift, 4, 2, "#c2ccd6");
    } else {
      px(ctx, 12, 23, 8, 4, "#18304d");
      px(ctx, 13, 18, 1, 5, "#c3d4e6");
      px(ctx, 18, 18, 1, 5, "#c3d4e6");
      px(ctx, 10, 14, 12, 3, "#1d3756");
    }
  }

  // Head & ears
  px(ctx, 9, 5, 14, 11, skin);
  px(ctx, 8, 9, 2, 4, skinShade);
  px(ctx, 22, 9, 2, 4, skinShade);

  // Layered modern black hair with subtle bounce
  px(ctx, 9, 2 + hairShift, 14, 5, hair[0]);
  px(ctx, 8, 4 + hairShift, 16, 5, hair[1]);
  px(ctx, 11, 1 + hairShift, 10, 3, hair[2]);
  if (gender === "female" && dir !== "up") px(ctx, dir === "left" ? 7 : 21, 10 + hairShift, 4, 9, hair[0]);

  const blink = mode === "idle" && phase === 1;
  if (dir === "up") {
    px(ctx, 9, 4 + hairShift, 14, 11, hair[0]);
    px(ctx, 11, 5 + hairShift, 10, 6, hair[1]);
  } else if (dir === "right" || dir === "left") {
    px(ctx, 8, 5 + hairShift, 6, 8, hair[0]);
    px(ctx, 11, 12, 10, 3, skinShade);
    if (blink) {
      px(ctx, 19, 10, 2, 1, "#1d2635");
    } else {
      px(ctx, 19, 9, 2, 3, "#1d2635");
      px(ctx, 19, 9, 1, 1, "#dce6f2");
    }
  } else {
    px(ctx, 8, 6 + hairShift, 3, 5, hair[0]);
    px(ctx, 21, 6 + hairShift, 3, 5, hair[0]);
    px(ctx, 11, 12, 10, 3, skinShade);
    if (blink) {
      px(ctx, 12, 10, 2, 1, "#1d2635");
      px(ctx, 18, 10, 2, 1, "#1d2635");
    } else {
      px(ctx, 12, 9, 2, 3, "#1d2635");
      px(ctx, 18, 9, 2, 3, "#1d2635");
      px(ctx, 12, 9, 1, 1, "#dce6f2");
      px(ctx, 18, 9, 1, 1, "#dce6f2");
    }
  }

  ctx.restore();
  return { canvas, anchorX: 16, anchorY: 37, w: 32, h: 44 };
}

function buildNpcToHie(phase) {
  const { canvas, ctx } = makeCanvas(32, 44);
  const bob = phase === 1 ? 0.5 : 0;
  softShadow(ctx, 16, 39, 10, 3.5, 0.3);

  ctx.save();
  ctx.translate(0, Math.round(bob));

  // Giày và quần
  px(ctx, 10, 28, 5, 8, "#1c2521");
  px(ctx, 17, 28, 5, 8, "#1c2521");
  px(ctx, 9, 34, 6, 4, "#44605a");
  px(ctx, 17, 34, 6, 4, "#44605a");

  // Áo khoác mint/cyan ngắn, trẻ trung
  px(ctx, 8, 15, 16, 14, "#1a5a4e");
  px(ctx, 10, 16, 12, 11, "#269e82");
  // Viền cổ trắng ngà
  px(ctx, 13, 14, 6, 3, "#d9f5eb");
  // Khăn quàng cyan sáng
  px(ctx, 11, 17, 2, 4, "#49d9ed");
  px(ctx, 19, 17, 2, 4, "#49d9ed");
  // Cánh tay
  px(ctx, 7, 18, 3, 8, "#1e7261");
  px(ctx, 22, 18, 3, 8, "#1e7261");
  // Bàn tay da hơi sáng
  px(ctx, 7, 25, 3, 2, "#f0d4b0");
  px(ctx, 22, 25, 3, 2, "#f0d4b0");

  // Mặt – da sáng hơn Kai/Lyra
  px(ctx, 9, 5, 14, 10, "#f5cfa0");
  // Tóc dài đen, một vài sợi cyan highlight
  px(ctx, 8, 2, 16, 5, "#1a1f2e");
  px(ctx, 7, 4, 2, 10, "#1a1f2e");   // tóc dài bên trái
  px(ctx, 23, 4, 2, 10, "#1a1f2e");  // tóc dài bên phải
  px(ctx, 8, 2, 7, 3, "#252e44");
  px(ctx, 20, 2, 4, 2, "#49d9ed");   // highlight cyan
  // Mắt
  if (phase === 0) {
    px(ctx, 12, 9, 2, 3, "#1a2235");
    px(ctx, 18, 9, 2, 3, "#1a2235");
    px(ctx, 12, 9, 1, 1, "#e5f0ff");
    px(ctx, 18, 9, 1, 1, "#e5f0ff");
  } else {
    // Nháy mắt
    px(ctx, 12, 10, 2, 1, "#1a2235");
    px(ctx, 18, 10, 2, 1, "#1a2235");
  }
  // Môi nhỏ
  px(ctx, 14, 13, 4, 1, "#e09080");

  ctx.restore();
  return { canvas, anchorX: 16, anchorY: 37, w: 32, h: 44 };
}

function buildNpcSprite(role, phase) {
  const { canvas, ctx } = makeCanvas(32, 44);
  const bob = phase === 1 ? 0.5 : 0;
  softShadow(ctx, 16, 39, 10, 3.5, 0.3);

  ctx.save();
  ctx.translate(0, Math.round(bob));

  // Boots & trousers
  px(ctx, 10, 28, 5, 8, "#222926");
  px(ctx, 17, 28, 5, 8, "#222926");
  px(ctx, 9, 34, 6, 4, "#5d4c3b");
  px(ctx, 17, 34, 6, 4, "#5d4c3b");

  if (role === "kai") {
    // Ranger Kai: olive cloak, cyan scarf, brown satchel
    px(ctx, 8, 15, 16, 15, "#234a36");
    px(ctx, 10, 16, 12, 12, "#356c4e");
    px(ctx, 11, 14, 10, 4, "#49d9ed");
    px(ctx, 12, 18, 2, 5, "#33b7c9");
    px(ctx, 7, 18, 3, 8, "#2c5a41");
    px(ctx, 22, 18, 3, 8, "#2c5a41");
    px(ctx, 7, 25, 3, 2, "#e0af89");
    px(ctx, 22, 25, 3, 2, "#e0af89");
    // Face & warm brown hair
    px(ctx, 9, 5, 14, 10, "#e6b48e");
    px(ctx, 9, 2, 14, 5, "#4c3526");
    px(ctx, 8, 4, 16, 4, "#664733");
    px(ctx, 12, 9, 2, 3, "#1d2635");
    px(ctx, 18, 9, 2, 3, "#1d2635");
  } else if (role === "lyra") {
    // Scholar Lyra: deep slate-teal coat, glowing cyan pendant
    px(ctx, 8, 15, 16, 15, "#1c384a");
    px(ctx, 10, 16, 12, 12, "#2b556e");
    px(ctx, 15, 17, 2, 4, "#6ae6f5");
    px(ctx, 7, 18, 3, 8, "#214357");
    px(ctx, 22, 18, 3, 8, "#214357");
    px(ctx, 7, 25, 3, 2, "#edd0b9");
    px(ctx, 22, 25, 3, 2, "#edd0b9");
    // Face & silver-slate hair
    px(ctx, 9, 5, 14, 10, "#f0c8a8");
    px(ctx, 8, 2, 16, 6, "#323d4f");
    px(ctx, 8, 6, 3, 7, "#323d4f");
    px(ctx, 21, 6, 3, 7, "#323d4f");
    px(ctx, 19, 4, 3, 2, "#49d9ed");
    px(ctx, 12, 9, 2, 3, "#1d2635");
    px(ctx, 18, 9, 2, 3, "#1d2635");
  } else {
    // Mira: village gardener in warm berry-red clothes.
    px(ctx, 8, 15, 16, 15, "#5a344b");
    px(ctx, 10, 16, 12, 12, "#a65370");
    px(ctx, 15, 17, 2, 5, "#f2cd6d");
    px(ctx, 7, 18, 3, 8, "#74415a");
    px(ctx, 22, 18, 3, 8, "#74415a");
    px(ctx, 7, 25, 3, 2, "#edc2a1");
    px(ctx, 22, 25, 3, 2, "#edc2a1");
    px(ctx, 9, 5, 14, 10, "#edc2a1");
    px(ctx, 8, 2, 16, 6, "#53364a");
    px(ctx, 8, 6, 3, 7, "#53364a");
    px(ctx, 21, 6, 3, 7, "#53364a");
    px(ctx, 12, 9, 2, 3, "#1d2635");
    px(ctx, 18, 9, 2, 3, "#1d2635");
  }

  ctx.restore();
  return { canvas, anchorX: 16, anchorY: 37, w: 32, h: 44 };
}

function buildChestSprite(state) {
  const { canvas, ctx } = makeCanvas(34, 30);
  softShadow(ctx, 17, 24, 13, 4, 0.28);

  if (state === "open") {
    px(ctx, 5, 6, 24, 7, "#4d3421");
    px(ctx, 6, 7, 22, 5, "#805838");
    px(ctx, 5, 12, 24, 12, "#3d291a");
    px(ctx, 6, 13, 22, 10, "#66452b");
    px(ctx, 9, 13, 16, 4, "#241911");
    // Subtle cyan treasure glow inside
    px(ctx, 12, 14, 10, 3, "#49d9ed");
    px(ctx, 15, 18, 4, 3, "#d4b357");
  } else {
    px(ctx, 5, 9, 24, 15, "#422c1b");
    px(ctx, 6, 10, 22, 13, "#7a5334");
    px(ctx, 7, 10, 20, 4, "#9c6d46");
    // Metal bands
    px(ctx, 8, 10, 3, 13, state === "locked" ? "#3b5663" : "#6c7b82");
    px(ctx, 23, 10, 3, 13, state === "locked" ? "#3b5663" : "#6c7b82");
    // Lock clasp
    px(ctx, 15, 14, 4, 5, state === "locked" ? "#49d9ed" : "#e3c05b");
    px(ctx, 16, 16, 2, 2, "#102229");
  }
  return { canvas, anchorX: 17, anchorY: 23, w: 34, h: 30 };
}

function buildHerbSprite() {
  const { canvas, ctx } = makeCanvas(28, 28);
  softShadow(ctx, 14, 21, 9, 3, 0.22);

  px(ctx, 13, 12, 2, 9, "#2d6b43");
  px(ctx, 7, 11, 6, 6, "#3b8a53");
  px(ctx, 15, 10, 6, 6, "#3b8a53");
  px(ctx, 10, 6, 8, 7, "#56b56e");
  px(ctx, 12, 7, 4, 3, "#a8f0bd");
  px(ctx, 8, 12, 3, 2, "#8de3a1");
  px(ctx, 17, 11, 3, 2, "#8de3a1");
  // Dew drop
  px(ctx, 13, 9, 2, 2, "#7ef0ff");

  return { canvas, anchorX: 14, anchorY: 20, w: 28, h: 28 };
}

function buildBerryBush() {
  const { canvas, ctx } = makeCanvas(34, 30);
  softShadow(ctx, 17, 25, 12, 3, 0.22);
  px(ctx, 7, 16, 20, 8, "#285d40");
  px(ctx, 10, 12, 15, 9, "#397a4d");
  px(ctx, 13, 9, 9, 8, "#4c9657");
  px(ctx, 10, 15, 3, 3, "#b486eb");
  px(ctx, 19, 12, 3, 3, "#d3a9ff");
  px(ctx, 23, 17, 3, 3, "#a876d4");
  px(ctx, 15, 19, 3, 3, "#d3a9ff");
  return { canvas, anchorX: 17, anchorY: 23, w: 34, h: 30 };
}

function buildTabletSprite() {
  const { canvas, ctx } = makeCanvas(34, 42);
  softShadow(ctx, 17, 35, 12, 4, 0.28);

  px(ctx, 8, 10, 18, 25, "#3b4c52");
  px(ctx, 10, 8, 14, 26, "#5a7078");
  px(ctx, 11, 9, 10, 18, "#738c94");
  // Glowing cyan inscription
  px(ctx, 14, 14, 6, 2, "#49d9ed");
  px(ctx, 13, 18, 8, 2, "#49d9ed");
  px(ctx, 15, 22, 4, 5, "#b3f7ff");

  return { canvas, anchorX: 17, anchorY: 33, w: 34, h: 42 };
}

function buildVillageHouse() {
  const { canvas, ctx } = makeCanvas(92, 78);
  softShadow(ctx, 46, 69, 38, 6, 0.28);
  // Gabled timber cottage, drawn as pixel blocks to match the existing world art.
  px(ctx, 13, 26, 66, 42, "#61422e");
  px(ctx, 17, 30, 58, 35, "#c39a68");
  px(ctx, 8, 24, 76, 8, "#563a35");
  px(ctx, 17, 13, 58, 9, "#654244");
  px(ctx, 25, 6, 42, 9, "#70494a");
  px(ctx, 34, 0, 24, 8, "#795052");
  px(ctx, 22, 36, 16, 17, "#315b5b");
  px(ctx, 24, 38, 12, 13, "#74d6d0");
  px(ctx, 56, 39, 13, 29, "#49332c");
  px(ctx, 59, 42, 8, 25, "#735039");
  px(ctx, 62, 54, 2, 2, "#edce72");
  px(ctx, 11, 27, 70, 4, "#d0a36a");
  return { canvas, anchorX: 46, anchorY: 68, w: 92, h: 78 };
}

function buildVillageBuilding(style = "stone") {
  const { canvas, ctx } = makeCanvas(108, 90);
  const palettes = {
    stone: { wall: "#d9c49a", shade: "#9e8967", roof: "#586c70", roofHi: "#8b9b92", trim: "#53665e", window: "#80c9c7" },
    riverside: { wall: "#c6dfd6", shade: "#77988a", roof: "#3f787b", roofHi: "#70aaa1", trim: "#5c6950", window: "#a0e5e4" },
    shop: { wall: "#f0d399", shade: "#b68a53", roof: "#995b50", roofHi: "#c77b5b", trim: "#76503a", window: "#92d6d2" },
    tall: { wall: "#d7c3a4", shade: "#8c775d", roof: "#6a5964", roofHi: "#a28a83", trim: "#53473f", window: "#8ad3d8" },
    hall: { wall: "#d2b987", shade: "#8c7250", roof: "#4c725e", roofHi: "#83a77b", trim: "#594637", window: "#9bddce" },
    cafe: { wall: "#f0d8a8", shade: "#aa8059", roof: "#ae5d4a", roofHi: "#df9366", trim: "#684633", window: "#a3e0dc" },
    warehouse: { wall: "#bdcbb8", shade: "#718176", roof: "#596b70", roofHi: "#8a9b8d", trim: "#485851", window: "#8dc9c6" },
    rest: { wall: "#c7d6a4", shade: "#748a5c", roof: "#657e57", roofHi: "#a4b97a", trim: "#4f573c", window: "#a0d8d1" }
  }[style];
  softShadow(ctx, 54, 81, 46, 7, 0.3);
  px(ctx, 12, 31, 84, 48, palettes.shade);
  px(ctx, 17, 33, 74, 44, palettes.wall);
  px(ctx, 9, 27, 90, 9, palettes.roof);
  px(ctx, 16, 18, 76, 10, palettes.roof);
  px(ctx, 25, 10, 58, 9, palettes.roof);
  px(ctx, 37, 4, 34, 7, palettes.roof);
  px(ctx, 14, 30, 80, 4, palettes.roofHi);
  px(ctx, 22, 21, 21, 3, palettes.roofHi);
  px(ctx, 48, 79, 14, 4, "#665043");
  // Deep-set door, bright windows, and warm window frames.
  px(ctx, 46, 55, 18, 24, "#49372f");
  px(ctx, 49, 58, 12, 20, "#936849");
  px(ctx, 58, 67, 2, 2, "#f4d47e");
  for (const x of [25, 74]) {
    px(ctx, x - 2, 43, 20, 17, palettes.trim);
    px(ctx, x, 45, 16, 13, palettes.window);
    px(ctx, x + 7, 45, 2, 13, "#f4e4bc");
    px(ctx, x, 51, 16, 2, "#f4e4bc");
  }
  // Repeated tile seams, plank shadows, masonry blocks and carved timber
  // framing build texture at the same pixel scale as the player sprites.
  for (let row = 0; row < 4; row++) {
    const y = 12 + row * 7;
    px(ctx, 17 + row * 3, y, 74 - row * 6, 2, palettes.roofHi);
    for (let x = 22 + (row % 2) * 9; x < 91 - row * 3; x += 18) px(ctx, x, y + 2, 2, 4, palettes.roof);
  }
  for (let y = 39; y < 77; y += 9) {
    px(ctx, 18, y, 25, 1, palettes.shade);
    px(ctx, 67, y, 22, 1, palettes.shade);
    px(ctx, 20 + (y % 3) * 3, y + 2, 3, 2, palettes.wall);
  }
  px(ctx, 16, 34, 4, 43, palettes.trim); px(ctx, 88, 34, 4, 43, palettes.trim);
  px(ctx, 43, 54, 23, 3, palettes.roofHi);
  px(ctx, 45, 77, 20, 5, palettes.shade);
  if (style === "riverside") {
    px(ctx, 5, 78, 98, 5, "#71563d");
    for (let x = 11; x < 99; x += 14) px(ctx, x, 78, 2, 5, "#b48a5c");
    px(ctx, 8, 84, 4, 4, palettes.trim); px(ctx, 94, 84, 4, 4, palettes.trim);
  }
  // Distinct upper storey for the tall cottage.
  if (style === "tall") {
    px(ctx, 35, 31, 38, 15, palettes.shade);
    px(ctx, 38, 33, 32, 11, palettes.wall);
    px(ctx, 48, 35, 12, 8, palettes.trim);
    px(ctx, 50, 36, 8, 6, palettes.window);
    px(ctx, 53, 36, 2, 6, "#f4e4bc");
    px(ctx, 31, 29, 46, 3, palettes.trim);
    px(ctx, 31, 46, 46, 3, palettes.trim);
    for (const x of [34, 74]) px(ctx, x, 31, 3, 15, palettes.trim);
  }
  if (style === "shop") {
    px(ctx, 18, 65, 24, 4, "#4f7e67");
    px(ctx, 20, 61, 20, 4, "#e6af60");
    px(ctx, 22, 57, 16, 4, "#e58f64");
  }
  if (style === "cafe") {
    px(ctx, 15, 51, 78, 7, "#d9815d"); px(ctx, 20, 58, 68, 3, "#f5d58a");
    px(ctx, 18, 52, 4, 7, "#f7e4b1"); px(ctx, 39, 52, 4, 7, "#f7e4b1"); px(ctx, 61, 52, 4, 7, "#f7e4b1");
  }
  if (style === "warehouse") {
    px(ctx, 18, 61, 72, 4, "#72867a"); px(ctx, 18, 68, 72, 4, "#72867a");
    for (let x = 24; x < 88; x += 12) px(ctx, x, 61, 2, 11, palettes.wall);
    px(ctx, 43, 56, 25, 23, "#5a4938"); px(ctx, 47, 59, 17, 20, "#9a7650");
  }
  return { canvas, anchorX: 54, anchorY: 81, w: 108, h: 90 };
}

function buildValleyLandmark(style) {
  const { canvas, ctx } = makeCanvas(120, 88);
  softShadow(ctx, 60, 78, 48, 6, 0.24);
  if (style === "plaza") {
    px(ctx, 8, 22, 104, 54, "#667d70"); px(ctx, 13, 18, 94, 55, "#b5ad83");
    for (let y = 25; y < 71; y += 11) for (let x = 18 + ((y / 11) % 2) * 7; x < 104; x += 19) {
      px(ctx, x, y, 14, 7, (x + y) % 3 ? "#cfc59a" : "#a69c76");
      px(ctx, x + 1, y + 1, 12, 1, "#e4d9aa");
    }
    px(ctx, 48, 34, 26, 25, "#638d87"); px(ctx, 52, 29, 18, 8, "#d9d6aa");
    px(ctx, 54, 37, 14, 13, "#57b4b6"); px(ctx, 58, 32, 6, 5, "#d3f1d8");
    for (const [x, color] of [[24,"#e2b861"],[88,"#d98678"],[28,"#a5b981"],[91,"#f2d58c"]]) {
      px(ctx, x, 62, 5, 3, "#486a51"); px(ctx, x + 1, 58, 3, 5, color);
    }
  } else if (style === "garden") {
    px(ctx, 8, 24, 104, 48, "#84694b"); px(ctx, 12, 29, 96, 38, "#718e57");
    for (let row = 0; row < 3; row++) {
      px(ctx, 18, 35 + row * 10, 84, 4, "#76563e");
      for (let x = 23 + (row % 2) * 8; x < 100; x += 17) {
        px(ctx, x, 32 + row * 10, 5, 5, row === 1 ? "#e4b966" : "#77b777");
        px(ctx, x + 2, 30 + row * 10, 2, 3, "#bde29b");
      }
    }
    for (let x = 10; x < 113; x += 18) { px(ctx, x, 19, 3, 8, "#6b5138"); px(ctx, x, 69, 3, 7, "#6b5138"); }
    px(ctx, 10, 21, 102, 3, "#a9895d"); px(ctx, 10, 69, 102, 3, "#a9895d");
  } else {
    px(ctx, 18, 31, 84, 45, "#65635a"); px(ctx, 25, 20, 18, 56, "#827d6c");
    px(ctx, 77, 16, 19, 60, "#777667"); px(ctx, 37, 14, 46, 10, "#727366");
    px(ctx, 44, 24, 29, 40, "#648b76"); px(ctx, 48, 28, 21, 32, "#4d7468");
    px(ctx, 20, 29, 11, 5, "#b3a98a"); px(ctx, 82, 31, 12, 5, "#bbb08c");
    px(ctx, 30, 47, 10, 5, "#a9a080"); px(ctx, 75, 52, 13, 5, "#aaa083");
    px(ctx, 48, 27, 4, 29, "#76b6a0"); px(ctx, 62, 38, 5, 22, "#82c4a5");
  }
  return { canvas, anchorX: 60, anchorY: 77, w: 120, h: 88 };
}

function buildMountainRange() {
  const { canvas, ctx } = makeCanvas(288, 192);
  softShadow(ctx, 148, 178, 116, 10, 0.34);
  ctx.fillStyle = "#465f5d"; ctx.beginPath();
  ctx.moveTo(8, 176); ctx.lineTo(18, 106); ctx.lineTo(50, 85); ctx.lineTo(79, 32); ctx.lineTo(104, 67);
  ctx.lineTo(139, 14); ctx.lineTo(163, 54); ctx.lineTo(199, 36); ctx.lineTo(223, 91); ctx.lineTo(268, 77); ctx.lineTo(281, 176); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#627b73"; ctx.beginPath(); ctx.moveTo(18, 106); ctx.lineTo(79, 32); ctx.lineTo(101, 75); ctx.lineTo(81, 82); ctx.lineTo(64, 70); ctx.lineTo(39, 122); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(104, 67); ctx.lineTo(139, 14); ctx.lineTo(163, 54); ctx.lineTo(146, 64); ctx.lineTo(132, 50); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#a7c1b5"; ctx.fillRect(72, 45, 7, 6); ctx.fillRect(133, 26, 8, 7); ctx.fillRect(206, 55, 7, 5);
  ctx.fillStyle = "#738c7b"; ctx.fillRect(42, 119, 34, 12); ctx.fillRect(119, 91, 51, 10); ctx.fillRect(205, 119, 41, 11);
  ctx.fillStyle = "#36594d"; ctx.fillRect(22, 151, 48, 20); ctx.fillRect(91, 143, 40, 27); ctx.fillRect(184, 145, 66, 25);
  return { canvas, anchorX: 144, anchorY: 176, w: 288, h: 192 };
}

function buildAbandonedHouse() {
  const { canvas, ctx } = makeCanvas(112, 90);
  softShadow(ctx, 57, 82, 46, 7, 0.3);
  px(ctx, 15, 39, 82, 39, "#796f5d"); px(ctx, 22, 45, 66, 31, "#aa9b79");
  ctx.fillStyle = "#574d43"; ctx.beginPath(); ctx.moveTo(9, 43); ctx.lineTo(41, 14); ctx.lineTo(58, 26); ctx.lineTo(83, 12); ctx.lineTo(103, 44); ctx.lineTo(95, 49); ctx.lineTo(78, 30); ctx.lineTo(59, 42); ctx.lineTo(41, 29); ctx.lineTo(17, 50); ctx.closePath(); ctx.fill();
  px(ctx, 20, 42, 20, 6, "#8a7659"); px(ctx, 43, 43, 19, 5, "#9a8562"); px(ctx, 75, 42, 18, 6, "#8c7757");
  px(ctx, 29, 52, 15, 17, "#44524a"); px(ctx, 66, 54, 14, 11, "#71877b"); px(ctx, 69, 57, 7, 8, "#374b46");
  px(ctx, 51, 40, 5, 36, "#75634d"); px(ctx, 17, 76, 81, 4, "#695d4b");
  return { canvas, anchorX: 56, anchorY: 80, w: 112, h: 90 };
}

function buildVillageWell() {
  const { canvas, ctx } = makeCanvas(54, 50);
  softShadow(ctx, 27, 44, 21, 5, 0.26);
  px(ctx, 9, 23, 36, 18, "#716c59"); px(ctx, 12, 27, 30, 11, "#91a89a"); px(ctx, 16, 29, 22, 6, "#4b7778");
  px(ctx, 7, 20, 40, 6, "#a99a75"); px(ctx, 13, 10, 4, 13, "#68533d"); px(ctx, 37, 10, 4, 13, "#68533d");
  px(ctx, 12, 8, 30, 4, "#705439"); px(ctx, 19, 12, 16, 3, "#9a7650"); px(ctx, 24, 14, 3, 8, "#c4a66b");
  return { canvas, anchorX: 27, anchorY: 43, w: 54, h: 50 };
}

function buildMountainLookout() {
  const { canvas, ctx } = makeCanvas(90, 118);
  softShadow(ctx, 47, 108, 35, 6, 0.25);
  px(ctx, 12, 43, 66, 10, "#66513a"); px(ctx, 17, 49, 7, 52, "#795a3e"); px(ctx, 66, 49, 7, 52, "#795a3e");
  px(ctx, 21, 57, 47, 5, "#b08b5d"); px(ctx, 21, 75, 47, 5, "#b08b5d"); px(ctx, 21, 94, 47, 5, "#b08b5d");
  px(ctx, 8, 37, 74, 8, "#593f2a"); px(ctx, 16, 25, 59, 12, "#856242");
  px(ctx, 28, 29, 12, 8, "#a9d4c0"); px(ctx, 52, 29, 12, 8, "#a9d4c0");
  px(ctx, 31, 15, 26, 4, "#684b31"); px(ctx, 37, 19, 14, 7, "#876444");
  return { canvas, anchorX: 45, anchorY: 108, w: 90, h: 118 };
}

function buildBrokenFence() {
  const { canvas, ctx } = makeCanvas(64, 32);
  softShadow(ctx, 31, 27, 27, 3, 0.18);
  px(ctx, 5, 9, 4, 18, "#624c35"); px(ctx, 25, 11, 4, 15, "#73543a"); px(ctx, 51, 8, 4, 19, "#624c35");
  px(ctx, 8, 12, 18, 4, "#a28054"); px(ctx, 29, 13, 20, 4, "#98764d"); px(ctx, 8, 21, 19, 3, "#76583d"); px(ctx, 36, 22, 15, 3, "#76583d");
  return { canvas, anchorX: 32, anchorY: 27, w: 64, h: 32 };
}

function buildOldJournal() {
  const { canvas, ctx } = makeCanvas(28, 24);
  softShadow(ctx, 14, 20, 10, 3, 0.18);
  px(ctx, 5, 4, 18, 15, "#634a34"); px(ctx, 7, 5, 7, 12, "#e2d2a7"); px(ctx, 14, 5, 7, 12, "#d2bd8e");
  px(ctx, 13, 5, 2, 13, "#8b6847"); px(ctx, 8, 8, 4, 1, "#8c7b60"); px(ctx, 8, 11, 4, 1, "#8c7b60"); px(ctx, 16, 8, 4, 1, "#8c7b60"); px(ctx, 16, 11, 4, 1, "#8c7b60");
  px(ctx, 8, 4, 5, 2, "#b38b52");
  return { canvas, anchorX: 14, anchorY: 19, w: 28, h: 24 };
}

function buildAlpineWaterfall(frame) {
  const { canvas, ctx } = makeCanvas(64, 84);
  softShadow(ctx, 32, 78, 27, 5, 0.2);
  px(ctx, 3, 7, 58, 22, "#657d72"); px(ctx, 8, 2, 48, 14, "#819486");
  px(ctx, 13, 22, 38, 49, "#58a6a5"); px(ctx, 18, 24, 9, 43, "#91d6d0"); px(ctx, 31, 27, 8, 39, "#76c5c2"); px(ctx, 43, 22, 5, 45, "#a5e2d6");
  px(ctx, 11, 67, 44, 7, "#add9c2"); px(ctx, 7, 73, 50, 5, "#4c8d82");
  const offset = frame ? 4 : 0;
  px(ctx, 20 + offset, 34, 3, 8, "#ddf4d9"); px(ctx, 34 - offset, 47, 3, 10, "#e8f4d4"); px(ctx, 43 + offset, 30, 2, 7, "#def2d7");
  return { canvas, anchorX: 32, anchorY: 77, w: 64, h: 84 };
}

function buildAncientOak() {
  const { canvas, ctx } = makeCanvas(112, 132);
  softShadow(ctx, 57, 123, 42, 9, 0.28);
  px(ctx, 48, 65, 19, 55, "#59422c"); px(ctx, 55, 68, 8, 50, "#806244");
  for (const [x,y,w,h,c] of [[9,39,88,44,"#315b43"],[20,23,70,48,"#47764d"],[28,12,54,37,"#628b58"],[17,44,43,29,"#78a86c"],[48,28,43,34,"#83ad70"],[25,35,22,15,"#a2c480"],[61,21,19,13,"#a9ca85"]]) px(ctx,x,y,w,h,c);
  px(ctx, 46, 84, 22, 9, "#473a2b"); px(ctx, 49, 84, 16, 5, "#263a34");
  return { canvas, anchorX: 56, anchorY: 121, w: 112, h: 132 };
}

function buildShoreDetail(style) {
  const { canvas, ctx } = makeCanvas(28, 24);
  softShadow(ctx, 14, 20, 10, 2.5, 0.2);
  if (style === "reeds") {
    px(ctx, 5, 15, 18, 5, "#47754b");
    for (const [x, h, color] of [[7,12,"#78ae61"],[11,17,"#91bf70"],[16,13,"#5d9658"],[20,16,"#a1c77a"]]) {
      px(ctx, x, 19 - h, 2, h, "#588755"); px(ctx, x - 2, 17 - h, 6, 3, color);
    }
    px(ctx, 12, 12, 2, 4, "#d4c273"); px(ctx, 10, 10, 6, 2, "#e4d290");
  } else if (style === "blossom") {
    px(ctx, 5, 17, 18, 4, "#47764d"); px(ctx, 12, 10, 3, 9, "#579052");
    px(ctx, 7, 11, 6, 5, "#6aa666"); px(ctx, 15, 14, 6, 4, "#78b66e");
    for (const [x, y, color] of [[8,7,"#f3d58a"],[17,8,"#f1b7a0"],[13,4,"#fff0bd"]]) {
      px(ctx, x, y, 4, 4, color); px(ctx, x + 1, y + 1, 2, 2, "#f9e9aa");
    }
  } else {
    px(ctx, 4, 14, 20, 7, "#50685d"); px(ctx, 7, 10, 14, 8, "#778c79");
    px(ctx, 10, 7, 8, 6, "#96a28a"); px(ctx, 8, 11, 5, 3, "#b6b89c");
    px(ctx, 17, 13, 4, 2, "#64786d");
  }
  return { canvas, anchorX: 14, anchorY: 19, w: 28, h: 24 };
}

const WILDLIFE_PIXELS = {
  rabbit: ["....ee......", "....ee......", "...wwww.....", "..wlllw......", ".wwlllw..t...", ".wwwwwwwtt...", "..wwwww......", "...w.w......."],
  deer: ["..a....a....", "...a..a.....", "...hhhh.....", "..hllllh....", ".hllllllh...", "..hhhhhh....", "..b.bb.b....", "..b....b...."],
  squirrel: ["....tt......", "...twwt.....", "..twwwwt....", "..wwllww....", "...wwww.....", "....w.w......", "..tt.........", ".tt.........."],
  duck: ["............", "...wwww.....", "..wllllw....", ".wwwwwwwwt..", "..wwwwwwt...", "...wwww......", "....w.w......", "............"],
  butterfly: [".pp....yy....", "ppp....yyy...", ".ppp..yyy....", "...ppyy......", "....bb.......", "...b..b......", "............", "............"],
  turtle: ["....gg.......", "..gggggg.....", ".ggllllgg....", "ggllllllgg...", ".gggggggg....", "..g....g.....", "............", "............"],
  frog: ["............", "..gg....gg..", ".gggg..gggg.", "ggllggggllgg", "gggggggggggg", ".gggggggggg.", "..g..gg..g...", "............"],
  songbird: [".....bb......", "....bccb.....", "...bcccbb....", "..bcccccbb...", "...bbcccb..b.", ".....bb..bbb.", "....b..b.....", "...b....b...."]
};

function buildWildlifeSprite(species, frame) {
  const { canvas, ctx } = makeCanvas(24, 20);
  softShadow(ctx, 12, 17, 8, 2, 0.18);
  const colors = { e: "#f3ead2", w: "#bd9467", l: "#efe0bd", t: "#fff4d8", h: "#9a6d48", a: "#75543b", b: "#48352b", g: "#587c4d", p: "#e691a5", y: "#edcd63", c: "#5c9291" };
  const rows = WILDLIFE_PIXELS[species];
  for (let y = 0; y < rows.length; y++) for (let x = 0; x < rows[y].length; x++) {
    const color = colors[rows[y][x]];
    if (color) px(ctx, 5 + x + ((frame && y > 4 && y < 7 && x % 2) ? 1 : 0), 4 + y + ((frame && y > 5 && y < 7) ? 1 : 0), 1, 1, color);
  }
  if (species !== "butterfly") { px(ctx, 11, 8, 1, 1, "#263d35"); px(ctx, 15, 8, 1, 1, "#263d35"); }
  return { canvas, anchorX: 12, anchorY: 16, w: 24, h: 20 };
}

export function createSpriteBank() {
  const dirs = ["down", "up", "right", "left"];
  const player = { male: {}, female: {} };
  for (const gender of ["male", "female"]) {
    for (let i = 0; i < dirs.length; i++) {
      const dir = dirs[i];
      player[gender][dir] = {
        idle: [0, 1].map(p => buildPlayerBaseFrame(dir, "idle", p, gender)),
        walk: [0, 1, 2, 3].map(p => buildPlayerBaseFrame(dir, "walk", p, gender)),
        wade: [0, 1, 2, 3].map(p => buildPlayerBaseFrame(dir, "wade", p, gender)),
        swim: [0, 1, 2, 3].map(p => buildPlayerBaseFrame(dir, "swim", p, gender)),
        interact: [0, 1].map(p => buildPlayerBaseFrame(dir, "interact", p, gender)),
        boat: [0, 1].map(p => buildBoatFrame(dir, p))
      };
    }
  }

  return {
    "tree-oak-0": buildOakTree(0),
    "tree-oak-1": buildOakTree(1),
    "tree-willow": buildWillowTree(),
    "tree-pine-0": buildPineTree(0),
    "tree-pine-1": buildPineTree(1),
    "tree-maple": buildMapleTree(),
    "tree-spirit": buildSpiritTree(),
    "tree-palm": buildPalmTree(),
    "rock-0": buildRock(0),
    "rock-1": buildRock(1),
    "rock-2": buildRock(2),
    "ruin-pillar": buildRuinPillar(),
    signpost: buildSignpost(),
    campfire: buildCampfire(),
    crystal: buildCrystalCluster(),
    herb: buildHerbSprite(),
    "berry-bush": buildBerryBush(),
    "hollow-seed": buildHollowSeed(),
    tablet: buildTabletSprite(),
    "village-house": buildVillageHouse(),
    "village-stone-house": buildVillageBuilding("stone"),
    "village-riverside-house": buildVillageBuilding("riverside"),
    "village-shop": buildVillageBuilding("shop"),
    "village-tall-house": buildVillageBuilding("tall"),
    "village-hall": buildVillageBuilding("hall"),
    "village-cafe": buildVillageBuilding("cafe"),
    "village-warehouse": buildVillageBuilding("warehouse"),
    "village-rest-stop": buildVillageBuilding("rest"),
    "valley-plaza": buildValleyLandmark("plaza"),
    "valley-garden": buildValleyLandmark("garden"),
    "valley-ruin": buildValleyLandmark("ruin"),
    "mountain-range": buildMountainRange(),
    "abandoned-house": buildAbandonedHouse(),
    "village-well": buildVillageWell(),
    "mountain-lookout": buildMountainLookout(),
    "broken-fence": buildBrokenFence(),
    "old-journal": buildOldJournal(),
    waterfall: [buildAlpineWaterfall(0), buildAlpineWaterfall(1)],
    "ancient-oak": buildAncientOak(),
    "bank-reeds": buildShoreDetail("reeds"),
    "bank-blossom": buildShoreDetail("blossom"),
    "bank-rock": buildShoreDetail("rock"),
    wildlife: Object.fromEntries(Object.keys(WILDLIFE_PIXELS).map(species => [species, [buildWildlifeSprite(species, 0), buildWildlifeSprite(species, 1)]])),
    "chest-closed": buildChestSprite("closed"),
    "chest-locked": buildChestSprite("locked"),
    "chest-open": buildChestSprite("open"),
    "npc-kai": [buildNpcSprite("kai", 0), buildNpcSprite("kai", 1)],
    "npc-lyra": [buildNpcSprite("lyra", 0), buildNpcSprite("lyra", 1)],
    "npc-mira": [buildNpcSprite("mira", 0), buildNpcSprite("mira", 1)],
    "npc-tohie": [buildNpcToHie(0), buildNpcToHie(1)],
    "npc-eira": [buildNpcToHie(1), buildNpcToHie(0)],
    "npc-an": [buildNpcSprite("lyra", 0), buildNpcSprite("lyra", 1)],
    "npc-tala": [buildNpcSprite("kai", 1), buildNpcSprite("kai", 0)],
    "npc-lam": [buildNpcToHie(0), buildNpcToHie(1)],
    player
  };
}
