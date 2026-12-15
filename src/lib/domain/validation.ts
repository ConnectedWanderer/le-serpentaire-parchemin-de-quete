import {
  BESACE_MAX,
  BOURSE_MAX,
  BOURSE_MIN,
  CARREAUX_MAX,
  FIOLES_MAX,
  HERBES_MAX,
  NOM_ELEMENT_MAX,
  NOTES_MAX,
  NOTE_CONTENU_MAX,
  NOTE_TITRE_MAX,
  POIGNARDS_MAX,
  TALENT_KEYS,
  TALENT_XP_MAX,
  VIGUEUR_INITIALE,
  XP_MAX,
} from "./constants";
import { ERROR_CODES, fail, ok } from "./result";
import type {
  Capacite,
  ExportEnvelope,
  Item,
  Note,
  ParchmentData,
  Result,
  StoredDocument,
  TalentKey,
  Vigueur,
} from "./types";

type UnknownRecord = Record<string, unknown>;

const PARCHMENT_KEYS = [
  "capacites",
  "experience",
  "destin",
  "talents",
  "equipement",
  "inventaire",
  "alchimie",
  "notes",
] as const;

const UUID_V4_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasExactKeys(value: UnknownRecord, keys: readonly string[]): boolean {
  const actual = Object.keys(value);
  return (
    actual.length === keys.length &&
    keys.every((key) => Object.prototype.hasOwnProperty.call(value, key))
  );
}

function isSafeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value);
}

export function isUuidV4(value: unknown): value is string {
  return typeof value === "string" && UUID_V4_PATTERN.test(value);
}

export function isTrimmedName(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value === value.trim() &&
    value.length > 0 &&
    value.length <= NOM_ELEMENT_MAX
  );
}

export function isTrimmedNoteTitle(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value === value.trim() &&
    value.length > 0 &&
    value.length <= NOTE_TITRE_MAX &&
    !/[\r\n]/.test(value)
  );
}

export function isNoteContent(value: unknown): value is string {
  return typeof value === "string" && value.length <= NOTE_CONTENU_MAX;
}

function validateCapacite(
  raw: unknown,
  path: string,
  details: string[],
): Capacite | null {
  if (!isRecord(raw) || !hasExactKeys(raw, ["initial", "modificateur"])) {
    details.push(`${path} : structure invalide.`);
    return null;
  }
  if (!isSafeInteger(raw.initial) || raw.initial < 0) {
    details.push(`${path}.initial doit être un entier positif ou nul.`);
    return null;
  }
  if (!isSafeInteger(raw.modificateur)) {
    details.push(`${path}.modificateur doit être un entier.`);
    return null;
  }
  if (raw.initial + raw.modificateur < 0) {
    details.push(`${path} : le point réel ne peut pas être négatif.`);
    return null;
  }
  return { initial: raw.initial, modificateur: raw.modificateur };
}

function validateVigueur(raw: unknown, details: string[]): Vigueur | null {
  if (!isRecord(raw) || !hasExactKeys(raw, ["modificateur", "actuelle"])) {
    details.push("capacites.vigueur : structure invalide.");
    return null;
  }
  if (
    !isSafeInteger(raw.modificateur) ||
    raw.modificateur < -VIGUEUR_INITIALE
  ) {
    details.push(
      "capacites.vigueur.modificateur doit être un entier supérieur ou égal à -15.",
    );
    return null;
  }
  const maximum = VIGUEUR_INITIALE + raw.modificateur;
  if (
    !isSafeInteger(raw.actuelle) ||
    raw.actuelle < 0 ||
    raw.actuelle > maximum
  ) {
    details.push(
      "capacites.vigueur.actuelle doit être comprise entre 0 et la Vigueur maximale.",
    );
    return null;
  }
  return { modificateur: raw.modificateur, actuelle: raw.actuelle };
}

