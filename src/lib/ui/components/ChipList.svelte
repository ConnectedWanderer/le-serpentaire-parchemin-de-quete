<script lang="ts">
  import type { Item, Result } from "../../domain/types";

  interface Props {
    title: string;
    items: readonly Item[];
    max: number | null;
    placeholder: string;
    emptyLabel: string;
    canAdd: boolean;
    onAdd: (nom: string) => Result<void>;
    onRemove: (id: string) => void;
    suggestions?: readonly string[];
  }

  let {
    title,
    items,
    max,
    placeholder,
    emptyLabel,
    canAdd,
    onAdd,
    onRemove,
    suggestions = [],
  }: Props = $props();

  let input = $state("");
  let error = $state<string | null>(null);
  const id = $props.id();
  const countLabel = $derived(
    max === null ? `${items.length}` : `${items.length} / ${max}`,
  );

  function addName(nom: string): void {
    const result = onAdd(nom);
    if (!result.ok) {
      error = result.error.message;
      return;
    }
    error = null;
    input = "";
  }

  function submit(event: SubmitEvent): void {
    event.preventDefault();
    addName(input);
  }
</script>

<div class="chip-list-block">
  <div class="chip-list-header">
    <span class="chip-list-title">{title}</span>
    <span
      class="chip-list-count"
      aria-label={`${items.length} éléments sur ${max ?? "illimité"}`}
    >
      {countLabel}
    </span>
  </div>

  <form class="chip-add-form" onsubmit={submit}>
    <label class="sr-only" for={`${id}-input`}>{placeholder}</label>
    <input
      id={`${id}-input`}
      class="text-input"
      type="text"
      bind:value={input}
      {placeholder}
      maxlength="80"
      autocomplete="off"
    />
    <button
      type="submit"
      class="button button-secondary"
      disabled={!canAdd || input.trim().length === 0}
    >
      Ajouter
    </button>
  </form>

  {#if suggestions.length > 0}
    <div class="suggestions" aria-label={`Suggestions pour ${title}`}>
      {#each suggestions as suggestion (suggestion)}
        <button
          type="button"
          class="chip chip-suggestion"
          disabled={!canAdd}
          onclick={() => addName(suggestion)}
        >
          {suggestion}
        </button>
      {/each}
    </div>
  {/if}

  {#if error}
    <p class="field-error" role="alert">{error}</p>
  {/if}

  <ul class="chip-list" aria-label={title}>
    {#each items as item (item.id)}
      <li class="chip">
        <span class="chip-label">{item.nom}</span>
        <button
          type="button"
          class="chip-remove"
          aria-label={`Retirer ${item.nom}`}
          onclick={() => onRemove(item.id)}
        >
          ×
        </button>
      </li>
    {:else}
      <li class="empty-state">{emptyLabel}</li>
    {/each}
  </ul>
</div>
