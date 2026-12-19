/**
 * v2.0 P0 safe-repair boundary & reasoning parameter mapping for `dsh-param-repair`:
 * - Hard security limits: `maxDepth: 64`, `maxInputBytes`, prototype pollution guard
 *   (`__proto__`, `constructor`, `prototype`).
 * - Reasoning/cache parameter mapping with explicit structured warning whenever
 *   `reasoning_effort` is stripped/downgraded by target model capabilities.
 * - Strict separation of Safe Repair vs Lossy Coercion: never coerces `id`, `path`,
 *   `amount`, BigInt (> MAX_SAFE_INTEGER), or leading-zero strings (e.g. `001234`),
 *   and always emits `{ repaired, repairOps }`.
 */

export const MAX_JSON_DEPTH = 64
export const DEFAULT_MAX_INPUT_BYTES = 512 * 1024

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype'])
const PROTECTED_STRING_FIELDS = /(?:^|_)(?:id|path|code|zip|postal|amount|price|balance|account|phone)(?:$|_)/iu
const LEADING_ZERO_NUMERIC_RE = /^0\d+$/u

/** Check input byte size and object nesting depth; strip prototype-pollution keys. */
export function sanitizeParsedObjectSafe(
  rawJson,
  options = {},
) {
  const maxBytes = options.maxInputBytes ?? DEFAULT_MAX_INPUT_BYTES
  const maxDepth = options.maxDepth ?? MAX_JSON_DEPTH
  if (Buffer.byteLength(rawJson, 'utf8') > maxBytes) {
    throw new Error(`dsh-param-repair: input exceeds maxInputBytes (${maxBytes})`)
  }
  const parsed = JSON.parse(rawJson)
  const repairOps = []

  function walk(node, depth) {
    if (depth > maxDepth) {
      throw new Error(`dsh-param-repair: JSON nesting exceeds maxDepth (${maxDepth})`)
    }
    if (node === null || typeof node !== 'object') return node
    if (Array.isArray(node)) return node.map(item => walk(item, depth + 1))
    const out = Object.create(null)
    for (const [k, v] of Object.entries(node)) {
      if (FORBIDDEN_KEYS.has(k)) {
        repairOps.push({ op: 'strip_proto_key', key: k })
        continue
      }
      out[k] = walk(v, depth + 1)
    }
    return out
  }

  const value = walk(parsed, 0)
  return { value, repaired: repairOps.length > 0, repairOps }
}

/**
 * Determine whether a string value may be safely coerced to a number.
 * Blocks coercion on protected fields (`id`, `path`, `amount`, `code`),
 * leading-zero strings (`001234`), and integers exceeding `Number.MAX_SAFE_INTEGER`.
 */
export function canSafelyCoerceToNumber(fieldName, rawValue) {
  if (typeof rawValue !== 'string') return false
  const trimmed = rawValue.trim()
  if (trimmed === '') return false
  if (PROTECTED_STRING_FIELDS.test(fieldName)) return false
  if (LEADING_ZERO_NUMERIC_RE.test(trimmed)) return false
  if (!/^-?\d+(?:\.\d+)?$/u.test(trimmed)) return false
  if (/^-?\d+$/u.test(trimmed)) {
    const big = BigInt(trimmed)
    if (big > BigInt(Number.MAX_SAFE_INTEGER) || big < BigInt(-Number.MAX_SAFE_INTEGER)) {
      return false
    }
  }
  return Number.isFinite(Number(trimmed))
}

/**
 * Map reasoning/completion parameters for a target provider capability profile,
 * emitting explicit warnings instead of silently dropping `reasoning_effort`.
 */
export function mapReasoningParamsWithWarnings(params, capabilities) {
  const mapped = { ...params }
  const warnings = []
  const repairOps = []
  if ('reasoning_effort' in mapped && capabilities?.supportsReasoningEffort === false) {
    delete mapped.reasoning_effort
    warnings.push(`reasoning_effort stripped: model ${capabilities.model ?? 'unknown'} does not support reasoning_effort`)
    repairOps.push({ op: 'strip_unsupported_param', key: 'reasoning_effort' })
  }
  if ('max_tokens' in mapped && capabilities?.preferMaxCompletionTokens === true && !('max_completion_tokens' in mapped)) {
    mapped.max_completion_tokens = mapped.max_tokens
    delete mapped.max_tokens
    repairOps.push({ op: 'rename_param', from: 'max_tokens', to: 'max_completion_tokens' })
  }
  return { params: mapped, repaired: repairOps.length > 0, repairOps, warnings }
}
