import {
  BOURSE_MAX,
  BOURSE_MIN,
  CARREAUX_MAX,
  POIGNARDS_MAX,
} from "./constants";
import { ERROR_CODES, fail } from "./result";
import type { BourseDelta, EquipmentKey, ParchmentData, Result } from "./types";
import { validateParchmentData } from "./validation";

const BOURSE_DELTAS: readonly number[] = [-10, -1, 1, 10];

export function adjustBourse(
  state: ParchmentData,
  delta: BourseDelta,
): Result<ParchmentData> {
  if (!BOURSE_DELTAS.includes(delta)) {
    return fail(
      ERROR_CODES.bourseDelta,
      "Le montant de bourse demandé est invalide.",
    );
  }
  const bourse = Math.min(
    BOURSE_MAX,
    Math.max(BOURSE_MIN, state.equipement.bourse + delta),
  );
  return validateParchmentData({
    ...state,
    equipement: { ...state.equipement, bourse },
  });
}

export function adjustEquipment(
  state: ParchmentData,
  key: EquipmentKey,
  delta: number,
): Result<ParchmentData> {
  const maximum = key === "poignards" ? POIGNARDS_MAX : CARREAUX_MAX;
  const value = state.equipement[key] + delta;
  if (value < 0) {
    return fail(
      ERROR_CODES.equipementBound,
      "Cet équipement ne peut pas descendre sous 0.",
    );
  }
  if (value > maximum) {
    return fail(
      ERROR_CODES.equipementBound,
      key === "poignards"
        ? "Le nombre de poignards de jet ne peut pas dépasser 6."
        : "Le nombre de carreaux d'arbalète ne peut pas dépasser 12.",
    );
  }
  return validateParchmentData({
    ...state,
    equipement: { ...state.equipement, [key]: value },
  });
}
