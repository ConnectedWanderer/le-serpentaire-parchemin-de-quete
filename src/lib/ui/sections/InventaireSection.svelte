<script lang="ts">
  import { BESACE_MAX, canAdjust } from "../../domain";
  import type { ParchmentData } from "../../domain/types";
  import type { ParchmentStore } from "../../store/parchment.svelte";
  import ChipList from "../components/ChipList.svelte";

  interface Props {
    store: ParchmentStore;
    parchment: ParchmentData;
  }

  let { store, parchment }: Props = $props();
</script>

<div class="section-content">
  <ChipList
    title="Besace (objets communs)"
    items={parchment.inventaire.besace}
    max={BESACE_MAX}
    placeholder="Nom de l'objet"
    emptyLabel="La besace est vide."
    canAdd={canAdjust(parchment, { kind: "addItem", liste: "besace" })}
    onAdd={(nom) => store.addItem("besace", nom)}
    onRemove={(id) => store.removeItem("besace", id)}
  />

  <ChipList
    title="Poches (objets spéciaux)"
    items={parchment.inventaire.poches}
    max={null}
    placeholder="Nom de l'objet spécial"
    emptyLabel="Aucun objet spécial."
    canAdd={canAdjust(parchment, { kind: "addItem", liste: "poches" })}
    onAdd={(nom) => store.addItem("poches", nom)}
    onRemove={(id) => store.removeItem("poches", id)}
  />
</div>
