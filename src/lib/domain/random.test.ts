import { describe, expect, it } from "vitest";
import { drawDestinyDigit } from "./random";

describe("tirage du destin", () => {
  it("retourne un chiffre de 0 à 9", () => {
    for (const byte of [0, 1, 9, 10, 99, 249]) {
      const result = drawDestinyDigit(() => byte);
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value).toBe(byte % 10);
      }
    }
  });

  it("rejette les octets 250 à 255 avant de tirer", () => {
    const bytes = [250, 255, 13];
    let index = 0;
    const result = drawDestinyDigit(() => bytes[index++] ?? 0);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value).toBe(3);
    }
    expect(index).toBe(3);
  });

  it("refuse une source invalide", () => {
    expect(drawDestinyDigit(() => 256).ok).toBe(false);
    expect(drawDestinyDigit(() => -1).ok).toBe(false);
    expect(drawDestinyDigit(() => 1.5).ok).toBe(false);
    expect(drawDestinyDigit(() => Number.NaN).ok).toBe(false);
  });

  it("échoue après 64 rejets consécutifs", () => {
    const result = drawDestinyDigit(() => 255);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("TIRAGE_INVALIDE");
    }
  });
});
