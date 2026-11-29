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

export function createInteractionSystem({ player, grid, gameState, ui, audio, spawnFloatingText, onEnterInterior, onSave }) {
  // Theo dõi lần đầu gặp mỗi NPC
  const metNpc = new Set();

  function openNpcDialogue(npcId) {
    if (npcId === "eira") {
      const id = "q5_whispering_valley";
      const quest = gameState.state.quests[id];
      const def = QUEST_DEFS.find(q => q.id === id);
      if (quest.status === "available") {
        ui.openDialogue({ speaker: "Eira", role: "Người giữ Mạch Suối Bạc",
          text: "Mạch suối trong thung lũng đã lặng im. Ba bia đá cổ vẫn ghi nhớ khúc hát của nó, còn một Hạt Giống Thì Thầm có thể đánh thức dòng nước. Bạn giúp tôi nhé?",
          actions: [{ label: "Cùng khôi phục dòng suối", primary: true, onClick: () => {
            gameState.startQuest(id); ui.closeDialogue(); ui.refreshQuestTracker();
            ui.showToast(`Nhiệm vụ mới: ${def.title}`); audio?.playQuest?.();
          } }, { label: "Để sau nhé", onClick: () => ui.closeDialogue() }] });
      } else if (quest.status === "active") {
        const stones = gameState.getRequirementProgress(def.requirements[0]);
        const seed = gameState.getItemCount("hollow_seed");
        ui.openDialogue({ speaker: "Eira", role: "Người giữ Mạch Suối Bạc",
          text: `Mạch nước cần ba bia đá trong thung lũng (${stones}/3) và một Hạt Giống Thì Thầm (${Math.min(1, seed)}/1).`,
          actions: [{ label: "Tôi sẽ tiếp tục tìm", primary: true, onClick: () => ui.closeDialogue() }] });
      } else if (quest.status === "ready") {
        ui.openDialogue({ speaker: "Eira", role: "Người giữ Mạch Suối Bạc",
          text: "Những bia đá lại ngân vang. Lối vào Hang Vọng Âm đã mở; xin nhận món quà nhỏ từ dòng suối cho chuyến đi của bạn.",
          actions: [{ label: "Đánh thức mạch suối", primary: true, onClick: () => {
            const rewards = gameState.completeQuest(id, player); ui.closeDialogue();
            for (const itemId of rewards) ui.showToast(`Phần thưởng: ${ITEMS[itemId].icon} ${ITEMS[itemId].name}`);
            ui.refreshQuestTracker(); audio?.playQuest?.();
          } }] });
      } else {
        ui.openDialogue({ speaker: "Eira", role: "Người giữ Mạch Suối Bạc",
          text: "Khúc hát dịu êm của dòng suối đã trở lại. Cảm ơn bạn đã giúp cả thung lũng.",
          actions: [{ label: "Tạm biệt Eira", primary: true, onClick: () => ui.closeDialogue() }] });
      }
      return;
    }

    if (npcId === "an" || npcId === "tala") {
      const villageQuest = npcId === "an";
      const id = villageQuest ? "q6_abandoned_hamlet" : "q7_alpine_spring";
      const def = QUEST_DEFS.find(quest => quest.id === id);
      const quest = gameState.state.quests[id];
      const speaker = villageQuest ? "An" : "Tala";
      const role = villageQuest ? "Khách lữ hành tìm chuyện cũ" : "Người dẫn đường miền núi";
      if (quest.status === "available") {
        ui.openDialogue({ speaker, role,
          text: villageQuest
            ? "Tôi đang lần theo dấu vết những gia đình rời xóm sau trận lũ. Hai cuốn nhật ký còn nằm đâu đó trong những căn nhà cũ. Bạn giúp tôi gom chúng lại chứ?"
            : "Mạch nước trên đỉnh gió đã đổi dòng. Hãy tìm tinh thể xanh trong hõm núi; ánh sáng của nó sẽ cho biết dòng suối bắt nguồn từ đâu.",
          actions: [{ label: "Nhận nhiệm vụ", primary: true, onClick: () => {
            gameState.startQuest(id); ui.closeDialogue(); ui.refreshQuestTracker();
            ui.showToast(`Nhiệm vụ mới: ${def.title}`); audio?.playQuest?.();
          } }, { label: "Để sau", onClick: () => ui.closeDialogue() }] });
      } else if (quest.status === "active") {
        const progress = gameState.getRequirementProgress(def.requirements[0]);
        const target = def.requirements[0].target;
        ui.openDialogue({ speaker, role,
          text: villageQuest
            ? `Bạn đã tìm được ${progress}/${target} cuốn nhật ký. Hãy xem quanh các căn nhà và quảng trường phủ cỏ.`
            : `Tinh thể đỉnh gió: ${progress}/${target}. Hõm núi nằm ở cuối con đường mòn phía bắc chòi ngắm mây.`,
          actions: [{ label: "Tiếp tục khám phá", primary: true, onClick: () => ui.closeDialogue() }] });
      } else if (quest.status === "ready") {
        ui.openDialogue({ speaker, role,
          text: villageQuest
            ? "Những trang giấy kể rằng dân làng đã rời đi để bảo vệ con suối. Cảm ơn bạn đã giúp họ được nhớ đến."
            : "Tinh thể đã chỉ ra mạch nước ẩn dưới hõm đá. Tôi gửi bạn bản đồ lối núi để hành trình tiếp theo an toàn hơn.",
          actions: [{ label: "Hoàn thành & nhận thưởng", primary: true, onClick: () => {
            const rewards = gameState.completeQuest(id, player); ui.closeDialogue();
            for (const itemId of rewards) ui.showToast(`Nhận thưởng: ${ITEMS[itemId].icon} ${ITEMS[itemId].name}`);
            ui.refreshQuestTracker(); audio?.playQuest?.();
          } }] });
      } else {
        ui.openDialogue({ speaker, role,
          text: villageQuest ? "Tôi sẽ kể câu chuyện của xóm cũ cho những ai còn nhớ dòng suối này." : "Từ chòi ngắm mây, bạn có thể nhìn thấy con đường dọc theo sườn núi.",
          actions: [{ label: "Tạm biệt", primary: true, onClick: () => ui.closeDialogue() }] });
      }
      return;
    }

    if (npcId === "lam") {
      const id = "q8_wildlife_observations";
      const quest = gameState.state.quests[id];
      const def = QUEST_DEFS.find(entry => entry.id === id);
      if (quest.status === "available") {
        ui.openDialogue({ speaker: "Lâm", role: "Nhà tự nhiên học",
          text: "Tôi đang ghi lại những loài vật còn sinh sống quanh các miền đất. Hãy quan sát ba loài khác nhau, giữ khoảng cách vừa đủ để chúng không hoảng sợ, rồi kể cho tôi nghe nhé.",
          actions: [{ label: "Nhận nhiệm vụ", primary: true, onClick: () => {
            gameState.startQuest(id); ui.closeDialogue(); ui.refreshQuestTracker();
            ui.showToast(`Nhiệm vụ mới: ${def.title}`); audio?.playQuest?.();
          } }, { label: "Để sau", onClick: () => ui.closeDialogue() }] });
      } else if (quest.status === "active") {
        ui.openDialogue({ speaker: "Lâm", role: "Nhà tự nhiên học",
          text: `Bạn đã quan sát ${gameState.getRequirementProgress(def.requirements[0])}/3 loài khác nhau. Tìm dấu chân quanh rừng, hồ và bờ suối.`,
          actions: [{ label: "Tiếp tục", primary: true, onClick: () => ui.closeDialogue() }] });
      } else if (quest.status === "ready") {
        ui.openDialogue({ speaker: "Lâm", role: "Nhà tự nhiên học",
          text: "Những quan sát này sẽ giúp bảo vệ các loài vật và nơi sinh sống của chúng. Cảm ơn bạn đã đi nhẹ và quan sát thật kiên nhẫn.",
          actions: [{ label: "Hoàn thành & nhận thưởng", primary: true, onClick: () => {
            const rewards = gameState.completeQuest(id, player); ui.closeDialogue();
            for (const itemId of rewards) ui.showToast(`Nhận thưởng: ${ITEMS[itemId].icon} ${ITEMS[itemId].name}`);
            ui.refreshQuestTracker(); audio?.playQuest?.(); onSave?.();
          } }] });
      } else {
        ui.openDialogue({ speaker: "Lâm", role: "Nhà tự nhiên học", text: "Hãy tiếp tục quan sát thiên nhiên mà không làm xáo trộn nơi ở của chúng nhé.",
          actions: [{ label: "Tạm biệt", primary: true, onClick: () => ui.closeDialogue() }] });
      }
      return;
    }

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
                text: "Rừng Sương Cổ là nơi chúng ta đang đứng — cây cối cổ thụ và mạch tinh thể xanh. Phía Đông qua cầu gỗ là Bờ Suối Ngọc xanh biếc. Phía Nam là Tàn Tích Chìm. Và trên cao là Đồi Thông Sương. Bốn vùng đất, một thế giới đang chờ bạn!",
                actions: [{ label: "Thú vị quá!", primary: true, onClick: () => ui.closeDialogue() }]
              });
            }}
          ]
        });
      } else {
        // Lần sau gặp lại
        const journey = gameState.state.quests.q4_four_lands;
        const journeyDef = QUEST_DEFS.find(q => q.id === "q4_four_lands");
        if (journey.status === "available") {
          ui.openDialogue({ speaker: "ToHie", role: "Người giữ rừng sương cổ",
            text: "Mỗi miền đất đều có một câu chuyện riêng. Hãy ghé thăm cả bốn vùng rồi quay lại kể cho tôi nghe nhé.",
            actions: [{ label: "Nhận chuyến khám phá", primary: true, onClick: () => {
              gameState.startQuest("q4_four_lands"); ui.closeDialogue();
              ui.showToast(`Nhiệm vụ mới: ${journeyDef.title}`); ui.refreshQuestTracker(); audio?.playQuest?.();
            } }, { label: "Để sau", onClick: () => ui.closeDialogue() }] });
          return;
        }
        if (journey.status === "active") {
          const count = gameState.getRequirementProgress(journeyDef.requirements[0]);
          ui.openDialogue({ speaker: "ToHie", role: "Người giữ rừng sương cổ",
            text: `Bạn đã đặt chân tới ${count}/4 miền đất. Hãy tiếp tục theo những con đường và cây cầu trên bản đồ.`,
            actions: [{ label: "Tiếp tục", primary: true, onClick: () => ui.closeDialogue() }] });
          return;
        }
        if (journey.status === "ready") {
          ui.openDialogue({ speaker: "ToHie", role: "Người giữ rừng sương cổ",
            text: "Bạn đã khám phá đủ bốn miền. Những câu chuyện của bạn sẽ giúp người làng hiểu thế giới rộng lớn hơn.",
            actions: [{ label: "Kể hành trình", primary: true, onClick: () => {
              const rewards = gameState.completeQuest("q4_four_lands", player); ui.closeDialogue();
              for (const itemId of rewards) ui.showToast(`Nhận thưởng: ${ITEMS[itemId].icon} ${ITEMS[itemId].name}`);
              ui.refreshQuestTracker(); audio?.playQuest?.();
            } }] });
          return;
        }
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
          text: "Chào mừng đến Rừng Sương Cổ! Các mạch tinh thể quanh đây đang yếu dần. Hãy thu thập 3 Thảo Mộc Rừng và 3 Tinh Thể Lam (bạn có thể lội xuống hồ nông hoặc bơi ở hồ phía Đông Bắc) rồi quay lại gặp tôi.",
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
          text: "Tuyệt vời! Nguồn sáng đã ổn định trở lại. Hãy nhận Bùa Gió Lữ Khách (+18% tốc độ) và Chìa Khóa Cổ — chiếc chìa khóa này mở được Rương Cổ tại Tàn Tích Chìm ở phía Nam.",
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
          text: "Khu rừng đang rất bình yên. Hãy qua cầu gỗ phía Đông tới Bờ Suối Ngọc hoặc đi xuống phía Nam gặp học giả Lyra tại Tàn Tích Chìm nhé!",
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
          text: "Tôi đang giải mã nguồn gốc vùng đất này. Hãy đọc 2 Bia Đá Cổ (ở Tàn Tích Chìm và Đồi Thông Gió) cùng 2 Mảnh Cổ Vật từ các rương cổ rồi báo lại cho tôi.",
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
          text: `Tiến độ: ${Math.min(2, tabs)}/2 Bia Đá Cổ · ${Math.min(2, shards)}/2 Mảnh Cổ Vật. Một mảnh nằm trong Rương Cổ ở ngay quảng trường này (cần Chìa Khóa Cổ từ Kai) hoặc trong Đầm Ngọc ở Bờ Suối Ngọc.`,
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
          speaker: "Mira", role: "Người làm vườn Làng Suối Ngọc",
          text: "Làng đang chuẩn bị bữa tiệc mùa xuân. Bạn giúp mình hái bốn quả mọng tím quanh lối mòn được không?",
          actions: [{ label: "Nhận việc", primary: true, onClick: () => {
            gameState.startQuest(questId); ui.closeDialogue();
            ui.showToast(`Nhiệm vụ mới: ${def.title}`); ui.refreshQuestTracker(); audio?.playQuest?.();
          } }, { label: "Để sau", onClick: () => ui.closeDialogue() }]
        });
      } else if (quest.status === "active") {
        const count = gameState.getItemCount("wild_berry");
        ui.openDialogue({ speaker: "Mira", role: "Người làm vườn Làng Suối Ngọc",
          text: `Bạn đã tìm được ${Math.min(4, count)}/4 quả mọng. Bụi quả mọc dọc lối mòn phía đông làng.`,
          actions: [{ label: "Mình sẽ tìm tiếp", primary: true, onClick: () => ui.closeDialogue() }] });
      } else if (quest.status === "ready") {
        ui.openDialogue({ speaker: "Mira", role: "Người làm vườn Làng Suối Ngọc",
          text: "Đủ quả cho cả làng rồi! Xin nhận vài tinh thể lam mình tìm thấy bên bờ suối.",
          actions: [{ label: "Nhận phần thưởng", primary: true, onClick: () => {
            const rewards = gameState.completeQuest(questId, player); ui.closeDialogue();
            for (const itemId of rewards) ui.showToast(`Nhận thưởng: ${ITEMS[itemId].icon} ${ITEMS[itemId].name}`);
            ui.refreshQuestTracker(); audio?.playQuest?.();
          } }] });
      } else {
        ui.openDialogue({ speaker: "Mira", role: "Người làm vườn Làng Suối Ngọc",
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

    if (info.kind === "wildlife") {
      audio?.playInteract?.();
      const observed = gameState.observeWildlife(info.species);
      if (observed) {
        const count = gameState.getRequirementProgress({ type: "wildlife", target: 3 });
        ui.showToast(`Bạn đã quan sát ${info.label.replace("Quan sát ", "")}${count ? ` · ${count}/3 loài` : ""}.`);
        ui.refreshQuestTracker(); onSave?.();
      } else {
        ui.showToast("Bạn đã ghi nhận loài này rồi. Hãy tìm một loài khác để quan sát.");
      }
      return true;
    }

    if (info.kind === "door") {
      if (info.requiredQuest && gameState.state.quests[info.requiredQuest]?.status !== "completed") {
        const valleyEntrance = info.requiredQuest === "q5_whispering_valley";
        ui.openDialogue({ speaker: valleyEntrance ? "Hang Vọng Âm" : "Hõm Đá Mạch Gió", role: "Lối vào đang khép kín",
          text: valleyEntrance
            ? "Hãy giúp Eira đọc ba bia đá và tìm Hạt Giống Thì Thầm. Khi mạch suối được đánh thức, lối hang cổ sẽ mở ra."
            : "Hãy trò chuyện với Tala và tìm tinh thể đỉnh gió để lần theo mạch nước trên cao.",
          actions: [{ label: "Đã hiểu", primary: true, onClick: () => ui.closeDialogue() }] });
        return true;
      }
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
