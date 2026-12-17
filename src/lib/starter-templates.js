import { sceneObject } from "./assets";
import { cardCategory, stickerId } from "./card-catalog";
import { newScene } from "./projects";
import {
  loadWorkspaceState,
  MAX_FLASHCARDS,
  newEntry,
  saveWorkspaceState,
} from "./workspace";

// Built-in editable starters, not published demos. Creators still provide their
// own marker image and tracking file before previewing or publishing.
export const STARTERS = [
  {
    id: "nature",
    title: "Little Garden",
    category: "Education",
    description: "Build a tiny world that grows from a printed card.",
    icon: "✿",
    colors: ["#daf4d9", "#b6e4bf"],
    objects: [
      ["prim:tree", -1.2, 0, 0, 0.85],
      ["prim:flower", 1, 0, 0.2, 0.8],
      ["prim:mushroom", 0, 0, 1, 0.55],
    ],
  },
  {
    id: "space",
    title: "Space Explorer",
    category: "Education",
    description: "A rocket, planet and star, ready for liftoff.",
    icon: "✦",
    colors: ["#dcd9fa", "#b8b2ed"],
    objects: [
      ["prim:rocket", 0, 0, 0, 1],
      ["prim:planet", -1.5, 0, -0.3, 0.6],
      ["prim:star", 1.5, 0, 0.1, 0.6],
    ],
  },
  {
    id: "celebrate",
    title: "A Little Celebration",
    category: "Events",
    description: "Make a greeting card feel like a gift in real life.",
    icon: "♡",
    colors: ["#ffe0df", "#f8bfc7"],
    objects: [
      ["prim:gift", 0, 0, 0, 1],
      ["prim:heart", -1.2, 0.5, 0, 0.65],
      ["prim:star", 1.3, 0.7, 0, 0.6],
    ],
  },
  {
    id: "holiday",
    title: "Winter Wonderland",
    category: "Events",
    description: "A festive scene for a seasonal AR experience.",
    icon: "❄",
    colors: ["#dbeafa", "#bcd6f1"],
    objects: [
      ["prim:christmas-tree", -0.9, 0, 0, 0.9],
      ["prim:snowman", 1, 0, 0, 0.8],
      ["prim:gift", 0, 0, 1, 0.45],
    ],
  },
  {
    id: "product",
    title: "Product Showcase",
    category: "Business",
    description: "A minimal pedestal for your product story.",
    icon: "◈",
    colors: ["#f9e7ce", "#ebd3af"],
    objects: [
      ["prim:gem", 0, 0.7, 0, 1],
      ["prim:cylinder", 0, -0.3, 0, 1.3],
    ],
  },
  {
    id: "robot",
    title: "Meet the Robot",
    category: "Play",
    description: "Give your character a playful AR stage.",
    icon: "☺",
    colors: ["#d9eff3", "#addde4"],
    objects: [
      ["prim:robot", 0, 0, 0, 1],
      ["prim:star", -1.4, 0.4, 0, 0.5],
      ["prim:star", 1.4, 0.7, 0, 0.4],
    ],
  },
];

export function useStarter(id) {
  const starter = STARTERS.find((item) => item.id === id);
  if (!starter) throw new Error("Template not found.");
  const state = loadWorkspaceState();
  if (state.workspace.entries.length >= MAX_FLASHCARDS)
    throw new Error("Your workspace has reached its 50-card limit.");
  const scene = newScene(starter.title);
  scene.objects = starter.objects.map(([asset, x, y, z, scale]) =>
    sceneObject(asset, [x, y, z], scale),
  );
  const entry = newEntry(
    scene.id,
    starter.title,
    `starter-${crypto.randomUUID()}`,
    state.workspace.entries.length,
  );
  const next = {
    ...state,
    scenes: [...state.scenes, scene],
    workspace: {
      ...state.workspace,
      title: state.workspace.entries.length
        ? state.workspace.title
        : starter.title,
      entries: [...state.workspace.entries, entry],
      selectedEntryId: entry.id,
      sharedTarget: null,
      trackerSignature: "",
    },
  };
  if (!saveWorkspaceState(next))
    throw new Error(
      "Could not save the template on this device. Check browser storage space.",
    );
  return next;
}

// Web AR Cards create an editable category-scoped card. Switching the theme of
// an existing card preserves its objects and marker; new cards are blank until
// the creator taps one of that category's 3D models or PNG stickers.
export function useCardCategory(
  id,
  { reuseSelected = false, populated = false } = {},
) {
  const category = cardCategory(id);
  if (!category) throw new Error("Card category not found.");
  const state = loadWorkspaceState();
  const existing =
    reuseSelected &&
    state.workspace.entries.find(
      (entry) => entry.id === state.workspace.selectedEntryId,
    );
  if (reuseSelected && !existing)
    throw new Error("Select a card in the studio first.");
  if (existing) {
    const next = {
      ...state,
      workspace: {
        ...state.workspace,
        entries: state.workspace.entries.map((entry) =>
          entry.id === existing.id ? { ...entry, templateCategory: id } : entry,
        ),
        updatedAt: new Date().toISOString(),
      },
    };
    if (!saveWorkspaceState(next))
      throw new Error("Could not save this category on this device.");
    return next;
  }
  if (state.workspace.entries.length >= MAX_FLASHCARDS)
    throw new Error("Your workspace has reached its 50-card limit.");
  const scene = newScene(category.title);
  if (populated) {
    scene.objects = [
      sceneObject(category.models[0], [-1.05, 0, 0], 0.75),
      sceneObject(category.models[1], [1.05, 0, 0], 0.7),
      sceneObject(stickerId(category.id), [0, 0, 1.1], 0.7),
    ];
  }
  const entry = {
    ...newEntry(
      scene.id,
      category.title,
      `card-${crypto.randomUUID()}`,
      state.workspace.entries.length,
    ),
    templateCategory: id,
  };
  const next = {
    ...state,
    scenes: [...state.scenes, scene],
    workspace: {
      ...state.workspace,
      title: state.workspace.entries.length
        ? state.workspace.title
        : category.title,
      entries: [...state.workspace.entries, entry],
      selectedEntryId: entry.id,
      sharedTarget: null,
      trackerSignature: "",
      updatedAt: new Date().toISOString(),
    },
  };
  if (!saveWorkspaceState(next))
    throw new Error("Could not save this card on this device.");
  return next;
}

// Duplicate a curated occasion template into an independent editable card.
// Changing an existing card's theme deliberately does not overwrite its scene.
export function duplicateCardTemplate(id) {
  return useCardCategory(id, { populated: true });
}
