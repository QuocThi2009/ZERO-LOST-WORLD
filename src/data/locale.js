export const WORLD_TEXT = Object.freeze({
  regions: {
    "lost-forest": { name: "Rừng Sương Cổ", subtitle: "Khu rừng cổ thụ phủ sương sớm" },
    "azure-riverbank": { name: "Bờ Suối Ngọc", subtitle: "Dòng suối ngọc và bờ đá xanh lam" },
    "sunken-ruins": { name: "Tàn Tích Chìm", subtitle: "Tàn tích đá cổ khắc ánh sáng xanh" },
    "misty-ridge": { name: "Đồi Thông Sương", subtitle: "Đồi thông gió lạnh và vách đá cao" },
    "whispering-valley": { name: "Thung Lũng Thì Thầm", subtitle: "Thung lũng cổ bên Suối Bạc" }
  },
  locations: {
    abandonedHamlet: "Xóm Cũ Bên Suối",
    mountainLookout: "Chòi Ngắm Mây",
    mountainHollow: "Hõm Đá Mạch Gió",
    waterfall: "Thác Mạch Nguồn"
  },
  actions: {
    board: "Đọc bảng chỉ đường",
    collect: "Thu thập",
    observe: "Quan sát động vật",
    boat: "Đang chèo thuyền",
    shallowWater: "Đang lội nước",
    land: "Trên cạn"
  },
  wildlife: {
    rabbit: "thỏ rừng",
    deer: "nai",
    squirrel: "sóc",
    duck: "vịt trời",
    butterfly: "bướm",
    turtle: "rùa suối",
    frog: "ếch suối",
    songbird: "chim rừng"
  }
});

export function regionText(id) {
  return WORLD_TEXT.regions[id] || { name: id, subtitle: "" };
}
