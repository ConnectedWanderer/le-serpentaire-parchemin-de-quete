import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { fail, ok } from "../../domain/result";
import type { Note } from "../../domain/types";
import NumberStepper from "./NumberStepper.svelte";
import ChipList from "./ChipList.svelte";
import ConfirmDialog from "./ConfirmDialog.svelte";
import NoteEditor from "./NoteEditor.svelte";
import NoteCard from "./NoteCard.svelte";

describe("NumberStepper", () => {
  it("appelle la commande et désactive la borne basse", async () => {
    const user = userEvent.setup();
    const onDecrement = vi.fn();
    const onIncrement = vi.fn();

    render(NumberStepper, {
      props: {
        label: "la Vigueur actuelle",
        value: 0,
        onDecrement,
        onIncrement,
        decrementDisabled: true,
      },
    });

    expect(
      screen.getByRole("button", { name: "Diminuer la Vigueur actuelle" }),
    ).toBeDisabled();
    await user.click(
      screen.getByRole("button", { name: "Augmenter la Vigueur actuelle" }),
    );
    expect(onIncrement).toHaveBeenCalledTimes(1);
    expect(onDecrement).not.toHaveBeenCalled();
  });

  it("appelle la commande et désactive la borne haute", async () => {
    const user = userEvent.setup();
    const onDecrement = vi.fn();
    const onIncrement = vi.fn();

    render(NumberStepper, {
      props: {
        label: "la Vigueur actuelle",
        value: 15,
        onDecrement,
        onIncrement,
        incrementDisabled: true,
      },
    });

    expect(
      screen.getByRole("button", { name: "Augmenter la Vigueur actuelle" }),
    ).toBeDisabled();
    await user.click(
      screen.getByRole("button", { name: "Diminuer la Vigueur actuelle" }),
    );
    expect(onDecrement).toHaveBeenCalledTimes(1);
    expect(onIncrement).not.toHaveBeenCalled();
  });

  it("affiche la valeur et un suffixe", () => {
    render(NumberStepper, {
      props: {
        label: "les points d'expérience",
        value: 12,
        suffix: " XP",
        onDecrement: () => {},
        onIncrement: () => {},
      },
    });
    expect(screen.getByText("12 XP")).toBeInTheDocument();
  });
});

describe("ChipList", () => {
  const items = [
    { id: "00000000-0000-4000-8000-000000000001", nom: "Corde" },
    { id: "00000000-0000-4000-8000-000000000002", nom: "Torche" },
  ];

  it("ajoute un nom et retire un élément", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn(() => ok(undefined));
    const onRemove = vi.fn();

    render(ChipList, {
      props: {
        title: "Besace",
        items,
        max: 10,
        placeholder: "Nom de l'objet",
        emptyLabel: "Vide",
        canAdd: true,
        onAdd,
        onRemove,
      },
    });

    await user.type(screen.getByLabelText("Nom de l'objet"), "  Grappin  ");
    await user.click(screen.getByRole("button", { name: "Ajouter" }));
    expect(onAdd).toHaveBeenCalledWith("  Grappin  ");

    await user.click(screen.getByRole("button", { name: "Retirer Corde" }));
    expect(onRemove).toHaveBeenCalledWith(items[0]?.id);
  });

  it("affiche l'erreur de commande et conserve la saisie", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn(() =>
      fail("NOM_INVALIDE", "Le nom ne peut pas être vide."),
    );

    render(ChipList, {
      props: {
        title: "Besace",
        items: [],
        max: 10,
        placeholder: "Nom de l'objet",
        emptyLabel: "Vide",
        canAdd: true,
        onAdd,
        onRemove: () => {},
      },
    });

    const input = screen.getByLabelText("Nom de l'objet");
    await user.type(input, "Corde");
    await user.click(screen.getByRole("button", { name: "Ajouter" }));
    expect(
      screen.getByText("Le nom ne peut pas être vide."),
    ).toBeInTheDocument();
    expect(input).toHaveValue("Corde");
  });

  it("désactive l'ajout et les suggestions quand la liste est pleine", () => {
    render(ChipList, {
      props: {
        title: "Besace",
        items,
        max: 2,
        placeholder: "Nom de l'objet",
        emptyLabel: "Vide",
        canAdd: false,
        onAdd: () => ok(undefined),
        onRemove: () => {},
        suggestions: ["tulipe noire"],
      },
    });

    expect(screen.getByRole("button", { name: "Ajouter" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "tulipe noire" })).toBeDisabled();
    expect(screen.getByText("2 / 2")).toBeInTheDocument();
    expect(screen.queryByText("Vide")).not.toBeInTheDocument();
  });

  it("ajoute une suggestion en un appui", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn(() => ok(undefined));
    render(ChipList, {
      props: {
        title: "Poche à herbes",
        items: [],
        max: 10,
        placeholder: "Nom de la plante",
        emptyLabel: "Vide",
        canAdd: true,
        onAdd,
        onRemove: () => {},
        suggestions: ["tulipe noire"],
      },
    });
    await user.click(screen.getByRole("button", { name: "tulipe noire" }));
    expect(onAdd).toHaveBeenCalledWith("tulipe noire");
  });
});

