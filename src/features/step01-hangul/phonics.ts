import { basics, consonants, compose, clipFor, isVowel, blocksFor } from '../../shared/hangul/puzzle.ts'

const yVowels='ㅑㅕㅛㅠ'
const aspirated='ㅋㅌㅍㅊ'
const tense='ㄲㄸㅃㅆㅉ'
const eVowels='ㅐㅔㅒㅖ'
const combined='ㅘㅙㅚㅝㅞㅟㅢ'
export const onsets=consonants+aspirated+tense
export const nuclei=basics+yVowels+eVowels+combined

// The fixed row is always about the current lesson. The other tray can
// include letters from later lessons so exploration is never locked.
export const labs:Record<number,{title:string;fixed:string;first:string;reverse?:string}>={
  1:{title:'ハングルのしくみ',fixed:'ㅏㅗ',first:'ㄱ',reverse:'ㄱㄴ'},
  2:{title:'基本母音 ①',fixed:basics,first:'ㄱ'},
  3:{title:'基本母音 ②',fixed:yVowels,first:'ㅇ'},
  4:{title:'基本子音 ①',fixed:'ㄱㄴㄷㄹㅁ',first:'ㅏ'},
  5:{title:'基本子音 ②',fixed:'ㅂㅅㅇㅈㅎ',first:'ㅏ'},
  6:{title:'子音と母音の組み合わせ',fixed:basics+yVowels,first:'ㄱ',reverse:consonants},
  7:{title:'激音',fixed:aspirated,first:'ㅏ'},
  8:{title:'濃音',fixed:tense,first:'ㅏ'},
  9:{title:'母音の組み合わせ ①',fixed:eVowels,first:'ㅇ'},
  10:{title:'母音の組み合わせ ②',fixed:combined,first:'ㅇ'}
}
export function syllableFor(fixed:string,other:string){
  return isVowel(fixed)?compose(other,fixed):compose(fixed,other)
}

export function sounding(c:string,v:string){
  // In a syllable with an audible onset, ㅢ is pronounced like ㅣ.
  return compose(c,c!=='ㅇ' && v==='ㅢ'?'ㅣ':v)
}

const series=['ㄱㅋㄲ','ㄷㅌㄸ','ㅂㅍㅃ','ㅈㅊㅉ','ㅅㅆ']
const onsetGroups=['ㄱㄴㄷ','ㄹㅁㅂ','ㅅㅇㅈ','ㅇㅈㅎ',...series]
const pairs=['ㅏㅓㅗ','ㅜㅡㅣ','ㅑㅕ','ㅛㅠ','ㅐㅔ','ㅒㅖ','ㅘㅝ','ㅙㅚㅞ','ㅟㅢ']
export function contrast(fixed:string,other:string){
  if(isVowel(fixed)){
    const group=onsetGroups.find(g=>g.includes(other))!
    return [...group].map(c=>compose(c,fixed))
  }
  if(!consonants.includes(fixed)){
    const group=series.find(g=>g.includes(fixed))!
    return [...group].map(c=>compose(c,other))
  }
  return [...pairs.find(g=>g.includes(other))!].map(v=>compose(fixed,v))
}
export function labKey(glyph:string){
  const [c,v]=blocksFor(glyph)[0].pieces
  return clipFor(sounding(c,v))
}
export function labClips(){
  const clips:Record<string,string>={}
  for(const c of onsets)for(const v of nuclei){
    const pronounced=sounding(c,v)
    if(consonants.includes(c) && (basics.includes(v)||v==='ㅢ' && c!=='ㅇ'))continue
    clips[clipFor(pronounced)]=pronounced
  }
  return clips
}
