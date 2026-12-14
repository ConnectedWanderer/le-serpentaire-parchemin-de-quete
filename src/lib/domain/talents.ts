import { TALENT_MAX } from "./constants";
import { ERROR_CODES, fail } from "./result";
import type { ParchmentData, Result, TalentKey } from "./types";
import { validateParchmentData } from "./validation";

export function adjustTalent(
  state: ParchmentData,
  key: TalentKey,
  delta: number,
): Result<ParchmentData> {
  const value = state.talents[key] + delta;
  if (value < 0) {
    return fail(
      ERROR_CODES.talentBound,
      "Un talent ne peut pas descendre sous 0.",
    );
  }
  if (value > TALENT_MAX) {
    return fail(ERROR_CODES.talentBound, "Un talent ne peut pas dépasser 10.");
  }
  const next: ParchmentData = {
    ...state,
    talents: { ...state.talents, [key]: value },
  };
  return validateParchmentData(next);
}
