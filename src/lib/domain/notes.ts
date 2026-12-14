import { NOTES_MAX, NOTE_CONTENU_MAX, NOTE_TITRE_MAX } from "./constants";
import { ERROR_CODES, fail } from "./result";
import type { Note, ParchmentData, Result } from "./types";
import { isUuidV4, validateParchmentData } from "./validation";

export interface NotePatch {
  titre?: string;
  contenu?: string;
}

function validateTitre(titre: unknown): Result<string> {
  if (typeof titre !== "string") {
    return fail(
      ERROR_CODES.noteTitreInvalide,
      "Le titre de la note est invalide.",
    );
  }
  const trimmed = titre.trim();
  if (trimmed.length === 0) {
    return fail(
      ERROR_CODES.noteTitreInvalide,
      "Le titre de la note ne peut pas être vide.",
    );
  }
  if (/[\r\n]/.test(titre)) {
    return fail(
      ERROR_CODES.noteTitreInvalide,
      "Le titre de la note doit tenir sur une seule ligne.",
    );
  }
  if (trimmed.length > NOTE_TITRE_MAX) {
    return fail(
      ERROR_CODES.noteTitreInvalide,
      `Le titre de la note ne peut pas dépasser ${NOTE_TITRE_MAX} caractères.`,
    );
  }
  return { ok: true, value: trimmed };
}

function validateContenu(contenu: unknown): Result<string> {
  if (typeof contenu !== "string") {
    return fail(
      ERROR_CODES.noteContenuInvalide,
      "Le contenu de la note est invalide.",
    );
  }
  if (contenu.length > NOTE_CONTENU_MAX) {
    return fail(
      ERROR_CODES.noteContenuInvalide,
      `Le contenu de la note ne peut pas dépasser ${NOTE_CONTENU_MAX} caractères.`,
    );
  }
  return { ok: true, value: contenu };
}

function allIds(state: ParchmentData): Set<string> {
  const ids = new Set<string>();
  for (const item of [
    ...state.inventaire.besace,
    ...state.inventaire.poches,
    ...state.alchimie.herbes,
    ...state.alchimie.fioles,
  ]) {
    ids.add(item.id.toLowerCase());
  }
  for (const note of state.notes) {
    ids.add(note.id.toLowerCase());
  }
  return ids;
}

function validateNewId(state: ParchmentData, id: string): Result<string> {
  if (!isUuidV4(id)) {
    return fail(
      ERROR_CODES.identifiantInvalide,
      "L'identifiant de la note est invalide.",
    );
  }
  if (allIds(state).has(id.toLowerCase())) {
    return fail(
      ERROR_CODES.identifiantDuplique,
      "Une note ou un élément possède déjà cet identifiant.",
    );
  }
  return { ok: true, value: id };
}

export function addNote(
  state: ParchmentData,
  titre: string,
  contenu: string,
  id: string,
): Result<ParchmentData> {
  const titreValide = validateTitre(titre);
  if (!titreValide.ok) {
    return titreValide;
  }
  const contenuValide = validateContenu(contenu);
  if (!contenuValide.ok) {
    return contenuValide;
  }
  const idValide = validateNewId(state, id);
  if (!idValide.ok) {
    return idValide;
  }
  if (state.notes.length >= NOTES_MAX) {
    return fail(
      ERROR_CODES.notesPleines,
      "Le parchemin ne peut pas contenir plus de 10 notes.",
    );
  }
  const note: Note = {
    id,
    titre: titreValide.value,
    contenu: contenuValide.value,
  };
  return validateParchmentData({ ...state, notes: [...state.notes, note] });
}

export function updateNote(
  state: ParchmentData,
  id: string,
  patch: NotePatch,
): Result<ParchmentData> {
  const index = state.notes.findIndex((note) => note.id === id);
  if (index === -1) {
    return fail(ERROR_CODES.noteIntrouvable, "Cette note est introuvable.");
  }
  if (Object.keys(patch).some((key) => key !== "titre" && key !== "contenu")) {
    return fail(
      ERROR_CODES.noteTitreInvalide,
      "La modification de la note est invalide.",
    );
  }
  const current = state.notes[index];
  let titre = current.titre;
  if (patch.titre !== undefined) {
    const titreValide = validateTitre(patch.titre);
    if (!titreValide.ok) {
      return titreValide;
    }
    titre = titreValide.value;
  }
  let contenu = current.contenu;
  if (patch.contenu !== undefined) {
    const contenuValide = validateContenu(patch.contenu);
    if (!contenuValide.ok) {
      return contenuValide;
    }
    contenu = contenuValide.value;
  }
  const notes = state.notes.map((note, noteIndex) =>
    noteIndex === index ? { ...note, titre, contenu } : note,
  );
  return validateParchmentData({ ...state, notes });
}

export function removeNote(
  state: ParchmentData,
  id: string,
): Result<ParchmentData> {
  if (!state.notes.some((note) => note.id === id)) {
    return fail(ERROR_CODES.noteIntrouvable, "Cette note est introuvable.");
  }
  return validateParchmentData({
    ...state,
    notes: state.notes.filter((note) => note.id !== id),
  });
}

export function moveNote(
  state: ParchmentData,
  id: string,
  delta: 1 | -1,
): Result<ParchmentData> {
  const index = state.notes.findIndex((note) => note.id === id);
  if (index === -1) {
    return fail(ERROR_CODES.noteIntrouvable, "Cette note est introuvable.");
  }
  const target = index + delta;
  if (target < 0 || target >= state.notes.length) {
    return fail(
      ERROR_CODES.deplacementImpossible,
      "Cette note ne peut pas être déplacée davantage.",
    );
  }
  const notes = [...state.notes];
  const [note] = notes.splice(index, 1);
  notes.splice(target, 0, note);
  return validateParchmentData({ ...state, notes });
}
