import { describe, expect, it } from "vitest";
import { makeParchment } from "../../../tests/fixtures/domain";
import { adjustExperience, improveCapacity } from "./experience";

describe("points d'expérience", () => {
  it("modifie l'expérience dans les bornes 0..20", () => {
    const state = makeParchment();
    const result = adjustExperience(state, 1);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.experience).toBe(1);
    }
    expect(adjustExperience(state, -1).ok).toBe(false);
    state.experience = 20;
    expect(adjustExperience(state, 1).ok).toBe(false);
    expect(adjustExperience(state, -1).ok).toBe(true);
  });

  it("améliore une capacité avec 20 XP et remet l'expérience à 0", () => {
    const state = makeParchment();
    state.experience = 20;
    const result = improveCapacity(state, "force");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.experience).toBe(0);
      expect(result.value.capacites.force.initial).toBe(3);
      expect(result.value.capacites.force.modificateur).toBe(0);
    }
  });

  it("refuse l'amélioration sans 20 XP", () => {
    const state = makeParchment();
    state.experience = 19;
    const result = improveCapacity(state, "force");
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("EXPERIENCE_INSUFFISANTE");
    }
  });

  it("refuse l'amélioration de la Vigueur", () => {
    const state = makeParchment();
    state.experience = 20;
    const result = improveCapacity(state, "vigueur" as never);
    expect(result.ok).toBe(false);
  });
});