describe("ConfirmDialog", () => {
  it("confirme et annule", async () => {
    const user = userEvent.setup();
    const onconfirm = vi.fn();
    const oncancel = vi.fn();

    const { rerender } = render(ConfirmDialog, {
      props: {
        open: true,
        title: "Nouvelle partie ?",
        message: "Le parchemin sera effacé.",
        confirmLabel: "Effacer",
        onconfirm,
        oncancel,
      },
    });

    expect(screen.getByRole("dialog")).toHaveAttribute("open");
    await user.click(screen.getByRole("button", { name: "Effacer" }));
    expect(onconfirm).toHaveBeenCalledTimes(1);

    await rerender({
      open: true,
      title: "Nouvelle partie ?",
      message: "Le parchemin sera effacé.",
      confirmLabel: "Effacer",
      onconfirm,
      oncancel,
    });
    await user.click(screen.getByRole("button", { name: "Annuler" }));
    expect(oncancel).toHaveBeenCalledTimes(1);
  });

  it("se ferme quand open repasse à false", async () => {
    const { rerender } = render(ConfirmDialog, {
      props: {
        open: true,
        title: "Titre",
        message: "Message",
        confirmLabel: "Confirmer",
        onconfirm: () => {},
        oncancel: () => {},
      },
    });
    expect(screen.getByRole("dialog")).toHaveAttribute("open");
    await rerender({
      open: false,
      title: "Titre",
      message: "Message",
      confirmLabel: "Confirmer",
      onconfirm: () => {},
      oncancel: () => {},
    });
    expect(screen.getByRole("dialog", { hidden: true })).not.toHaveAttribute(
      "open",
    );
  });
});

