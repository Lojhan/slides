---
theme: "@slides/theme"
title: "{{TITLE}}"
author: "Vinicius Lojhan"
highlighter: shiki
lineNumbers: false
colorSchema: light
transition: slide-left
fonts:
  provider: none
---

# {{TITLE}}

Your subtitle here

<div class="pt-12">
  <span @click="$slidev.nav.next" class="px-2 py-1 rounded cursor-pointer" style="color: var(--lojhan-keppel)">
    Press Space to continue <carbon:arrow-right class="inline"/>
  </span>
</div>

---
layout: default
---

# Agenda

- Item one
- Item two
- Item three

---
layout: section
---

# Section Title

---

# Slide with Code

```ts {all|1|2-4}
const greeting = 'Hello, World!'

function greet(name: string) {
  return `Hello, ${name}!`
}
```

---
layout: cover
---

# Thank You

Vinicius Lojhan · Dev & Tech
