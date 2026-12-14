import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { makeParchment, note, uuid } from "../../../../tests/fixtures/domain";
import { ok } from "../../domain/result";
import type { ParchmentData, Result, StoredDocument } from "../../domain/types";
import type { ParchmentStorage } from "../../store/persistence";
import { createParchmentStore } from "../../store/parchment.svelte";
import CapacitesSection from "../sections/CapacitesSection.svelte";
import NotesSection from "../sections/NotesSection.svelte";
import CreationScreen from "./CreationScreen.svelte";
import ErrorScreen from "./ErrorScreen.svelte";

class MemoryStorage implements ParchmentStorage {
  content: string | null = null;

  read(): Result<string | null> {
    return ok(this.content);
  }

  write(content: string): Result<void> {
    this.content = content;
    return ok(undefined);
  }

  remove(): Result<void> {
    this.content = null;
    return ok(undefined);
  }
}

function stored(data: ParchmentData): string {
  const document: StoredDocument = { schemaVersion: 1, data };
  return JSON.stringify(document);
}

function createStore(raw: string | null = null) {
  const storage = new MemoryStorage();
  storage.content = raw;
  const store = createParchmentStore({
    storage,
    clock: () => new Date("2026-12-13T10:30:00.000Z"),
    idGenerator: () => uuid(500),
    random: () => 0,
  });
  return { store, storage };
}

describe("écran de création", () => {
  it("active Valider seulement quand les répartitions sont complètes", async () => {
    const user = userEvent.setup();
    const { store } = createStore();
    render(CreationScreen, { props: { store } });

    const validate = screen.getByRole("button", { name: "Valider" });
    expect(validate).toBeDisabled();

    for (const [label, count] of [
      ["Habileté", 2],
      ["Force", 2],
      ["Discrétion", 1],
    ] as const) {
      for (let index = 0; index < count; index += 1) {
        await user.click(
          screen.getByRole("button", {
            name: `Augmenter la capacité ${label}`,
          }),
        );
      }
    }

    for (const label of [
      "Savoir",
      "Équitation",
      "Tir",
      "Crochetage",
      "Mêlée",
      "Manipulation",
    ]) {
      for (let index = 0; index < 2; index += 1) {
        await user.click(
          screen.getByRole("button", { name: `Augmenter le talent ${label}` }),
        );
      }
    }

    expect(validate).toBeEnabled();
    await user.click(validate);
    expect(store.screen).toBe("parchment");
    expect(store.parchment?.capacites.habilete.initial).toBe(2);
  });

  it("refuse les points au-delà des totaux", async () => {
    const user = userEvent.setup();
    const { store } = createStore();
    render(CreationScreen, { props: { store } });

    const increase = screen.getByRole("button", {
      name: "Augmenter la capacité Habileté",
    });
    for (let index = 0; index < 5; index += 1) {
      await user.click(increase);
    }
    expect(increase).toBeDisabled();
    expect(screen.getByText("0 point restant")).toBeInTheDocument();
  });
});

describe("section Capacités", () => {
  it("désactive la Vigueur actuelle aux bornes", () => {
    const { store } = createStore(stored(makeParchment()));
    const parchment = store.parchment;
    if (!parchment) {
      throw new Error("Parchemin attendu.");
    }

    render(CapacitesSection, { props: { store, parchment } });
    expect(
      screen.getByRole("button", { name: "Augmenter la Vigueur actuelle" }),
    ).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Diminuer la Vigueur actuelle" }),
    ).toBeEnabled();
  });

  it("désactive la diminution à Vigueur actuelle nulle et affiche Mort", () => {
    const data = makeParchment();
    data.capacites.vigueur.actuelle = 0;
    const { store } = createStore(stored(data));
    const parchment = store.parchment;
    if (!parchment) {
      throw new Error("Parchemin attendu.");
    }

    render(CapacitesSection, { props: { store, parchment } });
    expect(
      screen.getByRole("button", { name: "Diminuer la Vigueur actuelle" }),
    ).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Augmenter la Vigueur actuelle" }),
    ).toBeEnabled();
    expect(screen.getByText("Mort")).toBeInTheDocument();
  });
});

