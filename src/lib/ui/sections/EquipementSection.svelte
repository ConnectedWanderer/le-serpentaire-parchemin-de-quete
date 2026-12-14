<script lang="ts">
  import { canAdjust } from "../../domain";
  import type { ParchmentData } from "../../domain/types";
  import type { ParchmentStore } from "../../store/parchment.svelte";
  import BourseStepper from "../components/BourseStepper.svelte";
  import NumberStepper from "../components/NumberStepper.svelte";

  interface Props {
    store: ParchmentStore;
    parchment: ParchmentData;
  }

  let { store, parchment }: Props = $props();
</script>

<div class="section-content">
  <div class="field-block">
    <span class="field-label">Bourse</span>
    <BourseStepper
      value={parchment.equipement.bourse}
      canDecrease={canAdjust(parchment, { kind: "bourse", delta: -1 })}
      canIncrease={canAdjust(parchment, { kind: "bourse", delta: 1 })}
      onAdjust={(delta) => store.adjustBourse(delta)}
    />
    <p class="field-hint">
      Entre 0 et 100 pièces. Les boutons s'arrêtent aux bornes.
    </p>
  </div>

  <div class="field-row">
    <span class="field-label">Poignards de jet</span>
    <NumberStepper
      label="les poignards de jet"
      value={parchment.equipement.poignards}
      decrementDisabled={!canAdjust(parchment, {
        kind: "equipment",
        key: "poignards",
        delta: -1,
      })}
      incrementDisabled={!canAdjust(parchment, {
        kind: "equipment",
        key: "poignards",
        delta: 1,
      })}
      onDecrement={() => store.adjustEquipment("poignards", -1)}
      onIncrement={() => store.adjustEquipment("poignards", 1)}
    />
  </div>

  <div class="field-row">
    <span class="field-label">Carreaux d'arbalète</span>
    <NumberStepper
      label="les carreaux d'arbalète"
      value={parchment.equipement.carreaux}
      decrementDisabled={!canAdjust(parchment, {
        kind: "equipment",
        key: "carreaux",
        delta: -1,
      })}
      incrementDisabled={!canAdjust(parchment, {
        kind: "equipment",
        key: "carreaux",
        delta: 1,
      })}
      onDecrement={() => store.adjustEquipment("carreaux", -1)}
      onIncrement={() => store.adjustEquipment("carreaux", 1)}
    />
  </div>
</div>
