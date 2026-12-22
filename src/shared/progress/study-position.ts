export const stages=['ポイント','例文と単語','会話','確認問題']
export const pages=['','/words','/dialogue','/check']
const key='chincha:study:v1:resume'

export function rememberStudy(no:number,step:number){
  try{localStorage.setItem(key,JSON.stringify({no,step}))}catch{/* private storage */}
}

export function clearStudyPosition(){
  try{localStorage.removeItem(key)}catch{/* private storage */}
}

export function readRawResume(): unknown {
  try{return JSON.parse(localStorage.getItem(key)??'null')}catch{return null}
}

export function resumeStudy(finished:number[]){
  try{
    const {no,step}=JSON.parse(localStorage.getItem(key)??'null')??{}
    if(Number.isInteger(no)&&no>=1&&no<=60&&!finished.includes(no)&&Number.isInteger(step)&&stages[step]){
      return {no:Number(no),step:Number(step),name:stages[step],url:'#lesson/'+no+pages[step]}
    }
  }catch{/* The course still opens without local storage. */}
}

export function nextRecommendedLesson(finished: readonly number[], totalLessons = 60): number | undefined {
  if (finished.length >= totalLessons) return undefined
  const doneSet = new Set(finished)
  // Continue forward from the highest completed lesson first (e.g., after placement jump to Lesson 31 -> Lesson 32)
  const highestDone = finished.reduce((max, n) => (n > max && n <= totalLessons ? n : max), 0)
  for (let no = highestDone + 1; no <= totalLessons; no++) {
    if (!doneSet.has(no)) return no
  }
  for (let no = 1; no <= totalLessons; no++) {
    if (!doneSet.has(no)) return no
  }
  return undefined
}
