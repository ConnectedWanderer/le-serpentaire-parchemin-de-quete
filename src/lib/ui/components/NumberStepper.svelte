<script lang="ts">
  interface Props {
    label: string;
    value: number;
    onDecrement: () => void;
    onIncrement: () => void;
    decrementDisabled?: boolean;
    incrementDisabled?: boolean;
    suffix?: string;
  }

  let {
    label,
    value,
    onDecrement,
    onIncrement,
    decrementDisabled = false,
    incrementDisabled = false,
    suffix = "",
  }: Props = $props();
</script>

<div class="stepper" role="group" aria-label={label}>
  <button
    type="button"
    class="stepper-button"
    aria-label={`Diminuer ${label}`}
    disabled={decrementDisabled}
    onclick={onDecrement}
  >
    −
  </button>
  <span class="stepper-value" aria-live="polite">{value}{suffix}</span>
  <button
    type="button"
    class="stepper-button"
    aria-label={`Augmenter ${label}`}
    disabled={incrementDisabled}
    onclick={onIncrement}
  >
    +
  </button>
</div>
