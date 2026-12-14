<script lang="ts">
  import { TALENT_KEYS, canAdjust } from "../../domain";
  import type { ParchmentData } from "../../domain/types";
  import type { ParchmentStore } from "../../store/parchment.svelte";
  import { TALENT_LABELS } from "../labels";
  import NumberStepper from "../components/NumberStepper.svelte";

  interface Props {
    store: ParchmentStore;
    parchment: ParchmentData;
  }

  let { store, parchment }: Props = $props();
</script>

<div class="section-content talent-list">
  {#each TALENT_KEYS as key (key)}
    <div class="field-row">
      <span class="field-label">{TALENT_LABELS[key]}</span>
      <NumberStepper
        label={`le talent ${TALENT_LABELS[key]}`}
        value={parchment.talents[key]}
        decrementDisabled={!canAdjust(parchment, {
          kind: "talent",
          key,
          delta: -1,
        })}
        incrementDisabled={!canAdjust(parchment, {
          kind: "talent",
          key,
          delta: 1,
        })}
        onDecrement={() => store.adjustTalent(key, -1)}
        onIncrement={() => store.adjustTalent(key, 1)}
      />
    </div>
  {/each}
</div>
