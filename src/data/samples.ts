export type Item = {
  id: number
  ko: string
  ja: string
  parts: string[]
  answer: string
  tip: string
}
export type Lesson = {
  no: number
  prompt: string
  combine: string
  labels: string[]
  items: [Item,Item]
}
export const samples: Lesson[] = [
  {no:1, prompt:'子音と母音を合わせよう', combine:'聞こえた文字を作ろう', labels:['子音','母音'],
   items:[
    {id:1,ko:'가방',ja:'かばん',parts:['ㄱ','ㅏ'],answer:'가',tip:'左に子音 ㄱ、右に母音 ㅏ。「가」は「カ」に近い音です。'},
    {id:2,ko:'나무',ja:'木',parts:['ㄴ','ㅏ'],answer:'나',tip:'左の子音を ㄴ に替えると「나」。「ナ」に近い音です。'}
   ]},
  {no:11, prompt:'下に子音を足そう', combine:'パッチムを組み合わせよう', labels:['もとの文字','パッチム'],
   items:[
    {id:3,ko:'물',ja:'水',parts:['무','ㄹ'],answer:'물',tip:'무 の下に ㄹ を入れて「물」。舌先を上の歯ぐきにつけて止めます。'},
    {id:4,ko:'문',ja:'ドア',parts:['무','ㄴ'],answer:'문',tip:'下の子音を ㄴ に替えて「문」。鼻に音を抜いて終えます。'}
   ]},
  {no:23, prompt:'職業を伝えよう', combine:'自己紹介を作ろう', labels:['私は','職業','です'],
   items:[
    {id:5,ko:'학생',ja:'学生',parts:['저는','학생','입니다'],answer:'저는 학생입니다.',tip:'「저는」は「私は」。職業のあとに「입니다」をつけて丁寧に伝えます。'},
    {id:6,ko:'회사원',ja:'会社員',parts:['저는','회사원','입니다'],answer:'저는 회사원입니다.',tip:'「학생」を「회사원」に替えると「私は会社員です」になります。'}
   ]},
  {no:35,prompt:'丁寧な言い方に変えよう',combine:'ヘヨ体を作ろう',labels:['語幹','語尾'],
   items:[
    {id:7,ko:'앉다',ja:'座る',parts:['앉','아요'],answer:'앉아요',tip:'다 を取って、最後の母音が ㅏ・ㅗ なら 아요。「座ります」と言えます。'},
    {id:8,ko:'먹다',ja:'食べる',parts:['먹','어요'],answer:'먹어요',tip:'먹 の母音は ㅓ なので 어요 をつけます。「食べます」という意味です。'}
   ]},
  {no:43,prompt:'飲み物を数えよう',combine:'飲み物と数を並べよう',labels:['飲み物','数','単位'],
   items:[
    {id:9,ko:'차',ja:'お茶',parts:['차','한','잔'],answer:'차 한 잔',tip:'飲み物を数えるときは 잔（杯）。「一杯」は 하나 が 한 に変わって 한 잔。'},
    {id:10,ko:'라테',ja:'ラテ',parts:['라테','두','잔'],answer:'라테 두 잔',tip:'「二杯」は 둘 が 두 に変わって 두 잔。飲み物の後ろに置きます。'}
   ]},
  {no:56,prompt:'お店でお願いしよう',combine:'お願いの文を作ろう',labels:['動作','お願いします'],
   items:[
    {id:11,ko:'포장하다',ja:'包む',parts:['포장해','주세요'],answer:'포장해 주세요.',tip:'「포장해」に「주세요」を添えると、お店で持ち帰りを頼めます。'},
    {id:12,ko:'데우다',ja:'温める',parts:['데워','주세요'],answer:'데워 주세요.',tip:'「데워 주세요」は「温めてください」。前の動作を替えてお願いできます。'}
   ]},
]
export const words = samples.flatMap(course => course.items)
export const picture = (item:Item) => '/art/item-' + item.id + '.webp'
export const clips = Object.fromEntries(words.flatMap(item => [
  ['word-' + item.id, item.ko], ['example-' + item.id, item.answer]
]))