describe("NoteEditor", () => {
  it("ajoute une note valide et vide le formulaire", async () => {
    const user = userEvent.setup();
    const onadd = vi.fn(() => ok(undefined));
    render(NoteEditor, {
      props: { onadd, oncancel: () => {} },
    });

    await user.type(
      screen.getByLabelText("Titre de la nouvelle note"),
      "Forêt",
    );
    await user.type(
      screen.getByLabelText("Contenu de la nouvelle note"),
      "Bleue",
    );
    await user.click(screen.getByRole("button", { name: "Ajouter" }));

    expect(onadd).toHaveBeenCalledWith("Forêt", "Bleue");
    expect(screen.getByLabelText("Titre de la nouvelle note")).toHaveValue("");
    expect(screen.getByLabelText("Contenu de la nouvelle note")).toHaveValue(
      "",
    );
  });

  it("affiche l'erreur et conserve la saisie", async () => {
    const user = userEvent.setup();
    const onadd = vi.fn(() =>
      fail("TITRE_NOTE_INVALIDE", "Le titre de la note est invalide."),
    );
    render(NoteEditor, {
      props: { onadd, oncancel: () => {} },
    });

    await user.type(screen.getByLabelText("Titre de la nouvelle note"), "A");
    await user.click(screen.getByRole("button", { name: "Ajouter" }));

    expect(
      screen.getByText("Le titre de la note est invalide."),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Titre de la nouvelle note")).toHaveValue("A");
  });

  it("annule sans enregistrer", async () => {
    const user = userEvent.setup();
    const oncancel = vi.fn();
    render(NoteEditor, {
      props: { onadd: () => ok(undefined), oncancel },
    });
    await user.click(screen.getByRole("button", { name: "Annuler" }));
    expect(oncancel).toHaveBeenCalledTimes(1);
  });
});

describe("NoteCard", () => {
  function note(titre = "Forêt", contenu = "Bleue"): Note {
    return {
      id: "00000000-0000-4000-8000-000000000001",
      titre,
      contenu,
    };
  }

  it("enregistre le titre à la sortie du champ", async () => {
    const user = userEvent.setup();
    const onupdate = vi.fn(() => ok(undefined));
    render(NoteCard, {
      props: {
        note: note(),
        expanded: false,
        canMoveUp: false,
        canMoveDown: true,
        ontoggle: () => {},
        onupdate,
        onremove: () => {},
        onmove: () => {},
      },
    });

    const input = screen.getByLabelText("Titre de la note");
    await user.clear(input);
    expect(onupdate).not.toHaveBeenCalled();
    await user.type(input, "Clairière");
    await user.tab();

    expect(onupdate).toHaveBeenCalledTimes(1);
    expect(onupdate).toHaveBeenCalledWith({ titre: "Clairière" });
  });

  it("ne valide pas un titre vide et conserve la saisie", async () => {
    const user = userEvent.setup();
    const onupdate = vi.fn(() =>
      fail("TITRE_NOTE_INVALIDE", "Le titre de la note est invalide."),
    );
    render(NoteCard, {
      props: {
        note: note(),
        expanded: false,
        canMoveUp: false,
        canMoveDown: true,
        ontoggle: () => {},
        onupdate,
        onremove: () => {},
        onmove: () => {},
      },
    });

    const input = screen.getByLabelText("Titre de la note");
    await user.clear(input);
    await user.tab();

    expect(onupdate).toHaveBeenCalledWith({ titre: "" });
    expect(
      screen.getByText("Le titre de la note est invalide."),
    ).toBeInTheDocument();
    expect(input).toHaveValue("");
  });

  it("enregistre le contenu et expose les actions", async () => {
    const user = userEvent.setup();
    const onupdate = vi.fn(() => ok(undefined));
    const onmove = vi.fn();
    const onremove = vi.fn();
    const ontoggle = vi.fn();

    render(NoteCard, {
      props: {
        note: note(),
        expanded: true,
        canMoveUp: true,
        canMoveDown: false,
        ontoggle,
        onupdate,
        onremove,
        onmove,
      },
    });

    const textarea = screen.getByLabelText("Contenu de la note");
    await user.clear(textarea);
    await user.type(textarea, "Ligne 1\nLigne 2");
    await user.tab();
    expect(onupdate).toHaveBeenCalledWith({ contenu: "Ligne 1\nLigne 2" });

    await user.click(screen.getByRole("button", { name: "Monter la note" }));
    expect(onmove).toHaveBeenCalledWith(-1);
    expect(
      screen.getByRole("button", { name: "Descendre la note" }),
    ).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Supprimer la note" }));
    expect(onremove).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole("button", { name: "Replier la note" }));
    expect(ontoggle).toHaveBeenCalledTimes(1);
  });
});
