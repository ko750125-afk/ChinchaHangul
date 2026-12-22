import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { courseLines } from './course-lines.mjs'

// Verifies lesson Korean lines <-> lesson-voices.json <-> public/voice mp3 files.
const step = Number(process.argv[2] ?? 0)
const voices = JSON.parse(readFileSync('scripts/lesson-voices.json', 'utf8'))
const clips = await courseLines(step)
const owner = new Map()
for (const [ko, rec] of Object.entries(voices)) for (const key of rec.keys) owner.set(key, [ko, rec.sha256])
const errors = []
for (const [key, ko] of clips) {
  const file = 'public/voice/' + key + '.mp3'
  if (!existsSync(file)) { errors.push('missing audio ' + key + ' ' + ko); continue }
  const rec = owner.get(key)
  if (!rec) { errors.push('not in lesson-voices.json ' + key + ' ' + ko); continue }
  if (rec[0] !== ko) errors.push('text changed ' + key + ' json="' + rec[0] + '" lesson="' + ko + '"')
  if (createHash('sha256').update(readFileSync(file)).digest('hex') !== rec[1]) errors.push('sha256 mismatch ' + key + ' ' + ko)
}
assert.equal(errors.length, 0, errors.slice(0, 30).join('\n'))
console.log(clips.size, 'clips match lesson-voices.json and audio files')
