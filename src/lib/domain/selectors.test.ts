import { describe, expect, it } from "vitest";
import {
  item,
  makeParchment,
  note,
  uuid,
} from "../../../tests/fixtures/domain";
import { canCreateParchment, canAdjust, isDead, vigueurMax } from "./selectors";
import type { ParchmentData } from "./types";

function adjustAll(state: ParchmentData) {
  return {
    experienceUp: canAdjust(state, { kind: "experience", delta: 1 }),
    experienceDown: canAdjust(state, { kind: "experience", delta: -1 }),
    improve: canAdjust(state, { kind: "improveCapacity", key: "force" }),
    destinDown: canAdjust(state, { kind: "destin", delta: -1 }),
    destinUp: canAdjust(state, { kind: "destin", delta: 1 }),
    talentDown: canAdjust(state, { kind: "talent", key: "tir", delta: -1 }),
    talentUp: canAdjust(state, { kind: "talent", key: "tir", delta: 1 }),
    capacityDown: canAdjust(state, {
      kind: "capacityModifier",
      key: "force",
      delta: -1,
    }),
    vigueurModifierDown: canAdjust(state, {
      kind: "vigueurModifier",
      delta: -1,
    }),
    vigueurActuelleDown: canAdjust(state, {
      kind: "vigueurActuelle",
      delta: -1,
    }),
    vigueurActuelleUp: canAdjust(state, {
      kind: "vigueurActuelle",
      delta: 1,
    }),
    bourseDown: canAdjust(state, { kind: "bourse", delta: -10 }),
    bourseUp: canAdjust(state, { kind: "bourse", delta: 10 }),
    equipmentDown: canAdjust(state, {
      kind: "equipment",
      key: "poignards",
      delta: -1,
    }),
    equipmentUp: canAdjust(state, {
      kind: "equipment",
      key: "poignards",
      delta: 1,
    }),
    addBesace: canAdjust(state, { kind: "addItem", liste: "besace" }),
    addPoches: canAdjust(state, { kind: "addItem", liste: "poches" }),
    addNote: canAdjust(state, { kind: "addNote" }),
  };
}

describe("sélecteurs", () => {
  it("expose la Vigueur maximale et la mort", () => {
    const state = makeParchment();
    expect(vigueurMax(state)).toBe(15);
    expect(isDead(state)).toBe(false);
    state.capacites.vigueur.actuelle = 0;
    expect(isDead(state)).toBe(true);
  });

  it("réexporte la validation de création", () => {
    expect(
      canCreateParchment({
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
      }),
    ).toBe(true);
    expect(canCreateParchment(null)).toBe(false);
  });

  it("indique les bornes pour un état initial", () => {
    const state = makeParchment();
    expect(adjustAll(state)).toEqual({
      experienceUp: true,
      experienceDown: false,
      improve: false,
      destinDown: false,
      destinUp: true,
      talentDown: true,
      talentUp: true,
      capacityDown: true,
      vigueurModifierDown: true,
      vigueurActuelleDown: true,
      vigueurActuelleUp: false,
      bourseDown: false,
      bourseUp: true,
      equipmentDown: false,
      equipmentUp: true,
      addBesace: true,
      addPoches: true,
      addNote: true,
    });
  });

  it("indique les bornes hautes et basses", () => {
    const state = makeParchment();
    state.experience = 20;
    state.destin = 0;
    state.talents.tir = 10;
    state.capacites.force.modificateur = -2;
    state.capacites.vigueur.modificateur = -15;
    state.capacites.vigueur.actuelle = 0;
    state.equipement.bourse = 100;
    state.equipement.poignards = 6;
    state.inventaire.besace = Array.from({ length: 10 }, (_, index) =>
      item(`Objet ${index}`, uuid(index + 1)),
    );
    state.notes = Array.from({ length: 10 }, (_, index) =>
      note(`Note ${index}`, "", uuid(index + 20)),
    );
    const flags = adjustAll(state);
    expect(flags.experienceUp).toBe(false);
    expect(flags.experienceDown).toBe(true);
    expect(flags.improve).toBe(true);
    expect(flags.talentDown).toBe(true);
    expect(flags.talentUp).toBe(false);
    expect(flags.capacityDown).toBe(false);
    expect(flags.vigueurModifierDown).toBe(false);
    expect(flags.vigueurActuelleUp).toBe(false);
    expect(flags.bourseDown).toBe(true);
    expect(flags.bourseUp).toBe(false);
    expect(flags.equipmentDown).toBe(true);
    expect(flags.equipmentUp).toBe(false);
    expect(flags.addBesace).toBe(false);
    expect(flags.addNote).toBe(false);

    const wounded = makeParchment();
    wounded.capacites.vigueur.actuelle = 7;
    expect(canAdjust(wounded, { kind: "vigueurActuelle", delta: 1 })).toBe(
      true,
    );
    expect(canAdjust(wounded, { kind: "vigueurActuelle", delta: -1 })).toBe(
      true,
    );
  });

  it("gère les notes et les éléments ciblés", () => {
    const state = makeParchment();
    state.notes = [note("A", "", uuid(1)), note("B", "", uuid(2))];
    state.inventaire.besace = [item("Corde", uuid(3))];
    expect(
      canAdjust(state, { kind: "removeItem", liste: "besace", id: uuid(3) }),
    ).toBe(true);
    expect(
      canAdjust(state, { kind: "removeItem", liste: "besace", id: uuid(4) }),
    ).toBe(false);
    expect(canAdjust(state, { kind: "removeNote", id: uuid(1) })).toBe(true);
    expect(canAdjust(state, { kind: "removeNote", id: uuid(9) })).toBe(false);
    expect(canAdjust(state, { kind: "moveNote", id: uuid(1), delta: -1 })).toBe(
      false,
    );
    expect(canAdjust(state, { kind: "moveNote", id: uuid(1), delta: 1 })).toBe(
      true,
    );
    expect(canAdjust(state, { kind: "moveNote", id: uuid(2), delta: 1 })).toBe(
      false,
    );
    expect(canAdjust(state, { kind: "moveNote", id: uuid(9), delta: 1 })).toBe(
      false,
    );
  });

  it("refuse l'amélioration quand la capacité est la Vigueur", () => {
    const state = makeParchment();
    state.experience = 20;
    expect(
      canAdjust(state, { kind: "improveCapacity", key: "vigueur" as never }),
    ).toBe(false);
  });
});
