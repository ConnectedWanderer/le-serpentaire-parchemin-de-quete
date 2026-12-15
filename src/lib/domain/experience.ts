import { CAPACITY_KEYS, XP_COUT_AMELIORATION, XP_MAX } from "./constants";
import { ERROR_CODES, fail } from "./result";
import type { CapacityKey, ParchmentData, Result } from "./types";
import { validateParchmentData } from "./validation";

export function adjustExperience(
  state: ParchmentData,
  delta: number,
): Result<ParchmentData> {
  const experience = state.experience + delta;
  if (experience < 0) {
    return fail(
      ERROR_CODES.experienceBound,
      "Les points d'expérience de capacité ne peuvent pas descendre sous 0.",
    );
  }
  if (experience > XP_MAX) {
    return fail(
      ERROR_CODES.experienceBound,
      "Les points d'expérience de capacité ne peuvent pas dépasser 20.",
    );
  }
  return validateParchmentData({ ...state, experience });
}

export function improveCapacity(
  state: ParchmentData,
  key: CapacityKey,
): Result<ParchmentData> {
  if (!(CAPACITY_KEYS as readonly string[]).includes(key)) {
    return fail(
      ERROR_CODES.experienceInsuffisante,
      "La Vigueur ne peut pas être améliorée par l'expérience.",
    );
  }
  if (state.experience < XP_COUT_AMELIORATION) {
    return fail(
      ERROR_CODES.experienceInsuffisante,
      "Il faut 20 points d'expérience de capacité pour améliorer une compétence.",
    );
  }
  const capacite = state.capacites[key];
  const next: ParchmentData = {
    ...state,
    experience: 0,
    capacites: {
      ...state.capacites,
      [key]: {
        initial: capacite.initial + 1,
        modificateur: capacite.modificateur,
      },
    },
  };
  return validateParchmentData(next);
}
