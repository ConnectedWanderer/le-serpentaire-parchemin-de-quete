import { ERROR_CODES } from "./result";
import type { AppError, Result } from "./types";

/**
 * Source aléatoire : retourne un octet uniforme entre 0 et 255.
 */
export type RandomByteSource = () => number;

/**
 * Tire un chiffre uniforme entre 0 et 9 par rejection sampling.
 *
 * Les valeurs 250 à 255 sont rejetées afin que chaque chiffre conserve
 * exactement la même probabilité.
 */
export function drawDestinyDigit(random: RandomByteSource): Result<number> {
  for (let attempt = 0; attempt < 64; attempt += 1) {
    const byte = random();
    if (
      typeof byte !== "number" ||
      !Number.isInteger(byte) ||
      byte < 0 ||
      byte > 255
    ) {
      const error: AppError = {
        code: ERROR_CODES.tirageInvalide,
        message: "Le tirage du destin est indisponible.",
      };
      return { ok: false, error };
    }
    if (byte < 250) {
      return { ok: true, value: byte % 10 };
    }
  }
  return {
    ok: false,
    error: {
      code: ERROR_CODES.tirageInvalide,
      message: "Le tirage du destin est indisponible.",
    },
  };
}
