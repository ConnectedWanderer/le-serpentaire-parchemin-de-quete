<script lang="ts">
  import { untrack } from "svelte";
  import { NOTE_CONTENU_MAX, NOTE_TITRE_MAX } from "../../domain/constants";
  import type { Note, Result } from "../../domain/types";

  interface Props {
    note: Note;
    expanded: boolean;
    canMoveUp: boolean;
    canMoveDown: boolean;
    ontoggle: () => void;
    onupdate: (patch: { titre?: string; contenu?: string }) => Result<void>;
    onremove: () => void;
    onmove: (delta: 1 | -1) => void;
  }

  let {
    note,
    expanded,
    canMoveUp,
    canMoveDown,
    ontoggle,
    onupdate,
    onremove,
    onmove,
  }: Props = $props();

  // Le brouillon local doit suivre les mises à jour externes de la note.
  // eslint-disable-next-line svelte/prefer-writable-derived
  let titre = $state(untrack(() => note.titre));
  // eslint-disable-next-line svelte/prefer-writable-derived
  let contenu = $state(untrack(() => note.contenu));
  let error = $state<string | null>(null);

  const id = $props.id();

  $effect(() => {
    titre = note.titre;
  });

  $effect(() => {
    contenu = note.contenu;
  });

  function commitTitre(): void {
    if (titre === note.titre) {
      return;
    }
    if (titre.trim() === note.titre) {
      titre = note.titre;
      error = null;
      return;
    }
    const result = onupdate({ titre });
    if (!result.ok) {
      error = result.error.message;
      return;
    }
    error = null;
  }

  function commitContenu(): void {
    if (contenu === note.contenu) {
      return;
    }
    const result = onupdate({ contenu });
    if (!result.ok) {
      error = result.error.message;
      return;
    }
    error = null;
  }

  function onTitreKeydown(event: KeyboardEvent): void {
    if (event.key === "Enter") {
      event.preventDefault();
      (event.currentTarget as HTMLInputElement).blur();
    }
  }
</script>

<article class="note-card" class:note-open={expanded}>
  <div class="note-head">
    <button
      type="button"
      class="icon-button note-toggle"
      aria-expanded={expanded}
      aria-controls={`${id}-body`}
      aria-label={expanded ? "Replier la note" : "Déplier la note"}
      onclick={ontoggle}
    >
      <span aria-hidden="true">{expanded ? "▾" : "▸"}</span>
    </button>

    <label class="sr-only" for={`${id}-titre`}>Titre de la note</label>
    <input
      id={`${id}-titre`}
      class="note-title-input"
      type="text"
      bind:value={titre}
      maxlength={NOTE_TITRE_MAX}
      onblur={commitTitre}
      onkeydown={onTitreKeydown}
    />

    <div class="note-actions">
      <button
        type="button"
        class="icon-button"
        aria-label="Monter la note"
        disabled={!canMoveUp}
        onclick={() => onmove(-1)}
      >
        ↑
      </button>
      <button
        type="button"
        class="icon-button"
        aria-label="Descendre la note"
        disabled={!canMoveDown}
        onclick={() => onmove(1)}
      >
        ↓
      </button>
      <button
        type="button"
        class="icon-button icon-danger"
        aria-label="Supprimer la note"
        onclick={onremove}
      >
        ×
      </button>
    </div>
  </div>

  {#if error}
    <p class="field-error" role="alert">{error}</p>
  {/if}

  <div id={`${id}-body`} class="note-body" hidden={!expanded}>
    <label class="field-label" for={`${id}-contenu`}>Contenu de la note</label>
    <textarea
      id={`${id}-contenu`}
      class="text-area"
      bind:value={contenu}
      maxlength={NOTE_CONTENU_MAX}
      rows="4"
      onblur={commitContenu}></textarea>
    <p class="field-hint">
      {contenu.length} / {NOTE_CONTENU_MAX} caractères
    </p>
  </div>
</article>
