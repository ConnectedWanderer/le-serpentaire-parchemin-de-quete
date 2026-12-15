import { describe, expect, it } from "vitest";
import {
  canCreateParchment,
  createParchment,
  validateCreationInput,
} from "./creation";
import { DESTIN_INITIAL, VIGUEUR_INITIALE } from "./constants";
import type { CreationInput } from "./types";

const valid: CreationInput = {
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

function withPatch(patch: Partial<CreationInput>): CreationInput {
  return { ...valid, ...patch };
}

describe("création du parchemin", () => {
  it("accepte une répartition de 5 points de capacités et 12 points de talents", () => {
    expect(canCreateParchment(valid)).toBe(true);
    expect(validateCreationInput(valid).ok).toBe(true);
  });

  it("crée l'état initial complet", () => {
    const result = createParchment(valid);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual({
      capacites: {
        habilete: { initial: 2, modificateur: 0 },
        force: { initial: 2, modificateur: 0 },
        discretion: { initial: 1, modificateur: 0 },
        vigueur: { modificateur: 0, actuelle: VIGUEUR_INITIALE },
      },
      experience: 0,
      destin: DESTIN_INITIAL,
      talents: {
        savoir: { niveau: 2, xp: 0 },
        equitation: { niveau: 2, xp: 0 },
        tir: { niveau: 2, xp: 0 },
        crochetage: { niveau: 2, xp: 0 },
        melee: { niveau: 2, xp: 0 },
        manipulation: { niveau: 2, xp: 0 },
      },
      equipement: { bourse: 0, poignards: 0, carreaux: 0 },
      inventaire: { besace: [], poches: [] },
      alchimie: { herbes: [], fioles: [] },
      notes: [],
    });
  });

  it("refuse un total de capacités différent de 5", () => {
    const result = createParchment(withPatch({ habilete: 3 }));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("CREATION_INVALIDE");
      expect(result.error.details?.join(" ")).toMatch(/capacités/);
    }
    expect(canCreateParchment(withPatch({ habilete: 3 }))).toBe(false);
  });

  it("refuse un total de talents différent de 12", () => {
    const input = withPatch({
      talents: { ...valid.talents, savoir: 1 },
    });
    expect(canCreateParchment(input)).toBe(false);
  });

  it("refuse les valeurs négatives ou non entières", () => {
    expect(
      canCreateParchment(withPatch({ habilete: -1, force: 3, discretion: 3 })),
    ).toBe(false);
    expect(
      canCreateParchment(
        withPatch({ habilete: 1.5, force: 2, discretion: 1.5 }),
      ),
    ).toBe(false);
    expect(
      canCreateParchment(
        withPatch({
          talents: { ...valid.talents, savoir: -1, equitation: 5 },
        }),
      ),
    ).toBe(false);
  });

  it("accepte un talent supérieur à 10 à la création (pas de plafond de niveau)", () => {
    expect(
      canCreateParchment(
        withPatch({
          talents: {
            ...valid.talents,
            savoir: 12,
            equitation: 0,
            tir: 0,
            crochetage: 0,
            melee: 0,
            manipulation: 0,
          },
        }),
      ),
    ).toBe(true);
  });

  it("refuse une structure de talents incomplète ou inconnue", () => {
    expect(
      canCreateParchment({
        ...valid,
        talents: { savoir: 12 },
      } as unknown),
    ).toBe(false);
    expect(
      canCreateParchment({
        ...valid,
        talents: { ...valid.talents, inconnu: 0 },
      } as unknown),
    ).toBe(false);
  });

  it("refuse une entrée non objet", () => {
    expect(validateCreationInput(null).ok).toBe(false);
  });
});
