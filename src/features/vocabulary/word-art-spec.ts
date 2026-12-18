export type ArtSpec = {
  kind:
    | 'meat'
    | 'milk'
    | 'veggie'
    | 'fruit'
    | 'bread'
    | 'soup'
    | 'rice'
    | 'kimbap'
    | 'coffee'
    | 'ice'
    | 'bottle'
    | 'baby'
    | 'family'
    | 'pro'
    | 'tooth'
    | 'sleep'
    | 'health'
    | 'animal'
    | 'bird'
    | 'tree'
    | 'sea'
    | 'flower'
    | 'moon'
    | 'sun'
    | 'snow'
    | 'fire'
    | 'home'
    | 'chair'
    | 'building'
    | 'doorway'
    | 'restroom'
    | 'subway'
    | 'car'
    | 'plane'
    | 'bike'
    | 'direction'
    | 'pin'
    | 'money'
    | 'clothes'
    | 'book'
    | 'letter'
    | 'gift'
    | 'camera'
    | 'music'
    | 'phone'
    | 'ticket'
    | 'calendar'
    | 'clock'
    | 'number'
    | 'size'
    | 'heart'
    | 'chat'
  badge?: string
  bg: string
}

const PALETTE = {
  peach: '#fff1e6',
  mint: '#eaf6f0',
  sky: '#eaf3fb',
  butter: '#fff8df',
  lilac: '#f3effa',
  rose: '#fdeef1',
}

const NUMBER_MAP: Record<string, string> = {
  하나: '1',
  둘: '2',
  셋: '3',
  삼: '3',
  넷: '4',
  다섯: '5',
  여섯: '6',
  일곱: '7',
  여덟: '8',
  아홉: '9',
  열: '10',
  십이: '12',
  스물: '20',
  이십: '20',
  백: '100',
  천: '1000',
  만: '1万',
  '스무 살': '20歳',
  '서른 살': '30歳',
  살: '歳',
  나이: '年齢',
  연세: '年齢',
  번호: 'No.',
  '세 개': '3個',
  '두 번': '2×',
  '한 번도': '0×',
  전부: 'ALL',
  많이: '＋＋',
  더: '＋',
  덜: '－',
}

const CALENDAR_MAP: Record<string, string> = {
  월요일: '月',
  화요일: '火',
  수요일: '水',
  목요일: '木',
  금요일: '金',
  토요일: '土',
  일요일: '日',
  유월: '6月',
  시월: '10月',
  오늘: '今日',
  내일: '明日',
  어제: '昨日',
  하루: '1日',
  휴일: '休',
  설날: '正月',
  작년: '昨年',
  며칠: '？日',
  언제: '？',
  오늘부터: 'START',
  내일까지: 'END',
  '사흘 동안': '3日',
  예약: '予約',
  예약하다: '予約',
  약속: '約束',
  예정: '予定',
  미리: '事前',
  다음에: 'NEXT',
}

