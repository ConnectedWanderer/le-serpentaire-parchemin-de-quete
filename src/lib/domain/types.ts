export type CapacityKey = "habilete" | "force" | "discretion";

export type TalentKey =
  "savoir" | "equitation" | "tir" | "crochetage" | "melee" | "manipulation";

export type EquipmentKey = "poignards" | "carreaux";

export type ItemListKey = "besace" | "poches";

export type AlchemyListKey = "herbes" | "fioles";

export type ItemCollectionKey = ItemListKey | AlchemyListKey;

export interface Capacite {
  initial: number;
  modificateur: number;
}

export interface Vigueur {
  modificateur: number;
  actuelle: number;
}

export interface TalentState {
  niveau: number;
  xp: number;
}

export interface Item {
  id: string;
  nom: string;
}

export interface Note {
  id: string;
  titre: string;
  contenu: string;
}

export interface ParchmentData {
  capacites: {
    habilete: Capacite;
    force: Capacite;
    discretion: Capacite;
    vigueur: Vigueur;
  };
  experience: number;
  destin: number;
  talents: Record<TalentKey, TalentState>;
  equipement: {
    bourse: number;
    poignards: number;
    carreaux: number;
  };
  inventaire: {
    besace: Item[];
    poches: Item[];
  };
  alchimie: {
    herbes: Item[];
    fioles: Item[];
  };
  notes: Note[];
}

export interface CreationInput {
  habilete: number;
  force: number;
  discretion: number;
  talents: Record<TalentKey, number>;
}

export interface StoredDocument {
  schemaVersion: 1 | 2;
  data: ParchmentData;
}

export interface ExportEnvelope {
  app: "serpentaire-parchemin";
  schemaVersion: 2;
  exportedAt: string;
  data: ParchmentData;
}

export interface AppError {
  code: string;
  message: string;
  details?: string[];
}

export type Result<T> = { ok: true; value: T } | { ok: false; error: AppError };

export type BourseDelta = -10 | -1 | 1 | 10;

export type AdjustAction =
  | { kind: "experience"; delta: 1 | -1 }
  | { kind: "improveCapacity"; key: CapacityKey }
  | { kind: "destin"; delta: 1 | -1 }
  | { kind: "talentXp"; key: TalentKey; delta: 1 | -1 }
  | { kind: "capacityModifier"; key: CapacityKey; delta: 1 | -1 }
  | { kind: "vigueurModifier"; delta: 1 | -1 }
  | { kind: "vigueurActuelle"; delta: 1 | -1 }
  | { kind: "bourse"; delta: BourseDelta }
  | { kind: "equipment"; key: EquipmentKey; delta: 1 | -1 }
  | { kind: "addItem"; liste: ItemCollectionKey }
  | { kind: "removeItem"; liste: ItemCollectionKey; id: string }
  | { kind: "addNote" }
  | { kind: "removeNote"; id: string }
  | { kind: "moveNote"; id: string; delta: 1 | -1 };
