import { CURRENT_SCHEMA_VERSION, IMPORT_MAX_BYTES } from "./constants";
import { ERROR_CODES, fail, ok } from "./result";
import type { ExportEnvelope, ParchmentData, Result } from "./types";
import { validateExportEnvelope } from "./validation";

export function utf8ByteLength(value: string): number {
  let bytes = 0;
  for (const character of value) {
    const codePoint = character.codePointAt(0);
    if (codePoint === undefined) {
      continue;
    }
    if (codePoint <= 0x7f) {
      bytes += 1;
    } else if (codePoint <= 0x7ff) {
      bytes += 2;
    } else if (codePoint <= 0xffff) {
      bytes += 3;
    } else {
      bytes += 4;
    }
  }
  return bytes;
}

export function exportParchment(
  state: ParchmentData,
  clock: () => Date,
): ExportEnvelope {
  return {
    app: "serpentaire-parchemin",
    schemaVersion: CURRENT_SCHEMA_VERSION,
    exportedAt: clock().toISOString(),
    data: state,
  };
}

export function importParchment(json: string): Result<ParchmentData> {
  if (typeof json !== "string") {
    return fail(
      ERROR_CODES.invalidJson,
      "Le fichier importé n'est pas un JSON valide.",
    );
  }
  if (utf8ByteLength(json) > IMPORT_MAX_BYTES) {
    return fail(
      ERROR_CODES.importTooLarge,
      "Le fichier importé est trop volumineux (1 Mo maximum).",
    );
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    return fail(
      ERROR_CODES.invalidJson,
      "Le fichier importé n'est pas un JSON valide.",
    );
  }
  const envelope = validateExportEnvelope(parsed);
  if (!envelope.ok) {
    return envelope;
  }
  return ok(envelope.value.data);
}
