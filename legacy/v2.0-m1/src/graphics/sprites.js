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

function buildPlayerFrame(dir, stepIdx) {
  // 32x44 crisp modern pixel-art character: blue hoodie, black hair, backpack
  const { canvas, ctx } = makeCanvas(32, 44);
  const bob = stepIdx === 0 ? 0 : -1;

  // Ground shadow stays fixed
  softShadow(ctx, 16, 39, 10, 3.5, 0.32);

  ctx.save();
  ctx.translate(0, bob);
  if (dir === "left") {
    ctx.translate(32, 0);
    ctx.scale(-1, 1);
  }

  const walkA = stepIdx === 1 ? 1 : stepIdx === 2 ? -1 : 0;
  const walkB = -walkA;

  // Boots & dark pants
  px(ctx, 10, 27, 5, 8 + walkA, "#1b2436");
  px(ctx, 17, 27, 5, 8 + walkB, "#1b2436");
  px(ctx, 9, 34 + walkA, 6, 4, "#798396");
  px(ctx, 10, 34 + walkA, 4, 2, "#a7b1c4");
  px(ctx, 17, 34 + walkB, 6, 4, "#798396");
  px(ctx, 18, 34 + walkB, 4, 2, "#a7b1c4");

  // Explorer backpack (drawn behind torso on side/down, on back when facing up)
  if (dir !== "up") {
    px(ctx, 6, 15, 5, 12, "#493728");
    px(ctx, 7, 16, 3, 9, "#78583d");
    px(ctx, 7, 17, 3, 2, "#9f7a58");
  }

  // Blue hoodie torso & sleeves
  px(ctx, 9, 15, 14, 14, "#152a43");
  px(ctx, 10, 16, 12, 11, "#26466d");
  px(ctx, 11, 16, 10, 6, "#345e8f");
  // Sleeves
  px(ctx, 7, 17, 3, 9, "#213d5e");
  px(ctx, 22, 17, 3, 9, "#213d5e");
  // Hands
  px(ctx, 7, 25, 3, 2, "#e3b38d");
  px(ctx, 22, 25, 3, 2, "#e3b38d");

  if (dir === "up") {
    // Backpack centered on back when facing away
    px(ctx, 10, 15, 12, 12, "#493728");
    px(ctx, 11, 16, 10, 10, "#78583d");
    px(ctx, 12, 17, 8, 2, "#a37e5a");
    px(ctx, 14, 21, 4, 2, "#c2ccd6");
  } else {
    // Hoodie pocket & cyan-tinted/silver drawstrings
    px(ctx, 12, 23, 8, 4, "#18304d");
    px(ctx, 13, 18, 1, 5, "#c3d4e6");
    px(ctx, 18, 18, 1, 5, "#c3d4e6");
    // Hood collar
    px(ctx, 10, 14, 12, 3, "#1d3756");
  }

  // Head & ears
  px(ctx, 9, 5, 14, 11, "#ebb992");
  px(ctx, 8, 9, 2, 4, "#d9a27b");
  px(ctx, 22, 9, 2, 4, "#d9a27b");

  // Layered modern black hair
  px(ctx, 9, 2, 14, 5, "#191b26");
  px(ctx, 8, 4, 16, 5, "#232736");
  px(ctx, 11, 1, 10, 3, "#2d3245");

  if (dir === "up") {
    px(ctx, 9, 4, 14, 11, "#1d202d");
    px(ctx, 11, 5, 10, 6, "#282c3d");
  } else if (dir === "right" || dir === "left") {
    px(ctx, 8, 5, 6, 8, "#1d202d");
    px(ctx, 11, 12, 10, 3, "#dfaa84");
    px(ctx, 19, 9, 2, 3, "#1d2635");
    px(ctx, 19, 9, 1, 1, "#dce6f2");
  } else {
    px(ctx, 8, 6, 3, 5, "#1d202d");
    px(ctx, 21, 6, 3, 5, "#1d202d");
    px(ctx, 11, 12, 10, 3, "#dfaa84");
    // Crisp eyes
    px(ctx, 12, 9, 2, 3, "#1d2635");
    px(ctx, 18, 9, 2, 3, "#1d2635");
    px(ctx, 12, 9, 1, 1, "#dce6f2");
    px(ctx, 18, 9, 1, 1, "#dce6f2");
  }

  ctx.restore();
  return { canvas, anchorX: 16, anchorY: 37, w: 32, h: 44 };
}

export function createSpriteBank() {
  const sprites = {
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
    player: {
      down: [0, 1, 2].map(i => buildPlayerFrame("down", i)),
      up: [0, 1, 2].map(i => buildPlayerFrame("up", i)),
      right: [0, 1, 2].map(i => buildPlayerFrame("right", i)),
      left: [0, 1, 2].map(i => buildPlayerFrame("left", i))
    }
  };
  return sprites;
}
