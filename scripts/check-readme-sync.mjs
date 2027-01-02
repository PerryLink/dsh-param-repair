// @ts-nocheck
// Multilingual README sync gate (v2.2, 11 languages): every README must carry
// the canonical 11-language switcher, the same number of `## ` sections, the
// install command, and the same core configuration keys (full 13 keys live in
// docs/configuration.md).
import { readFileSync, existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const FILES = [
  'README.md',
  'README-zh-TW.md',
  'README-en.md',
  'README-ja.md',
  'README-ko.md',
  'README-hi.md',
  'README-es.md',
  'README-pt.md',
  'README-fr.md',
  'README-de.md',
  'README-ru.md',
]
const SWITCHER = '[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)'
const REQUIRED_CONFIG_KEYS = [
  'enabled',
  'repair.enabled',
  'repair.toolNames',
  'repair.maxSteps',
  'diffMaxChars',
  'registerCommand',
  'registerTool',
]

const sectionCount = (/** @type {string} */ text) => (text.match(/^## /gmu) ?? []).length
const failures = []
const contents = FILES.map((file) => {
  const filePath = path.join(root, file)
  if (!existsSync(filePath)) {
    failures.push(`${file} is missing`)
    return ''
  }
  return readFileSync(filePath, 'utf8')
})
const [source] = contents
const expectedSections = sectionCount(source)

for (let i = 0; i < FILES.length; i++) {
  const text = contents[i]
  if (text === undefined || text === '') continue
  if (!text.includes(SWITCHER)) {
    failures.push(`${FILES[i]} is missing the canonical 11-language switcher`)
  }
  if (sectionCount(text) !== expectedSections) {
    failures.push(`${FILES[i]}: ${sectionCount(text)} '## ' sections, expected ${expectedSections}`)
  }
  if (!text.includes('dsh plugin --profile web add dsh-param-repair')) {
    failures.push(`${FILES[i]} is missing the install command`)
  }
  for (const key of REQUIRED_CONFIG_KEYS) {
    if (!text.includes(`\`${key}\``)) failures.push(`${FILES[i]} is missing the config key \`${key}\``)
  }
}
if (failures.length > 0) {
  console.error(failures.join('\n'))
  process.exit(1)
}
console.log(`readme-sync: all ${FILES.length} READMEs share ${expectedSections} sections, the install command, and ${REQUIRED_CONFIG_KEYS.length} core config keys`)
