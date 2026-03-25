#!/usr/bin/env node
/**
 * Run a Slidev command for a specific presentation.
 *
 * Usage (from repo root):
 *   pnpm dev -- <presentation-name>
 *   pnpm build -- <presentation-name>
 *   pnpm export -- <presentation-name>
 *
 * Examples:
 *   pnpm dev -- example
 *   pnpm build -- my-talk
 */

import { execSync } from 'node:child_process'
import { existsSync, readdirSync, statSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = fileURLToPath(new URL('.', import.meta.url))
const root = resolve(__dirname, '..')

const [cmd, name] = process.argv.slice(2).filter(a => a !== '--')

if (!name) {
  const presentations = listPresentations()
  console.error(`\nUsage: pnpm ${cmd} -- <presentation-name>\n`)
  if (presentations.length) {
    console.error(`Available presentations:\n${presentations.map(p => `  • ${p}`).join('\n')}\n`)
  } else {
    console.error(`No presentations found yet. Run: pnpm new -- <name>\n`)
  }
  process.exit(1)
}

const dir = join(root, 'presentations', name)
if (!existsSync(dir)) {
  console.error(`\nPresentation "${name}" not found at presentations/${name}/\n`)
  console.error(`Create it with: pnpm new -- ${name}\n`)
  process.exit(1)
}

console.log(`\n▶  slidev ${cmd}  [${name}]\n`)
execSync(`pnpm --filter "${name}" ${cmd}`, { stdio: 'inherit', cwd: root })

function listPresentations() {
  try {
    const dir = join(root, 'presentations')
    return readdirSync(dir).filter(f => statSync(join(dir, f)).isDirectory())
  } catch {
    return []
  }
}
