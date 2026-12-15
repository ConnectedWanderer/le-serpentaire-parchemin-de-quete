import type { CapacityKey, TalentKey } from "./types";

export const VIGUEUR_INITIALE = 15;
export const XP_MAX = 20;
export const XP_COUT_AMELIORATION = 20;
export const DESTIN_INITIAL = 2;

export const BOURSE_MIN = 0;
export const BOURSE_MAX = 100;
export const POIGNARDS_MAX = 6;
export const CARREAUX_MAX = 12;
export const BESACE_MAX = 10;
export const HERBES_MAX = 10;
export const FIOLES_MAX = 6;
export const NOTES_MAX = 10;
export const TALENT_XP_MAX = 10;

export const NOTE_TITRE_MAX = 60;
export const NOTE_CONTENU_MAX = 255;
export const NOM_ELEMENT_MAX = 80;

export const IMPORT_MAX_BYTES = 1_048_576;

export const TOTAL_CAPACITES_CREATION = 5;
export const TOTAL_TALENTS_CREATION = 12;

export const STORAGE_KEY = "serpentaire.parchemin";
export const CURRENT_SCHEMA_VERSION = 2 as const;

export const CAPACITY_KEYS: readonly CapacityKey[] = [
  "habilete",
  "force",
  "discretion",
];

export const TALENT_KEYS: readonly TalentKey[] = [
  "savoir",
  "equitation",
  "tir",
  "crochetage",
  "melee",
  "manipulation",
];
