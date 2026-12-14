<script lang="ts">
  import type { ParchmentStore } from "../../store/parchment.svelte";

  interface Props {
    store: ParchmentStore;
  }

  let { store }: Props = $props();

  function draw(): void {
    store.drawDestiny();
  }
</script>

<div class="section-content">
  <p class="field-hint">
    Un chiffre de 0 à 9, avec la même probabilité pour chaque chiffre. Seul le
    dernier résultat est affiché.
  </p>
  <button type="button" class="button button-primary" onclick={draw}>
    Tirer le destin
  </button>
  {#if store.ui.destinyResult !== null}
    <div class="destiny-result" aria-live="polite">
      <span class="destiny-label">Résultat</span>
      <strong class="destiny-digit">{store.ui.destinyResult}</strong>
    </div>
  {/if}
</div>
