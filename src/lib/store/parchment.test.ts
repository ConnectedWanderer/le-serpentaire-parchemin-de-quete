import { describe, expect, it } from "vitest";
import { makeParchment, note, uuid } from "../../../tests/fixtures/domain";
import { ERROR_CODES, fail, ok } from "../domain/result";
import type { ParchmentData, Result, StoredDocument } from "../domain/types";
import type { ParchmentStorage } from "./persistence";
import { createParchmentStore } from "./parchment.svelte";

class FakeStorage implements ParchmentStorage {
  content: string | null = null;
  readFails = false;
  writeFails = false;
  removeFails = false;
  writes: string[] = [];

  read(): Result<string | null> {
    if (this.readFails) {
      return fail(ERROR_CODES.storageRead, "Lecture impossible.");
    }
    return ok(this.content);
  }

  write(content: string): Result<void> {
    if (this.writeFails) {
      return fail(ERROR_CODES.storageWrite, "Écriture impossible.");
    }
    this.writes.push(content);
    this.content = content;
    return ok(undefined);
  }

  remove(): Result<void> {
    if (this.removeFails) {
      return fail(ERROR_CODES.storageRemove, "Suppression impossible.");
    }
    this.content = null;
    return ok(undefined);
  }
}

function serialized(data: ParchmentData): string {
  const document: StoredDocument = { schemaVersion: 1, data };
  return JSON.stringify(document);
}

function setup(
  options: {
    data?: ParchmentData;
    raw?: string;
    ids?: string[];
    bytes?: number[];
    storage?: FakeStorage;
  } = {},
) {
  const storage = options.storage ?? new FakeStorage();
  if (options.raw !== undefined) {
    storage.content = options.raw;
  } else if (options.data) {
    storage.content = serialized(options.data);
  }
  const ids = [...(options.ids ?? [])];
  const bytes = [...(options.bytes ?? [])];
  const store = createParchmentStore({
    storage,
    clock: () => new Date("2026-12-13T10:30:00.000Z"),
    idGenerator: () => ids.shift() ?? uuid(999),
    random: () => bytes.shift() ?? 0,
  });
  return { store, storage };
}

function loadedStore(
  data: ParchmentData,
  options: {
    ids?: string[];
    bytes?: number[];
    storage?: FakeStorage;
  } = {},
) {
  return setup({ data, ...options });
}

const validInput = {
  habilete: 2,
  force: 2,
  discretion: 1,
  talents: {
    savoir: 2,
    equitation: 2,
    tir: 2,
    crochetage: 2,
    melee: 2,
    manipulation: 2,
  },
};

describe("chargement du store", () => {
  it("ouvre l'écran 0 sans document", () => {
    const { store, storage } = setup();
    expect(store.screen).toBe("creation");
    expect(store.parchment).toBeNull();
    expect(storage.writes).toEqual([]);
  });

  it("charge un document valide", () => {
    const { store } = loadedStore(makeParchment());
    expect(store.screen).toBe("parchment");
    expect(store.parchment?.capacites.vigueur.actuelle).toBe(15);
  });

  it("affiche l'écran d'erreur pour un JSON illisible sans réinitialiser", () => {
    const { store, storage } = setup({ raw: "pas du json" });
    expect(store.screen).toBe("error");
    expect(store.loadError?.message).toMatch(/illisible/);
    expect(store.rawDocument).toBe("pas du json");
    expect(storage.content).toBe("pas du json");
  });

  it("affiche l'écran d'erreur pour un document invalide", () => {
    const { store } = setup({
      raw: JSON.stringify({ schemaVersion: 99, data: makeParchment() }),
    });
    expect(store.screen).toBe("error");
    expect(store.loadError?.message).toMatch(/invalide|schéma/);
  });

  it("affiche l'écran d'erreur quand le stockage est illisible", () => {
    const storage = new FakeStorage();
    storage.readFails = true;
    const { store } = setup({ storage });
    expect(store.screen).toBe("error");
    expect(store.loadError?.message).toBe("Lecture impossible.");
  });
});

describe("création et écriture avant commit", () => {
  it("écrit immédiatement après validation", () => {
    const { store, storage } = setup();
    const result = store.create(validInput);
    expect(result.ok).toBe(true);
    expect(store.screen).toBe("parchment");
    expect(storage.writes).toHaveLength(1);
    const stored = JSON.parse(storage.content ?? "{}");
    expect(stored.schemaVersion).toBe(2);
    expect(stored.data.capacites.habilete.initial).toBe(2);
  });

  it("ne persiste rien avant la validation de la création", () => {
    const { storage } = setup();
    expect(storage.content).toBeNull();
    expect(storage.writes).toEqual([]);
  });

  it("garde l'écran 0 et affiche l'erreur si la création est invalide", () => {
    const { store, storage } = setup();
    const result = store.create({ ...validInput, habilete: 3 });
    expect(result.ok).toBe(false);
    expect(store.screen).toBe("creation");
    expect(store.error?.code).toBe(ERROR_CODES.invalidCreation);
    expect(storage.writes).toEqual([]);
  });

  it("ne commit pas l'état si l'écriture échoue", () => {
    const { store, storage } = setup();
    storage.writeFails = true;
    const result = store.create(validInput);
    expect(result.ok).toBe(false);
    expect(store.screen).toBe("creation");
    expect(store.parchment).toBeNull();
    expect(store.error?.message).toBe("Écriture impossible.");
    expect(storage.writes).toEqual([]);
  });

  it("refuse une commande sans parchemin", () => {
    const { store } = setup();
    const result = store.adjustDestin(1);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe(ERROR_CODES.noParchment);
    }
  });
});

