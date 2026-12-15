import {
  addFiole as addFioleCommand,
  addHerbe as addHerbeCommand,
  addItem as addItemCommand,
  addNote as addNoteCommand,
  adjustBourse as adjustBourseCommand,
  adjustCapacityModifier as adjustCapacityModifierCommand,
  adjustDestin as adjustDestinCommand,
  adjustEquipment as adjustEquipmentCommand,
  adjustExperience as adjustExperienceCommand,
  adjustTalentXp as adjustTalentXpCommand,
  adjustVigueurActuelle as adjustVigueurActuelleCommand,
  adjustVigueurModifier as adjustVigueurModifierCommand,
  createParchment,
  drawDestinyDigit,
  exportParchment as exportParchmentCommand,
  improveCapacity as improveCapacityCommand,
  importParchment,
  moveNote as moveNoteCommand,
  removeItem as removeItemCommand,
  removeNote as removeNoteCommand,
  updateNote as updateNoteCommand,
  ERROR_CODES,
  fail,
  ok,
  validateStoredDocument,
} from "../domain";
import type {
  AlchemyListKey,
  AppError,
  BourseDelta,
  CapacityKey,
  CreationInput,
  EquipmentKey,
  ItemListKey,
  NotePatch,
  ParchmentData,
  Result,
  StoredDocument,
  TalentKey,
} from "../domain";
import type { ParchmentStorage } from "./persistence";
import type { RandomByteSource } from "../domain/random";
import { createUiState } from "./uiState.svelte";

export interface ParchmentStoreDeps {
  storage: ParchmentStorage;
  clock: () => Date;
  idGenerator: () => string;
  random: RandomByteSource;
}

export type Screen = "creation" | "parchment" | "error";

export interface ExportFile {
  filename: string;
  content: string;
}

function errorScreen(message: string, details?: string[]): AppError {
  const error: AppError = {
    code: ERROR_CODES.invalidStoredDocument,
    message,
  };
  if (details && details.length > 0) {
    error.details = details;
  }
  return error;
}

