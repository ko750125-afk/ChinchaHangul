import { course as course1 } from '../features/step01-hangul/index.ts'
import { course as course2 } from '../features/step02-pronunciation/index.ts'
import { course as course3 } from '../features/step03-basics/index.ts'
import { course as course4 } from '../features/step04-verbs/index.ts'
import { course as course5 } from '../features/step05-daily/index.ts'
import { course as course6 } from '../features/step06-conversation/index.ts'

export const courses = [course1, course2, course3, course4, course5, course6]

export const extra = [
  {name:'絵で覚える単語', topics:'人と家族|からだと健康|食べ物と飲み物|果物と野菜|家と家具|生活用品|衣服とファッション|乗り物|場所と施設|時間と日付|職業と会社|学校と勉強|趣味と運動|動物と植物|天気と季節|色と形|感情と性格|基本動詞|基本形容詞|副詞と接続詞'.split('|')},
  {name:'場面別の会話', topics:'初対面|空港での入国|両替|ホテルのチェックイン|地下鉄とバス|カフェ|レストラン|焼肉店|買い物と支払い|コスメ選び|道を聞く|タクシー|コンビニ|美容院|病院と薬局|友達との約束|電話とメッセージ|K-POPのライブ|紛失と緊急時|空港での出国'.split('|')},
  {name:'日本語と韓国語', topics:'共通の漢字語|漢字の音の対応|同じ漢字で違う意味|助詞の違い|敬語の違い|間違えやすい発音|つまずきやすい文法|直訳に注意する表現|省略と縮約|自然な話し言葉'.split('|')}
]

export function unitTitle(number: number) {
  return courses[Math.floor((number-1)/10)].units[(number-1)%10]
}
export const digits = (n:number) => String(n).padStart(2,'0')

// Separate the subject from its practice letters or parenthetical examples.
export function unitHeading(no:number){
  const full=unitTitle(no)
  const letters=/^(.+?) ([ㄱ-ㅎㅏ-ㅣ](?:・[ㄱ-ㅎㅏ-ㅣ])+)$/.exec(full)
  if(letters)return {title:letters[1],detail:letters[2],lang:'ko'}
  const examples=/^(.+?)（([^（）]+)）$/.exec(full)
  return examples?{title:examples[1],detail:examples[2],lang:'ja'}:{title:full}
}
