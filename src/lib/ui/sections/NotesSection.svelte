<script lang="ts">
  import { canAdjust } from "../../domain";
  import type { ParchmentData } from "../../domain/types";
  import type { ParchmentStore } from "../../store/parchment.svelte";
  import NoteCard from "../components/NoteCard.svelte";
  import NoteEditor from "../components/NoteEditor.svelte";

  interface Props {
    store: ParchmentStore;
    parchment: ParchmentData;
  }

  let { store, parchment }: Props = $props();

  let editorOpen = $state(false);

  const canAddNote = $derived(canAdjust(parchment, { kind: "addNote" }));

  function addNote(titre: string, contenu: string) {
    const result = store.addNote(titre, contenu);
    if (result.ok) {
      editorOpen = false;
    }
    return result;
  }
</script>

<div class="section-content">
  <div class="section-actions">
    <button
      type="button"
      class="button button-primary"
      disabled={!canAddNote || editorOpen}
      onclick={() => (editorOpen = true)}
    >
      Nouvelle note
    </button>
    <span class="field-hint">{parchment.notes.length} / 10 notes</span>
  </div>

  {#if editorOpen}
    <NoteEditor onadd={addNote} oncancel={() => (editorOpen = false)} />
  {/if}

  <div class="notes-list">
    {#each parchment.notes as note (note.id)}
      <NoteCard
        {note}
        expanded={store.ui.isNoteExpanded(note.id)}
        canMoveUp={canAdjust(parchment, {
          kind: "moveNote",
          id: note.id,
          delta: -1,
        })}
        canMoveDown={canAdjust(parchment, {
          kind: "moveNote",
          id: note.id,
          delta: 1,
        })}
        ontoggle={() => store.ui.toggleNote(note.id)}
        onupdate={(patch) => store.updateNote(note.id, patch)}
        onremove={() => store.removeNote(note.id)}
        onmove={(delta) => store.moveNote(note.id, delta)}
      />
    {/each}
  </div>

  {#if parchment.notes.length === 0}
    <p class="empty-state">Aucune note pour le moment.</p>
  {/if}
</div>
