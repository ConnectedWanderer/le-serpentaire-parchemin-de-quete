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
    <div class="talent-block">
      <div class="field-row">
        <span class="field-label">{TALENT_LABELS[key]}</span>
        <span
          class="talent-level"
          aria-label={`Niveau de ${TALENT_LABELS[key]}`}
        >
          Niveau {parchment.talents[key].niveau}
        </span>
      </div>
      <div class="field-row talent-xp-row">
        <span class="field-hint talent-xp-label">
          Points d'expérience de talent
        </span>
        <NumberStepper
          label={`les points d'expérience de talent ${TALENT_LABELS[key]}`}
          value={parchment.talents[key].xp}
          suffix=" / 10"
          decrementDisabled={!canAdjust(parchment, {
            kind: "talentXp",
            key,
            delta: -1,
          })}
          incrementDisabled={!canAdjust(parchment, {
            kind: "talentXp",
            key,
            delta: 1,
          })}
          onDecrement={() => store.adjustTalentXp(key, -1)}
          onIncrement={() => store.adjustTalentXp(key, 1)}
        />
      </div>
    </div>
  {/each}
</div>
