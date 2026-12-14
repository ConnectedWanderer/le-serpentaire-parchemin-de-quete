import { describe, expect, it } from "vitest";
import { createUiState, SECTION_KEYS } from "./uiState.svelte";

describe("état d'interface de session", () => {
  it("replie toutes les sections par défaut", () => {
    const ui = createUiState();
    for (const key of SECTION_KEYS) {
      expect(ui.isSectionExpanded(key)).toBe(false);
    }
  });

  it("replie et déplie les sections et les notes", () => {
    const ui = createUiState();
    ui.toggleSection("notes");
    expect(ui.isSectionExpanded("notes")).toBe(true);
    ui.toggleSection("notes");
    expect(ui.isSectionExpanded("notes")).toBe(false);
    expect(ui.isNoteExpanded("id")).toBe(false);
    ui.toggleNote("id");
    expect(ui.isNoteExpanded("id")).toBe(true);
    ui.collapseNote("id");
    expect(ui.isNoteExpanded("id")).toBe(false);
  });

  it("nettoie les notes dépliées qui n'existent plus", () => {
    const ui = createUiState();
    ui.toggleNote("a");
    ui.toggleNote("b");
    ui.pruneNotes(["b"]);
    expect(ui.isNoteExpanded("a")).toBe(false);
    expect(ui.isNoteExpanded("b")).toBe(true);
  });

  it("conserve le résultat du destin et le réinitialise", () => {
    const ui = createUiState();
    ui.setDestinyResult(7);
    expect(ui.destinyResult).toBe(7);
    ui.toggleSection("capacites");
    ui.reset();
    expect(ui.destinyResult).toBeNull();
    expect(ui.isSectionExpanded("capacites")).toBe(false);
  });
});