describe("section Notes", () => {
  it("ajoute une note via l'éditeur", async () => {
    const user = userEvent.setup();
    const { store } = createStore(stored(makeParchment()));
    const parchment = store.parchment;
    if (!parchment) {
      throw new Error("Parchemin attendu.");
    }

    render(NotesSection, { props: { store, parchment } });
    await user.click(screen.getByRole("button", { name: "Nouvelle note" }));
    await user.type(
      screen.getByLabelText("Titre de la nouvelle note"),
      "Forêt bleue",
    );
    await user.type(
      screen.getByLabelText("Contenu de la nouvelle note"),
      "Après le pont.",
    );
    await user.click(screen.getByRole("button", { name: "Ajouter" }));

    expect(store.parchment?.notes).toHaveLength(1);
    expect(store.parchment?.notes[0]?.titre).toBe("Forêt bleue");
    expect(
      screen.queryByLabelText("Titre de la nouvelle note"),
    ).not.toBeInTheDocument();
  });

  it("désactive Nouvelle note à 10 notes", () => {
    const data = makeParchment();
    data.notes = Array.from({ length: 10 }, (_, index) =>
      note(`Note ${index}`, "", uuid(index + 1)),
    );
    const { store } = createStore(stored(data));
    const parchment = store.parchment;
    if (!parchment) {
      throw new Error("Parchemin attendu.");
    }

    render(NotesSection, { props: { store, parchment } });
    expect(
      screen.getByRole("button", { name: "Nouvelle note" }),
    ).toBeDisabled();
    expect(screen.getByText("10 / 10 notes")).toBeInTheDocument();
  });

  it("affiche l'erreur d'ajout sans fermer l'éditeur", async () => {
    const user = userEvent.setup();
    const { store } = createStore(stored(makeParchment()));
    const parchment = store.parchment;
    if (!parchment) {
      throw new Error("Parchemin attendu.");
    }

    render(NotesSection, { props: { store, parchment } });
    await user.click(screen.getByRole("button", { name: "Nouvelle note" }));
    await user.type(screen.getByLabelText("Titre de la nouvelle note"), "   ");
    await user.click(screen.getByRole("button", { name: "Ajouter" }));

    expect(
      screen.getByText("Le titre de la note ne peut pas être vide."),
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText("Titre de la nouvelle note"),
    ).toBeInTheDocument();
  });
});

describe("écran d'erreur", () => {
  it("affiche le message, télécharge le brut et permet une nouvelle partie", async () => {
    const user = userEvent.setup();
    const raw = "{document corrompu";
    const { store, storage } = createStore(raw);

    const createObjectURL = vi.fn(() => "blob:corrompu");
    const revokeObjectURL = vi.fn();
    vi.stubGlobal("URL", {
      createObjectURL,
      revokeObjectURL,
    });
    const anchorClick = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});

    render(ErrorScreen, { props: { store } });
    expect(screen.getByText(/illisible/)).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Télécharger le contenu brut" }),
    );
    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(anchorClick).toHaveBeenCalledTimes(1);

    await user.click(
      screen.getByRole("button", { name: "Démarrer une nouvelle partie" }),
    );
    expect(storage.content).toBeNull();
    expect(store.screen).toBe("creation");

    vi.unstubAllGlobals();
  });

  it("ne propose pas le téléchargement sans contenu brut", () => {
    const { store } = createStore();
    store.notifyError({
      code: "DOCUMENT_STOCKE_INVALIDE",
      message: "Document invalide.",
    });
    render(ErrorScreen, { props: { store } });
    expect(
      screen.queryByRole("button", { name: "Télécharger le contenu brut" }),
    ).not.toBeInTheDocument();
  });
});
