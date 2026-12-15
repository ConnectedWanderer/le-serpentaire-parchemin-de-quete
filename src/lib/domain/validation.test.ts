import { describe, expect, it } from "vitest";
import {
  item,
  makeParchment,
  note,
  uuid,
} from "../../../tests/fixtures/domain";
import type { ParchmentData } from "./types";
import {
  validateExportEnvelope,
  validateParchmentData,
  validateStoredDocument,
} from "./validation";

function clone(): ParchmentData {
  return structuredClone(makeParchment());
}

function expectInvalid(value: unknown): void {
  const result = validateParchmentData(value);
  expect(result.ok).toBe(false);
  if (!result.ok) {
    expect(result.error.message).toMatch(/invalides/);
    expect(result.error.details?.length).toBeGreaterThan(0);
  }
}

describe("validation des données du parchemin", () => {
  it("accepte un parchemin valide", () => {
    const result = validateParchmentData(makeParchment());
    expect(result.ok).toBe(true);
  });

  it("refuse une structure racine incorrecte ou des clés inconnues", () => {
    expectInvalid(null);
    expectInvalid({});
    expectInvalid({ ...clone(), inconnu: true });
    const missing = clone() as Partial<ParchmentData>;
    delete missing.notes;
    expectInvalid(missing);
  });

  it("refuse les capacités invalides", () => {
    const negativeInitial = clone();
    negativeInitial.capacites.habilete.initial = -1;
    expectInvalid(negativeInitial);

    const negativeActual = clone();
    negativeActual.capacites.force.modificateur = -3;
    expectInvalid(negativeActual);

    const decimal = clone();
    decimal.capacites.habilete.modificateur = 0.5;
    expectInvalid(decimal);

    const notSafe = clone();
    notSafe.capacites.habilete.modificateur = Number.MAX_SAFE_INTEGER + 2;
    expectInvalid(notSafe);

    const extraKey = clone() as unknown as Record<string, unknown>;
    const capacites = extraKey.capacites as Record<string, unknown>;
    capacites.inconnu = 1;
    expectInvalid(extraKey);
  });

  it("refuse la Vigueur invalide", () => {
    const tooLow = clone();
    tooLow.capacites.vigueur.modificateur = -16;
    expectInvalid(tooLow);

    const tooHigh = clone();
    tooHigh.capacites.vigueur.actuelle = 16;
    expectInvalid(tooHigh);

    const negative = clone();
    negative.capacites.vigueur.actuelle = -1;
    expectInvalid(negative);
  });

  it("refuse l'expérience hors bornes et le destin négatif", () => {
    const xp = clone();
    xp.experience = 21;
    expectInvalid(xp);
    const xpNegative = clone();
    xpNegative.experience = -1;
    expectInvalid(xpNegative);
    const destin = clone();
    destin.destin = -1;
    expectInvalid(destin);
    const destinDecimal = clone();
    destinDecimal.destin = 1.5;
    expectInvalid(destinDecimal);
  });

  it("refuse les talents hors bornes ou incomplets", () => {
    const negativeLevel = clone();
    negativeLevel.talents.tir = { niveau: -1, xp: 0 };
    expectInvalid(negativeLevel);
    const negativeXp = clone();
    negativeXp.talents.tir = { niveau: 1, xp: -1 };
    expectInvalid(negativeXp);
    const xpTooHigh = clone();
    xpTooHigh.talents.tir = { niveau: 1, xp: 10 };
    expectInvalid(xpTooHigh);
    const incomplete = clone() as unknown as Record<string, unknown>;
    incomplete.talents = { savoir: 1 };
    expectInvalid(incomplete);
  });

  it("refuse les équipements hors bornes", () => {
    const bourse = clone();
    bourse.equipement.bourse = 101;
    expectInvalid(bourse);
    const poignards = clone();
    poignards.equipement.poignards = 7;
    expectInvalid(poignards);
    const carreaux = clone();
    carreaux.equipement.carreaux = 13;
    expectInvalid(carreaux);
  });

  it("refuse les listes trop longues", () => {
    const besace = clone();
    besace.inventaire.besace = Array.from({ length: 11 }, (_, index) =>
      item(`Objet ${index}`, uuid(index + 1)),
    );
    expectInvalid(besace);

    const herbes = clone();
    herbes.alchimie.herbes = Array.from({ length: 11 }, (_, index) =>
      item(`Herbe ${index}`, uuid(index + 1)),
    );
    expectInvalid(herbes);

    const fioles = clone();
    fioles.alchimie.fioles = Array.from({ length: 7 }, (_, index) =>
      item(`Fiole ${index}`, uuid(index + 1)),
    );
    expectInvalid(fioles);

    const notes = clone();
    notes.notes = Array.from({ length: 11 }, (_, index) =>
      note(`Note ${index}`, "", uuid(index + 1)),
    );
    expectInvalid(notes);
  });

  it("accepte les poches sans plafond", () => {
    const poches = clone();
    poches.inventaire.poches = Array.from({ length: 25 }, (_, index) =>
      item(`Objet ${index}`, uuid(index + 1)),
    );
    expect(validateParchmentData(poches).ok).toBe(true);
  });

  it("refuse les noms d'éléments non valides", () => {
    const empty = clone();
    empty.inventaire.besace = [item("", uuid(1))];
    expectInvalid(empty);
    const untrimmed = clone();
    untrimmed.inventaire.besace = [item(" Corde ", uuid(1))];
    expectInvalid(untrimmed);
    const tooLong = clone();
    tooLong.alchimie.herbes = [item("x".repeat(81), uuid(1))];
    expectInvalid(tooLong);
  });

  it("refuse les titres et contenus de notes invalides", () => {
    const emptyTitle = clone();
    emptyTitle.notes = [note("", "", uuid(1))];
    expectInvalid(emptyTitle);
    const multilineTitle = clone();
    multilineTitle.notes = [note("a\nb", "", uuid(1))];
    expectInvalid(multilineTitle);
    const tooLongTitle = clone();
    tooLongTitle.notes = [note("x".repeat(61), "", uuid(1))];
    expectInvalid(tooLongTitle);
    const untrimmedTitle = clone();
    untrimmedTitle.notes = [note(" Titre ", "", uuid(1))];
    expectInvalid(untrimmedTitle);
    const tooLongContent = clone();
    tooLongContent.notes = [note("Titre", "x".repeat(256), uuid(1))];
    expectInvalid(tooLongContent);
  });

  it("accepte les retours à la ligne dans le contenu d'une note", () => {
    const state = clone();
    state.notes = [note("Titre", "Ligne 1\nLigne 2", uuid(1))];
    expect(validateParchmentData(state).ok).toBe(true);
  });

  it("refuse les identifiants invalides ou dupliqués dans tout le document", () => {
    const invalid = clone();
    invalid.inventaire.besace = [item("Corde", "pas-un-uuid")];
    expectInvalid(invalid);

    const duplicate = clone();
    duplicate.inventaire.besace = [
      item("Corde", uuid(1)),
      item("Autre", uuid(1)),
    ];
    expectInvalid(duplicate);

    const crossDuplicate = clone();
    crossDuplicate.inventaire.besace = [item("Corde", uuid(1))];
    crossDuplicate.notes = [note("Note", "", uuid(1))];
    expectInvalid(crossDuplicate);
  });

  it("refuse les structures d'éléments inconnues", () => {
    const extra = clone() as unknown as Record<string, unknown>;
    const inventaire = extra.inventaire as {
      besace: Record<string, unknown>[];
    };
    inventaire.besace = [{ id: uuid(1), nom: "Corde", inconnu: true }];
    expectInvalid(extra);
  });

  it("refuse un nombre non sûr", () => {
    const state = clone();
    state.destin = Number.NaN;
    expectInvalid(state);
    state.destin = Number.POSITIVE_INFINITY;
    expectInvalid(state);
  });
});

