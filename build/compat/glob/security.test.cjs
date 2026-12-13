// cspell:words nonull
const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const glob = require('./index.cjs')

test('legacy callbacks and sync consumers use patched glob matching', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bootstrap-glob-{fixture}-'))
  try {
    fs.mkdirSync(path.join(root, 'ignored'))
    fs.writeFileSync(path.join(root, 'kept.txt'), 'kept')
    fs.writeFileSync(path.join(root, 'ignored', 'private.txt'), 'private')
    assert.deepEqual(glob.sync('*.txt', { cwd: root }), ['kept.txt'])
    const matches = await new Promise((resolve, reject) => glob('*.txt', { cwd: root }, (err, files) => err ? reject(err) : resolve(files)))
    assert.deepEqual(matches, ['kept.txt'])
    assert.deepEqual(glob.sync('missing.txt', { cwd: root, nonull: true }), ['missing.txt'])
    const legacy = new glob.Glob('*.txt', { cwd: root, sync: true })
    assert(legacy.statCache['kept.txt'].isFile())
    const absolute = new glob.Glob(path.join(root, 'kept.txt'), { cwd: '/', sync: true })
    assert.deepEqual(absolute.found, [path.join(root, 'kept.txt').replace(/\\/g, '/')])
    assert.deepEqual(await glob.glob('*.txt', { cwd: root }), ['kept.txt'])
    assert.deepEqual(await new glob.Glob('*.txt', { cwd: root }).walk(), ['kept.txt'])
    const result = glob.sync('**/*.txt', { cwd: root, ignore: path.join(root, 'ignored/**').replace(/\\/g, '/') })
    assert.deepEqual(result, ['kept.txt'], 'absolute ignore must work when cwd contains braces')
  } finally {
    assert.equal(path.dirname(root), os.tmpdir())
    assert(path.basename(root).startsWith('bootstrap-glob-{fixture}-'))
    fs.rmSync(root, { recursive: true, force: true })
  }
})
