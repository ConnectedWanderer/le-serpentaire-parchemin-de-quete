import { describe, expect, it } from "vitest";
import { makeParchment, uuid } from "../../../tests/fixtures/domain";
import { addFiole, addHerbe } from "./alchimie";
import { addItem, removeItem } from "./inventaire";

describe("alchimie", () => {
  it("ajoute une herbe et une fiole en trimant le nom", () => {
    const state = makeParchment();
    const herbe = addHerbe(state, "  tulipe noire ", uuid(1));
    expect(herbe.ok).toBe(true);
    if (!herbe.ok) return;
    expect(herbe.value.alchimie.herbes[0]).toEqual({
      id: uuid(1),
      nom: "tulipe noire",
    });
    const fiole = addFiole(herbe.value, "Élixir", uuid(2));
    expect(fiole.ok).toBe(true);
    if (fiole.ok) {
      expect(fiole.value.alchimie.fioles[0]?.nom).toBe("Élixir");
    }
  });

  it("plafonne les herbes à 10", () => {
    let state = makeParchment();
    for (let index = 1; index <= 10; index += 1) {
      const result = addHerbe(state, `Herbe ${index}`, uuid(index));
      expect(result.ok).toBe(true);
      if (result.ok) state = result.value;
    }
    expect(addHerbe(state, "Herbe 11", uuid(11)).ok).toBe(false);
  });

  it("plafonne les fioles à 6", () => {
    let state = makeParchment();
    for (let index = 1; index <= 6; index += 1) {
      const result = addFiole(state, `Fiole ${index}`, uuid(index));
      expect(result.ok).toBe(true);
      if (result.ok) state = result.value;
    }
    expect(addFiole(state, "Fiole 7", uuid(7)).ok).toBe(false);
  });

  it("refuse un identifiant déjà utilisé dans l'inventaire", () => {
    const state = makeParchment();
    const added = addItem(state, "besace", "Corde", uuid(1));
    expect(added.ok).toBe(true);
    if (!added.ok) return;
    const result = addHerbe(added.value, "Tulipe", uuid(1));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("IDENTIFIANT_DUPLIQUE");
    }
  });

  it("retire les herbes et les fioles", () => {
    const state = makeParchment();
    const herbe = addHerbe(state, "Tulipe", uuid(1));
    expect(herbe.ok).toBe(true);
    if (!herbe.ok) return;
    const fiole = addFiole(herbe.value, "Élixir", uuid(2));
    expect(fiole.ok).toBe(true);
    if (!fiole.ok) return;
    const withoutHerbe = removeItem(fiole.value, "herbes", uuid(1));
    expect(withoutHerbe.ok).toBe(true);
    if (!withoutHerbe.ok) return;
    expect(withoutHerbe.value.alchimie.herbes).toEqual([]);
    const withoutFiole = removeItem(withoutHerbe.value, "fioles", uuid(2));
    expect(withoutFiole.ok).toBe(true);
    if (withoutFiole.ok) {
      expect(withoutFiole.value.alchimie.fioles).toEqual([]);
    }
  });
});