describe("commandes persistées", () => {
  it("applique et persiste chaque commande", () => {
    const { store, storage } = loadedStore(makeParchment());
    expect(store.adjustBourse(10).ok).toBe(true);
    expect(store.parchment?.equipement.bourse).toBe(10);
    expect(storage.writes).toHaveLength(1);
    expect(store.error).toBeNull();
  });

  it("ne modifie pas l'état quand l'écriture échoue", () => {
    const { store, storage } = loadedStore(makeParchment());
    storage.writeFails = true;
    const result = store.adjustBourse(10);
    expect(result.ok).toBe(false);
    expect(store.parchment?.equipement.bourse).toBe(0);
    expect(store.error?.code).toBe(ERROR_CODES.storageWrite);
    expect(storage.writes).toEqual([]);
  });

  it("conserve l'état et affiche l'erreur métier", () => {
    const state = makeParchment();
    state.destin = 0;
    const { store } = loadedStore(state);
    const result = store.adjustDestin(-1);
    expect(result.ok).toBe(false);
    expect(store.parchment?.destin).toBe(0);
    expect(store.error?.code).toBe(ERROR_CODES.destinBound);
  });

  it("génère les identifiants des éléments et des notes", () => {
    const { store } = loadedStore(makeParchment(), {
      ids: [uuid(1), uuid(2), uuid(3)],
    });
    expect(store.addItem("besace", "Corde").ok).toBe(true);
    expect(store.addHerbe("Tulipe noire").ok).toBe(true);
    expect(store.addNote("Forêt", "Bleue").ok).toBe(true);
    expect(store.parchment?.inventaire.besace[0]?.id).toBe(uuid(1));
    expect(store.parchment?.alchimie.herbes[0]?.id).toBe(uuid(2));
    expect(store.parchment?.notes[0]?.id).toBe(uuid(3));
  });

  it("retire une note et son état déplié", () => {
    const state = makeParchment();
    state.notes = [note("Note", "", uuid(1))];
    const { store } = loadedStore(state);
    store.ui.toggleNote(uuid(1));
    expect(store.ui.isNoteExpanded(uuid(1))).toBe(true);
    expect(store.removeNote(uuid(1)).ok).toBe(true);
    expect(store.ui.isNoteExpanded(uuid(1))).toBe(false);
  });
});

describe("import et export", () => {
  it("exporte avec la date de l'horloge et le bon nom de fichier", () => {
    const { store } = loadedStore(makeParchment());
    const result = store.exportDocument();
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.filename).toBe("parchemin-serpentaire-2026-12-13.json");
    const envelope = JSON.parse(result.value.content);
    expect(envelope.app).toBe("serpentaire-parchemin");
    expect(envelope.exportedAt).toBe("2026-12-13T10:30:00.000Z");
  });

  it("importe et persiste depuis l'écran principal", () => {
    const { store, storage } = loadedStore(makeParchment());
    const imported = makeParchment();
    imported.equipement.bourse = 42;
    const json = JSON.stringify({
      app: "serpentaire-parchemin",
      schemaVersion: 1,
      exportedAt: "2026-12-13T10:30:00.000Z",
      data: imported,
    });
    const result = store.importFromJson(json);
    expect(result.ok).toBe(true);
    expect(store.parchment?.equipement.bourse).toBe(42);
    expect(storage.writes).toHaveLength(1);
  });

  it("importe depuis l'écran 0 et ouvre l'écran principal", () => {
    const { store, storage } = setup();
    const json = JSON.stringify({
      app: "serpentaire-parchemin",
      schemaVersion: 1,
      exportedAt: "2026-12-13T10:30:00.000Z",
      data: makeParchment(),
    });
    const result = store.importFromJson(json);
    expect(result.ok).toBe(true);
    expect(store.screen).toBe("parchment");
    expect(storage.writes).toHaveLength(1);
  });

  it("refuse un import invalide sans modifier l'état", () => {
    const { store, storage } = loadedStore(makeParchment());
    const result = store.importFromJson("{invalide");
    expect(result.ok).toBe(false);
    expect(store.parchment?.equipement.bourse).toBe(0);
    expect(store.error?.code).toBe(ERROR_CODES.invalidJson);
    expect(storage.writes).toEqual([]);
  });

  it("ne commit pas un import si l'écriture échoue", () => {
    const { store, storage } = setup();
    storage.writeFails = true;
    const json = JSON.stringify({
      app: "serpentaire-parchemin",
      schemaVersion: 1,
      exportedAt: "2026-12-13T10:30:00.000Z",
      data: makeParchment(),
    });
    const result = store.importFromJson(json);
    expect(result.ok).toBe(false);
    expect(store.screen).toBe("creation");
    expect(store.parchment).toBeNull();
  });
});

