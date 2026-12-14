import { STORAGE_KEY } from "../domain/constants";
import { ERROR_CODES, fail, ok } from "../domain/result";
import type { Result } from "../domain/types";

export interface ParchmentStorage {
  read(): Result<string | null>;
  write(content: string): Result<void>;
  remove(): Result<void>;
}

function unavailable<T>(): Result<T> {
  return fail(
    ERROR_CODES.storageRead,
    "Le stockage du navigateur est indisponible.",
  );
}

export function createLocalStorageAdapter(
  providedStorage?: Storage,
): ParchmentStorage {
  function getStorage(): Storage | null {
    if (providedStorage) {
      return providedStorage;
    }
    try {
      return globalThis.localStorage ?? null;
    } catch {
      return null;
    }
  }

  return {
    read() {
      const storage = getStorage();
      if (!storage) {
        return unavailable<string | null>();
      }
      try {
        return ok(storage.getItem(STORAGE_KEY));
      } catch {
        return fail(
          ERROR_CODES.storageRead,
          "Le parchemin enregistré n'a pas pu être lu.",
        );
      }
    },
    write(content) {
      const storage = getStorage();
      if (!storage) {
        return unavailable<void>();
      }
      try {
        storage.setItem(STORAGE_KEY, content);
        return ok(undefined);
      } catch {
        return fail(
          ERROR_CODES.storageWrite,
          "Le parchemin n'a pas pu être enregistré. Vérifiez l'espace de stockage de votre navigateur.",
        );
      }
    },
    remove() {
      const storage = getStorage();
      if (!storage) {
        return unavailable<void>();
      }
      try {
        storage.removeItem(STORAGE_KEY);
        return ok(undefined);
      } catch {
        return fail(
          ERROR_CODES.storageRemove,
          "Le parchemin enregistré n'a pas pu être supprimé.",
        );
      }
    },
  };
}
