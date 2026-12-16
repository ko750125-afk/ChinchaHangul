import { sample as sample1 } from '../features/step01-hangul/index.ts'
import { sample as sample2 } from '../features/step02-pronunciation/index.ts'
import { sample as sample3 } from '../features/step03-basics/index.ts'
import { sample as sample4 } from '../features/step04-verbs/index.ts'
import { sample as sample5 } from '../features/step05-daily/index.ts'
import { sample as sample6 } from '../features/step06-conversation/index.ts'
import type { Item,Lesson } from '../shared/types/practice.ts'
export type { Item,Lesson } from '../shared/types/practice.ts'

export const samples: Lesson[] = [sample1, sample2, sample3, sample4, sample5, sample6]
export const words = samples.flatMap(course => course.items)
export const picture = (item:Item) => '/art/item-' + item.id + '.webp'
export const clips = Object.fromEntries(words.flatMap(item => [
  ['word-' + item.id, item.ko], ['example-' + item.id, item.answer]
]))