function validateItems(
  raw: unknown,
  path: string,
  maxLength: number | null,
  ids: Set<string>,
  details: string[],
): Item[] | null {
  if (!Array.isArray(raw)) {
    details.push(`${path} doit être une liste.`);
    return null;
  }
  if (maxLength !== null && raw.length > maxLength) {
    details.push(`${path} ne peut pas contenir plus de ${maxLength} éléments.`);
    return null;
  }
  const items: Item[] = [];
  for (const [index, entry] of raw.entries()) {
    if (!isRecord(entry) || !hasExactKeys(entry, ["id", "nom"])) {
      details.push(`${path}[${index}] : structure invalide.`);
      return null;
    }
    if (!isUuidV4(entry.id)) {
      details.push(`${path}[${index}].id doit être un UUID v4.`);
      return null;
    }
    const normalizedId = entry.id.toLowerCase();
    if (ids.has(normalizedId)) {
      details.push(`${path}[${index}] : identifiant dupliqué.`);
      return null;
    }
    ids.add(normalizedId);
    if (!isTrimmedName(entry.nom)) {
      details.push(
        `${path}[${index}].nom doit être non vide, sans espaces superflus et limité à ${NOM_ELEMENT_MAX} caractères.`,
      );
      return null;
    }
    items.push({ id: entry.id, nom: entry.nom });
  }
  return items;
}

function validateNotes(
  raw: unknown,
  ids: Set<string>,
  details: string[],
): Note[] | null {
  if (!Array.isArray(raw)) {
    details.push("notes doit être une liste.");
    return null;
  }
  if (raw.length > NOTES_MAX) {
    details.push(`notes ne peut pas contenir plus de ${NOTES_MAX} notes.`);
    return null;
  }
  const notes: Note[] = [];
  for (const [index, entry] of raw.entries()) {
    if (!isRecord(entry) || !hasExactKeys(entry, ["id", "titre", "contenu"])) {
      details.push(`notes[${index}] : structure invalide.`);
      return null;
    }
    if (!isUuidV4(entry.id)) {
      details.push(`notes[${index}].id doit être un UUID v4.`);
      return null;
    }
    const normalizedId = entry.id.toLowerCase();
    if (ids.has(normalizedId)) {
      details.push(`notes[${index}] : identifiant dupliqué.`);
      return null;
    }
    ids.add(normalizedId);
    if (!isTrimmedNoteTitle(entry.titre)) {
      details.push(
        `notes[${index}].titre doit être non vide, sur une ligne et limité à ${NOTE_TITRE_MAX} caractères.`,
      );
      return null;
    }
    if (!isNoteContent(entry.contenu)) {
      details.push(
        `notes[${index}].contenu doit être limité à ${NOTE_CONTENU_MAX} caractères.`,
      );
      return null;
    }
    notes.push({
      id: entry.id,
      titre: entry.titre,
      contenu: entry.contenu,
    });
  }
  return notes;
}

