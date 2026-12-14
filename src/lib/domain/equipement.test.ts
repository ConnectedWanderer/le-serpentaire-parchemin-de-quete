import { describe, expect, it } from "vitest";
import { makeParchment } from "../../../tests/fixtures/domain";
import { adjustBourse, adjustEquipment } from "./equipement";

describe("équipement et bourse", () => {
  it("écrête 92 + 10 à 100", () => {
    const state = makeParchment();
    state.equipement.bourse = 92;
    const result = adjustBourse(state, 10);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.equipement.bourse).toBe(100);
    }
  });

  it("écrête 8 - 10 à 0", () => {
    const state = makeParchment();
    state.equipement.bourse = 8;
    const result = adjustBourse(state, -10);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.equipement.bourse).toBe(0);
    }
  });

  it("écrête silencieusement sans erreur", () => {
    const state = makeParchment();
    state.equipement.bourse = 1;
    expect(adjustBourse(state, -10).ok).toBe(true);
    state.equipement.bourse = 99;
    expect(adjustBourse(state, 10).ok).toBe(true);
  });

  it("refuse un delta de bourse invalide", () => {
    const state = makeParchment();
    const result = adjustBourse(state, 5 as never);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("BOURSE_DELTA_INVALIDE");
    }
  });

  it("modifie les poignards dans 0..6", () => {
    const state = makeParchment();
    const up = adjustEquipment(state, "poignards", 1);
    expect(up.ok).toBe(true);
    if (up.ok) {
      expect(up.value.equipement.poignards).toBe(1);
    }
    expect(adjustEquipment(state, "poignards", -1).ok).toBe(false);
    state.equipement.poignards = 6;
    expect(adjustEquipment(state, "poignards", 1).ok).toBe(false);
  });

  it("modifie les carreaux dans 0..12", () => {
    const state = makeParchment();
    state.equipement.carreaux = 11;
    const atTwelve = adjustEquipment(state, "carreaux", 1);
    expect(atTwelve.ok).toBe(true);
    if (!atTwelve.ok) return;
    expect(adjustEquipment(atTwelve.value, "carreaux", 1).ok).toBe(false);
    expect(adjustEquipment(atTwelve.value, "carreaux", -1).ok).toBe(true);
  });
});