export function resolveWordArt(ko: string, ja: string): ArtSpec {
  if (ko in NUMBER_MAP) return { kind: 'number', badge: NUMBER_MAP[ko], bg: PALETTE.butter }
  if (ko in CALENDAR_MAP) return { kind: 'calendar', badge: CALENDAR_MAP[ko], bg: PALETTE.peach }

  // Food & Drink
  if (/고기|구이/.test(ko)) return { kind: 'meat', bg: PALETTE.peach }
  if (ko === '우유') return { kind: 'milk', bg: PALETTE.sky }
  if (/오이|무|파|두부|밭|풀/.test(ko)) return { kind: 'veggie', bg: PALETTE.mint }
  if (/자두|바나나|과일/.test(ko) || (ko === '배' && ja.includes('梨'))) return { kind: 'fruit', bg: PALETTE.butter }
  if (/빵|과자/.test(ko)) return { kind: 'bread', bg: PALETTE.butter }
  if (/김밥|요리|만들다/.test(ko)) return { kind: 'kimbap', bg: PALETTE.mint }
  if (/국|떡볶이|냉면|맵다|짜다/.test(ko)) return { kind: 'soup', bg: PALETTE.peach }
  if (/밥|점심|저녁|먹어요|드시다|맛있다/.test(ko)) return { kind: 'rice', bg: PALETTE.butter }
  if (ko === '얼음') return { kind: 'ice', bg: PALETTE.sky }
  if (/병/.test(ko) || ko === '술') return { kind: 'bottle', bg: PALETTE.mint }
  if (/커피|카페|차|녹차|마시다|한 잔/.test(ko)) return { kind: 'coffee', bg: PALETTE.peach }

  // People, Family & Body
  if (/아기|아이|얘|딸|동생/.test(ko)) return { kind: 'baby', bg: PALETTE.rose }
  if (/선생님|의사/.test(ko)) return { kind: 'pro', badge: ko === '의사' ? '＋' : 'A', bg: PALETTE.sky }
  if (/가족|아버지|어머니|오빠|언니|형|누나|친구|소라|누구|두 명/.test(ko) || ko === '저') {
    return { kind: 'family', bg: PALETTE.peach }
  }
  if (ko === '이' || ko === '이를 닦다') return { kind: 'tooth', bg: PALETTE.sky }
  if (/잠|자다|주무시다/.test(ko)) return { kind: 'sleep', bg: PALETTE.lilac }
  if (/코피|낫다|다리/.test(ko)) return { kind: 'health', bg: PALETTE.rose }

  // Animals & Nature
  if (/새/.test(ko)) return { kind: 'bird', bg: PALETTE.sky }
  if (/사자|닭|꼬리|뿔/.test(ko)) return { kind: 'animal', bg: PALETTE.butter }
  if (/바다|수영/.test(ko)) return { kind: 'sea', bg: PALETTE.sky }
  if (/꽃/.test(ko)) return { kind: 'flower', bg: PALETTE.rose }
  if (/산|공원|산책|나무/.test(ko)) return { kind: 'tree', bg: PALETTE.mint }
  if (/달|밤/.test(ko)) return { kind: 'moon', bg: PALETTE.lilac }
  if (/눈이 오다/.test(ko)) return { kind: 'snow', bg: PALETTE.sky }
  if (ko === '불' || ko === '빨갛다') return { kind: 'fire', bg: PALETTE.peach }
  if (/해돋이|아침|일어나다|날씨|덥다/.test(ko)) return { kind: 'sun', bg: PALETTE.butter }

  // Places, Home & Furniture
  if (ko === '화장실') return { kind: 'restroom', bg: PALETTE.sky }
  if (/입구|출구|들어가다|나오다|닫히다/.test(ko)) {
    return { kind: 'doorway', badge: ko === '출구' || ko === '나오다' ? 'OUT' : 'IN', bg: PALETTE.mint }
  }
  if (/가구|의자|앉/.test(ko)) return { kind: 'chair', bg: PALETTE.butter }
  if (/방|마루|부엌|창가|댁|살다|밖/.test(ko)) return { kind: 'home', bg: PALETTE.peach }
  if (/학교|대학|회사|도서관|시장|매표소|신림|종로|외국|일본|고향|굴|옷장/.test(ko)) {
    return { kind: 'building', bg: PALETTE.lilac }
  }

  // Transport & Directions
  if (/지하철|역/.test(ko)) return { kind: 'subway', bg: PALETTE.mint }
  if (/버스|택시|운전|타다|길이 막히다/.test(ko)) return { kind: 'car', bg: PALETTE.butter }
  if (/공항|출발|멀리/.test(ko)) return { kind: 'plane', bg: PALETTE.sky }
  if (/자전거|운동|걷다|걸어가다|밟다/.test(ko)) return { kind: 'bike', bg: PALETTE.mint }
  if (/왼쪽|오른쪽|위|앞|쭉|사거리|골목|맞은편|사이/.test(ko)) {
    const dir = ko === '왼쪽' ? '←' : ko === '오른쪽' ? '→' : ko === '위' || ko === '쭉' || ko === '앞' ? '↑' : '┼'
    return { kind: 'direction', badge: dir, bg: PALETTE.mint }
  }
  if (/어디|여기|거기|멀다|가깝다|이것|그것|저것/.test(ko)) return { kind: 'pin', bg: PALETTE.rose }

  // Shopping, Money, Clothes, Books & Media
  if (/카드|지갑|현금|값|얼마|원|비싸다|싸다|영수증|계산/.test(ko)) return { kind: 'money', bg: PALETTE.butter }
  if (/옷|모자|한복|웨딩드레스|입다|입어 보다|벗다|봉투|탈/.test(ko)) return { kind: 'clothes', bg: PALETTE.rose }
  if (/편지|쓰다/.test(ko)) return { kind: 'letter', bg: PALETTE.peach }
  if (/책|잡지|글|읽|공부|배우다|수업|입학|한 권/.test(ko)) return { kind: 'book', bg: PALETTE.sky }
  if (/선물|축하|생일|상|주다|드리다|받다|보내다/.test(ko)) return { kind: 'gift', bg: PALETTE.rose }
  if (/사진|보다/.test(ko)) return { kind: 'camera', bg: PALETTE.mint }
  if (/음악|라디오|듣다/.test(ko)) return { kind: 'music', bg: PALETTE.lilac }
  if (/전화|연락|부르다/.test(ko)) return { kind: 'phone', bg: PALETTE.sky }
  if (/표|예매|네 장/.test(ko)) return { kind: 'ticket', bg: PALETTE.butter }

  // Time & Size & Expressions
  if (/시간|몇 시|시 반|분|오전|오후|일찍|잠깐|천천히|기다리다|걸리다|늦다|바쁘다|아직|시작|끝나다|먼저/.test(ko)) {
    return { kind: 'clock', bg: PALETTE.butter }
  }
  if (/크다|작다|길다|넓다/.test(ko)) return { kind: 'size', badge: ko === '작다' ? 'S' : 'L', bg: PALETTE.sky }
  if (/좋|괜찮|으뜸|정말|축하|돕다|같이/.test(ko)) return { kind: 'heart', bg: PALETTE.rose }

  const chatBadge =
    ko === '네' || ko === '예'
      ? 'OK'
      : ko === '아니요' || ko === '싫어요'
        ? 'NO'
        : ko === '왜' || ko === '뭐' || ko === '모르다'
          ? '？'
          : '♪'
  return { kind: 'chat', badge: chatBadge, bg: PALETTE.mint }
}