export function createParchmentStore(deps: ParchmentStoreDeps) {
  let parchment = $state<ParchmentData | null>(null);
  let rawDocument = $state<string | null>(null);
  let loadError = $state<AppError | null>(null);
  let error = $state<AppError | null>(null);
  let deathChipVisible = $state(false);
  const ui = createUiState();

  function loadInitialDocument(): void {
    const loaded = deps.storage.read();
    if (!loaded.ok) {
      loadError = loaded.error;
      return;
    }
    if (loaded.value === null) {
      return;
    }
    rawDocument = loaded.value;
    let parsed: unknown;
    try {
      parsed = JSON.parse(loaded.value);
    } catch {
      loadError = errorScreen(
        "Le parchemin enregistré est illisible. Son contenu brut peut être téléchargé.",
      );
      return;
    }
    const validated = validateStoredDocument(parsed);
    if (!validated.ok) {
      loadError = errorScreen(validated.error.message, validated.error.details);
      return;
    }
    parchment = validated.value.data;
  }

  loadInitialDocument();

  function serialize(data: ParchmentData): string {
    const document: StoredDocument = { schemaVersion: 2, data };
    return JSON.stringify(document);
  }

  function updateDeathChip(previous: ParchmentData, next: ParchmentData): void {
    const before = previous.capacites.vigueur.actuelle;
    const after = next.capacites.vigueur.actuelle;
    if (before > 0 && after === 0) {
      deathChipVisible = true;
    } else if (after > 0) {
      deathChipVisible = false;
    }
  }

  function commit(next: ParchmentData): Result<void> {
    const serialized = serialize(next);
    const saved = deps.storage.write(serialized);
    if (!saved.ok) {
      error = saved.error;
      return saved;
    }
    const previous = parchment;
    parchment = next;
    rawDocument = serialized;
    if (previous) {
      updateDeathChip(previous, next);
    }
    error = null;
    return ok(undefined);
  }

  function run(
    command: (current: ParchmentData) => Result<ParchmentData>,
  ): Result<void> {
    if (!parchment) {
      const failure = fail(
        ERROR_CODES.noParchment,
        "Aucun parchemin n'est ouvert.",
      );
      error = failure.error;
      return failure;
    }
    const result = command(parchment);
    if (!result.ok) {
      error = result.error;
      return result;
    }
    return commit(result.value);
  }

  function afterReplacement(): void {
    loadError = null;
    deathChipVisible = false;
    error = null;
    ui.reset();
  }

  return {
    get parchment() {
      return parchment;
    },
    get rawDocument() {
      return rawDocument;
    },
    get loadError() {
      return loadError;
    },
    get error() {
      return error;
    },
    get deathChipVisible() {
      return deathChipVisible;
    },
    get screen(): Screen {
      if (loadError) {
        return "error";
      }
      return parchment ? "parchment" : "creation";
    },
    ui,

    create(input: CreationInput | unknown): Result<void> {
      const created = createParchment(input);
      if (!created.ok) {
        error = created.error;
        return created;
      }
      const result = commit(created.value);
      if (result.ok) {
        afterReplacement();
      }
      return result;
    },

    adjustExperience(delta: 1 | -1): Result<void> {
      return run((state) => adjustExperienceCommand(state, delta));
    },
    improveCapacity(key: CapacityKey): Result<void> {
      return run((state) => improveCapacityCommand(state, key));
    },
    adjustDestin(delta: 1 | -1): Result<void> {
      return run((state) => adjustDestinCommand(state, delta));
    },
    adjustTalentXp(key: TalentKey, delta: 1 | -1): Result<void> {
      return run((state) => adjustTalentXpCommand(state, key, delta));
    },
    adjustCapacityModifier(key: CapacityKey, delta: 1 | -1): Result<void> {
      return run((state) => adjustCapacityModifierCommand(state, key, delta));
    },
    adjustVigueurModifier(delta: 1 | -1): Result<void> {
      return run((state) => adjustVigueurModifierCommand(state, delta));
    },
    adjustVigueurActuelle(delta: 1 | -1): Result<void> {
      return run((state) => adjustVigueurActuelleCommand(state, delta));
    },
    adjustBourse(delta: BourseDelta): Result<void> {
      return run((state) => adjustBourseCommand(state, delta));
    },
    adjustEquipment(key: EquipmentKey, delta: 1 | -1): Result<void> {
      return run((state) => adjustEquipmentCommand(state, key, delta));
    },

    addItem(liste: ItemListKey, nom: string): Result<void> {
      const id = deps.idGenerator();
      return run((state) => addItemCommand(state, liste, nom, id));
    },
    addHerbe(nom: string): Result<void> {
      const id = deps.idGenerator();
      return run((state) => addHerbeCommand(state, nom, id));
    },
    addFiole(nom: string): Result<void> {
      const id = deps.idGenerator();
      return run((state) => addFioleCommand(state, nom, id));
    },
    removeItem(liste: ItemListKey | AlchemyListKey, id: string): Result<void> {
      return run((state) => removeItemCommand(state, liste, id));
    },

    addNote(titre: string, contenu: string): Result<void> {
      const id = deps.idGenerator();
      return run((state) => addNoteCommand(state, titre, contenu, id));
    },
    updateNote(id: string, patch: NotePatch): Result<void> {
      return run((state) => updateNoteCommand(state, id, patch));
    },
    removeNote(id: string): Result<void> {
      const result = run((state) => removeNoteCommand(state, id));
      if (result.ok) {
        ui.collapseNote(id);
      }
      return result;
    },
    moveNote(id: string, delta: 1 | -1): Result<void> {
      return run((state) => moveNoteCommand(state, id, delta));
    },

    importFromJson(json: string): Result<void> {
      const imported = importParchment(json);
      if (!imported.ok) {
        error = imported.error;
        return imported;
      }
      const result = commit(imported.value);
      if (result.ok) {
        afterReplacement();
      }
      return result;
    },

    exportDocument(): Result<ExportFile> {
      if (!parchment) {
        const failure = fail(
          ERROR_CODES.noParchment,
          "Aucun parchemin n'est ouvert.",
        );
        error = failure.error;
        return failure;
      }
      const envelope = exportParchmentCommand(parchment, deps.clock);
      const content = `${JSON.stringify(envelope, null, 2)}\n`;
      const date = envelope.exportedAt.slice(0, 10);
      return ok({
        filename: `parchemin-serpentaire-${date}.json`,
        content,
      });
    },

    drawDestiny(): Result<number> {
      const drawn = drawDestinyDigit(deps.random);
      if (!drawn.ok) {
        error = drawn.error;
        return drawn;
      }
      ui.setDestinyResult(drawn.value);
      return drawn;
    },

    reset(): Result<void> {
      const removed = deps.storage.remove();
      if (!removed.ok) {
        error = removed.error;
        return removed;
      }
      parchment = null;
      rawDocument = null;
      loadError = null;
      deathChipVisible = false;
      error = null;
      ui.reset();
      return ok(undefined);
    },

    dismissDeathChip(): void {
      deathChipVisible = false;
    },
    clearError(): void {
      error = null;
    },
    notifyError(next: AppError): void {
      error = next;
    },
  };
}

export type ParchmentStore = ReturnType<typeof createParchmentStore>;
