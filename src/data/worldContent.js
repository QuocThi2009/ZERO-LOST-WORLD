export const ITEMS = {
  herb: {
    id: "herb",
    name: "Thảo Mộc Rừng",
    category: "Tài nguyên",
    icon: "🌿",
    color: "#7be098",
    description: "Lá thảo mộc tươi mọc ở vùng đất ẩm và ven hồ Lost Forest."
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
    description: "Mảnh đá khắc ký tự cổ từ Sunken Ruins và Đầm Ngọc."
  },
  ancient_key: {
    id: "ancient_key",
    name: "Chìa Khóa Cổ",
    category: "Chìa khóa",
    icon: "🗝️",
    color: "#f2cd6d",
    description: "Dùng để mở Rương Cổ Bị Khóa tại quảng trường Sunken Ruins."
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
  wild_berry: {
    id: "wild_berry",
    name: "Quả Mọng Rừng",
    category: "Thực phẩm",
    icon: "🫐",
    color: "#c49bf2",
    description: "Quả mọng ngọt quanh Azure Riverbank."
  }
};

export const QUEST_DEFS = [
  {
    id: "q1_awakening",
    title: "Ánh Sáng Rừng Sương",
    giver: "Kai",
    summary: "Thu thập 3 Thảo Mộc Rừng và 3 Tinh Thể Lam rồi quay lại gặp Kai tại trại Lost Forest.",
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
    summary: "Đọc 2 Bia Đá Cổ và thu thập 2 Mảnh Cổ Vật (từ rương khóa hoặc Đầm Ngọc), sau đó gặp Lyra ở Sunken Ruins.",
    requirements: [
      { type: "tablet", label: "Bia Đá Cổ đã đọc", target: 2 },
      { type: "item", itemId: "relic_shard", label: "Mảnh Cổ Vật", target: 2 }
    ],
    rewards: ["explorer_emblem"],
    marker: { x: 1130, y: 2610, label: "Lyra · Sunken Ruins" }
  },
  {
    id: "q3_harvest",
    title: "Mùa Quả Mọng",
    giver: "Mira",
    summary: "Tìm 4 quả mọng quanh Azure Riverbank rồi mang về cho Mira.",
    requirements: [{ type: "item", itemId: "wild_berry", label: "Quả Mọng Rừng", target: 4 }],
    rewards: ["azure_crystal", "azure_crystal", "azure_crystal"],
    marker: { x: 3700, y: 920, label: "Mira · Azure Village" }
  }
];

export const SIGN_DATA = [
  {
    id: "sign_camp",
    x: 1245,
    y: 830,
    title: "Trại Rừng Sương",
    text: "Đông: Cầu Gỗ qua sông sâu Azure River · Nam: Đường Đá vào Sunken Ruins · Các hồ cạn & hồ xanh lam đều có thể lội hoặc bơi."
  },
  {
    id: "sign_east_bridge",
    x: 2350,
    y: 845,
    title: "Bờ Tây Azure River",
    text: "Dòng sông phía trước rất sâu và chảy xiết, không thể bơi qua. Hãy đi thẳng qua Cầu Gỗ để sang Azure Riverbank."
  },
  {
    id: "sign_ruins_gate",
    x: 1125,
    y: 1765,
    title: "Cổng Vào Sunken Ruins",
    text: "Khu di tích cổ nằm phía Nam. Hai bên quảng trường có hào nước sâu, hãy đi theo trục đường đá chính hoặc cầu đá phía Đông."
  },
  {
    id: "sign_azure_bank",
    x: 3110,
    y: 845,
    title: "Azure Riverbank",
    text: "Nhánh suối phía Nam cạn có thể lội qua. Đầm Ngọc ở phía Đông (x≈4100) đủ an toàn để bơi tới rương kho báu."
  },
  {
    id: "sign_ridge",
    x: 3490,
    y: 1840,
    title: "Lối Lên Misty Pine Ridge",
    text: "Vùng đồi thông gió lạnh. Đi tiếp về phía Nam tới trại ngắm cảnh để tìm Bia Đá Cổ và rương tiếp tế."
  }
];
