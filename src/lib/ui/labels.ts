import type { CapacityKey, TalentKey } from "../domain/types";

export const CAPACITY_LABELS: Record<CapacityKey, string> = {
  habilete: "Habileté",
  force: "Force",
  discretion: "Discrétion",
};

export const TALENT_LABELS: Record<TalentKey, string> = {
  savoir: "Savoir",
  equitation: "Équitation",
  tir: "Tir",
  crochetage: "Crochetage",
  melee: "Mêlée",
  manipulation: "Manipulation",
};

export const HERBES_SUGGESTIONS = [
  "tulipe noire",
  "trempeglace",
  "bruma noctae",
  "rose des prés",
  "astorianne",
  "bostélie",
  "bruyère ardente",
  "perle de noix",
] as const;
