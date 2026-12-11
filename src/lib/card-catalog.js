// Curated Web AR card categories. Only IDs listed here are offered as assets
// for the selected card; no arbitrary uploads or remote image URLs are used.
export const CARD_CATEGORIES = Object.freeze([
  {
    id: "christmas",
    title: "Christmas cards",
    icon: "✦",
    colors: ["#e4f3e8", "#b6ddc3"],
    models: ["prim:christmas-tree", "prim:snowman", "prim:gift", "prim:star"],
  },
  {
    id: "seasons-greetings",
    title: "Season's greetings cards",
    icon: "❄",
    colors: ["#e6edfc", "#c5d5f4"],
    models: ["prim:snowman", "prim:star", "prim:flower", "prim:gift"],
  },
  {
    id: "new-year",
    title: "New Year cards",
    icon: "★",
    colors: ["#fff0c6", "#f7c982"],
    models: ["prim:star", "prim:gift", "prim:balloon", "prim:gem"],
  },
  {
    id: "valentines",
    title: "Valentine's cards",
    icon: "♡",
    colors: ["#ffe8ed", "#f6b8ca"],
    models: ["prim:heart", "prim:flower", "prim:gift", "prim:gem"],
  },
  {
    id: "sinhala-hindu-new-year",
    title: "Sinhala & Hindu New Year cards",
    icon: "✿",
    colors: ["#fff1d5", "#f2c582"],
    models: ["prim:flower", "prim:tree", "prim:gift", "prim:star"],
  },
  {
    id: "vesak",
    title: "Vesak cards",
    icon: "✧",
    colors: ["#f8ecfc", "#ddc6ef"],
    models: ["prim:lantern", "prim:flower", "prim:star", "prim:moon"],
  },
  {
    id: "eid",
    title: "Eid cards",
    icon: "☾",
    colors: ["#e2f6f0", "#a3dac9"],
    models: ["prim:moon", "prim:star", "prim:gift", "prim:lantern"],
  },
  {
    id: "mothers-day",
    title: "Mother's Day cards",
    icon: "♥",
    colors: ["#fff0f4", "#f6c5d1"],
    models: ["prim:heart", "prim:flower", "prim:gift", "prim:tree"],
  },
  {
    id: "fathers-day",
    title: "Father's Day cards",
    icon: "★",
    colors: ["#e4edff", "#afc5eb"],
    models: ["prim:star", "prim:tree", "prim:gift", "prim:gem"],
  },
  {
    id: "halloween",
    title: "Halloween cards",
    icon: "☽",
    colors: ["#fff0d9", "#f3c39b"],
    models: ["prim:pumpkin", "prim:moon", "prim:mushroom", "prim:star"],
  },
  {
    id: "birthday",
    title: "Birthday cards",
    icon: "✳",
    colors: ["#eae3ff", "#cdb8ef"],
    models: ["prim:balloon", "prim:gift", "prim:star", "prim:heart"],
  },
  {
    id: "wedding-invitation",
    title: "Wedding invitation cards",
    icon: "♡",
    colors: ["#f9e7eb", "#eac5cb"],
    models: ["prim:heart", "prim:flower", "prim:gem", "prim:star"],
  },
  {
    id: "save-the-date",
    title: "Save the date cards",
    icon: "✦",
    colors: ["#eff0fc", "#cccceb"],
    models: ["prim:heart", "prim:star", "prim:flower", "prim:gem"],
  },
  {
    id: "baby-announcement",
    title: "Baby announcement cards",
    icon: "✿",
    colors: ["#e6f6fb", "#b4dfec"],
    models: ["prim:balloon", "prim:star", "prim:heart", "prim:gift"],
  },
  {
    id: "anniversary",
    title: "Anniversary cards",
    icon: "♥",
    colors: ["#fff0dc", "#efd1aa"],
    models: ["prim:heart", "prim:flower", "prim:gem", "prim:gift"],
  },
]);

export const cardCategory = (id) =>
  CARD_CATEGORIES.find((item) => item.id === id) || null;
export const stickerId = (id) => `sticker:${id}`;
export const stickerPath = (id) => `template-stickers/${id}.png`;
