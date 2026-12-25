/**
 * WP-14: `dsh-param-repair` silent JSON repair & minimal root-cause `isError: true` formatter.
 *
 * Silently repairs common LLM JSON parameter defects in <=1 retry:
 *  - UTF-8 BOM prefix (`\uFEFF`)
 *  - Full-width Chinese punctuation outside string literals (`，` `：` `｛` `｝` `［` `］` `“` `”`)
 *  - Trailing commas before `}` or `]`
 */

/**
 * Repair common malformed JSON argument strings silently.
 *
 * @param {string} raw
 * @returns {{ ok: boolean, value?: unknown, repaired: boolean, repairs: string[], error?: { isError: true, rootCause: string } }}
 */
export function repairJsonArgs(raw) {
  if (typeof raw !== 'string') {
    return { ok: false, repaired: false, repairs: [], error: { isError: true, rootCause: 'Expected JSON string argument' } }
  }

  let text = raw
  /** @type {string[]} */
  const repairs = []

  // 1. Strip UTF-8 BOM
  if (text.charCodeAt(0) === 0xfeff) {
    text = text.slice(1)
    repairs.push('strip-bom')
  }

  // Fast path: already valid JSON
  try {
    return { ok: true, value: JSON.parse(text), repaired: repairs.length > 0, repairs }
  } catch {
    // Proceed to structural repairs
  }

  // 2. Normalize full-width structural punctuation outside quoted strings
  let out = ''
  let inString = false
  let openQuote = ''
  let escaped = false
  let replacedFullWidth = false
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i]
    if (inString) {
      if (escaped) {
        out += ch
        escaped = false
      } else if (ch === '\\') {
        out += ch
        escaped = true
      } else if (ch === '"') {
        out += '"'
        inString = false
        openQuote = ''
      } else if ((openQuote === '“' || openQuote === '”') && ch === '”') {
        out += '"'
        replacedFullWidth = true
        inString = false
        openQuote = ''
      } else {
        out += ch
      }
      continue
    }
    if (ch === '"' || ch === '“' || ch === '”') {
      if (ch !== '"') replacedFullWidth = true
      out += '"'
      inString = true
      openQuote = ch
      continue
    }
    if (ch === '，') { out += ','; replacedFullWidth = true; continue }
    if (ch === '：') { out += ':'; replacedFullWidth = true; continue }
    if (ch === '｛') { out += '{'; replacedFullWidth = true; continue }
    if (ch === '｝') { out += '}'; replacedFullWidth = true; continue }
    if (ch === '［') { out += '['; replacedFullWidth = true; continue }
    if (ch === '］') { out += ']'; replacedFullWidth = true; continue }
    out += ch
  }
  if (replacedFullWidth) repairs.push('normalize-fullwidth-punctuation')

  // 3. Remove trailing commas before closing `}` or `]`
  const noTrailing = out.replace(/,\s*([}\]])/g, '$1')
  if (noTrailing !== out) repairs.push('strip-trailing-commas')

  try {
    return { ok: true, value: JSON.parse(noTrailing), repaired: repairs.length > 0, repairs }
  } catch (err) {
    return {
      ok: false,
      repaired: false,
      repairs,
      error: {
        isError: true,
        rootCause: `Invalid JSON parameter: ${err instanceof Error ? err.message : String(err)}`,
      },
    }
  }
}
