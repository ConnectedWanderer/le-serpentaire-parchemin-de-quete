import {
  BESACE_MAX,
  FIOLES_MAX,
  HERBES_MAX,
  NOM_ELEMENT_MAX,
} from "./constants";
import { ERROR_CODES, fail } from "./result";
import type {
  Item,
  ItemCollectionKey,
  ItemListKey,
  ParchmentData,
  Result,
} from "./types";
import { isUuidV4, validateParchmentData } from "./validation";

export function collectionMax(key: ItemCollectionKey): number | null {
  switch (key) {
    case "besace":
      return BESACE_MAX;
    case "poches":
      return null;
    case "herbes":
      return HERBES_MAX;
    case "fioles":
      return FIOLES_MAX;
  }
}

export function getCollection(
  state: ParchmentData,
  key: ItemCollectionKey,
): readonly Item[] {
  switch (key) {
    case "besace":
      return state.inventaire.besace;
    case "poches":
      return state.inventaire.poches;
    case "herbes":
      return state.alchimie.herbes;
    case "fioles":
      return state.alchimie.fioles;
  }
}

function allItems(state: ParchmentData): Item[] {
  return [
    ...state.inventaire.besace,
    ...state.inventaire.poches,
    ...state.alchimie.herbes,
    ...state.alchimie.fioles,
  ];
}

function hasId(state: ParchmentData, id: string): boolean {
  return allItems(state).some(
    (item) => item.id.toLowerCase() === id.toLowerCase(),
  );
}

function validateNewItem(
  state: ParchmentData,
  nom: string,
  id: string,
): Result<string> {
  if (!isUuidV4(id)) {
    return fail(
      ERROR_CODES.identifiantInvalide,
      "L'identifiant de l'élément est invalide.",
    );
  }
  if (hasId(state, id)) {
    return fail(
      ERROR_CODES.identifiantDuplique,
      "Un élément possède déjà cet identifiant.",
    );
  }
  if (typeof nom !== "string") {
    return fail(ERROR_CODES.nomInvalide, "Le nom de l'élément est invalide.");
  }
  const trimmed = nom.trim();
  if (trimmed.length === 0) {
    return fail(
      ERROR_CODES.nomInvalide,
      "Le nom de l'élément ne peut pas être vide.",
    );
  }
  if (trimmed.length > NOM_ELEMENT_MAX) {
    return fail(
      ERROR_CODES.nomInvalide,
      `Le nom de l'élément ne peut pas dépasser ${NOM_ELEMENT_MAX} caractères.`,
    );
  }
  return { ok: true, value: trimmed };
}

export function addToCollection(
  state: ParchmentData,
  key: ItemCollectionKey,
  nom: string,
  id: string,
): Result<ParchmentData> {
  const validated = validateNewItem(state, nom, id);
  if (!validated.ok) {
    return validated;
  }
  const items = getCollection(state, key);
  const maximum = collectionMax(key);
  if (maximum !== null && items.length >= maximum) {
    return fail(
      ERROR_CODES.listePleine,
      "Cette liste a atteint son nombre maximum d'éléments.",
    );
  }
  const item: Item = { id, nom: validated.value };
  const nextItems = [...items, item];
  let next: ParchmentData;
  switch (key) {
    case "besace":
      next = {
        ...state,
        inventaire: { ...state.inventaire, besace: nextItems },
      };
      break;
    case "poches":
      next = {
        ...state,
        inventaire: { ...state.inventaire, poches: nextItems },
      };
      break;
    case "herbes":
      next = {
        ...state,
        alchimie: { ...state.alchimie, herbes: nextItems },
      };
      break;
    case "fioles":
      next = {
        ...state,
        alchimie: { ...state.alchimie, fioles: nextItems },
      };
      break;
  }
  return validateParchmentData(next);
}

export function addItem(
  state: ParchmentData,
  liste: ItemListKey,
  nom: string,
  id: string,
): Result<ParchmentData> {
  return addToCollection(state, liste, nom, id);
}

export function removeItem(
  state: ParchmentData,
  liste: ItemCollectionKey,
  id: string,
): Result<ParchmentData> {
  const items = getCollection(state, liste);
  if (!items.some((item) => item.id === id)) {
    return fail(
      ERROR_CODES.itemIntrouvable,
      "Cet élément est introuvable dans la liste.",
    );
  }
  const nextItems = items.filter((item) => item.id !== id);
  let next: ParchmentData;
  switch (liste) {
    case "besace":
      next = {
        ...state,
        inventaire: { ...state.inventaire, besace: nextItems },
      };
      break;
    case "poches":
      next = {
        ...state,
        inventaire: { ...state.inventaire, poches: nextItems },
      };
      break;
    case "herbes":
      next = {
        ...state,
        alchimie: { ...state.alchimie, herbes: nextItems },
      };
      break;
    case "fioles":
      next = {
        ...state,
        alchimie: { ...state.alchimie, fioles: nextItems },
      };
      break;
  }
  return validateParchmentData(next);
}