function validateDataInternal(
  raw: unknown,
  details: string[],
): ParchmentData | null {
  if (!isRecord(raw) || !hasExactKeys(raw, PARCHMENT_KEYS)) {
    details.push("Le parchemin doit contenir exactement les champs attendus.");
    return null;
  }

  if (!isRecord(raw.capacites)) {
    details.push("capacites doit être un objet.");
    return null;
  }
  if (
    !hasExactKeys(raw.capacites, ["habilete", "force", "discretion", "vigueur"])
  ) {
    details.push(
      "capacites doit contenir Habileté, Force, Discrétion et Vigueur.",
    );
    return null;
  }

  const habilete = validateCapacite(
    raw.capacites.habilete,
    "capacites.habilete",
    details,
  );
  const force = validateCapacite(
    raw.capacites.force,
    "capacites.force",
    details,
  );
  const discretion = validateCapacite(
    raw.capacites.discretion,
    "capacites.discretion",
    details,
  );
  const vigueur = validateVigueur(raw.capacites.vigueur, details);
  if (!habilete || !force || !discretion || !vigueur) {
    return null;
  }

  if (
    !isSafeInteger(raw.experience) ||
    raw.experience < 0 ||
    raw.experience > XP_MAX
  ) {
    details.push(`experience doit être un entier entre 0 et ${XP_MAX}.`);
    return null;
  }

  if (!isSafeInteger(raw.destin) || raw.destin < 0) {
    details.push("destin doit être un entier positif ou nul.");
    return null;
  }

  if (!isRecord(raw.talents) || !hasExactKeys(raw.talents, TALENT_KEYS)) {
    details.push("talents : structure invalide.");
    return null;
  }
  const talents = {} as Record<TalentKey, { niveau: number; xp: number }>;
  for (const key of TALENT_KEYS) {
    const value = raw.talents[key];
    if (!isRecord(value) || !hasExactKeys(value, ["niveau", "xp"])) {
      details.push(`talents.${key} : structure invalide.`);
      return null;
    }
    if (!isSafeInteger(value.niveau) || value.niveau < 0) {
      details.push(`talents.${key}.niveau doit être un entier positif ou nul.`);
      return null;
    }
    if (
      !isSafeInteger(value.xp) ||
      value.xp < 0 ||
      value.xp > TALENT_XP_MAX - 1
    ) {
      details.push(
        `talents.${key}.xp doit être un entier entre 0 et ${TALENT_XP_MAX - 1}.`,
      );
      return null;
    }
    talents[key] = { niveau: value.niveau, xp: value.xp };
  }

  if (
    !isRecord(raw.equipement) ||
    !hasExactKeys(raw.equipement, ["bourse", "poignards", "carreaux"])
  ) {
    details.push("equipement : structure invalide.");
    return null;
  }
  if (
    !isSafeInteger(raw.equipement.bourse) ||
    raw.equipement.bourse < BOURSE_MIN ||
    raw.equipement.bourse > BOURSE_MAX
  ) {
    details.push(
      `equipement.bourse doit être un entier entre ${BOURSE_MIN} et ${BOURSE_MAX}.`,
    );
    return null;
  }
  if (
    !isSafeInteger(raw.equipement.poignards) ||
    raw.equipement.poignards < 0 ||
    raw.equipement.poignards > POIGNARDS_MAX
  ) {
    details.push(
      `equipement.poignards doit être un entier entre 0 et ${POIGNARDS_MAX}.`,
    );
    return null;
  }
  if (
    !isSafeInteger(raw.equipement.carreaux) ||
    raw.equipement.carreaux < 0 ||
    raw.equipement.carreaux > CARREAUX_MAX
  ) {
    details.push(
      `equipement.carreaux doit être un entier entre 0 et ${CARREAUX_MAX}.`,
    );
    return null;
  }

  if (
    !isRecord(raw.inventaire) ||
    !hasExactKeys(raw.inventaire, ["besace", "poches"])
  ) {
    details.push("inventaire : structure invalide.");
    return null;
  }
  if (
    !isRecord(raw.alchimie) ||
    !hasExactKeys(raw.alchimie, ["herbes", "fioles"])
  ) {
    details.push("alchimie : structure invalide.");
    return null;
  }

  const ids = new Set<string>();
  const besace = validateItems(
    raw.inventaire.besace,
    "inventaire.besace",
    BESACE_MAX,
    ids,
    details,
  );
  const poches = validateItems(
    raw.inventaire.poches,
    "inventaire.poches",
    null,
    ids,
    details,
  );
  const herbes = validateItems(
    raw.alchimie.herbes,
    "alchimie.herbes",
    HERBES_MAX,
    ids,
    details,
  );
  const fioles = validateItems(
    raw.alchimie.fioles,
    "alchimie.fioles",
    FIOLES_MAX,
    ids,
    details,
  );
  const notes = validateNotes(raw.notes, ids, details);
  if (!besace || !poches || !herbes || !fioles || !notes) {
    return null;
  }

  return {
    capacites: { habilete, force, discretion, vigueur },
    experience: raw.experience,
    destin: raw.destin,
    talents,
    equipement: {
      bourse: raw.equipement.bourse,
      poignards: raw.equipement.poignards,
      carreaux: raw.equipement.carreaux,
    },
    inventaire: { besace, poches },
    alchimie: { herbes, fioles },
    notes,
  };
}

