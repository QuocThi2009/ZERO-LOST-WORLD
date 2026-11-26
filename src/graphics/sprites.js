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
        interact: [0, 1].map(p => buildPlayerBaseFrame(dir, "interact", p, gender))
      };
    }
  }

  return {
    "tree-oak-0": buildOakTree(0),
    "tree-oak-1": buildOakTree(1),
    "tree-willow": buildWillowTree(),
    "tree-pine-0": buildPineTree(0),
    "tree-pine-1": buildPineTree(1),
    "rock-0": buildRock(0),
    "rock-1": buildRock(1),
    "rock-2": buildRock(2),
    "ruin-pillar": buildRuinPillar(),
    signpost: buildSignpost(),
    campfire: buildCampfire(),
    crystal: buildCrystalCluster(),
    herb: buildHerbSprite(),
    "berry-bush": buildBerryBush(),
    tablet: buildTabletSprite(),
    "village-house": buildVillageHouse(),
    "chest-closed": buildChestSprite("closed"),
    "chest-locked": buildChestSprite("locked"),
    "chest-open": buildChestSprite("open"),
    "npc-kai": [buildNpcSprite("kai", 0), buildNpcSprite("kai", 1)],
    "npc-lyra": [buildNpcSprite("lyra", 0), buildNpcSprite("lyra", 1)],
    "npc-mira": [buildNpcSprite("mira", 0), buildNpcSprite("mira", 1)],
    "npc-tohie": [buildNpcToHie(0), buildNpcToHie(1)],
    player
  };
}
