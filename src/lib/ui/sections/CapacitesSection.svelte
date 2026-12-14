<script lang="ts">
  import {
    CAPACITY_KEYS,
    VIGUEUR_INITIALE,
    canAdjust,
    isDead,
    pointsReels,
    vigueurMax,
  } from "../../domain";
  import type { CapacityKey, ParchmentData } from "../../domain/types";
  import type { ParchmentStore } from "../../store/parchment.svelte";
  import { CAPACITY_LABELS } from "../labels";
  import NumberStepper from "../components/NumberStepper.svelte";

  interface Props {
    store: ParchmentStore;
    parchment: ParchmentData;
  }

  let { store, parchment }: Props = $props();

  function modifierDisabled(key: CapacityKey, delta: 1 | -1): boolean {
    return !canAdjust(parchment, {
      kind: "capacityModifier",
      key,
      delta,
    });
  }
</script>

<div class="section-content">
  <div class="section-title-row">
    <h3>Capacités</h3>
    {#if isDead(parchment)}
      <span class="badge badge-death">Mort</span>
    {/if}
  </div>

  <div class="table-scroll">
    <table class="capacity-table">
      <thead>
        <tr>
          <th scope="col">Capacité</th>
          {#each CAPACITY_KEYS as key (key)}
            <th scope="col">{CAPACITY_LABELS[key]}</th>
          {/each}
          <th scope="col">Vigueur</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">Points initiaux</th>
          {#each CAPACITY_KEYS as key (key)}
            <td class="readonly-value">{parchment.capacites[key].initial}</td>
          {/each}
          <td class="readonly-value">{VIGUEUR_INITIALE}</td>
        </tr>
        <tr>
          <th scope="row">Modificateurs</th>
          {#each CAPACITY_KEYS as key (key)}
            <td>
              <NumberStepper
                label={`le modificateur de ${CAPACITY_LABELS[key]}`}
                value={parchment.capacites[key].modificateur}
                decrementDisabled={modifierDisabled(key, -1)}
                incrementDisabled={modifierDisabled(key, 1)}
                onDecrement={() => store.adjustCapacityModifier(key, -1)}
                onIncrement={() => store.adjustCapacityModifier(key, 1)}
              />
            </td>
          {/each}
          <td>
            <NumberStepper
              label="le modificateur de Vigueur"
              value={parchment.capacites.vigueur.modificateur}
              decrementDisabled={!canAdjust(parchment, {
                kind: "vigueurModifier",
                delta: -1,
              })}
              incrementDisabled={!canAdjust(parchment, {
                kind: "vigueurModifier",
                delta: 1,
              })}
              onDecrement={() => store.adjustVigueurModifier(-1)}
              onIncrement={() => store.adjustVigueurModifier(1)}
            />
          </td>
        </tr>
        <tr>
          <th scope="row">Points réels</th>
          {#each CAPACITY_KEYS as key (key)}
            <td class="readonly-value">
              {pointsReels(parchment.capacites[key])}
            </td>
          {/each}
          <td class="readonly-value strong-value">{vigueurMax(parchment)}</td>
        </tr>
      </tbody>
    </table>
  </div>

  <div class="vigueur-actuelle panel-inset">
    <div>
      <p class="field-label">Vigueur actuelle</p>
      <p class="field-hint">Entre 0 et {vigueurMax(parchment)}</p>
    </div>
    <NumberStepper
      label="la Vigueur actuelle"
      value={parchment.capacites.vigueur.actuelle}
      decrementDisabled={!canAdjust(parchment, {
        kind: "vigueurActuelle",
        delta: -1,
      })}
      incrementDisabled={!canAdjust(parchment, {
        kind: "vigueurActuelle",
        delta: 1,
      })}
      onDecrement={() => store.adjustVigueurActuelle(-1)}
      onIncrement={() => store.adjustVigueurActuelle(1)}
    />
  </div>
</div>
