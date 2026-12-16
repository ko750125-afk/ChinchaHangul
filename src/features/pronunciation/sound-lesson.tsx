import type { Voice } from '../../shared/audio/use-voice'
import { labs } from '../step01-hangul/phonics'
import { SoundLab } from '../step01-hangul/sound-lab'
import { changes } from '../step02-pronunciation/changes'
import { ChangePractice } from '../step02-pronunciation/sound-changes'
import './phonics.css'

type Props={no:number;voice:Voice}

export function SoundLesson({no,voice}:Props){
  const lab=labs[no]
  return <section className="sound-lesson classroom">
    <article className="stage">
      <h2 className="practice-aim">{lab?.title??(no===18?'子音同化':changes[no].map(g=>g.name).join('・'))}</h2>
      {lab?<SoundLab no={no} voice={voice}/>:<ChangePractice no={no} voice={voice}/>}
    </article>
  </section>
}
