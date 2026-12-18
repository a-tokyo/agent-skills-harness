// Work around colinhacks/zod#4968 on zod >= 4.4 with nextra-theme-docs@4.6.x:
// `Layout` destructures `children` out before validating `themeConfig` against
// `LayoutPropsSchema`, where `children: reactNode` lacks `.optional()`.
// Pinning zod < 4.4 is no longer viable because zod < 4.6.6 is vulnerable to
// GHSA-mrhx-c7xc-m3w5. Safe to remove once nextra-theme-docs marks `children`
// optional upstream.

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const target = path.resolve(here, '..', 'node_modules', 'nextra-theme-docs', 'dist', 'schemas.js')

if (!fs.existsSync(target)) {
  process.exit(0)
}

const src = fs.readFileSync(target, 'utf8')
const needle = '  children: reactNode,'
const replacement = '  children: reactNode.optional(),'

if (src.includes(replacement)) {
  process.exit(0)
}

if (src.includes(needle)) {
  fs.writeFileSync(target, src.replace(needle, replacement))
  console.log('patch-nextra-zod: marked LayoutPropsSchema.children optional for zod >= 4.6.6')
}
