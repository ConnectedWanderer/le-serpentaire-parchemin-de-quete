<script lang="ts">
  import { canAdjust } from "../../domain";
  import type { ParchmentData } from "../../domain/types";
  import type { ParchmentStore } from "../../store/parchment.svelte";
  import NumberStepper from "../components/NumberStepper.svelte";

  interface Props {
    store: ParchmentStore;
    parchment: ParchmentData;
  }

  let { store, parchment }: Props = $props();
</script>

<div class="section-content">
  <NumberStepper
    label="les points de destin"
    value={parchment.destin}
    decrementDisabled={!canAdjust(parchment, {
      kind: "destin",
      delta: -1,
    })}
    incrementDisabled={!canAdjust(parchment, {
      kind: "destin",
      delta: 1,
    })}
    onDecrement={() => store.adjustDestin(-1)}
    onIncrement={() => store.adjustDestin(1)}
  />
  <p class="field-hint">Sans plafond. Le bouton − est désactivé à 0.</p>
</div>
