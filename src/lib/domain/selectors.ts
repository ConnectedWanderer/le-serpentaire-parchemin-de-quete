import { pointsReels, vigueurMaximale } from "./capacites";
import {
  BOURSE_MAX,
  BOURSE_MIN,
  CARREAUX_MAX,
  CAPACITY_KEYS,
  NOTES_MAX,
  POIGNARDS_MAX,
  TALENT_XP_MAX,
  VIGUEUR_INITIALE,
  XP_MAX,
} from "./constants";
import { collectionMax, getCollection } from "./inventaire";
import type { AdjustAction, CapacityKey, ParchmentData } from "./types";

export { canCreateParchment } from "./creation";

export function vigueurMax(state: ParchmentData): number {
  return vigueurMaximale(state);
}

export function isDead(state: ParchmentData): boolean {
  return state.capacites.vigueur.actuelle === 0;
}

function isCapacityKey(value: string): value is CapacityKey {
  return (CAPACITY_KEYS as readonly string[]).includes(value);
}

export function canAdjust(state: ParchmentData, action: AdjustAction): boolean {
  switch (action.kind) {
    case "experience":
      return action.delta > 0
        ? state.experience < XP_MAX
        : state.experience > 0;
    case "improveCapacity":
      return state.experience >= XP_MAX && isCapacityKey(action.key);
    case "destin":
      return action.delta > 0 || state.destin > 0;
    case "talentXp": {
      const value = state.talents[action.key];
      return action.delta > 0 ? value.xp < TALENT_XP_MAX : value.xp > 0;
    }
    case "capacityModifier": {
      const capacite = state.capacites[action.key];
      return action.delta > 0 || pointsReels(capacite) > 0;
    }
    case "vigueurModifier":
      return (
        action.delta > 0 ||
        state.capacites.vigueur.modificateur > -VIGUEUR_INITIALE
      );
    case "vigueurActuelle": {
      const actuelle = state.capacites.vigueur.actuelle;
      return action.delta > 0
        ? actuelle < vigueurMaximale(state)
        : actuelle > 0;
    }
    case "bourse":
      return action.delta > 0
        ? state.equipement.bourse < BOURSE_MAX
        : state.equipement.bourse > BOURSE_MIN;
    case "equipment": {
      const maximum = action.key === "poignards" ? POIGNARDS_MAX : CARREAUX_MAX;
      const value = state.equipement[action.key];
      return action.delta > 0 ? value < maximum : value > 0;
    }
    case "addItem": {
      const maximum = collectionMax(action.liste);
      return (
        maximum === null || getCollection(state, action.liste).length < maximum
      );
    }
    case "removeItem":
      return getCollection(state, action.liste).some(
        (item) => item.id === action.id,
      );
    case "addNote":
      return state.notes.length < NOTES_MAX;
    case "removeNote":
      return state.notes.some((note) => note.id === action.id);
    case "moveNote": {
      const index = state.notes.findIndex((note) => note.id === action.id);
      if (index === -1) {
        return false;
      }
      const target = index + action.delta;
      return target >= 0 && target < state.notes.length;
    }
  }
}
