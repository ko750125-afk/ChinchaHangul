export const levelGuides=[
  {no:1,topic:'「가」の作り方'},
  {no:17,topic:'音がつながるしくみ'},
  {no:22,topic:'パンを食べます'},
  {no:35,topic:'食べる → 食べます'},
  {no:44,topic:'2時20分の言い方'},
  {no:51,topic:'食べたいです'}
]

export function hasGuide(no:number){
  return Number.isInteger(no) && no>=1 && no<=60
}