describe("validation du document stocké", () => {
  it("accepte la version 2", () => {
    const result = validateStoredDocument({
      schemaVersion: 2,
      data: makeParchment(),
    });
    expect(result.ok).toBe(true);
  });

  it("migre un document v1 valide vers v2", () => {
    const v1Data = {
      ...makeParchment(),
      talents: {
        savoir: 2,
        equitation: 2,
        tir: 2,
        crochetage: 2,
        melee: 2,
        manipulation: 2,
      },
    };
    const result = validateStoredDocument({
      schemaVersion: 1,
      data: v1Data as unknown,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.schemaVersion).toBe(2);
      expect(result.value.data.talents.savoir).toEqual({ niveau: 2, xp: 0 });
    }
  });

  it("refuse une version inconnue ou une structure incorrecte", () => {
    expect(
      validateStoredDocument({ schemaVersion: 3, data: makeParchment() }).ok,
    ).toBe(false);
    expect(validateStoredDocument({ schemaVersion: 2 }).ok).toBe(false);
    expect(
      validateStoredDocument({
        schemaVersion: 2,
        data: makeParchment(),
        extra: true,
      }).ok,
    ).toBe(false);
  });

  it("refuse des données invalides", () => {
    const data = clone();
    data.experience = -1;
    expect(validateStoredDocument({ schemaVersion: 2, data }).ok).toBe(false);
  });
});

describe("validation de l'enveloppe d'export", () => {
  const validEnvelope = {
    app: "serpentaire-parchemin" as const,
    schemaVersion: 2 as const,
    exportedAt: "2026-12-13T10:30:00.000Z",
    data: makeParchment(),
  };

  it("accepte une enveloppe valide", () => {
    const result = validateExportEnvelope(validEnvelope);
    expect(result.ok).toBe(true);
  });

  it("refuse une application inconnue", () => {
    expect(validateExportEnvelope({ ...validEnvelope, app: "autre" }).ok).toBe(
      false,
    );
  });

  it("accepte une enveloppe v1 et la migre", () => {
    const v1 = {
      ...validEnvelope,
      schemaVersion: 1 as const,
      data: {
        ...makeParchment(),
        talents: {
          savoir: 1,
          equitation: 1,
          tir: 1,
          crochetage: 1,
          melee: 1,
          manipulation: 1,
        },
      },
    };
    const result = validateExportEnvelope(v1 as unknown);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.schemaVersion).toBe(2);
      expect(result.value.data.talents.tir).toEqual({ niveau: 1, xp: 0 });
    }
  });

  it("refuse une version inconnue", () => {
    expect(
      validateExportEnvelope({ ...validEnvelope, schemaVersion: 99 }).ok,
    ).toBe(false);
  });

  it("refuse une date invalide", () => {
    expect(
      validateExportEnvelope({ ...validEnvelope, exportedAt: "hier" }).ok,
    ).toBe(false);
    expect(
      validateExportEnvelope({
        ...validEnvelope,
        exportedAt: "2026-12-13T10:30:00Z",
      }).ok,
    ).toBe(false);
    expect(
      validateExportEnvelope({
        ...validEnvelope,
        exportedAt: "2026-02-31T10:30:00.000Z",
      }).ok,
    ).toBe(false);
  });

  it("refuse des clés inconnues et des données invalides", () => {
    expect(validateExportEnvelope({ ...validEnvelope, extra: 1 }).ok).toBe(
      false,
    );
    const data = clone();
    data.equipement.bourse = 101;
    expect(validateExportEnvelope({ ...validEnvelope, data }).ok).toBe(false);
  });
});
