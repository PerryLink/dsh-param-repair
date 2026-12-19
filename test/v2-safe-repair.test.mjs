import test from 'node:test'
import assert from 'node:assert/strict'
import {
  canSafelyCoerceToNumber,
  mapReasoningParamsWithWarnings,
  sanitizeParsedObjectSafe,
} from '../lib/v2-safe-repair.mjs'

test('sanitizeParsedObjectSafe strips __proto__ and enforces maxDepth', () => {
  const res = sanitizeParsedObjectSafe('{"ok":1,"__proto__":{"polluted":true}}')
  assert.equal(res.repaired, true)
  assert.equal(res.value.ok, 1)
  assert.equal(Object.prototype.hasOwnProperty.call(res.value, '__proto__'), false)

  const deep = `${'['.repeat(70)}1${']'.repeat(70)}`
  assert.throws(() => sanitizeParsedObjectSafe(deep), /maxDepth/)
})

test('canSafelyCoerceToNumber blocks id/path/amount, leading-zero fund codes, and BigInts', () => {
  assert.equal(canSafelyCoerceToNumber('fund_code', '001234'), false)
  assert.equal(canSafelyCoerceToNumber('user_id', '12345'), false)
  assert.equal(canSafelyCoerceToNumber('amount', '100.50'), false)
  assert.equal(canSafelyCoerceToNumber('count', '9007199254740993'), false)
  assert.equal(canSafelyCoerceToNumber('count', '007'), false)
  assert.equal(canSafelyCoerceToNumber('limit', '42'), true)
})

test('mapReasoningParamsWithWarnings emits explicit warning when stripping reasoning_effort', () => {
  const res = mapReasoningParamsWithWarnings(
    { reasoning_effort: 'high', max_tokens: 1024 },
    { model: 'legacy-chat', supportsReasoningEffort: false, preferMaxCompletionTokens: true },
  )
  assert.equal(res.repaired, true)
  assert.equal('reasoning_effort' in res.params, false)
  assert.equal(res.params.max_completion_tokens, 1024)
  assert.equal(res.warnings.length, 1)
})
