<script lang="ts">
  import type { ParchmentStore } from "../../store/parchment.svelte";
  import ConfirmDialog from "../components/ConfirmDialog.svelte";
  import { downloadTextFile } from "../download";
  import { readImportFile } from "../fileImport";

  interface Props {
    store: ParchmentStore;
  }

  let { store }: Props = $props();

  let fileInput = $state<HTMLInputElement | null>(null);
  let importOpen = $state(false);
  let resetOpen = $state(false);
  let pendingImport = $state<string | null>(null);

  function exportParchment(): void {
    const result = store.exportDocument();
    if (result.ok) {
      downloadTextFile(result.value.filename, result.value.content);
    }
  }

  async function handleFile(event: Event): Promise<void> {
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
    pendingImport = read.value;
    importOpen = true;
  }

  function confirmImport(): void {
    importOpen = false;
    if (pendingImport === null) {
      return;
    }
    store.importFromJson(pendingImport);
    pendingImport = null;
  }

  function cancelImport(): void {
    importOpen = false;
    pendingImport = null;
  }

  function confirmReset(): void {
    const result = store.reset();
    if (result.ok) {
      resetOpen = false;
    }
  }
</script>

<div class="section-content">
  <div class="save-actions">
    <button
      type="button"
      class="button button-primary"
      onclick={exportParchment}
    >
      Exporter le parchemin
    </button>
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
      onchange={handleFile}
    />
  </div>

  <p class="field-hint">
    L'export produit un fichier JSON versionné. L'import remplace le parchemin
    actuel après confirmation.
  </p>

  <hr class="separator" />

  <button
    type="button"
    class="button button-danger"
    onclick={() => (resetOpen = true)}
  >
    Nouvelle partie
  </button>
  <p class="field-hint">
    Efface le parchemin enregistré et revient à la création. Pensez à exporter
    avant.
  </p>

  <ConfirmDialog
    open={importOpen}
    title="Remplacer le parchemin ?"
    message="Un parchemin existe déjà. L'import remplacera entièrement son contenu."
    confirmLabel="Remplacer"
    onconfirm={confirmImport}
    oncancel={cancelImport}
  />

  <ConfirmDialog
    open={resetOpen}
    title="Nouvelle partie ?"
    message="Le parchemin enregistré sera effacé. Cette action est irréversible."
    confirmLabel="Effacer et recommencer"
    danger
    onconfirm={confirmReset}
    oncancel={() => (resetOpen = false)}
  />
</div>