describe("remise à zéro", () => {
  it("supprime le document et revient à l'écran 0", () => {
    const { store, storage } = loadedStore(makeParchment());
    const result = store.reset();
    expect(result.ok).toBe(true);
    expect(storage.content).toBeNull();
    expect(store.screen).toBe("creation");
    expect(store.parchment).toBeNull();
    expect(store.error).toBeNull();
  });

  it("conserve l'état si la suppression échoue", () => {
    const { store, storage } = loadedStore(makeParchment());
    storage.removeFails = true;
    const result = store.reset();
    expect(result.ok).toBe(false);
    expect(store.screen).toBe("parchment");
    expect(store.error?.code).toBe(ERROR_CODES.storageRemove);
  });

  it("permet de créer une nouvelle partie après remise à zéro", () => {
    const { store } = loadedStore(makeParchment());
    expect(store.reset().ok).toBe(true);
    expect(store.create(validInput).ok).toBe(true);
    expect(store.screen).toBe("parchment");
  });
});

describe("chip de mort", () => {
  it("apparaît sur une transition directe de > 0 à 0", () => {
    const state = makeParchment();
    state.capacites.vigueur.actuelle = 1;
    const { store } = loadedStore(state);
    expect(store.deathChipVisible).toBe(false);
    expect(store.adjustVigueurActuelle(-1).ok).toBe(true);
    expect(store.deathChipVisible).toBe(true);
  });

  it("apparaît lors d'un écrêtage du modificateur", () => {
    const state = makeParchment();
    state.capacites.vigueur.modificateur = -14;
    state.capacites.vigueur.actuelle = 1;
    const { store } = loadedStore(state);
    expect(store.adjustVigueurModifier(-1).ok).toBe(true);
    expect(store.parchment?.capacites.vigueur.actuelle).toBe(0);
    expect(store.deathChipVisible).toBe(true);
  });

  it("disparaît quand la Vigueur repasse au-dessus de 0", () => {
    const state = makeParchment();
    state.capacites.vigueur.actuelle = 1;
    const { store } = loadedStore(state);
    store.adjustVigueurActuelle(-1);
    expect(store.deathChipVisible).toBe(true);
    store.adjustVigueurActuelle(1);
    expect(store.deathChipVisible).toBe(false);
  });

  it("réapparaît à chaque nouvelle transition après fermeture", () => {
    const state = makeParchment();
    state.capacites.vigueur.actuelle = 1;
    const { store } = loadedStore(state);
    store.adjustVigueurActuelle(-1);
    store.dismissDeathChip();
    expect(store.deathChipVisible).toBe(false);
    store.adjustVigueurActuelle(1);
    store.adjustVigueurActuelle(-1);
    expect(store.deathChipVisible).toBe(true);
  });

  it("n'est pas affichée au chargement à 0", () => {
    const state = makeParchment();
    state.capacites.vigueur.actuelle = 0;
    const { store } = loadedStore(state);
    expect(store.deathChipVisible).toBe(false);
    expect(store.parchment?.capacites.vigueur.actuelle).toBe(0);
  });

  it("n'est pas affichée après un import à 0", () => {
    const { store } = loadedStore(makeParchment());
    const state = makeParchment();
    state.capacites.vigueur.actuelle = 0;
    const json = JSON.stringify({
      app: "serpentaire-parchemin",
      schemaVersion: 1,
      exportedAt: "2026-12-13T10:30:00.000Z",
      data: state,
    });
    expect(store.importFromJson(json).ok).toBe(true);
    expect(store.deathChipVisible).toBe(false);
  });

  it("n'est pas réaffichée lors d'une commande sans transition", () => {
    const state = makeParchment();
    state.capacites.vigueur.actuelle = 0;
    const { store } = loadedStore(state);
    store.adjustBourse(1);
    expect(store.deathChipVisible).toBe(false);
  });
});

describe("table du destin", () => {
  it("tire un chiffre et le conserve en session", () => {
    const { store } = loadedStore(makeParchment(), { bytes: [42] });
    const result = store.drawDestiny();
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value).toBe(2);
    }
    expect(store.ui.destinyResult).toBe(2);
  });

  it("affiche une erreur si la source aléatoire est invalide", () => {
    const { store } = loadedStore(makeParchment(), { bytes: [999] });
    const result = store.drawDestiny();
    expect(result.ok).toBe(false);
    expect(store.error?.code).toBe(ERROR_CODES.tirageInvalide);
    expect(store.ui.destinyResult).toBeNull();
  });
});
