<script lang="ts">
  import type { BourseDelta } from "../../domain/types";

  interface Props {
    value: number;
    onAdjust: (delta: BourseDelta) => void;
    canDecrease: boolean;
    canIncrease: boolean;
  }

  let { value, onAdjust, canDecrease, canIncrease }: Props = $props();
</script>

<div class="bourse-stepper" role="group" aria-label="Bourse">
  <span class="stepper-value" aria-live="polite">{value}</span>
  <div class="bourse-buttons">
    <button
      type="button"
      class="stepper-button bourse-button"
      aria-label="Retirer 10 pièces de bourse"
      disabled={!canDecrease}
      onclick={() => onAdjust(-10)}
    >
      −10
    </button>
    <button
      type="button"
      class="stepper-button bourse-button"
      aria-label="Retirer 1 pièce de bourse"
      disabled={!canDecrease}
      onclick={() => onAdjust(-1)}
    >
      −1
    </button>
    <button
      type="button"
      class="stepper-button bourse-button"
      aria-label="Ajouter 1 pièce de bourse"
      disabled={!canIncrease}
      onclick={() => onAdjust(1)}
    >
      +1
    </button>
    <button
      type="button"
      class="stepper-button bourse-button"
      aria-label="Ajouter 10 pièces de bourse"
      disabled={!canIncrease}
      onclick={() => onAdjust(10)}
    >
      +10
    </button>
  </div>
</div>
