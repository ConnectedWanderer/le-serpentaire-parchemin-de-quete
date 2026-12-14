import { describe, expect, it } from "vitest";
import { STORAGE_KEY } from "../domain/constants";
import { ERROR_CODES } from "../domain/result";
import { createLocalStorageAdapter } from "./persistence";

class MemoryStorage implements Storage {
  private data = new Map<string, string>();
  failRead = false;
  failWrite = false;
  failRemove = false;

  get length(): number {
    return this.data.size;
  }

  clear(): void {
    this.data.clear();
  }

  getItem(key: string): string | null {
    if (this.failRead) {
      throw new Error("lecture impossible");
    }
    return this.data.get(key) ?? null;
  }

  key(index: number): string | null {
    return [...this.data.keys()][index] ?? null;
  }

  removeItem(key: string): void {
    if (this.failRemove) {
      throw new Error("suppression impossible");
    }
    this.data.delete(key);
  }

  setItem(key: string, value: string): void {
    if (this.failWrite) {
      throw new Error("écriture impossible");
    }
    this.data.set(key, value);
  }
}

describe("adaptateur localStorage", () => {
  it("lit, écrit et supprime sous la clé unique", () => {
    const storage = new MemoryStorage();
    const adapter = createLocalStorageAdapter(storage);
    expect(adapter.read()).toEqual({ ok: true, value: null });
    expect(adapter.write("contenu").ok).toBe(true);
    expect(storage.getItem(STORAGE_KEY)).toBe("contenu");
    expect(adapter.read()).toEqual({ ok: true, value: "contenu" });
    expect(adapter.remove().ok).toBe(true);
    expect(adapter.read()).toEqual({ ok: true, value: null });
  });

  it("convertit les erreurs de lecture en AppError", () => {
    const storage = new MemoryStorage();
    storage.failRead = true;
    const result = createLocalStorageAdapter(storage).read();
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe(ERROR_CODES.storageRead);
      expect(result.error.message).toMatch(/lu/);
    }
  });

  it("convertit les erreurs d'écriture en AppError", () => {
    const storage = new MemoryStorage();
    storage.failWrite = true;
    const result = createLocalStorageAdapter(storage).write("contenu");
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe(ERROR_CODES.storageWrite);
      expect(result.error.message).toMatch(/enregistré/);
    }
  });

  it("convertit les erreurs de suppression en AppError", () => {
    const storage = new MemoryStorage();
    storage.failRemove = true;
    const result = createLocalStorageAdapter(storage).remove();
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe(ERROR_CODES.storageRemove);
    }
  });
});
