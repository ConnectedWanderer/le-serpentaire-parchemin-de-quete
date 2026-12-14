import { describe, expect, it } from "vitest";
import { makeParchment, uuid } from "../../../tests/fixtures/domain";
import { addItem, getCollection, removeItem } from "./inventaire";

describe("inventaire", () => {
  it("ajoute un objet en trimant son nom", () => {
    const state = makeParchment();
    const result = addItem(state, "besace", "  Corde  ", uuid(1));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.inventaire.besace).toEqual([
        { id: uuid(1), nom: "Corde" },
      ]);
    }
  });

  it("autorise les doublons de noms mais pas d'identifiants", () => {
    const state = makeParchment();
    const first = addItem(state, "besace", "Corde", uuid(1));
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    const second = addItem(first.value, "besace", "Corde", uuid(2));
    expect(second.ok).toBe(true);
    const duplicate = addItem(
      second.ok ? second.value : state,
      "besace",
      "Autre",
      uuid(2),
    );
    expect(duplicate.ok).toBe(false);
    if (!duplicate.ok) {
      expect(duplicate.error.code).toBe("IDENTIFIANT_DUPLIQUE");
    }
  });

  it("refuse un nom vide ou trop long", () => {
    const state = makeParchment();
    expect(addItem(state, "besace", "   ", uuid(1)).ok).toBe(false);
    expect(addItem(state, "besace", "x".repeat(81), uuid(1)).ok).toBe(false);
    expect(addItem(state, "besace", "x".repeat(80), uuid(1)).ok).toBe(true);
  });

  it("refuse un identifiant qui n'est pas un UUID v4", () => {
    const state = makeParchment();
    const result = addItem(state, "besace", "Corde", "pas-un-uuid");
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("IDENTIFIANT_INVALIDE");
    }
  });

  it("plafonne la besace à 10 éléments", () => {
    let state = makeParchment();
    for (let index = 1; index <= 10; index += 1) {
      const result = addItem(state, "besace", `Objet ${index}`, uuid(index));
      expect(result.ok).toBe(true);
      if (result.ok) state = result.value;
    }
    const overflow = addItem(state, "besace", "Objet 11", uuid(11));
    expect(overflow.ok).toBe(false);
    if (!overflow.ok) {
      expect(overflow.error.code).toBe("LISTE_PLEINE");
    }
  });

  it("ne plafonne pas les poches", () => {
    let state = makeParchment();
    for (let index = 1; index <= 12; index += 1) {
      const result = addItem(state, "poches", `Objet ${index}`, uuid(index));
      expect(result.ok).toBe(true);
      if (result.ok) state = result.value;
    }
    expect(state.inventaire.poches).toHaveLength(12);
  });

  it("retire un objet par son identifiant", () => {
    const state = makeParchment();
    const added = addItem(state, "poches", "Clé", uuid(1));
    expect(added.ok).toBe(true);
    if (!added.ok) return;
    const removed = removeItem(added.value, "poches", uuid(1));
    expect(removed.ok).toBe(true);
    if (removed.ok) {
      expect(removed.value.inventaire.poches).toEqual([]);
    }
  });

  it("refuse de retirer un objet absent", () => {
    const state = makeParchment();
    const result = removeItem(state, "besace", uuid(42));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("ELEMENT_INTROUVABLE");
    }
  });

  it("expose les collections et leurs plafonds", () => {
    const state = makeParchment();
    expect(getCollection(state, "besace")).toEqual([]);
    expect(getCollection(state, "herbes")).toEqual([]);
  });
});
