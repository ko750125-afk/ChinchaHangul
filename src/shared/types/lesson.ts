// Each lesson is self-contained. Only complete spoken Korean is sent to audio.
export type Pair = [korean:string, japanese:string]
export type StudyLesson = {
  no: number
  goal: string
  note: string
  patterns: [form:string, meaning:string, hint:string][]
  examples: Pair[]
  words: Pair[]
  dialogue: [Pair, Pair]
  quiz: {
    question: string
    options: [string, string, string]
    correct: number // zero based
    why: string
  }
}
