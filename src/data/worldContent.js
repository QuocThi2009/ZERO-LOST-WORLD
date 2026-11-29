export const ITEMS = {
  herb: {
    id: "herb",
    name: "Thảo Mộc Rừng",
    category: "Tài nguyên",
    icon: "🌿",
    color: "#7be098",
    description: "Lá thảo mộc tươi mọc ở vùng đất ẩm và ven hồ Rừng Sương Cổ."
  },
  azure_crystal: {
    id: "azure_crystal",
    name: "Tinh Thể Lam",
    category: "Tài nguyên",
    icon: "💎",
    color: "#49d9ed",
    description: "Tinh thể năng lượng tự nhiên phát sáng dịu trên mặt nước và đất cổ."
  },
  relic_shard: {
    id: "relic_shard",
    name: "Mảnh Cổ Vật",
    category: "Cổ vật",
    icon: "🔷",
    color: "#74e8f8",
    description: "Mảnh đá khắc ký tự cổ từ Tàn Tích Chìm và Đầm Ngọc."
  },
  ancient_key: {
    id: "ancient_key",
    name: "Chìa Khóa Cổ",
    category: "Chìa khóa",
    icon: "🗝️",
    color: "#f2cd6d",
    description: "Dùng để mở chiếc rương cổ bị khóa tại quảng trường Tàn Tích Chìm."
  },
  wind_charm: {
    id: "wind_charm",
    name: "Bùa Gió Lữ Khách",
    category: "Trang bị",
    icon: "🪶",
    color: "#a8f0bd",
    description: "Tăng +18% tốc độ di chuyển khi đi bộ, lội nước và bơi."
  },
  explorer_emblem: {
    id: "explorer_emblem",
    name: "Huy Hiệu Lữ Hành",
    category: "Danh hiệu",
    icon: "🧭",
    color: "#49d9ed",
    description: "Chứng nhận người khám phá 4 vùng đất. Tăng tổng tốc độ lên +28%."
  },
  hollow_seed: {
    id: "hollow_seed",
    name: "Hạt giống thì thầm",
    category: "Đồ nhiệm vụ",
    icon: "🌱",
    color: "#b9edbd",
    description: "Hạt giống phát sáng dịu, được tìm thấy bên dòng suối cổ ở Thung Lũng Thì Thầm."
  },
  wild_berry: {
    id: "wild_berry",
    name: "Quả Mọng Rừng",
    category: "Thực phẩm",
    icon: "🫐",
    color: "#c49bf2",
    description: "Quả mọng ngọt ven bờ Suối Ngọc."
  },
  old_journal: {
    id: "old_journal",
    name: "Nhật Ký Cũ",
    category: "Kỷ vật",
    icon: "📔",
    color: "#d8bd83",
    description: "Những trang giấy ố màu ghi lại ngày cuối cùng của xóm cũ bên suối."
  },
  village_token: {
    id: "village_token",
    name: "Huy Hiệu Xóm Cũ",
    category: "Kỷ vật",
    icon: "🪙",
    color: "#e9c77a",
    description: "Miếng huy hiệu của những người từng sống bên con suối bạc."
  },
  alpine_crystal: {
    id: "alpine_crystal",
    name: "Tinh Thể Đỉnh Gió",
    category: "Tài nguyên",
    icon: "💠",
    color: "#a8e8ed",
    description: "Tinh thể trong veo hình thành quanh mạch nước trên cao nguyên."
  },
  ridge_map: {
    id: "ridge_map",
    name: "Bản Đồ Đường Núi",
    category: "Kỷ vật",
    icon: "🗺️",
    color: "#d8d39a",
    description: "Bản đồ cũ chỉ lối mòn quanh dãy núi và các mạch suối."
  }
};

