import { readdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

export async function readLessons(step) {
  const folders = readdirSync('src/features').filter(f => /^step0[1-6]-/.test(f) && (!step || Number(f[5]) === step))
  const lessons = []
  for (const dir of folders) {
    const folder = 'src/features/'+dir+'/lessons'
    for (const name of readdirSync(folder).filter(file=>/^lesson-\d\d\.ts$/.test(file))) {
      const {default:lesson} = await import(pathToFileURL(folder+'/'+name))
      if (lesson.no !== Number(name.slice(7,9)) || Math.ceil(lesson.no/10) !== Number(dir[5])) {
        throw Error('Wrong lesson number in '+folder+'/'+name)
      }
      lessons.push(lesson)
    }
  }
  return lessons.sort((a,b)=>a.no-b.no)
}
