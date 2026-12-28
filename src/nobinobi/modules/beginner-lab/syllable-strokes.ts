import { strokes, type Letter } from '../../../shared/hangul/handwriting'
import { blocksFor } from '../../../shared/hangul/puzzle'

interface Box {
  x0: number
  y0: number
  x1: number
  y1: number
}

const RIGHT_VOWELS = new Set(['ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅣ'])
const BOTTOM_VOWELS = new Set(['ㅗ', 'ㅛ', 'ㅜ', 'ㅠ', 'ㅡ'])

const CLUSTER_FINALS: Record<string, [Letter, Letter]> = {
  ㄳ: ['ㄱ', 'ㅅ'],
  ㄵ: ['ㄴ', 'ㅈ'],
  ㄶ: ['ㄴ', 'ㅎ'],
  ㄺ: ['ㄹ', 'ㄱ'],
  ㄻ: ['ㄹ', 'ㅁ'],
  ㄼ: ['ㄹ', 'ㅂ'],
  ㄽ: ['ㄹ', 'ㅅ'],
  ㄾ: ['ㄹ', 'ㅌ'],
  ㄿ: ['ㄹ', 'ㅍ'],
  ㅀ: ['ㄹ', 'ㅎ'],
  ㅄ: ['ㅂ', 'ㅅ'],
}

function parseCoords(paths: readonly string[]): { minX: number; minY: number; maxX: number; maxY: number } {
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  const re = /(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g
  for (const d of paths) {
    let m: RegExpExecArray | null
    while ((m = re.exec(d)) !== null) {
      const x = Number(m[1])
      const y = Number(m[2])
      if (x < minX) minX = x
      if (x > maxX) maxX = x
      if (y < minY) minY = y
      if (y > maxY) maxY = y
    }
  }
  if (!Number.isFinite(minX)) {
    return { minX: 25, minY: 25, maxX: 175, maxY: 175 }
  }
  return { minX, minY, maxX, maxY }
}

function transformPaths(paths: readonly string[], target: Box): string[] {
  const { minX, minY, maxX, maxY } = parseCoords(paths)
  const srcW = maxX - minX
  const srcH = maxY - minY
  const dstW = target.x1 - target.x0
  const dstH = target.y1 - target.y0

  return paths.map((d) =>
    d.replace(/(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g, (_, sx, sy) => {
      const x = Number(sx)
      const y = Number(sy)
      const nx =
        srcW < 10
          ? (target.x0 + target.x1) / 2 + (x - (minX + maxX) / 2) * 0.5
          : target.x0 + ((x - minX) / srcW) * dstW
      const ny =
        srcH < 10
          ? (target.y0 + target.y1) / 2 + (y - (minY + maxY) / 2) * 0.5
          : target.y0 + ((y - minY) / srcH) * dstH
      return `${Math.round(nx * 10) / 10} ${Math.round(ny * 10) / 10}`
    })
  )
}

function getJamoStrokes(jamo: string): readonly string[] {
  return (strokes as Record<string, readonly string[]>)[jamo] ?? []
}

/**
 * Returns 200x200 manuscript-grid SVG stroke paths in authentic Korean stroke order
 * for ANY single Hangul jamo OR composed Hangul syllable block (가~힣).
 */
export function getGlyphStrokes(glyph: string): readonly string[] {
  const direct = (strokes as Record<string, readonly string[]>)[glyph]
  if (direct && direct.length > 0) {
    return direct
  }

  const ch = glyph[0]
  if (!ch || ch < '가' || ch > '힣') {
    return direct ?? []
  }

  const block = blocksFor(ch)[0]
  const [initial, vowel, finalJamo] = block.pieces
  const initPaths = getJamoStrokes(initial)
  const vowelPaths = getJamoStrokes(vowel)

  const isRight = RIGHT_VOWELS.has(vowel)
  const isBottom = BOTTOM_VOWELS.has(vowel)

  if (!finalJamo) {
    if (isRight) {
      return [
        ...transformPaths(initPaths, { x0: 26, y0: 46, x1: 94, y1: 148 }),
        ...transformPaths(vowelPaths, { x0: 112, y0: 28, x1: 174, y1: 172 }),
      ]
    }
    if (isBottom) {
      return [
        ...transformPaths(initPaths, { x0: 50, y0: 26, x1: 150, y1: 94 }),
        ...transformPaths(vowelPaths, { x0: 24, y0: 112, x1: 176, y1: 170 }),
      ]
    }
    // Mixed/wrap vowel (ㅘ, ㅝ, ㅚ, ㅟ, ㅢ, etc.)
    return [
      ...transformPaths(initPaths, { x0: 32, y0: 26, x1: 98, y1: 88 }),
      ...transformPaths(vowelPaths, { x0: 24, y0: 66, x1: 176, y1: 172 }),
    ]
  }

  // With final batchim (single or double cluster)
  const cluster = CLUSTER_FINALS[finalJamo]
  const batchimStrokes = cluster
    ? [
        ...transformPaths(getJamoStrokes(cluster[0]), { x0: 34, y0: 126, x1: 92, y1: 174 }),
        ...transformPaths(getJamoStrokes(cluster[1]), { x0: 108, y0: 126, x1: 168, y1: 174 }),
      ]
    : transformPaths(getJamoStrokes(finalJamo), { x0: 48, y0: 126, x1: 154, y1: 174 })

  if (isRight) {
    return [
      ...transformPaths(initPaths, { x0: 28, y0: 28, x1: 92, y1: 104 }),
      ...transformPaths(vowelPaths, { x0: 110, y0: 24, x1: 172, y1: 112 }),
      ...batchimStrokes,
    ]
  }
  if (isBottom) {
    return [
      ...transformPaths(initPaths, { x0: 52, y0: 20, x1: 148, y1: 66 }),
      ...transformPaths(vowelPaths, { x0: 26, y0: 78, x1: 174, y1: 112 }),
      ...batchimStrokes,
    ]
  }
  return [
    ...transformPaths(initPaths, { x0: 34, y0: 20, x1: 98, y1: 68 }),
    ...transformPaths(vowelPaths, { x0: 26, y0: 50, x1: 174, y1: 114 }),
    ...batchimStrokes,
  ]
}
