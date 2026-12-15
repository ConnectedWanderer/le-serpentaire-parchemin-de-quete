import { describe, expect, it } from "vitest";
import { makeParchment } from "../../../tests/fixtures/domain";
import { adjustTalentXp } from "./talents";

describe("talents (XP de talent)", () => {
  it("incrémente l'XP de talent jusqu'à 9", () => {
    const state = makeParchment();
    state.talents.tir = { niveau: 2, xp: 8 };
    const result = adjustTalentXp(state, "tir", 1);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.talents.tir).toEqual({ niveau: 2, xp: 9 });
    }
  });

  it("à 9 XP, le + donne +1 niveau et remet l'XP à 0", () => {
    const state = makeParchment();
    state.talents.tir = { niveau: 2, xp: 9 };
    const result = adjustTalentXp(state, "tir", 1);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.talents.tir).toEqual({ niveau: 3, xp: 0 });
    }
  });

  it("le niveau de talent n'a pas de plafond à 10", () => {
    const state = makeParchment();
    state.talents.tir = { niveau: 10, xp: 9 };
    const result = adjustTalentXp(state, "tir", 1);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.talents.tir).toEqual({ niveau: 11, xp: 0 });
    }
  });

  it("décrémente l'XP de talent", () => {
    const state = makeParchment();
    state.talents.savoir = { niveau: 1, xp: 3 };
    const result = adjustTalentXp(state, "savoir", -1);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.talents.savoir).toEqual({ niveau: 1, xp: 2 });
    }
  });

  it("refuse de descendre sous 0", () => {
    const state = makeParchment();
    state.talents.savoir = { niveau: 1, xp: 0 };
    const result = adjustTalentXp(state, "savoir", -1);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("TALENT_BORNE");
    }
  });
});
