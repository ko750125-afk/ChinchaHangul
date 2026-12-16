import { unitHeading } from '../../data/catalog'

export function UnitTitle({no}:{no:number}){
  const {title,detail,lang}=unitHeading(no)
  return <>{title}{detail && <span className="unit-detail" lang={lang}>{detail}</span>}</>
}
