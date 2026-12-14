<script lang="ts">
  interface Props {
    visible: boolean;
    ondismiss: () => void;
  }

  let { visible, ondismiss }: Props = $props();
</script>

{#if visible}
  <div class="death-chip" role="status">
    <span class="death-chip-label">Vigueur à 0 — Mort</span>
    <button
      type="button"
      class="icon-button death-chip-close"
      aria-label="Fermer le message de mort"
      onclick={ondismiss}
    >
      ×
    </button>
  </div>
{/if}
