<script lang="ts">
  interface Props {
    open: boolean;
    title: string;
    message: string;
    confirmLabel: string;
    cancelLabel?: string;
    danger?: boolean;
    onconfirm: () => void;
    oncancel: () => void;
  }

  let {
    open,
    title,
    message,
    confirmLabel,
    cancelLabel = "Annuler",
    danger = false,
    onconfirm,
    oncancel,
  }: Props = $props();

  let dialog = $state<HTMLDialogElement | null>(null);
  const id = $props.id();

  $effect(() => {
    if (!dialog) {
      return;
    }
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  });

  function handleCancel(event: Event): void {
    event.preventDefault();
    oncancel();
  }
</script>

<dialog
  bind:this={dialog}
  class="dialog"
  aria-labelledby={`${id}-title`}
  aria-describedby={`${id}-message`}
  oncancel={handleCancel}
>
  <form
    method="dialog"
    class="dialog-content"
    onsubmit={(event) => {
      event.preventDefault();
      onconfirm();
    }}
  >
    <h2 id={`${id}-title`}>{title}</h2>
    <p id={`${id}-message`}>{message}</p>
    <div class="dialog-actions">
      <button type="button" class="button button-secondary" onclick={oncancel}>
        {cancelLabel}
      </button>
      <button
        type="submit"
        class="button"
        class:button-danger={danger}
        class:button-primary={!danger}
      >
        {confirmLabel}
      </button>
    </div>
  </form>
</dialog>
