// A changed line gets a new URL. Identical lines across steps share one recording.
export function courseKey(text:string){
  let hash=2166136261
  for(const char of text)hash=Math.imul(hash^char.charCodeAt(0),16777619)
  return 'course/'+(hash>>>0).toString(36)
}
