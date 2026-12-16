import { dialogue as dialogue1 } from '../features/step01-hangul/index.ts'
import { dialogue as dialogue2 } from '../features/step02-pronunciation/index.ts'
import { dialogue as dialogue3 } from '../features/step03-basics/index.ts'
import { dialogue as dialogue4 } from '../features/step04-verbs/index.ts'
import { dialogue as dialogue5 } from '../features/step05-daily/index.ts'
import { dialogue as dialogue6 } from '../features/step06-conversation/index.ts'
import type { Dialogue } from '../shared/types/practice.ts'
import { letters, letterId, spokenName } from '../shared/hangul/handwriting.ts'
export * from '../shared/hangul/handwriting.ts'

export const practice: Record<number,Dialogue> = {
  1: dialogue1,
  11: dialogue2,
  23: dialogue3,
  35: dialogue4,
  43: dialogue5,
  56: dialogue6
}

export const newClips:Record<string,string> = Object.fromEntries([
  ...letters.map(letter=>['letter-'+letterId(letter),spokenName(letter)]),
  ...Object.entries(practice).flatMap(([no,d])=>[
    ['prompt-'+no,d.prompt[0]],['reply-'+no,d.reply[0]]
  ])
])
