# slides

A pnpm monorepo where every folder in `presentations/` is an independent Slidev deck. All decks inherit layouts, styles and components from the centralized `packages/theme`.

## Structure

```
slides/
├── packages/
│   └── theme/              # @slides/theme — shared layouts, styles, components
│       ├── layouts/        # cover.vue, default.vue, section.vue
│       ├── components/     # AppFooter.vue (and more)
│       ├── styles/
│       │   └── index.css   # CSS custom properties + global styles
│       └── template.md     # starter template used by `pnpm new`
├── presentations/
│   └── example/            # one deck per folder
│       ├── package.json
│       └── slides.md
├── scripts/
│   ├── run.js              # pnpm dev/build/export -- <name>
│   └── new.js              # pnpm new -- <name>
└── pnpm-workspace.yaml
```

## Quick Start

```bash
# Install all dependencies
pnpm install

# Start dev server for a presentation
pnpm dev -- example

# Build a presentation to dist/
pnpm build -- example

# Export a presentation to PDF  (requires playwright-chromium)
pnpm export -- example
```

## Create a New Presentation

```bash
pnpm new -- my-talk
pnpm install
pnpm dev -- my-talk
```

This scaffolds `presentations/my-talk/slides.md` pre-configured with `theme: "@slides/theme"`.

## Customising the Shared Theme

| Path | What it controls |
|------|-----------------|
| `packages/theme/styles/index.css` | CSS variables (colours, fonts) and global styles |
| `packages/theme/layouts/*.vue` | Slide layouts (`cover`, `default`, `section`) |
| `packages/theme/components/AppFooter.vue` | Footer shown on every slide |
| `packages/theme/template.md` | Starter content for `pnpm new` |

Override CSS variables per-deck by adding a `<style>` block inside `slides.md`:

```md
<style>
:root {
  --slides-primary: #e11d48;
}
</style>
```

## Run All Presentations at Once

```bash
pnpm dev:all    # dev servers in parallel
pnpm build:all  # build all presentations
```

## Export Prerequisites

PDF/PPTX/PNG export requires Playwright:

```bash
pnpm add -D playwright-chromium --filter <presentation-name>
```
