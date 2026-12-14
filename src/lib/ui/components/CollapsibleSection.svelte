<script lang="ts">
  import type { Snippet } from "svelte";

  interface Props {
    title: string;
    summary?: string;
    badge?: string;
    expanded: boolean;
    ontoggle: () => void;
    children: Snippet;
  }

  let {
    title,
    summary = "",
    badge,
    expanded,
    ontoggle,
    children,
  }: Props = $props();

  const id = $props.id();
</script>

<section class="section" class:section-open={expanded}>
  <h2 class="section-heading">
    <button
      type="button"
      class="section-toggle"
      aria-expanded={expanded}
      aria-controls={`${id}-body`}
      onclick={ontoggle}
    >
      <span class="section-title">{title}</span>
      {#if badge}
        <span class="badge badge-death">{badge}</span>
      {/if}
      <span class="section-summary">{summary}</span>
      <span class="section-chevron" aria-hidden="true">
        {expanded ? "▾" : "▸"}
      </span>
    </button>
  </h2>
  <div id={`${id}-body`} class="section-body" hidden={!expanded}>
    {@render children()}
  </div>
</section>
