<script lang="ts">
  import type { AppError } from "../../domain/types";

  interface Props {
    error: AppError | null;
    ondismiss: () => void;
  }

  let { error, ondismiss }: Props = $props();
</script>

{#if error}
  <div class="error-banner" role="alert">
    <div class="error-content">
      <p class="error-message">{error.message}</p>
      {#if error.details && error.details.length > 0}
        <ul class="error-details">
          {#each error.details as detail, index (index)}
            <li>{detail}</li>
          {/each}
        </ul>
      {/if}
    </div>
    <button
      type="button"
      class="icon-button error-close"
      aria-label="Fermer le message d'erreur"
      onclick={ondismiss}
    >
      ×
    </button>
  </div>
{/if}
