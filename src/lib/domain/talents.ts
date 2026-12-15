import { TALENT_XP_MAX } from "./constants";
import { ERROR_CODES, fail } from "./result";
import type { ParchmentData, Result, TalentKey, TalentState } from "./types";
import { validateParchmentData } from "./validation";

export function adjustTalentXp(
  state: ParchmentData,
  key: TalentKey,
  delta: 1 | -1,
): Result<ParchmentData> {
  const current = state.talents[key];
  if (delta < 0) {
    if (current.xp <= 0) {
      return fail(
        ERROR_CODES.talentBound,
        "Les points d'expérience de talent ne peuvent pas descendre sous 0.",
      );
    }
    const next: TalentState = { niveau: current.niveau, xp: current.xp - 1 };
    return validateParchmentData({
      ...state,
      talents: { ...state.talents, [key]: next },
    });
  }

  if (current.xp >= TALENT_XP_MAX - 1) {
    // At 9 (or more, defensive): reaching threshold grants +1 level and resets to 0.
    const next: TalentState = { niveau: current.niveau + 1, xp: 0 };
    return validateParchmentData({
      ...state,
      talents: { ...state.talents, [key]: next },
    });
  }

  const next: TalentState = { niveau: current.niveau, xp: current.xp + 1 };
  return validateParchmentData({
    ...state,
    talents: { ...state.talents, [key]: next },
  });
}
