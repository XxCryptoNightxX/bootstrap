import assert from 'node:assert/strict'
import { cpSync, rmSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const target = path.resolve(root, '_site')
assert.equal(path.relative(root, target), '_site')
rmSync(target, { recursive: true, force: true })
cpSync(path.resolve(root, 'site/dist'), target, { recursive: true })
