<script lang="ts">
  import { isDead, vigueurMax } from "../../domain";
  import type { ParchmentData } from "../../domain/types";
  import type { ParchmentStore } from "../../store/parchment.svelte";
  import CollapsibleSection from "../components/CollapsibleSection.svelte";
  import DeathChip from "../components/DeathChip.svelte";
  import ErrorBanner from "../components/ErrorBanner.svelte";
  import AppShell from "../layout/AppShell.svelte";
  import CapacitesSection from "../sections/CapacitesSection.svelte";
  import ExperienceSection from "../sections/ExperienceSection.svelte";
  import DestinSection from "../sections/DestinSection.svelte";
  import TalentsSection from "../sections/TalentsSection.svelte";
  import EquipementSection from "../sections/EquipementSection.svelte";
  import InventaireSection from "../sections/InventaireSection.svelte";
  import AlchimieSection from "../sections/AlchimieSection.svelte";
  import NotesSection from "../sections/NotesSection.svelte";
  import TableDestinSection from "../sections/TableDestinSection.svelte";
  import SauvegardeSection from "../sections/SauvegardeSection.svelte";

  interface Props {
    store: ParchmentStore;
  }

  let { store }: Props = $props();

  const parchment = $derived(store.parchment);

  function summaryCapacites(state: ParchmentData): string {
    return `Vigueur ${state.capacites.vigueur.actuelle} / ${vigueurMax(state)}`;
  }

  function summaryEquipement(state: ParchmentData): string {
    return `${state.equipement.bourse} pièces · ${state.equipement.poignards} poignards · ${state.equipement.carreaux} carreaux`;
  }

  function totalTalents(state: ParchmentData): number {
    return Object.values(state.talents).reduce(
      (total, value) => total + value.niveau,
      0,
    );
  }
</script>

<AppShell>
  <header class="app-header app-header-main">
    <p class="app-kicker">Le Serpentaire</p>
    <h1>Parchemin de quête</h1>
  </header>

  <main class="screen">
    <DeathChip
      visible={store.deathChipVisible}
      ondismiss={() => store.dismissDeathChip()}
    />
    <ErrorBanner error={store.error} ondismiss={() => store.clearError()} />

    {#if parchment}
      <CollapsibleSection
        title="Capacités"
        summary={summaryCapacites(parchment)}
        badge={isDead(parchment) ? "Mort" : undefined}
        expanded={store.ui.isSectionExpanded("capacites")}
        ontoggle={() => store.ui.toggleSection("capacites")}
      >
        <CapacitesSection {store} {parchment} />
      </CollapsibleSection>

      <CollapsibleSection
        title="Points d'expérience de capacité"
        summary={`${parchment.experience} / 20 XP`}
        expanded={store.ui.isSectionExpanded("experience")}
        ontoggle={() => store.ui.toggleSection("experience")}
      >
        <ExperienceSection {store} {parchment} />
      </CollapsibleSection>

      <CollapsibleSection
        title="Points de destin"
        summary={`${parchment.destin} point${parchment.destin > 1 ? "s" : ""}`}
        expanded={store.ui.isSectionExpanded("destin")}
        ontoggle={() => store.ui.toggleSection("destin")}
      >
        <DestinSection {store} {parchment} />
      </CollapsibleSection>

      <CollapsibleSection
        title="Talents"
        summary={`Total ${totalTalents(parchment)}`}
        expanded={store.ui.isSectionExpanded("talents")}
        ontoggle={() => store.ui.toggleSection("talents")}
      >
        <TalentsSection {store} {parchment} />
      </CollapsibleSection>

      <CollapsibleSection
        title="Équipements d'assassin"
        summary={summaryEquipement(parchment)}
        expanded={store.ui.isSectionExpanded("equipement")}
        ontoggle={() => store.ui.toggleSection("equipement")}
      >
        <EquipementSection {store} {parchment} />
      </CollapsibleSection>

      <CollapsibleSection
        title="Inventaire"
        summary={`${parchment.inventaire.besace.length + parchment.inventaire.poches.length} objet${parchment.inventaire.besace.length + parchment.inventaire.poches.length > 1 ? "s" : ""}`}
        expanded={store.ui.isSectionExpanded("inventaire")}
        ontoggle={() => store.ui.toggleSection("inventaire")}
      >
        <InventaireSection {store} {parchment} />
      </CollapsibleSection>

      <CollapsibleSection
        title="Alchimie"
        summary={`${parchment.alchimie.herbes.length} herbe${parchment.alchimie.herbes.length > 1 ? "s" : ""} · ${parchment.alchimie.fioles.length} fiole${parchment.alchimie.fioles.length > 1 ? "s" : ""}`}
        expanded={store.ui.isSectionExpanded("alchimie")}
        ontoggle={() => store.ui.toggleSection("alchimie")}
      >
        <AlchimieSection {store} {parchment} />
      </CollapsibleSection>

      <CollapsibleSection
        title="Notes"
        summary={`${parchment.notes.length} note${parchment.notes.length > 1 ? "s" : ""}`}
        expanded={store.ui.isSectionExpanded("notes")}
        ontoggle={() => store.ui.toggleSection("notes")}
      >
        <NotesSection {store} {parchment} />
      </CollapsibleSection>

      <CollapsibleSection
        title="Table du destin"
        summary={store.ui.destinyResult === null
          ? "Tirer un chiffre"
          : `Dernier tirage : ${store.ui.destinyResult}`}
        expanded={store.ui.isSectionExpanded("tableDestin")}
        ontoggle={() => store.ui.toggleSection("tableDestin")}
      >
        <TableDestinSection {store} />
      </CollapsibleSection>

      <CollapsibleSection
        title="Sauvegarde et remise à zéro"
        summary="Export, import, nouvelle partie"
        expanded={store.ui.isSectionExpanded("sauvegarde")}
        ontoggle={() => store.ui.toggleSection("sauvegarde")}
      >
        <SauvegardeSection {store} />
      </CollapsibleSection>
    {/if}
  </main>
</AppShell>