export const QUEST_DEFS = [
  {
    id: "q1_awakening",
    title: "Ánh Sáng Rừng Sương",
    giver: "Kai",
    summary: "Thu thập 3 Thảo Mộc Rừng và 3 Tinh Thể Lam rồi quay lại gặp Kai tại Trại Rừng Sương.",
    requirements: [
      { type: "item", itemId: "herb", label: "Thảo Mộc Rừng", target: 3 },
      { type: "item", itemId: "azure_crystal", label: "Tinh Thể Lam", target: 3 }
    ],
    rewards: ["wind_charm", "ancient_key"],
    marker: { x: 1135, y: 845, label: "Kai · Trại Rừng Sương" }
  },
  {
    id: "q2_ruins",
    title: "Tiếng Vọng Di Tích",
    giver: "Lyra",
    summary: "Đọc 2 Bia Đá Cổ và thu thập 2 Mảnh Cổ Vật (từ rương khóa hoặc Đầm Ngọc), sau đó gặp Lyra tại Tàn Tích Chìm.",
    requirements: [
      { type: "tablet", label: "Bia Đá Cổ đã đọc", target: 2 },
      { type: "item", itemId: "relic_shard", label: "Mảnh Cổ Vật", target: 2 }
    ],
    rewards: ["explorer_emblem"],
    marker: { x: 1130, y: 2610, label: "Lyra · Tàn Tích Chìm" }
  },
  {
    id: "q3_harvest",
    title: "Mùa Quả Mọng",
    giver: "Mira",
    summary: "Tìm 4 quả mọng quanh Bờ Suối Ngọc rồi mang về cho Mira.",
    requirements: [{ type: "item", itemId: "wild_berry", label: "Quả Mọng Rừng", target: 4 }],
    rewards: ["azure_crystal", "azure_crystal", "azure_crystal"],
    marker: { x: 3700, y: 920, label: "Mira · Làng Suối Ngọc" }
  },
  {
    id: "q4_four_lands",
    title: "Dấu chân bốn miền",
    giver: "ToHie",
    summary: "Khám phá Rừng Sương Cổ, Bờ Suối Ngọc, Tàn Tích Chìm và Đồi Thông Sương, rồi kể cho ToHie nghe về hành trình.",
    requirements: [{ type: "regions", regionIds: ["lost-forest", "azure-riverbank", "sunken-ruins", "misty-ridge"], label: "Miền đất đã khám phá", target: 4 }],
    rewards: ["herb", "azure_crystal"],
    marker: { x: 1055, y: 760, label: "ToHie · Rừng Sương Cổ" }
  },
  {
    id: "q5_whispering_valley",
    title: "Khúc hát dưới lòng suối",
    giver: "Eira",
    summary: "Đọc ba bia đá ven suối và tìm Hạt giống thì thầm để đánh thức mạch nước trong thung lũng.",
    requirements: [
      { type: "tablets", tabletIds: ["tablet_valley_west", "tablet_valley_spring", "tablet_valley_east"], label: "Bia đá thung lũng đã đọc", target: 3 },
      { type: "item", itemId: "hollow_seed", label: "Hạt giống thì thầm", target: 1 }
    ],
    rewards: ["azure_crystal", "relic_shard"],
    marker: { x: 6060, y: 845, label: "Eira · Thung Lũng Thì Thầm" }
  },
  {
    id: "q6_abandoned_hamlet",
    title: "Ký Ức Xóm Cũ",
    giver: "An",
    summary: "Tìm hai cuốn nhật ký còn sót lại trong xóm cũ bên suối rồi mang về cho An.",
    requirements: [{ type: "item", itemId: "old_journal", label: "Nhật Ký Cũ", target: 2 }],
    rewards: ["village_token", "relic_shard"],
    marker: { x: 6145, y: 4610, label: "An · Xóm Cũ Bên Suối" }
  },
  {
    id: "q7_alpine_spring",
    title: "Mạch Nước Trên Cao",
    giver: "Tala",
    summary: "Tìm tinh thể tại hõm núi để giúp Tala lần theo dòng suối bắt nguồn từ đỉnh gió.",
    requirements: [{ type: "item", itemId: "alpine_crystal", label: "Tinh Thể Đỉnh Gió", target: 1 }],
    rewards: ["ridge_map", "azure_crystal"],
    marker: { x: 4360, y: 3530, label: "Tala · Chòi Ngắm Mây" }
  },
  {
    id: "q8_wildlife_observations",
    title: "Bạn Bè Của Rừng",
    giver: "Lâm",
    summary: "Quan sát ba loài động vật khác nhau quanh các miền đất rồi kể lại cho Lâm.",
    requirements: [{ type: "wildlife", label: "Loài động vật đã quan sát", target: 3 }],
    rewards: ["herb", "azure_crystal"],
    marker: { x: 1390, y: 720, label: "Lâm · Trạm Quan Sát Rừng" }
  }
];

export const SIGN_DATA = [
  {
    id: "sign_camp",
    x: 1245,
    y: 830,
    title: "Trại Rừng Sương",
    text: "Đông: Cầu Gỗ qua sông sâu · Nam: Đường Đá vào Tàn Tích Chìm · Sông sâu có thể đi thuyền; hồ nông có thể lội hoặc bơi."
  },
  {
    id: "sign_east_bridge",
    x: 2350,
    y: 845,
    title: "Bờ Tây Sông Ngọc",
    text: "Sông sâu chảy xiết. Bạn có thể tự động lên thuyền khi đi vào dòng nước; cây cầu gỗ phía trước là lối băng qua an toàn."
  },
  {
    id: "sign_ruins_gate",
    x: 1125,
    y: 1765,
    title: "Cổng Vào Tàn Tích Chìm",
    text: "Khu di tích cổ nằm phía Nam. Hai bên quảng trường có hào nước sâu, hãy đi theo trục đường đá chính hoặc cầu đá phía Đông."
  },
  {
    id: "sign_azure_bank",
    x: 3110,
    y: 845,
    title: "Bờ Suối Ngọc",
    text: "Nhánh suối phía Nam cạn có thể lội qua. Đầm Ngọc ở phía Đông (x≈4100) đủ an toàn để bơi tới rương kho báu."
  },
  {
    id: "sign_ridge",
    x: 3490,
    y: 1840,
    title: "Lối Lên Đồi Thông Sương",
    text: "Vùng đồi thông gió lạnh. Đi tiếp về phía Nam tới trại ngắm cảnh để tìm Bia Đá Cổ và rương tiếp tế."
  }
];
