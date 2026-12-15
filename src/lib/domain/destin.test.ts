import { describe, expect, it } from "vitest";
import { makeParchment } from "../../../tests/fixtures/domain";
import { adjustDestin } from "./destin";

describe("points de destin", () => {
  it("peut augmenter sans plafond", () => {
    const state = makeParchment();
    state.destin = 100;
    const result = adjustDestin(state, 1);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.destin).toBe(101);
    }
  });

  it("refuse de descendre sous 0", () => {
    const state = makeParchment();
    state.destin = 0;
    const result = adjustDestin(state, -1);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("DESTIN_BORNE");
    }
  });

  it("diminue un destin positif", () => {
    const state = makeParchment();
    state.destin = 2;
    const result = adjustDestin(state, -1);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.destin).toBe(1);
    }
  });
});
