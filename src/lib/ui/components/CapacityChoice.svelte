<script lang="ts">
  import { CAPACITY_KEYS } from "../../domain/constants";
  import type { CapacityKey } from "../../domain/types";
  import { CAPACITY_LABELS } from "../labels";

  interface Props {
    open: boolean;
    onconfirm: (key: CapacityKey) => void;
    oncancel: () => void;
  }

  let { open, onconfirm, oncancel }: Props = $props();

  let dialog = $state<HTMLDialogElement | null>(null);
  let selected = $state<CapacityKey>("habilete");
  const id = $props.id();

  $effect(() => {
    if (!dialog) {
      return;
    }
    if (open && !dialog.open) {
      selected = "habilete";
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  });
</script>

<dialog
  bind:this={dialog}
  class="dialog"
  aria-labelledby={`${id}-title`}
  aria-describedby={`${id}-message`}
  oncancel={(event) => {
    event.preventDefault();
    oncancel();
  }}
>
  <form
    method="dialog"
    class="dialog-content"
    onsubmit={(event) => {
      event.preventDefault();
      onconfirm(selected);
    }}
  >
    <h2 id={`${id}-title`}>Améliorer une compétence</h2>
    <p id={`${id}-message`}>
      Choisissez la capacité à augmenter. Les 20 points d'expérience de capacité
      seront consommés.
    </p>
    <fieldset class="choice-list">
      <legend class="sr-only">Capacité à améliorer</legend>
      {#each CAPACITY_KEYS as key (key)}
        <label class="choice">
          <input
            type="radio"
            name="capacite"
            value={key}
            bind:group={selected}
          />
          <span>{CAPACITY_LABELS[key]}</span>
        </label>
      {/each}
    </fieldset>
    <div class="dialog-actions">
      <button type="button" class="button button-secondary" onclick={oncancel}>
        Annuler
      </button>
      <button type="submit" class="button button-primary">Confirmer</button>
    </div>
  </form>
</dialog>
