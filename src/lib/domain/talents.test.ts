import { describe, expect, it } from "vitest";
import { makeParchment } from "../../../tests/fixtures/domain";
import { adjustTalent } from "./talents";

describe("talents", () => {
  it("modifie un talent dans les bornes 0..10", () => {
    const state = makeParchment();
    state.talents.tir = 9;
    const up = adjustTalent(state, "tir", 1);
    expect(up.ok).toBe(true);
    if (up.ok) {
      expect(up.value.talents.tir).toBe(10);
    }
    expect(adjustTalent(up.ok ? up.value : state, "tir", 1).ok).toBe(false);
  });

  it("refuse de descendre sous 0", () => {
    const state = makeParchment();
    state.talents.savoir = 0;
    const result = adjustTalent(state, "savoir", -1);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("TALENT_BORNE");
    }
  });
});
