<script lang="ts">
  import { NOTE_CONTENU_MAX, NOTE_TITRE_MAX } from "../../domain/constants";
  import type { Result } from "../../domain/types";

  interface Props {
    onadd: (titre: string, contenu: string) => Result<void>;
    oncancel: () => void;
  }

  let { onadd, oncancel }: Props = $props();

  let titre = $state("");
  let contenu = $state("");
  let error = $state<string | null>(null);
  const id = $props.id();

  function submit(event: SubmitEvent): void {
    event.preventDefault();
    const result = onadd(titre, contenu);
    if (!result.ok) {
      error = result.error.message;
      return;
    }
    error = null;
    titre = "";
    contenu = "";
  }
</script>

<form class="note-editor panel-inset" onsubmit={submit}>
  <h3>Nouvelle note</h3>
  <label class="field-label" for={`${id}-titre`}>
    Titre de la nouvelle note
  </label>
  <input
    id={`${id}-titre`}
    class="text-input"
    type="text"
    bind:value={titre}
    maxlength={NOTE_TITRE_MAX}
    required
    autocomplete="off"
  />

  <label class="field-label" for={`${id}-contenu`}>
    Contenu de la nouvelle note
  </label>
  <textarea
    id={`${id}-contenu`}
    class="text-area"
    bind:value={contenu}
    maxlength={NOTE_CONTENU_MAX}
    rows="4"></textarea>

  {#if error}
    <p class="field-error" role="alert">{error}</p>
  {/if}

  <div class="form-actions">
    <button type="button" class="button button-secondary" onclick={oncancel}>
      Annuler
    </button>
    <button type="submit" class="button button-primary">Ajouter</button>
  </div>
</form>
