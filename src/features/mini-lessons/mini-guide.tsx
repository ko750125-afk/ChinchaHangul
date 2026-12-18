import { courseKey } from '../../shared/audio/course-key'
import { GuidePlayer } from '../../shared/lesson-engine/guide-player'
import type { GuideProps } from '../../shared/lesson-engine/lesson-guide'
import order from '../step03-basics/mini-lesson.json'
import polite from '../step04-verbs/mini-lesson.json'
import clock from '../step05-daily/mini-lesson.json'
import wish from '../step06-conversation/mini-lesson.json'
import { WordOrder } from './word-order'
import { Ending } from './ending'
import { TimeBoard } from './time-board'
import './mini-guide.css'

const guides=[
  {track:order,chapters:['三つのまとまり','日本語と韓国語','語順','「を」の位置','聞く準備']},
  {track:polite,chapters:['丁寧な形','語幹','母音に注目','語尾をつける','声に出そう']},
  {track:clock,chapters:['出発時刻','短い針','長い針','時刻の「に」','聞く準備']},
  {track:wish,chapters:['市場で','語幹','希望の表現','スペース','声に出そう']}
]

export function MiniGuide({no,...props}:GuideProps & {no:number}){
  const guide=guides.find(g=>g.track.no===no)
  if(!guide)return null
  const {track:{duration,starts,captions},chapters}=guide
  const koSentence=captions[captions.length-1]
  return <GuidePlayer {...props} source={'/guides/lesson-'+no+'.mp3'} duration={duration}
    koreanKey={courseKey(koSentence)} koreanLabel={koSentence}
    names={[...chapters,'韓国語の例文']} starts={starts} render={(ms,reduced)=>{
      const step=starts.findLastIndex(t=>t<=ms)
      const frame={ms,reduced,step}
      const ko=step===starts.length-1
      return {lang:ko?'ko':'ja',caption:captions[step],
        picture:<svg className="mini-board" viewBox="0 0 400 214" role="img" aria-label={captions[step]}>
          {no===22?<WordOrder {...frame}/>:no===44?<TimeBoard {...frame}/>:<Ending {...frame} wish={no===51}/>}
        </svg>}
    }}/>
}
