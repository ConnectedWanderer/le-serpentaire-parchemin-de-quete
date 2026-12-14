<script lang="ts">
  import { createParchmentStore } from "./lib/store/parchment.svelte";
  import { createLocalStorageAdapter } from "./lib/store/persistence";
  import { createCryptoRandomByte } from "./lib/store/random";
  import ParchmentScreen from "./lib/ui/screens/ParchmentScreen.svelte";
  import CreationScreen from "./lib/ui/screens/CreationScreen.svelte";
  import ErrorScreen from "./lib/ui/screens/ErrorScreen.svelte";

  const store = createParchmentStore({
    storage: createLocalStorageAdapter(),
    clock: () => new Date(),
    idGenerator: () => globalThis.crypto.randomUUID(),
    random: createCryptoRandomByte(),
  });
</script>

{#if store.screen === "error"}
  <ErrorScreen {store} />
{:else if store.screen === "parchment"}
  <ParchmentScreen {store} />
{:else}
  <CreationScreen {store} />
{/if}
