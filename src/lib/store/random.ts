import type { RandomByteSource } from "../domain/random";

/**
 * Source d'octets uniformes basée sur crypto.getRandomValues.
 */
export function createCryptoRandomByte(): RandomByteSource {
  const buffer = new Uint8Array(1);
  return () => {
    globalThis.crypto.getRandomValues(buffer);
    return buffer[0] ?? 0;
  };
}
