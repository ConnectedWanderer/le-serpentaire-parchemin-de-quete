import type { AppError, Result } from "./types";

export function ok<T>(value: T): Result<T> {
  return { ok: true, value };
}

export function fail(
  code: string,
  message: string,
  details?: string[],
): { ok: false; error: AppError } {
  const error: AppError = { code, message };
  if (details && details.length > 0) {
    error.details = details;
  }
  return { ok: false, error };
}

export const ERROR_CODES = {
  invalidCreation: "CREATION_INVALIDE",
  invalidParchment: "PARCHET_INVALIDE",
  invalidStoredDocument: "DOCUMENT_STOCKE_INVALIDE",
  invalidExportEnvelope: "ENVELOPPE_EXPORT_INVALIDE",
  importTooLarge: "IMPORT_TROP_VOLUMINEUX",
  invalidJson: "JSON_INVALIDE",
  noParchment: "AUCUN_PARCHEMIN",
  storageRead: "LECTURE_STOCKAGE_IMPOSSIBLE",
  storageWrite: "ECRITURE_STOCKAGE_IMPOSSIBLE",
  storageRemove: "SUPPRESSION_STOCKAGE_IMPOSSIBLE",
  experienceBound: "EXPERIENCE_BORNE",
  experienceInsuffisante: "EXPERIENCE_INSUFFISANTE",
  destinBound: "DESTIN_BORNE",
  talentBound: "TALENT_BORNE",
  capacityNegative: "POINT_REEL_NEGATIF",
  vigueurModifierBound: "VIGUEUR_MODIFICATEUR_BORNE",
  vigueurActuelleBound: "VIGUEUR_ACTUELLE_BORNE",
  bourseDelta: "BOURSE_DELTA_INVALIDE",
  equipementBound: "EQUIPEMENT_BORNE",
  nomInvalide: "NOM_INVALIDE",
  listePleine: "LISTE_PLEINE",
  itemIntrouvable: "ELEMENT_INTROUVABLE",
  identifiantInvalide: "IDENTIFIANT_INVALIDE",
  identifiantDuplique: "IDENTIFIANT_DUPLIQUE",
  noteTitreInvalide: "TITRE_NOTE_INVALIDE",
  noteContenuInvalide: "CONTENU_NOTE_INVALIDE",
  notesPleines: "NOTES_PLEINES",
  noteIntrouvable: "NOTE_INTROUVABLE",
  deplacementImpossible: "DEPLACEMENT_IMPOSSIBLE",
  tirageInvalide: "TIRAGE_INVALIDE",
} as const;
