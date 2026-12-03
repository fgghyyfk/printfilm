import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const lintSrc = readFileSync(resolve(here, '../src/components/writing/deAiLint.ts'), 'utf8')

test('deAiLint source covers drama, short_video and en rules', () => {
  assert.match(lintSrc, /binary_contrast/)
  assert.match(lintSrc, /cliche_micro_expr/)
  assert.match(lintSrc, /cliche_atmosphere/)
  assert.match(lintSrc, /staged_sequence/)
  assert.match(lintSrc, /en_delve/)
  assert.match(lintSrc, /export function lintAiFlavorLocal/)
})

test('DeAiToolbar is mounted in all 4 core script/narration editors', () => {
  const files = [
    '../src/pages/drama/OutlineEpisodePanel.tsx',
    '../src/pages/drama/EpisodeEditPage.tsx',
    '../src/pages/studio/StoryboardPage.tsx',
    '../src/pages/studio/threejs/ThreejsSceneCard.tsx',
  ]
  for (const rel of files) {
    const content = readFileSync(resolve(here, rel), 'utf8')
    assert.match(content, /DeAiToolbar/, `expected DeAiToolbar in ${rel}`)
  }
})
