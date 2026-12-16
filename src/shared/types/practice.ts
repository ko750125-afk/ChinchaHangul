import type { Letter } from '../hangul/handwriting.ts'
export type SpokenLine = [ko:string, ja:string, kana:string]

export type Item = {
  id: number
  ko: string
  ja: string
  parts: string[]
  answer: string
  tip: string
}
export type Lesson = {
  no: number
  prompt: string
  combine: string
  labels: string[]
  items: [Item,Item]
}

export type Dialogue = {
  letters: Letter[]
  first: Letter
  scene: string
  prompt: SpokenLine
  reply: SpokenLine
  highlight: string
}
