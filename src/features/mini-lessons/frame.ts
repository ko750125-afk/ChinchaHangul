export type Frame={ms:number;step:number;reduced:boolean}
export function progress({ms,reduced}:Frame,start:number,duration=620){
  const u=Math.min(1,Math.max(0,(ms-start)/duration))
  return reduced?Number(u>=.5):u*u*(3-2*u)
}
export const green='#1a6551',orange='#aa4718',ink='#223b36',blue='#395b8b'
