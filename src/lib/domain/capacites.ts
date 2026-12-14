import { CAPACITY_KEYS, VIGUEUR_INITIALE } from "./constants";
import { ERROR_CODES, fail } from "./result";
import type { Capacite, CapacityKey, ParchmentData, Result } from "./types";
import { validateParchmentData } from "./validation";

export function pointsReels(capacite: Capacite): number {
  return capacite.initial + capacite.modificateur;
}

export function vigueurMaximale(state: ParchmentData): number {
  return VIGUEUR_INITIALE + state.capacites.vigueur.modificateur;
}

function isCapacityKey(value: string): value is CapacityKey {
  return (CAPACITY_KEYS as readonly string[]).includes(value);
}

export function adjustCapacityModifier(
  state: ParchmentData,
  key: CapacityKey,
  delta: number,
): Result<ParchmentData> {
  if (!isCapacityKey(key)) {
    return fail(ERROR_CODES.capacityNegative, "Cette capacité est inconnue.");
  }
  const capacite = state.capacites[key];
  const modificateur = capacite.modificateur + delta;
  if (capacite.initial + modificateur < 0) {
    return fail(
      ERROR_CODES.capacityNegative,
      "Le point réel de cette capacité ne peut pas être négatif.",
    );
  }
  const next: ParchmentData = {
    ...state,
    capacites: {
      ...state.capacites,
      [key]: { initial: capacite.initial, modificateur },
    },
  };
  return validateParchmentData(next);
}

export function adjustVigueurModifier(
  state: ParchmentData,
  delta: number,
): Result<ParchmentData> {
  const modificateur = state.capacites.vigueur.modificateur + delta;
  if (modificateur < -VIGUEUR_INITIALE) {
    return fail(
      ERROR_CODES.vigueurModifierBound,
      "La Vigueur maximale ne peut pas être négative.",
    );
  }
  const maximum = VIGUEUR_INITIALE + modificateur;
  const actuelle = Math.min(state.capacites.vigueur.actuelle, maximum);
  const next: ParchmentData = {
    ...state,
    capacites: {
      ...state.capacites,
      vigueur: { modificateur, actuelle },
    },
  };
  return validateParchmentData(next);
}

export function adjustVigueurActuelle(
  state: ParchmentData,
  delta: number,
): Result<ParchmentData> {
  const maximum = vigueurMaximale(state);
  const actuelle = state.capacites.vigueur.actuelle + delta;
  if (actuelle < 0) {
    return fail(
      ERROR_CODES.vigueurActuelleBound,
      "La Vigueur actuelle ne peut pas descendre sous 0.",
    );
  }
  if (actuelle > maximum) {
    return fail(
      ERROR_CODES.vigueurActuelleBound,
      "La Vigueur actuelle ne peut pas dépasser la Vigueur maximale.",
    );
  }
  const next: ParchmentData = {
    ...state,
    capacites: {
      ...state.capacites,
      vigueur: {
        modificateur: state.capacites.vigueur.modificateur,
        actuelle,
      },
    },
  };
  return validateParchmentData(next);
}
