<script lang="ts">
  import {
    CAPACITY_KEYS,
    TALENT_KEYS,
    VIGUEUR_INITIALE,
    canCreateParchment,
  } from "../../domain";
  import type { CapacityKey, TalentKey } from "../../domain/types";
  import type { ParchmentStore as Store } from "../../store/parchment.svelte";
  import NumberStepper from "../components/NumberStepper.svelte";
  import ErrorBanner from "../components/ErrorBanner.svelte";
  import AppShell from "../layout/AppShell.svelte";
  import { CAPACITY_LABELS, TALENT_LABELS } from "../labels";
  import { readImportFile } from "../fileImport";

  interface Props {
    store: Store;
  }

  let { store }: Props = $props();

  let capacites = $state<Record<CapacityKey, number>>({
    habilete: 0,
    force: 0,
    discretion: 0,
  });

  let talents = $state<Record<TalentKey, number>>({
    savoir: 0,
    equitation: 0,
    tir: 0,
    crochetage: 0,
    melee: 0,
    manipulation: 0,
  });

  let fileInput = $state<HTMLInputElement | null>(null);

  const totalCapacites = $derived(
    capacites.habilete + capacites.force + capacites.discretion,
  );
  const totalTalents = $derived(
    TALENT_KEYS.reduce((total, key) => total + talents[key], 0),
  );
  const capacitesRestantes = $derived(5 - totalCapacites);
  const talentsRestants = $derived(12 - totalTalents);

  const creationInput = $derived({
    habilete: capacites.habilete,
    force: capacites.force,
    discretion: capacites.discretion,
    talents: { ...talents },
  });

  const canCreate = $derived(canCreateParchment(creationInput));

  function decrementCapacite(key: CapacityKey): void {
    if (capacites[key] > 0) {
      capacites[key] -= 1;
    }
  }

  function incrementCapacite(key: CapacityKey): void {
    if (totalCapacites < 5 && capacites[key] < 5) {
      capacites[key] += 1;
    }
  }

  function decrementTalent(key: TalentKey): void {
    if (talents[key] > 0) {
      talents[key] -= 1;
    }
  }

  function incrementTalent(key: TalentKey): void {
    if (totalTalents < 12 && talents[key] < 10) {
      talents[key] += 1;
    }
  }

  function create(): void {
    store.create(creationInput);
  }

  async function handleImport(event: Event): Promise<void> {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = "";
    if (!file) {
      return;
    }
    const read = await readImportFile(file);
    if (!read.ok) {
      store.notifyError(read.error);
      return;
    }
    store.importFromJson(read.value);
  }
</script>

<AppShell>
  <header class="app-header">
    <p class="app-kicker">Le Serpentaire</p>
    <h1>Parchemin de quête</h1>
    <p class="app-subtitle">
      Créez votre personnage pour commencer l'aventure.
    </p>
  </header>

  <main class="screen">
    <ErrorBanner error={store.error} ondismiss={() => store.clearError()} />

    <section class="panel" aria-labelledby="creation-title">
      <h2 id="creation-title">Création du personnage</h2>
      <p class="field-hint">
        La Vigueur initiale est fixée à {VIGUEUR_INITIALE} et ne peut pas être modifiée.
      </p>

      <div class="creation-group">
        <div class="creation-group-header">
          <h3>Capacités</h3>
          <span class="counter-pill" aria-live="polite">
            {capacitesRestantes} point{capacitesRestantes > 1 ? "s" : ""} restant{capacitesRestantes >
            1
              ? "s"
              : ""}
          </span>
        </div>
        <p class="field-hint">
          Répartissez exactement 5 points entre Habileté, Force et Discrétion.
        </p>
        {#each CAPACITY_KEYS as key (key)}
          <div class="field-row">
            <span class="field-label">{CAPACITY_LABELS[key]}</span>
            <NumberStepper
              label={`la capacité ${CAPACITY_LABELS[key]}`}
              value={capacites[key]}
              decrementDisabled={capacites[key] === 0}
              incrementDisabled={totalCapacites >= 5 || capacites[key] >= 5}
              onDecrement={() => decrementCapacite(key)}
              onIncrement={() => incrementCapacite(key)}
            />
          </div>
        {/each}
      </div>

      <div class="creation-group">
        <div class="creation-group-header">
          <h3>Talents</h3>
          <span class="counter-pill" aria-live="polite">
            {talentsRestants} point{talentsRestants > 1 ? "s" : ""} restant{talentsRestants >
            1
              ? "s"
              : ""}
          </span>
        </div>
        <p class="field-hint">
          Répartissez exactement 12 points, avec 10 maximum par talent.
        </p>
        {#each TALENT_KEYS as key (key)}
          <div class="field-row">
            <span class="field-label">{TALENT_LABELS[key]}</span>
            <NumberStepper
              label={`le talent ${TALENT_LABELS[key]}`}
              value={talents[key]}
              decrementDisabled={talents[key] === 0}
              incrementDisabled={totalTalents >= 12 || talents[key] >= 10}
              onDecrement={() => decrementTalent(key)}
              onIncrement={() => incrementTalent(key)}
            />
          </div>
        {/each}
      </div>

      <button
        type="button"
        class="button button-primary button-wide"
        disabled={!canCreate}
        onclick={create}
      >
        Valider
      </button>

      <div class="import-block">
        <button
          type="button"
          class="button button-secondary"
          onclick={() => fileInput?.click()}
        >
          Importer un parchemin
        </button>
        <input
          bind:this={fileInput}
          class="hidden-input"
          type="file"
          accept="application/json,.json"
          onchange={handleImport}
        />
        <p class="field-hint">
          Un fichier exporté peut ouvrir directement un parchemin existant.
        </p>
      </div>
    </section>
  </main>
</AppShell>
