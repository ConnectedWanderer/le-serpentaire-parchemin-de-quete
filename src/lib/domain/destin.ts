import { ERROR_CODES, fail } from "./result";
import type { ParchmentData, Result } from "./types";
import { validateParchmentData } from "./validation";

export function adjustDestin(
  state: ParchmentData,
  delta: number,
): Result<ParchmentData> {
  const destin = state.destin + delta;
  if (destin < 0) {
    return fail(
      ERROR_CODES.destinBound,
      "Les points de destin ne peuvent pas descendre sous 0.",
    );
  }
  return validateParchmentData({ ...state, destin });
}
