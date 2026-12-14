export const SECTION_KEYS = [
  "capacites",
  "experience",
  "destin",
  "talents",
  "equipement",
  "inventaire",
  "alchimie",
  "notes",
  "tableDestin",
  "sauvegarde",
] as const;

export type SectionKey = (typeof SECTION_KEYS)[number];

export type UiState = ReturnType<typeof createUiState>;

function collapsedSections(): Record<SectionKey, boolean> {
  return Object.fromEntries(SECTION_KEYS.map((key) => [key, true])) as Record<
    SectionKey,
    boolean
  >;
}

export function createUiState() {
  let sections = $state<Record<SectionKey, boolean>>(collapsedSections());
  let expandedNotes = $state<Record<string, boolean>>({});
  let destinyResult = $state<number | null>(null);

  return {
    get sections() {
      return sections;
    },
    isSectionExpanded(key: SectionKey): boolean {
      return !sections[key];
    },
    toggleSection(key: SectionKey): void {
      sections[key] = !sections[key];
    },
    isNoteExpanded(id: string): boolean {
      return expandedNotes[id] ?? false;
    },
    toggleNote(id: string): void {
      expandedNotes[id] = !expandedNotes[id];
    },
    collapseNote(id: string): void {
      delete expandedNotes[id];
    },
    pruneNotes(validIds: readonly string[]): void {
      for (const id of Object.keys(expandedNotes)) {
        if (!validIds.includes(id)) {
          delete expandedNotes[id];
        }
      }
    },
    get destinyResult() {
      return destinyResult;
    },
    setDestinyResult(value: number | null): void {
      destinyResult = value;
    },
    reset(): void {
      sections = collapsedSections();
      expandedNotes = {};
      destinyResult = null;
    },
  };
}
