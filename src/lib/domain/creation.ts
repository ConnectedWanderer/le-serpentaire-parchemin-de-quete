import {
  DESTIN_INITIAL,
  TALENT_KEYS,
  TOTAL_CAPACITES_CREATION,
  TOTAL_TALENTS_CREATION,
  VIGUEUR_INITIALE,
} from "./constants";
import { ERROR_CODES, fail, ok } from "./result";
import type {
  CreationInput,
  ParchmentData,
  Result,
  TalentKey,
  TalentState,
} from "./types";
import { validateParchmentData } from "./validation";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function validateCreationInput(input: unknown): Result<CreationInput> {
  if (!isRecord(input)) {
    return fail(
      ERROR_CODES.invalidCreation,
      "La répartition de création est invalide.",
    );
  }
  const details: string[] = [];
  if (
    Object.keys(input).length !== 4 ||
    !["habilete", "force", "discretion", "talents"].every((key) =>
      Object.prototype.hasOwnProperty.call(input, key),
    )
  ) {
    details.push("La répartition de création contient des champs inattendus.");
  }
  for (const key of ["habilete", "force", "discretion"] as const) {
    const value = input[key];
    if (
      typeof value !== "number" ||
      !Number.isSafeInteger(value) ||
      value < 0
    ) {
      details.push(`La capacité ${key} doit être un entier positif ou nul.`);
    }
  }
  const totalCapacites =
    (typeof input.habilete === "number" ? input.habilete : 0) +
    (typeof input.force === "number" ? input.force : 0) +
    (typeof input.discretion === "number" ? input.discretion : 0);
  if (totalCapacites !== TOTAL_CAPACITES_CREATION) {
    details.push(
      `La répartition des capacités doit totaliser exactement ${TOTAL_CAPACITES_CREATION} points.`,
    );
  }
  if (!isRecord(input.talents)) {
    details.push("La répartition des talents est invalide.");
  } else {
    if (
      Object.keys(input.talents).length !== TALENT_KEYS.length ||
      !TALENT_KEYS.every((key) =>
        Object.prototype.hasOwnProperty.call(input.talents, key),
      )
    ) {
      details.push(
        "La répartition des talents contient des champs inattendus.",
      );
    }
    let totalTalents = 0;
    for (const key of TALENT_KEYS) {
      const value = input.talents[key];
      if (
        typeof value !== "number" ||
        !Number.isSafeInteger(value) ||
        value < 0
      ) {
        details.push(`Le talent ${key} doit être un entier positif ou nul.`);
      } else {
        totalTalents += value;
      }
    }
    if (totalTalents !== TOTAL_TALENTS_CREATION) {
      details.push(
        `La répartition des talents doit totaliser exactement ${TOTAL_TALENTS_CREATION} points.`,
      );
    }
  }

  if (details.length > 0) {
    return fail(
      ERROR_CODES.invalidCreation,
      "La répartition de création est invalide.",
      details,
    );
  }

  const talents = input.talents as Record<TalentKey, number>;
  return ok({
    habilete: input.habilete as number,
    force: input.force as number,
    discretion: input.discretion as number,
    talents: { ...talents },
  });
}

export function canCreateParchment(input: unknown): boolean {
  return validateCreationInput(input).ok;
}

export function createParchment(input: unknown): Result<ParchmentData> {
  const validated = validateCreationInput(input);
  if (!validated.ok) {
    return validated;
  }
  const { habilete, force, discretion, talents } = validated.value;
  const talentStates = {} as Record<TalentKey, TalentState>;
  for (const key of TALENT_KEYS) {
    talentStates[key] = { niveau: talents[key], xp: 0 };
  }
  const data: ParchmentData = {
    capacites: {
      habilete: { initial: habilete, modificateur: 0 },
      force: { initial: force, modificateur: 0 },
      discretion: { initial: discretion, modificateur: 0 },
      vigueur: { modificateur: 0, actuelle: VIGUEUR_INITIALE },
    },
    experience: 0,
    destin: DESTIN_INITIAL,
    talents: talentStates,
    equipement: { bourse: 0, poignards: 0, carreaux: 0 },
    inventaire: { besace: [], poches: [] },
    alchimie: { herbes: [], fioles: [] },
    notes: [],
  };
  return validateParchmentData(data);
}
