<script lang="ts">
  import type { ParchmentStore } from "../../store/parchment.svelte";
  import ErrorBanner from "../components/ErrorBanner.svelte";
  import { downloadTextFile } from "../download";
  import AppShell from "../layout/AppShell.svelte";

  interface Props {
    store: ParchmentStore;
  }

  let { store }: Props = $props();

  function downloadRaw(): void {
    if (store.rawDocument !== null) {
      downloadTextFile("parchemin-corrompu.json", store.rawDocument);
    }
  }

  function startNewGame(): void {
    store.reset();
  }
</script>

<AppShell>
  <header class="app-header">
    <p class="app-kicker">Le Serpentaire</p>
    <h1>Parchemin de quête</h1>
  </header>

  <main class="screen">
    <ErrorBanner error={store.error} ondismiss={() => store.clearError()} />

    <section class="panel error-screen" aria-labelledby="error-title">
      <h2 id="error-title">Le parchemin n'a pas pu être chargé</h2>
      <p>
        {store.loadError?.message ??
          "Le document enregistré est invalide ou illisible."}
      </p>

      {#if store.loadError?.details && store.loadError.details.length > 0}
        <ul class="error-details">
          {#each store.loadError.details as detail, index (index)}
            <li>{detail}</li>
          {/each}
        </ul>
      {/if}

      <p class="field-hint">
        Aucune réinitialisation automatique n'a été effectuée. Vous pouvez
        télécharger le contenu brut pour l'examiner, ou démarrer une nouvelle
        partie.
      </p>

      <div class="error-actions">
        {#if store.rawDocument !== null}
          <button
            type="button"
            class="button button-secondary"
            onclick={downloadRaw}
          >
            Télécharger le contenu brut
          </button>
        {/if}
        <button
          type="button"
          class="button button-danger"
          onclick={startNewGame}
        >
          Démarrer une nouvelle partie
        </button>
      </div>
    </section>
  </main>
</AppShell>
