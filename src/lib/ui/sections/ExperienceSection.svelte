<script lang="ts">
  import { canAdjust } from "../../domain";
  import type { CapacityKey, ParchmentData } from "../../domain/types";
  import type { ParchmentStore } from "../../store/parchment.svelte";
  import NumberStepper from "../components/NumberStepper.svelte";
  import CapacityChoice from "../components/CapacityChoice.svelte";

  interface Props {
    store: ParchmentStore;
    parchment: ParchmentData;
  }

  let { store, parchment }: Props = $props();

  let choiceOpen = $state(false);

  const canImprove = $derived(
    canAdjust(parchment, { kind: "improveCapacity", key: "habilete" }),
  );

  function confirmImprovement(key: CapacityKey): void {
    const result = store.improveCapacity(key);
    if (result.ok) {
      choiceOpen = false;
    }
  }
</script>

<div class="section-content">
  <div class="inline-field">
    <NumberStepper
      label="les points d'expérience de capacité"
      value={parchment.experience}
      suffix=" XP"
      decrementDisabled={!canAdjust(parchment, {
        kind: "experience",
        delta: -1,
      })}
      incrementDisabled={!canAdjust(parchment, {
        kind: "experience",
        delta: 1,
      })}
      onDecrement={() => store.adjustExperience(-1)}
      onIncrement={() => store.adjustExperience(1)}
    />
    {#if canImprove}
      <button
        type="button"
        class="button button-primary"
        onclick={() => (choiceOpen = true)}
      >
        Améliorer une compétence
      </button>
    {/if}
  </div>
  <p class="field-hint">
    {parchment.experience} / 20 points d'expérience de capacité. À 20, une amélioration
    est possible.
  </p>

  <CapacityChoice
    open={choiceOpen}
    onconfirm={confirmImprovement}
    oncancel={() => (choiceOpen = false)}
  />
</div>
