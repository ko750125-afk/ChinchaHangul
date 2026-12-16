// The game uses one slot for each initial, vowel and optional final.
// Composite vowels and final clusters are outside this beginner deck.
export const deck = [
  {id:'butterfly',ko:'나비',ja:'ちょうちょ'},
  {id:'tree',ko:'나무',ja:'木'},
  {id:'duck',ko:'오리',ja:'アヒル'},
  {id:'moon',ko:'달',ja:'月'},
  {id:'water',ko:'물',ja:'水'},
  {id:'bear',ko:'곰',ja:'クマ'},
  {id:'door',ko:'문',ja:'ドア'},
  {id:'bag',ko:'가방',ja:'かばん'},
] as const

export type Card = typeof deck[number]
export type Motif = Card['id']
export const lessonPuzzles:Partial<Record<number,readonly Card[]>>={
  1:deck.filter(c=>c.id==='tree'||c.id==='bag'),
  11:deck.filter(c=>c.id==='water'||c.id==='door'),
}
const initials='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'
const vowels='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'
const finals=' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'
export const consonants='ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅎ'
export const basics='ㅏㅓㅗㅜㅡㅣ'
export function compose(initial:string,vowel:string,final=' '){
  const l=initials.indexOf(initial), v=vowels.indexOf(vowel), t=finals.indexOf(final)
  if(l<0||v<0||t<0) throw new Error('Invalid jamo')
  return String.fromCharCode(0xac00+l*588+v*28+t)
}
export const isVowel=(glyph:string)=>vowels.includes(glyph)
export function blocksFor(word:string){
  let start=0
  return Array.from(word,glyph=>{
    const code=glyph.charCodeAt(0)-0xac00
    const vowel=vowels[Math.floor(code/28)%21]
    const pieces=[initials[Math.floor(code/588)],vowel]
    if(code%28) pieces.push(finals[code%28])
    const block={glyph,pieces,start,stacked:'ㅗㅛㅜㅠㅡ'.includes(vowel)}
    start+=pieces.length
    return block
  })
}

export function shuffledTiles(word:string){
  const tiles=blocksFor(word).flatMap(b=>b.pieces)
  // Keep two identical vowels as two separately draggable tiles.
  const extras=Array.from('ㄴㅗㅁㅏㄱㅜㄹㅣㅂㅇㄷ').filter(v=>!tiles.includes(v))
  while(tiles.length<6) tiles.push(...extras.splice(Math.floor(Math.random()*extras.length),1))
  for(let i=tiles.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[tiles[i],tiles[j]]=[tiles[j],tiles[i]]
  }
  return tiles
}

const names:Record<string,string>={
  'ㄱ':'기역','ㄴ':'니은','ㄷ':'디귿','ㄹ':'리을','ㅁ':'미음','ㅂ':'비읍','ㅇ':'이응',
  'ㅅ':'시옷','ㅈ':'지읒','ㅎ':'히읗','ㅏ':'아','ㅜ':'우','ㅗ':'오','ㅣ':'이','ㅓ':'어','ㅡ':'으'
}
// Reuse full vocabulary recordings. Pieces have shorter pauses so they
// can be played in quick succession without speaking over one another.
const existing:Record<string,string>={'가방':'word-1','나무':'word-2','물':'word-3','문':'word-4'}
export function clipFor(glyph:string){
  if(existing[glyph]) return existing[glyph]
  if(glyph.length>1) return 'puzzle-'+glyph.charCodeAt(0)
  return 'piece-'+glyph.charCodeAt(0)
}

export const puzzleClips:Record<string,string>={}
for(const card of deck){
  const blocks=blocksFor(card.ko)
  for(const text of [card.ko,...blocks.flatMap(b=>[b.glyph,...b.pieces])]){
    const key=clipFor(text)
    if(/^(piece|puzzle)-/.test(key))puzzleClips[key]=names[text]??text
  }
}

// Isolated syllables ending in ㅅ, ㅈ or ㅎ have the same final sound as ㄷ.
// Keep the original spelling on the board while sharing their recordings.
export function soundFor(glyph:string){
  // In free play a loose consonant models an onset with ㅡ (ㄱ → 그).
  // The quiz still uses clipFor() for letter names.
  if(glyph.length===1 && consonants.includes(glyph))return clipFor(compose(glyph,'ㅡ'))
  if(glyph.length===1 && glyph>='가' && glyph<='힣'){
    const [l,v,t]=blocksFor(glyph)[0].pieces
    if(t && 'ㅅㅈㅎ'.includes(t))return clipFor(compose(l,v,'ㄷ'))
  }
  return clipFor(glyph)
}
export function playgroundClips(){
  const clips:Record<string,string>={}
  function include(glyph:string){
    const key=clipFor(glyph)
    if(key.startsWith('piece-') && !puzzleClips[key]) clips[key]=names[glyph]??glyph
  }
  for(const part of consonants+basics) include(part)
  for(const l of consonants) for(const v of basics) for(const t of ' ㄱㄴㄷㄹㅁㅂㅇ') include(compose(l,v,t))
  return clips
}