export function validateParchmentData(input: unknown): Result<ParchmentData> {
  const details: string[] = [];
  const data = validateDataInternal(input, details);
  if (!data) {
    return fail(
      ERROR_CODES.invalidParchment,
      "Les données du parchemin sont invalides.",
      details,
    );
  }
  return ok(data);
}

function migrateV1DataToV2(raw: unknown): unknown {
  if (!isRecord(raw)) {
    return raw;
  }
  if (!isRecord(raw.talents)) {
    return raw;
  }
  const talents: UnknownRecord = {};
  for (const key of TALENT_KEYS) {
    const value = raw.talents[key];
    if (typeof value === "number") {
      talents[key] = { niveau: value, xp: 0 };
    } else {
      talents[key] = value;
    }
  }
  return { ...raw, talents };
}

export function validateStoredDocument(input: unknown): Result<StoredDocument> {
  if (!isRecord(input) || !hasExactKeys(input, ["schemaVersion", "data"])) {
    return fail(
      ERROR_CODES.invalidStoredDocument,
      "Le document enregistré est invalide ou utilise une version de schéma inconnue.",
    );
  }
  if (input.schemaVersion !== 1 && input.schemaVersion !== 2) {
    return fail(
      ERROR_CODES.invalidStoredDocument,
      "Le document enregistré est invalide ou utilise une version de schéma inconnue.",
    );
  }
  const rawData =
    input.schemaVersion === 1 ? migrateV1DataToV2(input.data) : input.data;
  const data = validateParchmentData(rawData);
  if (!data.ok) {
    return fail(
      ERROR_CODES.invalidStoredDocument,
      "Le document enregistré est invalide.",
      data.error.details,
    );
  }
  return ok({ schemaVersion: 2, data: data.value });
}

export function validateExportEnvelope(input: unknown): Result<ExportEnvelope> {
  if (
    !isRecord(input) ||
    !hasExactKeys(input, ["app", "schemaVersion", "exportedAt", "data"])
  ) {
    return fail(
      ERROR_CODES.invalidExportEnvelope,
      "Le fichier importé n'est pas une enveloppe de parchemin valide.",
    );
  }
  if (input.app !== "serpentaire-parchemin") {
    return fail(
      ERROR_CODES.invalidExportEnvelope,
      "Ce fichier n'est pas un export du parchemin du Serpentaire.",
    );
  }
  if (input.schemaVersion !== 1 && input.schemaVersion !== 2) {
    return fail(
      ERROR_CODES.invalidExportEnvelope,
      "La version de schéma du fichier n'est pas prise en charge.",
    );
  }
  if (
    typeof input.exportedAt !== "string" ||
    !ISO_DATE_PATTERN.test(input.exportedAt)
  ) {
    return fail(
      ERROR_CODES.invalidExportEnvelope,
      "La date d'export du fichier est invalide.",
    );
  }
  const parsedDate = new Date(input.exportedAt);
  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString() !== input.exportedAt
  ) {
    return fail(
      ERROR_CODES.invalidExportEnvelope,
      "La date d'export du fichier est invalide.",
    );
  }
  const rawData =
    input.schemaVersion === 1 ? migrateV1DataToV2(input.data) : input.data;
  const data = validateParchmentData(rawData);
  if (!data.ok) {
    return fail(
      ERROR_CODES.invalidExportEnvelope,
      "Les données du fichier importé sont invalides.",
      data.error.details,
    );
  }
  return ok({
    app: "serpentaire-parchemin",
    schemaVersion: 2,
    exportedAt: input.exportedAt,
    data: data.value,
  });
}
