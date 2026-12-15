import { describe, expect, it } from "vitest";
import { makeParchment } from "../../../tests/fixtures/domain";
import { IMPORT_MAX_BYTES, VIGUEUR_INITIALE } from "./constants";
import {
  exportParchment,
  importParchment,
  utf8ByteLength,
} from "./importExport";
import type { ExportEnvelope } from "./types";

const fixedDate = new Date("2026-12-13T10:30:00.000Z");

function envelope(): ExportEnvelope {
  return exportParchment(makeParchment(), () => fixedDate);
}

describe("export et import", () => {
  it("produit une enveloppe versionnée avec la date fournie", () => {
    const exported = envelope();
    expect(exported.app).toBe("serpentaire-parchemin");
    expect(exported.schemaVersion).toBe(2);
    expect(exported.exportedAt).toBe("2026-12-13T10:30:00.000Z");
    expect(exported.data.capacites.vigueur.actuelle).toBe(VIGUEUR_INITIALE);
  });

  it("fait un aller-retour exact", () => {
    const state = makeParchment();
    state.equipement.bourse = 42;
    state.notes = [
      {
        id: "00000000-0000-4000-8000-000000000001",
        titre: "Forêt",
        contenu: "Bleue",
      },
    ];
    const json = JSON.stringify(exportParchment(state, () => fixedDate));
    const imported = importParchment(json);
    expect(imported.ok).toBe(true);
    if (imported.ok) {
      expect(imported.value).toEqual(state);
    }
  });

  it("refuse un JSON invalide", () => {
    const result = importParchment("{pas du json");
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("JSON_INVALIDE");
      expect(result.error.message).toMatch(/JSON/);
    }
  });

  it("refuse un fichier trop volumineux", () => {
    const result = importParchment("x".repeat(IMPORT_MAX_BYTES + 1));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("IMPORT_TROP_VOLUMINEUX");
    }
  });

  it("compte les octets UTF-8 et non les unités de code", () => {
    expect(utf8ByteLength("a")).toBe(1);
    expect(utf8ByteLength("é")).toBe(2);
    expect(utf8ByteLength("€")).toBe(3);
    expect(utf8ByteLength("😀")).toBe(4);
    expect(utf8ByteLength("aé€😀")).toBe(10);
  });

  it("refuse une enveloppe incorrecte", () => {
    expect(
      importParchment(JSON.stringify({ ...envelope(), app: "autre" })).ok,
    ).toBe(false);
    expect(
      importParchment(JSON.stringify({ ...envelope(), schemaVersion: 99 })).ok,
    ).toBe(false);
    expect(importParchment(JSON.stringify({})).ok).toBe(false);
  });

  it("importe un export v1 en migrant les talents vers le schéma v2", () => {
    const state = makeParchment();
    const v1 = {
      app: "serpentaire-parchemin",
      schemaVersion: 1,
      exportedAt: "2026-12-13T10:30:00.000Z",
      data: {
        ...state,
        talents: {
          savoir: 2,
          equitation: 2,
          tir: 2,
          crochetage: 2,
          melee: 2,
          manipulation: 2,
        },
      },
    };
    const imported = importParchment(JSON.stringify(v1));
    expect(imported.ok).toBe(true);
    if (imported.ok) {
      expect(imported.value.talents.savoir).toEqual({ niveau: 2, xp: 0 });
      expect(imported.value.destin).toBe(state.destin);
    }
  });
  it("refuse une entrée qui n'est pas une chaîne", () => {
    expect(importParchment(null as never).ok).toBe(false);
  });
});
