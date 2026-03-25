---
theme: "@slides/theme"
title: "Example Presentation"
author: "Vinicius Lojhan"
highlighter: shiki
lineNumbers: false
colorSchema: light
transition: slide-left
fonts:
  provider: none
---

# Example Presentation

A starter deck using the shared `@slides/theme`

<div class="pt-12">
  <span @click="$slidev.nav.next" class="px-2 py-1 rounded cursor-pointer hover:bg-white hover:bg-opacity-10">
    Press Space to continue <carbon:arrow-right class="inline"/>
  </span>
</div>

---
layout: default
---

# What's in this monorepo

- **`packages/theme/`** — shared layouts, styles and components
- **`presentations/*/`** — each folder is an independent slide deck
- **`scripts/`** — helpers to run, build and scaffold presentations

---
layout: section
---

# Getting Started

---

# Adding a New Presentation

Run from the repo root:

```bash
pnpm new -- my-talk
```

This scaffolds `presentations/my-talk/` with a `slides.md` pre-configured to use the shared theme.

Then:

```bash
pnpm install
pnpm dev -- my-talk
```

---

# Code Highlighting

```ts {all|1|3-6|all}
// TypeScript with Shiki highlighting
const title = 'Hello from @slides/theme'

function greet(name: string): string {
  return `${title} — ${name}`
}

console.log(greet('World'))
```

---
layout: cover
---

# The End

Duplicate this deck or run `pnpm new` to get started
