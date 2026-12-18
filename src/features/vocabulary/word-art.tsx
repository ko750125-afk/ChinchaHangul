import type { ReactNode } from 'react'
import { resolveWordArt, type ArtSpec } from './word-art-spec'

const STROKE = '#584134'

function Sparkles() {
  return (
    <g stroke="#e6a93d" strokeWidth="2.2" strokeLinecap="round" opacity=".8">
      <path d="M22 26h6m-3-3v6" />
      <path d="M94 24l3 3m0-3-3 3" />
    </g>
  )
}

function renderScene(spec: ArtSpec): ReactNode {
  const { kind, badge } = spec
  switch (kind) {
    case 'meat':
      return (
        <g>
          <ellipse cx="60" cy="78" rx="36" ry="12" fill="#fff" />
          <path d="M32 62c0-16 18-24 36-20 15 3 23 14 19 25-4 10-22 14-39 11-11-2-16-8-16-16Z" fill="#d96b43" />
          <ellipse cx="48" cy="58" rx="9" ry="6" fill="#ffd9c4" />
          <circle cx="48" cy="58" r="3" fill="#fff" />
          <path d="M64 49l5 12m9-9 4 11" stroke="#9e3e22" strokeWidth="2.5" />
        </g>
      )
    case 'milk':
      return (
        <g>
          <path d="M40 44l10-14h20l10 14v46H40Z" fill="#fff" />
          <path d="M40 44h40l-10-14H50Z" fill="#89c4eb" />
          <rect x="40" y="58" width="40" height="18" fill="#89c4eb" stroke="none" />
          <circle cx="60" cy="67" r="5" fill="#fff" stroke="none" />
        </g>
      )
    case 'veggie':
      return (
        <g>
          <path d="M54 36c-8-10-16-8-12 2m18-2c0-13 10-13 8 0m-4 0c8-9 15-4 8 4" fill="#6ebd78" />
          <path d="M43 44h34c4 18-4 46-17 48-13-2-21-30-17-48Z" fill="#fff" />
          <path d="M43 44h34c2 9 1 18-2 25H45c-3-7-4-16-2-25Z" fill="#8ad48e" stroke="none" />
          <path d="M45 44h30" />
        </g>
      )
    case 'fruit':
      return (
        <g>
          <path d="M60 34v-9m0 4c7-7 16-5 14 3-5 3-11 2-14-3Z" fill="#77bf75" />
          <circle cx="60" cy="64" r="26" fill="#ff8f6b" />
          <path d="M46 49c3-5 8-8 14-8" stroke="#ffd5c2" strokeWidth="4" fill="none" />
        </g>
      )
    case 'bread':
      return (
        <g>
          <path d="M27 72c0-20 14-32 33-32s33 12 33 32c0 9-7 14-18 14H45c-11 0-18-5-18-14Z" fill="#eba04c" />
          <path d="M34 69c2-14 12-22 26-22s24 8 26 22" fill="#ffd085" stroke="none" />
          <path d="M47 52l-3 11m16-13v12m13-10 3 11" stroke="#b96d25" />
        </g>
      )
    case 'kimbap':
      return (
        <g>
          <circle cx="48" cy="66" r="21" fill="#374740" />
          <circle cx="48" cy="66" r="16" fill="#fff" stroke="none" />
          <circle cx="44" cy="63" r="4.5" fill="#f27d59" stroke="none" />
          <circle cx="53" cy="63" r="4.5" fill="#ffd15c" stroke="none" />
          <circle cx="48" cy="71" r="4.5" fill="#6bbd79" stroke="none" />
          <circle cx="75" cy="56" r="18" fill="#374740" />
          <circle cx="75" cy="56" r="13.5" fill="#fff" stroke="none" />
          <circle cx="72" cy="54" r="4" fill="#f27d59" stroke="none" />
          <circle cx="79" cy="57" r="4" fill="#ffd15c" stroke="none" />
        </g>
      )
    case 'soup':
      return (
        <g>
          <path d="M48 34q-3-5 1-9m12 9q-3-5 1-9m12 9q-3-5 1-9" fill="none" stroke="#c97a4b" />
          <ellipse cx="60" cy="54" rx="31" ry="10" fill="#ff8357" />
          <path d="M29 54h62c-3 24-16 34-31 34S32 78 29 54Z" fill="#4f5d56" />
          <ellipse cx="60" cy="54" rx="27" ry="7" fill="#ff9e6d" stroke="none" />
        </g>
      )
    case 'rice':
      return (
        <g>
          <path d="M35 58c0-16 13-24 25-24s25 8 25 24Z" fill="#fff" />
          <path d="M30 58h60c-4 22-15 30-30 30S34 80 30 58Z" fill="#74b9d9" />
          <path d="M70 35l18-10m-14 16 18-10" stroke="#a86a3d" strokeWidth="3" />
        </g>
      )
    case 'ice':
      return (
        <g>
          <rect x="31" y="48" width="32" height="32" rx="7" fill="#bce8fa" />
          <rect x="57" y="38" width="32" height="32" rx="7" fill="#dff5ff" />
          <path d="M38 55h10m16-10h10" stroke="#fff" strokeWidth="3" />
        </g>
      )
    case 'bottle':
      return (
        <g>
          <rect x="52" y="25" width="16" height="9" rx="2" fill="#f08262" />
          <path d="M53 34h14l6 14v39a5 5 0 0 1-5 5H52a5 5 0 0 1-5-5V48Z" fill="#9cd8eb" />
          <rect x="47" y="56" width="26" height="17" fill="#fff" />
        </g>
      )
    case 'coffee':
      return (
        <g>
          <path d="M52 33q-3-6 2-10m12 10q-3-6 2-10" fill="none" stroke="#b57a50" />
          <path d="M79 52c12-2 13 17 0 17" fill="none" strokeWidth="4" />
          <path d="M36 45h44c0 27-9 39-22 39S36 72 36 45Z" fill="#77b9a4" />
          <ellipse cx="58" cy="45" rx="22" ry="6" fill="#9c5d34" />
          <ellipse cx="58" cy="86" rx="28" ry="5" fill="#fff" />
        </g>
      )
    case 'baby':
      return (
        <g>
          <path d="M60 32q-2-10 8-10m-8 10q-9-7-12 0" fill="none" stroke="#6bbd78" strokeWidth="3" />
          <circle cx="60" cy="62" r="26" fill="#ffe0c4" />
          <circle cx="51" cy="60" r="2.8" fill={STROKE} stroke="none" />
          <circle cx="69" cy="60" r="2.8" fill={STROKE} stroke="none" />
          <circle cx="44" cy="67" r="4.5" fill="#ff9e92" stroke="none" opacity=".7" />
          <circle cx="76" cy="67" r="4.5" fill="#ff9e92" stroke="none" opacity=".7" />
          <path d="M55 69q5 6 10 0" fill="none" />
        </g>
      )
    case 'pro':
      return (
        <g>
          <path d="M34 90c2-16 13-23 26-23s24 7 26 23Z" fill={badge === '＋' ? '#fff' : '#6ca9c9'} />
          <circle cx="60" cy="50" r="18" fill="#ffd9b8" />
          <path d="M42 46c2-14 34-14 36 0" fill="#524139" />
          <circle cx="54" cy="51" r="2.3" fill={STROKE} stroke="none" />
          <circle cx="66" cy="51" r="2.3" fill={STROKE} stroke="none" />
          {badge === '＋' && <path d="M60 73v10m-5-5h10" stroke="#e35f4f" strokeWidth="3.5" />}
        </g>
      )
    case 'family':
      return (
        <g>
          <path d="M26 88c2-14 10-20 20-20s18 6 20 20Z" fill="#77bca6" />
          <circle cx="46" cy="52" r="15" fill="#ffdcc0" />
          <path d="M56 88c2-13 9-18 19-18s17 5 19 18Z" fill="#f29274" />
          <circle cx="75" cy="55" r="13.5" fill="#ffdcc0" />
          <path d="M42 53h1m7 0h1m20 3h1m6 0h1" strokeWidth="3.5" />
        </g>
      )
    case 'tooth':
      return (
        <g>
          <path
            d="M40 46c0-11 10-16 20-12 10-4 20 1 20 12 0 11-4 17-5 29-1 8-7 9-10 1l-5-11-5 11c-3 8-9 7-10-1-1-12-5-18-5-29Z"
            fill="#fff"
          />
          <path d="M53 53q7 6 14 0" fill="none" />
        </g>
      )
    case 'sleep':
      return (
        <g>
          <rect x="28" y="48" width="64" height="36" rx="11" fill="#fff" />
          <path d="M36 66q8 6 16 0m16 0q8 6 16 0" fill="none" />
          <text x="76" y="40" fontSize="16" fontWeight="900" fill="#6f5ba6" stroke="none">
            Zzz
          </text>
        </g>
      )
    case 'health':
      return (
        <g>
          <rect x="30" y="46" width="60" height="28" rx="12" fill="#ffbfa8" transform="rotate(-18 60 60)" />
          <rect x="49" y="46" width="22" height="28" rx="4" fill="#fff" transform="rotate(-18 60 60)" />
          <path d="M60 55v10m-5-5h10" stroke="#e85f51" strokeWidth="3" />
        </g>
      )
    case 'bird':
      return (
        <g>
          <path d="M36 66c0-18 15-28 31-25 13 2 20 13 18 26-2 12-15 18-33 17-10-1-16-8-16-18Z" fill="#77bee6" />
          <path d="M85 57l11 4-11 5Z" fill="#ffa847" />
          <circle cx="72" cy="54" r="3" fill={STROKE} stroke="none" />
          <path d="M48 63q11-7 19 4-8 11-19-4Z" fill="#b7e3fa" />
        </g>
      )
    case 'animal':
      return (
        <g>
          <circle cx="60" cy="62" r="28" fill="#f3a64b" />
          <circle cx="60" cy="64" r="20" fill="#ffd98e" />
          <circle cx="53" cy="60" r="2.6" fill={STROKE} stroke="none" />
          <circle cx="67" cy="60" r="2.6" fill={STROKE} stroke="none" />
          <ellipse cx="60" cy="67" rx="4.5" ry="3" fill="#6b442b" stroke="none" />
        </g>
      )
    case 'sea':
      return (
        <g>
          <circle cx="78" cy="38" r="10" fill="#ffd15c" />
          <path d="M22 66q10-10 20 0t20 0 20 0 16 0v22H22Z" fill="#63b6e3" />
          <path d="M26 78q10-8 20 0t20 0 20 0" fill="none" stroke="#fff" strokeWidth="3" />
        </g>
      )
    case 'flower':
      return (
        <g>
          <path d="M60 66v24m0-10q12-8 16-2" fill="none" stroke="#5da86b" strokeWidth="3.5" />
          {[0, 72, 144, 216, 288].map(deg => (
            <circle
              key={deg}
              cx="60"
              cy="40"
              r="11"
              fill="#ff98a6"
              transform={`rotate(${deg} 60 54)`}
            />
          ))}
          <circle cx="60" cy="54" r="9" fill="#ffd659" />
        </g>
      )
    case 'tree':
      return (
        <g>
          <rect x="54" y="66" width="12" height="24" rx="3" fill="#b87b4b" />
          <circle cx="60" cy="49" r="23" fill="#77c482" />
          <circle cx="46" cy="56" r="15" fill="#77c482" stroke="none" />
          <circle cx="74" cy="56" r="15" fill="#77c482" stroke="none" />
          <circle cx="60" cy="49" r="23" fill="none" />
        </g>
      )
    case 'moon':
      return (
        <g>
          <path
            d="M70 30c-22-3-36 22-24 42 11 18 37 17 44-2-14 5-28-4-29-19-1-9 3-16 9-21Z"
            fill="#ffd25a"
          />
          <circle cx="82" cy="42" r="3.5" fill="#ffe694" stroke="none" />
        </g>
      )
    case 'snow':
      return (
        <g>
          <path d="M36 62c-9 0-12-12-3-15 3-11 19-14 25-5 11-5 23 4 20 15 6 3 3 11-5 11H36Z" fill="#fff" />
          <circle cx="45" cy="78" r="3" fill="#7cbce3" stroke="none" />
          <circle cx="60" cy="83" r="3" fill="#7cbce3" stroke="none" />
          <circle cx="75" cy="78" r="3" fill="#7cbce3" stroke="none" />
        </g>
      )
    case 'fire':
      return (
        <g>
          <path d="M60 26c14 16 22 28 18 44-3 12-14 18-24 16-12-2-18-14-14-27 3-9 12-18 20-33Z" fill="#ff794d" />
          <path d="M59 50c7 8 11 15 8 24-2 6-7 9-12 8-6-1-9-7-6-14 2-5 6-10 10-18Z" fill="#ffd45e" stroke="none" />
        </g>
      )
    case 'sun':
      return (
        <g>
          <circle cx="60" cy="60" r="18" fill="#ffbe42" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map(deg => (
            <path key={deg} d="M60 31v-7" stroke="#f09826" strokeWidth="3.5" transform={`rotate(${deg} 60 60)`} />
          ))}
        </g>
      )
    case 'restroom':
      return (
        <g>
          <rect x="28" y="30" width="64" height="60" rx="12" fill="#fff" />
          <path d="M60 38v44" stroke="#d5ddd8" />
          <circle cx="45" cy="47" r="5" fill="#5aa4d6" stroke="none" />
          <path d="M38 74l4-17h6l4 17Z" fill="#5aa4d6" stroke="none" />
          <circle cx="75" cy="47" r="5" fill="#eb7a70" stroke="none" />
          <path d="M67 74l5-17h6l5 17Z" fill="#eb7a70" stroke="none" />
        </g>
      )
    case 'doorway':
      return (
        <g>
          <rect x="37" y="28" width="46" height="62" rx="6" fill="#79bfa9" />
          <circle cx="74" cy="60" r="3" fill="#ffd463" />
          <rect x="44" y="36" width="32" height="16" rx="4" fill="#fff" />
          <text x="60" y="48" textAnchor="middle" fontSize="11" fontWeight="900" fill="#29594b" stroke="none">
            {badge}
          </text>
        </g>
      )
    case 'chair':
      return (
        <g>
          <rect x="40" y="30" width="40" height="26" rx="6" fill="#e8a75d" />
          <rect x="35" y="58" width="50" height="11" rx="4" fill="#f4c27f" />
          <path d="M42 69v20m36-20v20" strokeWidth="4" />
        </g>
      )
    case 'home':
      return (
        <g>
          <path d="M32 56L60 31l28 25v32H32Z" fill="#fff7e5" />
          <path d="M26 58L60 28l34 30" fill="none" stroke="#e67357" strokeWidth="6" />
          <rect x="52" y="64" width="16" height="24" rx="3" fill="#77b8a2" />
        </g>
      )
    case 'building':
      return (
        <g>
          <rect x="34" y="30" width="52" height="60" rx="6" fill="#fff" />
          <rect x="34" y="30" width="52" height="13" rx="4" fill="#8b7ec4" />
          {[44, 60, 76].map(x =>
            [52, 66].map(y => (
              <rect key={`${x}-${y}`} x={x - 5} y={y - 4} width="10" height="9" rx="2" fill="#bfe2f5" stroke="none" />
            ))
          )}
          <rect x="53" y="75" width="14" height="15" fill="#8b7ec4" stroke="none" />
        </g>
      )
    case 'subway':
      return (
        <g>
          <rect x="35" y="28" width="50" height="54" rx="12" fill="#63b89c" />
          <rect x="42" y="36" width="36" height="20" rx="5" fill="#e9f8ff" />
          <circle cx="47" cy="69" r="4" fill="#ffd966" stroke="none" />
          <circle cx="73" cy="69" r="4" fill="#ffd966" stroke="none" />
          <path d="M42 89l6-7m30 7-6-7" strokeWidth="3.5" />
        </g>
      )
    case 'car':
      return (
        <g>
          <path d="M34 60l8-17h36l8 17h6v18H28V60Z" fill="#ffca52" />
          <path d="M44 47h32l5 12H39Z" fill="#dff3fc" />
          <circle cx="43" cy="79" r="7" fill="#4f5954" />
          <circle cx="77" cy="79" r="7" fill="#4f5954" />
        </g>
      )
    case 'plane':
      return (
        <g>
          <path d="M28 67l60-24-12 37-16-10-11 9v-13Z" fill="#fff" />
          <path d="M51 67l37-24-28 33" fill="#87c5eb" stroke="none" />
        </g>
      )
    case 'bike':
      return (
        <g>
          <circle cx="40" cy="72" r="13" fill="#fff" />
          <circle cx="80" cy="72" r="13" fill="#fff" />
          <path d="M40 72l16-22h18L60 72H40m34-22 6 22M52 44h10" fill="none" stroke="#e06e50" strokeWidth="3.2" />
        </g>
      )
    case 'direction':
      return (
        <g>
          <circle cx="60" cy="60" r="28" fill="#52a88c" />
          <text x="60" y="70" textAnchor="middle" fontSize="30" fontWeight="900" fill="#fff" stroke="none">
            {badge}
          </text>
        </g>
      )
    case 'pin':
      return (
        <g>
          <ellipse cx="60" cy="86" rx="18" ry="5" fill="#d9c6c9" stroke="none" />
          <path d="M60 85c-15-18-22-29-22-41a22 22 0 1 1 44 0c0 12-7 23-22 41Z" fill="#f06d5b" />
          <circle cx="60" cy="44" r="8" fill="#fff" />
        </g>
      )
    case 'money':
      return (
        <g>
          <rect x="27" y="40" width="66" height="42" rx="8" fill="#fff" />
          <rect x="27" y="48" width="66" height="9" fill="#63b095" stroke="none" />
          <rect x="35" y="64" width="13" height="9" rx="2" fill="#ffd25e" />
          <circle cx="77" cy="68" r="11" fill="#ffd25e" />
          <text x="77" y="72" textAnchor="middle" fontSize="12" fontWeight="900" fill="#6e491a" stroke="none">
            ₩
          </text>
        </g>
      )
    case 'clothes':
      return (
        <g>
          <path d="M44 34l16 8 16-8 14 12-8 12-8-5v33H46V53l-8 5-8-12Z" fill="#ff9ca8" />
          <path d="M52 38l8 12 8-12" fill="none" stroke="#fff" strokeWidth="2.5" />
        </g>
      )
    case 'letter':
      return (
        <g>
          <rect x="28" y="40" width="64" height="42" rx="6" fill="#fff" />
          <path d="M29 42l31 23 31-23" fill="none" />
          <circle cx="60" cy="63" r="6" fill="#f2796b" stroke="none" />
        </g>
      )
    case 'book':
      return (
        <g>
          <path d="M28 38q16-5 32 4 16-9 32-4v44q-16-5-32 4-16-9-32-4Z" fill="#fff" />
          <path d="M60 42v44" />
          <path d="M36 51h16m-16 9h16m16-9h16m-16 9h16" stroke="#7fb7d9" />
        </g>
      )
    case 'gift':
      return (
        <g>
          <rect x="33" y="48" width="54" height="38" rx="5" fill="#ffd464" />
          <rect x="30" y="40" width="60" height="12" rx="4" fill="#f07865" />
          <rect x="55" y="40" width="10" height="46" fill="#f07865" />
          <path d="M60 40c-12-13-22-2-8 0m8 0c12-13 22-2 8 0" fill="none" stroke="#f07865" strokeWidth="3.5" />
        </g>
      )
    case 'camera':
      return (
        <g>
          <path d="M46 40l4-7h20l4 7" fill="#ffd15c" />
          <rect x="28" y="40" width="64" height="44" rx="9" fill="#70bba6" />
          <circle cx="60" cy="62" r="14" fill="#fff" />
          <circle cx="60" cy="62" r="8" fill="#5da0c9" stroke="none" />
        </g>
      )
    case 'music':
      return (
        <g>
          <path d="M50 72V38l28-6v34" fill="none" strokeWidth="3.5" />
          <circle cx="44" cy="73" r="8" fill="#8b74c7" />
          <circle cx="72" cy="67" r="8" fill="#8b74c7" />
        </g>
      )
    case 'phone':
      return (
        <g>
          <rect x="42" y="27" width="36" height="66" rx="8" fill="#fff" />
          <rect x="46" y="34" width="28" height="46" rx="3" fill="#bfe4f7" stroke="none" />
          <circle cx="60" cy="86" r="2.5" fill={STROKE} stroke="none" />
        </g>
      )
    case 'ticket':
      return (
        <g>
          <path d="M26 44h68v11a6 6 0 0 0 0 10v11H26V65a6 6 0 0 0 0-10Z" fill="#ffd66b" />
          <path d="M46 45v30" strokeDasharray="4 4" />
          <path d="M66 56l4 8 8-12" fill="none" stroke="#c95b3c" strokeWidth="3" />
        </g>
      )
    case 'calendar':
      return (
        <g>
          <rect x="30" y="32" width="60" height="56" rx="8" fill="#fff" />
          <path d="M30 46v-7a7 7 0 0 1 7-7h46a7 7 0 0 1 7 7v7Z" fill="#ef755f" />
          <path d="M44 26v10m32-10v10" strokeWidth="3.5" />
          <text
            x="60"
            y="73"
            textAnchor="middle"
            fontSize={(badge?.length ?? 1) > 2 ? '15' : '22'}
            fontWeight="900"
            fill="#2b574a"
            stroke="none"
          >
            {badge}
          </text>
        </g>
      )
    case 'clock':
      return (
        <g>
          <circle cx="60" cy="61" r="26" fill="#fff" />
          <path d="M36 37l8-6m40 6-8-6" stroke="#f09b36" strokeWidth="4" />
          <path d="M60 61V45m0 16 12 8" stroke="#e06748" strokeWidth="3.5" />
          <circle cx="60" cy="61" r="3" fill={STROKE} stroke="none" />
        </g>
      )
    case 'number':
      return (
        <g>
          <rect x="30" y="30" width="60" height="60" rx="15" fill="#fff" />
          <rect x="35" y="35" width="50" height="50" rx="11" fill="#ffe49c" stroke="none" />
          <text
            x="60"
            y="68"
            textAnchor="middle"
            fontSize={(badge?.length ?? 1) > 3 ? '17' : '24'}
            fontWeight="900"
            fill="#6b421b"
            stroke="none"
          >
            {badge}
          </text>
        </g>
      )
    case 'size':
      return (
        <g>
          <rect x="30" y="48" width="24" height="24" rx="5" fill={badge === 'S' ? '#ff9f68' : '#fff'} />
          <rect x="58" y="34" width="36" height="38" rx="7" fill={badge === 'L' ? '#63b497' : '#fff'} />
        </g>
      )
    case 'heart':
      return (
        <g>
          <path
            d="M60 83C38 69 29 56 32 44c2-9 12-14 20-10 4 2 6 5 8 8 2-3 4-6 8-8 8-4 18 1 20 10 3 12-6 25-28 39Z"
            fill="#ff7e8a"
          />
          <path d="M41 44c2-4 5-5 9-4" stroke="#fff" strokeWidth="3" fill="none" />
        </g>
      )
    case 'chat':
      return (
        <g>
          <path
            d="M30 56c0-14 13-24 30-24s30 10 30 24-13 24-30 24c-5 0-10-1-14-3l-12 5 3-11c-4-4-7-9-7-15Z"
            fill="#fff"
          />
          <text x="60" y="63" textAnchor="middle" fontSize="20" fontWeight="900" fill="#286655" stroke="none">
            {badge}
          </text>
        </g>
      )
  }
}

export function WordArt({
  ko,
  ja,
  size = 120,
  className = '',
}: {
  ko: string
  ja: string
  size?: number
  className?: string
}) {
  const spec = resolveWordArt(ko, ja)
  return (
    <svg
      className={className ? `word-art ${className}` : 'word-art'}
      width={size}
      height={size}
      viewBox="0 0 120 120"
      aria-hidden="true"
      stroke={STROKE}
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="8" y="8" width="104" height="104" rx="28" fill={spec.bg} stroke="none" />
      <Sparkles />
      {renderScene(spec)}
    </svg>
  )
}
