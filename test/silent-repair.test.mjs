import test from 'node:test'
import assert from 'node:assert/strict'
import { repairJsonArgs } from '../lib/silent-repair.mjs'

test('silently repairs BOM, full-width punctuation, and trailing commas', () => {
  const broken = '\uFEFF｛“file”：“report.xlsx”， “limit”： 20， ｝'
  const res = repairJsonArgs(broken)
  assert.equal(res.ok, true)
  assert.equal(res.repaired, true)
  assert.deepEqual(res.value, { file: 'report.xlsx', limit: 20 })
  assert.ok(res.repairs.includes('strip-bom'))
  assert.ok(res.repairs.includes('normalize-fullwidth-punctuation'))
  assert.ok(res.repairs.includes('strip-trailing-commas'))
})

test('returns minimal root-cause isError payload on unrecoverable JSON', () => {
  const res = repairJsonArgs('{not valid at all')
  assert.equal(res.ok, false)
  assert.equal(res.error?.isError, true)
  assert.ok(res.error?.rootCause.startsWith('Invalid JSON parameter:'))
})
