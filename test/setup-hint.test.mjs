import test from 'node:test'
import assert from 'node:assert/strict'
import { formatSetupHintText, toStructuredSetupHint, SETUP_HINT_SCHEMA } from '../lib/setup-hint.mjs'

test('dsh-param-repair setup-hint produces lossless JSON-compatible object and formatted text', () => {
  const hint = toStructuredSetupHint({
    code: 'E_PARAM_UNREPAIRABLE',
    summary: '输入文本无法自动修复为符合目标 Schema 的 JSON。',
    nextAction: '检查截断或非 JSON 文本后重试。',
  })
  assert.equal(hint.code, 'E_PARAM_UNREPAIRABLE')
  assert.equal(JSON.parse(JSON.stringify(hint)).code, 'E_PARAM_UNREPAIRABLE')
  assert.equal(SETUP_HINT_SCHEMA.type, 'object')
  assert.match(formatSetupHintText(hint), /E_PARAM_UNREPAIRABLE/)
})
