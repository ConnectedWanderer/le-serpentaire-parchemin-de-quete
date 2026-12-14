import { createParchment } from "../../src/lib/domain/creation";
import type {
  CreationInput,
  Item,
  Note,
  ParchmentData,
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
