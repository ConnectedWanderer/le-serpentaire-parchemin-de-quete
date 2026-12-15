import { createParchment } from "../../src/lib/domain/creation";
import type {
  CreationInput,
  Item,
  Note,
  ParchmentData,
  TalentKey,
  TalentState,
} from "../../src/lib/domain/types";

export const validCreationInput: CreationInput = {
  habilete: 2,
  force: 2,
  discretion: 1,
  talents: {
    savoir: 2,
    equitation: 2,
    tir: 2,
    crochetage: 2,
    melee: 2,
    manipulation: 2,
  },
};

export function makeParchment(): ParchmentData {
  const result = createParchment(validCreationInput);
  if (!result.ok) {
    throw new Error("Fixture de parchemin invalide.");
  }
  return structuredClone(result.value);
}

export function talentState(niveau: number, xp = 0): TalentState {
  return { niveau, xp };
}

export function talentsRecord(
  values: Partial<Record<TalentKey, TalentState>>,
): Record<TalentKey, TalentState> {
  return {
    savoir: values.savoir ?? { niveau: 0, xp: 0 },
    equitation: values.equitation ?? { niveau: 0, xp: 0 },
    tir: values.tir ?? { niveau: 0, xp: 0 },
    crochetage: values.crochetage ?? { niveau: 0, xp: 0 },
    melee: values.melee ?? { niveau: 0, xp: 0 },
    manipulation: values.manipulation ?? { niveau: 0, xp: 0 },
  };
}

export function uuid(n: number): string {
  const suffix = n.toString(16).padStart(12, "0");
  return `00000000-0000-4000-8000-${suffix}`;
}

export function item(nom: string, id = uuid(1)): Item {
  return { id, nom };
}

export function note(titre: string, contenu = "", id = uuid(1)): Note {
  return { id, titre, contenu };
}
