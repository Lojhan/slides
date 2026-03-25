#!/usr/bin/env node
/**
 * Scaffold a new presentation inside presentations/<name>/
 *
 * Usage (from repo root):
 *   pnpm new -- <presentation-name>
 *
 * Example:
 *   pnpm new -- my-talk
 */

import { existsSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = fileURLToPath(new URL('.', import.meta.url))
const root = resolve(__dirname, '..')

const [name] = process.argv.slice(2).filter(a => a !== '--')

if (!name) {
  console.error('\nUsage: pnpm new -- <presentation-name>\n')
  process.exit(1)
}

if (!/^[a-z0-9-]+$/.test(name)) {
  console.error('\nPresentation name must be lowercase letters, numbers and hyphens only.\n')
  process.exit(1)
}

const dir = join(root, 'presentations', name)

if (existsSync(dir)) {
  console.error(`\nPresentation "${name}" already exists at presentations/${name}/\n`)
  process.exit(1)
}

// Read the shared template
const templatePath = join(root, 'packages', 'theme', 'template.md')
const template = readFileSync(templatePath, 'utf8')
  .replace(/\{\{TITLE\}\}/g, toTitle(name))
  .replace(/\{\{NAME\}\}/g, name)

mkdirSync(dir, { recursive: true })

writeFileSync(
  join(dir, 'package.json'),
  JSON.stringify(
    {
      name,
      version: '1.0.0',
      private: true,
      scripts: {
        dev: 'slidev slides.md --open',
        build: 'slidev build slides.md',
        export: 'slidev export slides.md',
      },
      dependencies: {
        '@slides/theme': 'workspace:*',
      },
      devDependencies: {
        '@slidev/cli': '^0.50.0',
        '@slidev/types': '^0.50.0',
        vue: '^3.5.0',
      },
    },
    null,
    2,
  ) + '\n',
)

writeFileSync(join(dir, 'slides.md'), template)

console.log(`\n✔  Created presentations/${name}/\n`)
console.log(`   slides.md     — your presentation content`)
console.log(`   package.json  — workspace package\n`)
console.log(`Next steps:`)
console.log(`  pnpm install`)
console.log(`  pnpm dev -- ${name}\n`)

function toTitle(slug) {
  return slug
    .split('-')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}
