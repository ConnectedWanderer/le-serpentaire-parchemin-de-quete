<script lang="ts">
  import { FIOLES_MAX, HERBES_MAX, canAdjust } from "../../domain";
  import type { ParchmentData } from "../../domain/types";
  import type { ParchmentStore } from "../../store/parchment.svelte";
  import ChipList from "../components/ChipList.svelte";
  import { HERBES_SUGGESTIONS } from "../labels";

  interface Props {
    store: ParchmentStore;
    parchment: ParchmentData;
  }

  let { store, parchment }: Props = $props();
</script>

<div class="section-content">
  <ChipList
    title="Poche à herbes"
    items={parchment.alchimie.herbes}
    max={HERBES_MAX}
    placeholder="Nom de la plante"
    emptyLabel="La poche à herbes est vide."
    canAdd={canAdjust(parchment, { kind: "addItem", liste: "herbes" })}
    onAdd={(nom) => store.addHerbe(nom)}
    onRemove={(id) => store.removeItem("herbes", id)}
    suggestions={HERBES_SUGGESTIONS}
  />

  <ChipList
    title="Fioles"
    items={parchment.alchimie.fioles}
    max={FIOLES_MAX}
    placeholder="Nom de la fiole"
    emptyLabel="Aucune fiole."
    canAdd={canAdjust(parchment, { kind: "addItem", liste: "fioles" })}
    onAdd={(nom) => store.addFiole(nom)}
    onRemove={(id) => store.removeItem("fioles", id)}
  />
</div>
