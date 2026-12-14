import { describe, expect, it } from "vitest";
import { item, makeParchment, uuid } from "../../../tests/fixtures/domain";
import { addNote, moveNote, removeNote, updateNote } from "./notes";

describe("notes", () => {
  it("ajoute une note en trimant le titre", () => {
    const state = makeParchment();
    const result = addNote(state, "  Forêt  ", "Ligne 1\nLigne 2", uuid(1));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.notes).toEqual([
        {
          id: uuid(1),
          titre: "Forêt",
          contenu: "Ligne 1\nLigne 2",
        },
      ]);
    }
  });

  it("refuse un titre vide, multiligne ou trop long", () => {
    const state = makeParchment();
    expect(addNote(state, "   ", "", uuid(1)).ok).toBe(false);
    expect(addNote(state, "Ligne\nsuivante", "", uuid(1)).ok).toBe(false);
    expect(addNote(state, "x".repeat(61), "", uuid(1)).ok).toBe(false);
    expect(addNote(state, "x".repeat(60), "", uuid(1)).ok).toBe(true);
  });

  it("refuse un contenu de plus de 255 caractères", () => {
    const state = makeParchment();
    expect(addNote(state, "Titre", "x".repeat(256), uuid(1)).ok).toBe(false);
    expect(addNote(state, "Titre", "x".repeat(255), uuid(1)).ok).toBe(true);
  });

  it("plafonne les notes à 10", () => {
    let state = makeParchment();
    for (let index = 1; index <= 10; index += 1) {
      const result = addNote(state, `Note ${index}`, "", uuid(index));
      expect(result.ok).toBe(true);
      if (result.ok) state = result.value;
    }
    const overflow = addNote(state, "Note 11", "", uuid(11));
    expect(overflow.ok).toBe(false);
    if (!overflow.ok) {
      expect(overflow.error.code).toBe("NOTES_PLEINES");
    }
  });

  it("refuse un identifiant dupliqué avec un élément", () => {
    const state = makeParchment();
    state.inventaire.besace.push(item("Corde", uuid(1)));
    const result = addNote(state, "Note", "", uuid(1));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("IDENTIFIANT_DUPLIQUE");
    }
  });

  it("refuse un identifiant qui n'est pas un UUID v4", () => {
    const state = makeParchment();
    expect(addNote(state, "Note", "", "abc").ok).toBe(false);
  });

  it("met à jour le titre et le contenu", () => {
    const state = makeParchment();
    const added = addNote(state, "Titre", "", uuid(1));
    expect(added.ok).toBe(true);
    if (!added.ok) return;
    const updated = updateNote(added.value, uuid(1), {
      titre: "  Nouveau titre ",
      contenu: "Contenu\nsur deux lignes",
    });
    expect(updated.ok).toBe(true);
    if (updated.ok) {
      expect(updated.value.notes[0]).toEqual({
        id: uuid(1),
        titre: "Nouveau titre",
        contenu: "Contenu\nsur deux lignes",
      });
    }
  });

  it("refuse une mise à jour invalide sans modifier l'état", () => {
    const state = makeParchment();
    const added = addNote(state, "Titre", "", uuid(1));
    expect(added.ok).toBe(true);
    if (!added.ok) return;
    expect(updateNote(added.value, uuid(1), { titre: "   " }).ok).toBe(false);
    expect(updateNote(added.value, uuid(1), { titre: "a\nb" }).ok).toBe(false);
    expect(
      updateNote(added.value, uuid(1), { contenu: "x".repeat(256) }).ok,
    ).toBe(false);
    expect(updateNote(added.value, uuid(1), { inconnu: "x" } as never).ok).toBe(
      false,
    );
    expect(updateNote(added.value, uuid(99), { titre: "X" }).ok).toBe(false);
  });

  it("supprime une note", () => {
    const state = makeParchment();
    const added = addNote(state, "Titre", "", uuid(1));
    expect(added.ok).toBe(true);
    if (!added.ok) return;
    const removed = removeNote(added.value, uuid(1));
    expect(removed.ok).toBe(true);
    if (removed.ok) {
      expect(removed.value.notes).toEqual([]);
    }
    expect(removeNote(added.value, uuid(99)).ok).toBe(false);
  });

  it("réordonne les notes", () => {
    let state = makeParchment();
    for (let index = 1; index <= 3; index += 1) {
      const result = addNote(state, `Note ${index}`, "", uuid(index));
      expect(result.ok).toBe(true);
      if (result.ok) state = result.value;
    }
    const moved = moveNote(state, uuid(3), -1);
    expect(moved.ok).toBe(true);
    if (moved.ok) {
      expect(moved.value.notes.map((entry) => entry.titre)).toEqual([
        "Note 1",
        "Note 3",
        "Note 2",
      ]);
    }
    expect(moveNote(state, uuid(1), -1).ok).toBe(false);
    expect(moveNote(state, uuid(3), 1).ok).toBe(false);
    expect(moveNote(state, uuid(42), 1).ok).toBe(false);
  });
});
