import { describe, expect, it } from "vitest";
import { makeParchment } from "../../../tests/fixtures/domain";
import {
  adjustCapacityModifier,
  adjustVigueurActuelle,
  adjustVigueurModifier,
  pointsReels,
  vigueurMaximale,
} from "./capacites";

describe("capacités et vigueur", () => {
  it("calcule les points réels", () => {
    expect(pointsReels({ initial: 3, modificateur: -2 })).toBe(1);
    expect(pointsReels({ initial: 0, modificateur: 4 })).toBe(4);
  });

  it("modifie un modificateur de capacité dans les deux sens", () => {
    const state = makeParchment();
    const plus = adjustCapacityModifier(state, "habilete", 1);
    expect(plus.ok).toBe(true);
    if (plus.ok) {
      expect(plus.value.capacites.habilete.modificateur).toBe(1);
    }
    const minus = adjustCapacityModifier(state, "habilete", -2);
    expect(minus.ok).toBe(true);
    if (minus.ok) {
      expect(minus.value.capacites.habilete.modificateur).toBe(-2);
      expect(pointsReels(minus.value.capacites.habilete)).toBe(0);
    }
  });

  it("refuse un point réel négatif", () => {
    const state = makeParchment();
    const result = adjustCapacityModifier(state, "discretion", -2);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("POINT_REEL_NEGATIF");
      expect(result.error.message).toMatch(/négatif/);
    }
  });

  it("calcule la Vigueur maximale à 15 + modificateur", () => {
    const state = makeParchment();
    expect(vigueurMaximale(state)).toBe(15);
    const result = adjustVigueurModifier(state, -3);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(vigueurMaximale(result.value)).toBe(12);
    }
  });

  it("écrête la Vigueur actuelle à la baisse du maximum", () => {
    const state = makeParchment();
    const result = adjustVigueurModifier(state, -2);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.capacites.vigueur.actuelle).toBe(13);
    }
  });

  it("écrête la Vigueur actuelle jusqu'à 0", () => {
    const state = makeParchment();
    const result = adjustVigueurModifier(state, -15);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.capacites.vigueur.actuelle).toBe(0);
    }
  });

  it("refuse un modificateur de Vigueur inférieur à -15", () => {
    const state = makeParchment();
    const result = adjustVigueurModifier(state, -16);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("VIGUEUR_MODIFICATEUR_BORNE");
    }
  });

  it("modifie la Vigueur actuelle entre 0 et le maximum", () => {
    const state = makeParchment();
    const down = adjustVigueurActuelle(state, -1);
    expect(down.ok).toBe(true);
    if (down.ok) {
      expect(down.value.capacites.vigueur.actuelle).toBe(14);
    }
    const upMax = adjustVigueurActuelle(state, 1);
    expect(upMax.ok).toBe(false);
    if (!upMax.ok) {
      expect(upMax.error.code).toBe("VIGUEUR_ACTUELLE_BORNE");
    }
  });

  it("refuse de descendre la Vigueur actuelle sous 0", () => {
    const state = makeParchment();
    state.capacites.vigueur.actuelle = 0;
    const result = adjustVigueurActuelle(state, -1);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.message).toMatch(/sous 0/);
    }
  });

  it("refuse de dépasser la Vigueur maximale", () => {
    const state = makeParchment();
    state.capacites.vigueur.actuelle = 14;
    expect(adjustVigueurActuelle(state, 1).ok).toBe(true);
    expect(adjustVigueurActuelle(state, 2).ok).toBe(false);
  });

  it("ne modifie pas la Vigueur actuelle à la hausse du maximum", () => {
    const state = makeParchment();
    state.capacites.vigueur.actuelle = 10;
    const result = adjustVigueurModifier(state, 2);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.capacites.vigueur.actuelle).toBe(10);
      expect(vigueurMaximale(result.value)).toBe(17);
    }
  });

  it("refuse une capacité inconnue à l'exécution", () => {
    const state = makeParchment();
    const result = adjustCapacityModifier(state, "vigueur" as never, 1);
    expect(result.ok).toBe(false);
  });
});
