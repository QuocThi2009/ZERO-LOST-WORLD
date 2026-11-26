import { ITEMS, QUEST_DEFS } from "../data/worldContent.js";
import { triggerPlayerAction } from "../entities/player.js";

const NEAR_BUF = [];

export function findNearestInteractable(player, grid, gameState) {
  grid.queryRect(
    player.x - 62,
    player.y - 62,
    player.x + 62,
    player.y + 62,
    NEAR_BUF
  );

  let best = null;
  let bestDist = 56;
  for (let i = 0; i < NEAR_BUF.length; i++) {
    const prop = NEAR_BUF[i];
    if (!prop.interact) continue;
    if (prop.interact.kind === "resource" && gameState.state.collectedNodes.has(prop.interact.nodeId)) {
      continue;
    }
    const d = Math.hypot(player.x - prop.x, player.y - prop.y);
    if (d < bestDist) {
      bestDist = d;
      best = prop;
    }
  }
  return best;
}

export function createInteractionSystem({ player, grid, gameState, ui, audio, spawnFloatingText, onEnterInterior }) {
  // Theo dõi lần đầu gặp mỗi NPC
  const metNpc = new Set();

  function openNpcDialogue(npcId) {
    if (npcId === "tohie") {
      const isFirstMeet = !metNpc.has("tohie");
      metNpc.add("tohie");

      if (isFirstMeet) {
        ui.openDialogue({
          speaker: "ToHie",
          role: "Người Giữ Rừng Sương Cổ",
          text: "Chào lữ khách! Tôi là ToHie — người sống lâu nhất trong Rừng Sương huyền bí này. Thế giới ZERO có bốn vùng đất kỳ diệu, mỗi nơi đều ẩn chứa bí ẩn riêng. Hãy nói chuyện với Kai gần đây để bắt đầu hành trình khám phá nhé!",
          actions: [
            {
              label: "Cảm ơn ToHie!",
              primary: true,
              onClick: () => {
                ui.closeDialogue();
                ui.showToast("💚 ToHie: Chúc bạn có hành trình tuyệt vời!");
                audio?.playInteract?.();
              }
            },
            { label: "Thế giới này có gì?", onClick: () => {
              ui.closeDialogue();
              ui.openDialogue({
                speaker: "ToHie",
                role: "Người Giữ Rừng Sương Cổ",
                text: "Rừng Sương (Lost Forest) là nơi chúng ta đang đứng — cây cối cổ thụ và mạch tinh thể xanh. Phía Đông qua cầu gỗ là Azure Riverbank xanh biếc. Phía Nam là Sunken Ruins — Di Tích Chìm Cổ Đại. Và trên cao là Misty Pine Ridge — Đồi Thông Gió Sương. Bốn vùng đất, một thế giới đang chờ bạn!",
                actions: [{ label: "Thú vị quá!", primary: true, onClick: () => ui.closeDialogue() }]
              });
            }}
          ]
        });
      } else {
        // Lần sau gặp lại
        const lines = [
          "Rừng Sương hôm nay tĩnh lặng và bình yên... Bạn đã khám phá được những điều gì thú vị chưa?",
          "Mở bản đồ [M] để xem các vùng bạn đã đặt chân tới. Đừng quên khám phá cả bốn phương!",
          "Tinh thể lam ở ven hồ, thảo mộc dưới tán cây... Thiên nhiên luôn hào phóng với người có lòng kiên nhẫn.",
          "Kai sẽ cho bạn nhiệm vụ quan trọng. Lyra ở phía Nam biết nhiều bí ẩn của Di Tích Cổ. Hãy ghé thăm họ nhé!"
        ];
        const line = lines[Math.floor(Date.now() / 5000) % lines.length];
        ui.openDialogue({
          speaker: "ToHie",
          role: "Người Giữ Rừng Sương Cổ",
          text: line,
          actions: [{ label: "Cảm ơn, tạm biệt!", primary: true, onClick: () => ui.closeDialogue() }]
        });
      }
      return;
    }

    if (npcId === "kai") {
      const q = gameState.state.quests.q1_awakening;
      const def = QUEST_DEFS[0];

      if (q.status === "available") {
        ui.openDialogue({
          speaker: "Kai",
          role: "Người Gác Rừng Sương",
          text: "Chào mừng đến Lost Forest! Các mạch tinh thể quanh đây đang yếu dần. Hãy thu thập 3 Thảo Mộc Rừng và 3 Tinh Thể Lam (bạn có thể lội xuống hồ nông hoặc bơi ở hồ phía Đông Bắc) rồi quay lại gặp tôi.",
          actions: [
            {
              label: "Nhận nhiệm vụ",
              primary: true,
              onClick: () => {
                gameState.startQuest("q1_awakening");
                ui.closeDialogue();
                ui.showToast(`Nhiệm vụ mới: ${def.title}`);
                ui.refreshQuestTracker();
                audio?.playQuest?.();
              }
            },
            { label: "Để sau", onClick: () => ui.closeDialogue() }
          ]
        });
      } else if (q.status === "active") {
        const herbs = gameState.getItemCount("herb");
        const crys = gameState.getItemCount("azure_crystal");
        ui.openDialogue({
          speaker: "Kai",
          role: "Người Gác Rừng Sương",
          text: `Tiến độ hiện tại: ${Math.min(3, herbs)}/3 Thảo Mộc Rừng · ${Math.min(3, crys)}/3 Tinh Thể Lam. Mẹo nhỏ: mở Bản đồ [M] để xem vị trí cầu gỗ qua sông và các hồ nước.`,
          actions: [{ label: "Tiếp tục khám phá", primary: true, onClick: () => ui.closeDialogue() }]
        });
      } else if (q.status === "ready") {
        ui.openDialogue({
          speaker: "Kai",
          role: "Người Gác Rừng Sương",
          text: "Tuyệt vời! Nguồn sáng đã ổn định trở lại. Hãy nhận Bùa Gió Lữ Khách (+18% tốc độ) và Chìa Khóa Cổ — chiếc chìa khóa này mở được Rương Cổ tại Sunken Ruins ở phía Nam.",
          actions: [
            {
              label: "Hoàn thành & Nhận thưởng",
              primary: true,
              onClick: () => {
                const rewards = gameState.completeQuest("q1_awakening", player);
                ui.closeDialogue();
                for (let i = 0; i < rewards.length; i++) {
                  ui.showToast(`Nhận thưởng: ${ITEMS[rewards[i]].icon} ${ITEMS[rewards[i]].name}`);
                }
                ui.refreshQuestTracker();
                audio?.playQuest?.();
              }
            }
          ]
        });
      } else {
        ui.openDialogue({
          speaker: "Kai",
          role: "Người Gác Rừng Sương",
          text: "Khu rừng đang rất bình yên. Hãy qua cầu gỗ phía Đông tới Azure Riverbank hoặc đi xuống phía Nam gặp học giả Lyra tại Sunken Ruins nhé!",
          actions: [{ label: "Đóng", primary: true, onClick: () => ui.closeDialogue() }]
        });
      }
      return;
    }

    if (npcId === "lyra") {
      const q = gameState.state.quests.q2_ruins;
      const def = QUEST_DEFS[1];

      if (q.status === "available") {
        ui.openDialogue({
          speaker: "Lyra",
          role: "Học Giả Di Tích Cổ",
          text: "Tôi đang giải mã nguồn gốc vùng đất này. Hãy đọc 2 Bia Đá Cổ (ở Sunken Ruins và Đồi Thông Gió) cùng 2 Mảnh Cổ Vật từ các rương cổ rồi báo lại cho tôi.",
          actions: [
            {
              label: "Nhận nhiệm vụ",
              primary: true,
              onClick: () => {
                gameState.startQuest("q2_ruins");
                ui.closeDialogue();
                ui.showToast(`Nhiệm vụ mới: ${def.title}`);
                ui.refreshQuestTracker();
                audio?.playQuest?.();
              }
            },
            { label: "Đóng", onClick: () => ui.closeDialogue() }
          ]
        });
      } else if (q.status === "active") {
        const tabs = gameState.state.readTablets.size;
        const shards = gameState.getItemCount("relic_shard");
        ui.openDialogue({
          speaker: "Lyra",
          role: "Học Giả Di Tích Cổ",
          text: `Tiến độ: ${Math.min(2, tabs)}/2 Bia Đá Cổ · ${Math.min(2, shards)}/2 Mảnh Cổ Vật. Một mảnh nằm trong Rương Cổ ở ngay quảng trường này (cần Chìa Khóa Cổ từ Kai) hoặc trong Đầm Ngọc ở Azure Riverbank.`,
          actions: [{ label: "Đã hiểu", primary: true, onClick: () => ui.closeDialogue() }]
        });
      } else if (q.status === "ready") {
        ui.openDialogue({
          speaker: "Lyra",
          role: "Học Giả Di Tích Cổ",
          text: "Không ngờ bạn đã kết nối được ký ức của cả 4 vùng đất! Hãy nhận Huy Hiệu Lữ Hành (+28% tốc độ tổng) như dấu ấn của nhà thám hiểm thực thụ.",
          actions: [
            {
              label: "Hoàn thành & Nhận thưởng",
              primary: true,
              onClick: () => {
                const rewards = gameState.completeQuest("q2_ruins", player);
                ui.closeDialogue();
                for (let i = 0; i < rewards.length; i++) {
                  ui.showToast(`Nhận thưởng: ${ITEMS[rewards[i]].icon} ${ITEMS[rewards[i]].name}`);
                }
                ui.refreshQuestTracker();
                audio?.playQuest?.();
              }
            }
          ]
        });
      } else {
        ui.openDialogue({
          speaker: "Lyra",
          role: "Học Giả Di Tích Cổ",
          text: "Những dòng ký tự cổ đã sáng rực trở lại. Chúc bạn tận hưởng chuyến dạo bước bình yên khắp ZERO: LOST WORLD!",
          actions: [{ label: "Đóng", primary: true, onClick: () => ui.closeDialogue() }]
        });
      }
    }

    if (npcId === "mira") {
      const questId = "q3_harvest";
      const quest = gameState.state.quests[questId];
      const def = QUEST_DEFS.find(item => item.id === questId);
      if (quest.status === "available") {
        ui.openDialogue({
          speaker: "Mira", role: "Người làm vườn Azure Village",
          text: "Làng đang chuẩn bị bữa tiệc mùa xuân. Bạn giúp mình hái bốn quả mọng tím quanh lối mòn được không?",
          actions: [{ label: "Nhận việc", primary: true, onClick: () => {
            gameState.startQuest(questId); ui.closeDialogue();
            ui.showToast(`Nhiệm vụ mới: ${def.title}`); ui.refreshQuestTracker(); audio?.playQuest?.();
          } }, { label: "Để sau", onClick: () => ui.closeDialogue() }]
        });
      } else if (quest.status === "active") {
        const count = gameState.getItemCount("wild_berry");
        ui.openDialogue({ speaker: "Mira", role: "Người làm vườn Azure Village",
          text: `Bạn đã tìm được ${Math.min(4, count)}/4 quả mọng. Bụi quả mọc dọc lối mòn phía đông làng.`,
          actions: [{ label: "Mình sẽ tìm tiếp", primary: true, onClick: () => ui.closeDialogue() }] });
      } else if (quest.status === "ready") {
        ui.openDialogue({ speaker: "Mira", role: "Người làm vườn Azure Village",
          text: "Đủ quả cho cả làng rồi! Xin nhận vài tinh thể lam mình tìm thấy bên bờ suối.",
          actions: [{ label: "Nhận phần thưởng", primary: true, onClick: () => {
            const rewards = gameState.completeQuest(questId, player); ui.closeDialogue();
            for (const itemId of rewards) ui.showToast(`Nhận thưởng: ${ITEMS[itemId].icon} ${ITEMS[itemId].name}`);
            ui.refreshQuestTracker(); audio?.playQuest?.();
          } }] });
      } else {
        ui.openDialogue({ speaker: "Mira", role: "Người làm vườn Azure Village",
          text: "Cảm ơn bạn đã giúp làng. Hãy nghỉ chân và ngắm dòng suối nhé!",
          actions: [{ label: "Tạm biệt", primary: true, onClick: () => ui.closeDialogue() }] });
      }
    }
  }

  function handleInteract(target) {
    if (!target || !target.interact) return false;
    const info = target.interact;
    triggerPlayerAction(player, info.kind === "resource" ? "pickup" : "interact");

    if (info.kind === "npc") {
      audio?.playInteract?.();
      openNpcDialogue(info.npcId);
      return true;
    }

    if (info.kind === "door") {
      audio?.playDoor?.();
      onEnterInterior?.(info.interiorId);
      return true;
    }

    if (info.kind === "sign" || info.kind === "tablet") {
      audio?.playInteract?.();
      if (info.kind === "tablet" && !gameState.state.readTablets.has(info.tabletId)) {
        gameState.state.readTablets.add(info.tabletId);
        gameState.syncQuestReadiness();
        ui.showToast("Đã giải mã 1 Bia Đá Cổ");
        ui.refreshQuestTracker();
      }
      ui.openDialogue({
        speaker: info.title,
        role: info.kind === "tablet" ? "Bia Đá Cổ" : "Biển Chỉ Đường",
        text: info.text,
        actions: [{ label: "Đóng", primary: true, onClick: () => ui.closeDialogue() }]
      });
      return true;
    }

    if (info.kind === "chest") {
      if (gameState.state.openedChests.has(info.chestId)) {
        ui.showToast("Rương này đã được mở.");
        return true;
      }
      if (info.locked && !gameState.hasItem(info.requiredItem, 1)) {
        audio?.playInteract?.();
        const keyName = ITEMS[info.requiredItem]?.name || "Chìa khóa";
        ui.openDialogue({
          speaker: "Rương Cổ Bị Khóa",
          role: "Cần chìa khóa",
          text: `Chiếc rương này được niêm phong. Bạn cần có ${keyName} (phần thưởng từ nhiệm vụ của Kai) để mở.`,
          actions: [{ label: "Đóng", primary: true, onClick: () => ui.closeDialogue() }]
        });
        return true;
      }

      gameState.state.openedChests.add(info.chestId);
      target.spriteKey = "chest-open";
      target.interact.label = "Rương đã mở";
      audio?.playChest?.();

      for (let i = 0; i < info.rewards.length; i++) {
        const r = info.rewards[i];
        gameState.addItem(r.itemId, r.amount);
        const itemDef = ITEMS[r.itemId];
        ui.showToast(`+${r.amount} ${itemDef.icon} ${itemDef.name}`);
        spawnFloatingText?.(target.x, target.y - 18 - i * 14, `+${r.amount} ${itemDef.name}`, itemDef.color);
      }
      ui.refreshQuestTracker();
      return true;
    }

    if (info.kind === "resource") {
      if (gameState.state.collectedNodes.has(info.nodeId)) return false;
      gameState.state.collectedNodes.add(info.nodeId);
      target.solid = false;
      gameState.addItem(info.itemId, info.amount);
      const itemDef = ITEMS[info.itemId];
      if (info.itemId === "wild_berry") audio?.playForage?.();
      else audio?.playPickup?.();
      ui.showToast(`+${info.amount} ${itemDef.icon} ${itemDef.name}`);
      spawnFloatingText?.(target.x, target.y - 16, `+${info.amount} ${itemDef.name}`, itemDef.color);
      ui.refreshQuestTracker();
      return true;
    }

    return false;
  }

  return {
    findNearest: () => findNearestInteractable(player, grid, gameState),
    handleInteract
  };
}
