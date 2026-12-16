import assert from 'node:assert/strict'
import { join } from 'node:path'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import test from 'node:test'
import { compareMarks } from '../scripts/mark-references.mjs'

test('compare upstream SVGs, notices, license metadata and removed slugs independently', t => {
  const dir = mkdtempSync(join(tmpdir(), 'kp-marks-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const entries = ['site', 'tool', 'other', 'old', 'new', 'same'].map(id =>
    ({ key: id === 'site' ? 'services/site' : 'tools/' + id, id, art: id === 'other' ? 'owner' : undefined }))
  function fixture(name, missing) {
    const dest = join(dir, name)
    for (const subdir of ['data', 'icons']) mkdirSync(join(dest, subdir), { recursive: true })
    writeFileSync(join(dest, 'LICENSE.md'), 'same')
    writeFileSync(join(dest, 'DISCLAIMER.md'), name)
    const data = entries.filter(i => i.id !== missing).map(({ id }) => {
      writeFileSync(join(dest, 'icons', id + '.svg'), ['site', 'other'].includes(id) ? name : 'same')
      return { slug: id, license: { type: id === 'tool' ? name : 'same' } }
    })
    writeFileSync(join(dest, 'data/simple-icons.json'), JSON.stringify(data))
    return dest
  }
  const before = fixture('a', 'new'), after = fixture('b', 'old')
  assert.deepEqual(compareMarks(before, after, entries), {
    checked: 5, notices: ['DISCLAIMER.md'], review: [
      { key: 'services/site', changes: ['svg'] }, { key: 'tools/tool', changes: ['license'] },
      { key: 'tools/old', changes: ['missing candidate'] }, { key: 'tools/new', changes: ['missing baseline'] }
    ]
  })
  assert.throws(() => compareMarks(before, after, [{ id: '../other' }]))
})
