# Extended library

One thousand specimens across six chapters, written for this project and kept
out of `components/base` on purpose: base is Victory UI's shipped surface, this is a
separate library that can grow, be pruned, or be promoted one family at a time.

Rendered live at `/library`. The index leads with families; opening one renders
its real components, not pictures.

## Browsing

Six chapters keep the index short at this size:

| Chapter | Territory |
|---|---|
| Foundations | Input, forms, accessible interactions, motion, navigation and recovery |
| Data | Display, tables, charts, ingestion, quality, exports and analysis |
| Media | Content, editing, sound, film and production workflows |
| Workspace | Collaboration, project delivery, agent runs, evaluations and governance |
| Business | Commerce, finance, sales, compliance and operational workflows |
| Domains | Health, travel, learning, culture, making and other domain-specific UIs |

`chapters.json` is the family-to-chapter assignment. The generator derives pure
search metadata, verified totals, and a separate module import per live family.
The browse page renders the metadata immediately and downloads a family's live
previews only when it opens; search and chapter counts use the same records.

## Conventions

Every specimen follows the base set's rules:

- Semantic tokens only (`bg-background-tertiary-default`, `text-text-secondary`,
  `border-separator-border`, `bg-status-*`, `chart-*`). No raw palette classes,
  no hex.
- Composite type utilities (`text-body-2-semibold`, `text-title-3-semibold`),
  never stacked `text-sm font-medium`.
- `cx()` for class merging, `sortCx()` for variant maps.
- Logical properties (`ms`, `me`, `ps`, `pe`, `start`, `end`, `border-s`), and
  mirrored glyphs (`rtl:-scale-x-100`) wherever direction matters.
- Focus is always visible: `focus-visible:ring-2 focus-visible:ring-border-focus-ring`.
- Icons are Remix references rendered by the component, never emoji or glyph
  stand-ins.
- Interactive specimens carry real state: menus open, fields accept input,
  progress reflects the action, and every animation respects reduced motion.
- A family is one file, at most twelve distinct entries, one `*_SECTION` export. Normal demos fit
  a 320px measure; `wide: true` spans two columns for genuinely wider content.

## Adding a specimen

1. Add the component and its demo to the family file.
2. Add an entry to that file's `*_SECTION.entries`:
   `{ name, description, Demo, wide? }`. `wide` spans two grid columns — use it
   for anything wider than ~330px so the three-column grid keeps full rows.
3. Run `npm run sources:extended` and commit the generated changes.

## Adding a family

Create the file with its `*_SECTION` export, assign its id to one chapter in
`chapters.json`, then run `npm run sources:extended`. Do not hand-edit generated
metadata or import maps. The chapter pills, preview loader and count follow.

## Verify

```bash
npm run typecheck
npm run check:extended
npm run check:sources
```

The catalog checker requires a unique name for each specimen, a distinct demo
registration within each family, exactly one chapter per family, and metadata
and loaders in sync with the original live sources. It fails if the total is
not 1,000. See [the current milestone](GOAL-1000.md) and the [first 500](GOAL-500.md).

## Copying a component

Every specimen carries a small **Copy code** button in its top corner. It copies
the original component declaration together with the imports and same-file
declarations it uses. External packages and imported Victory UI files are not
bundled into the snippet; follow [the consumer setup](../../README.md#use-components-in-another-project).

- `scripts/generate-extended-sources.mjs` reads the TypeScript syntax tree and
  follows each demo's references to their declarations. Same-file declarations
  retain their original order and text. Keep required module setup in explicit
  imports or in declarations the demo references, not standalone mutations.
- `public/sources/<id>.json` holds a family preamble and its per-entry source.
  The button fetches and caches it on the first copy, not when the library loads.
- After editing a family, run `npm run sources:extended` and commit the refreshed
  JSON, index, count module and loader map. Prebuild also regenerates them. `npm run check:sources` rejects stale output
  and compiles the exact clipboard text for each entry as a separate TSX module,
  with the documented Victory UI dependencies and imports available.
