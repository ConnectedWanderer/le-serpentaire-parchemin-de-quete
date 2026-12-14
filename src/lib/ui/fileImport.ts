import { IMPORT_MAX_BYTES } from "../domain/constants";
import { ERROR_CODES, fail, ok } from "../domain/result";
import type { Result } from "../domain/types";

export async function readImportFile(file: File): Promise<Result<string>> {
  if (file.size > IMPORT_MAX_BYTES) {
    return fail(
      ERROR_CODES.importTooLarge,
      "Le fichier importé est trop volumineux (1 Mo maximum).",
    );
  }
  try {
    const text = await file.text();
    return ok(text);
  } catch {
    return fail(
      ERROR_CODES.invalidJson,
      "Le fichier importé n'a pas pu être lu.",
    );
  }
}
