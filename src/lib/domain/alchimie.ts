import { addToCollection } from "./inventaire";
import type { ParchmentData, Result } from "./types";

export function addHerbe(
  state: ParchmentData,
  nom: string,
  id: string,
): Result<ParchmentData> {
  return addToCollection(state, "herbes", nom, id);
}

export function addFiole(
  state: ParchmentData,
  nom: string,
  id: string,
): Result<ParchmentData> {
  return addToCollection(state, "fioles", nom, id);
}
