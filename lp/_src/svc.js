// 比較LP用のサービスデータ（公式サイトの案内をもとに要約。2026年11月確認、ファルマスタッフの求人数のみ12月21日確認）
const SVC = [
  { id:'farma', r:'正社員・パート・派遣をまとめて見られるので、比べながら決めやすい', name:'ファルマスタッフ', url:'https://px.a8.net/svt/ejp?a8mat=4BAFPF+711DIA+276A+63OYA',
    tag:'はじめての転職・条件を整理したい人に',
    types:['正社員','パート','派遣'], places:['調剤薬局','病院','ドラッグストア','企業'],
    point:'公開求人54,409件（12/21更新）。全国12拠点で対面相談も。給与・休日の条件交渉、面接日時の調整まで担当者が間に入る',
    check:'連絡手段と時間帯は最初に指定しておく',
    w:{正社員:3,パート:3,派遣:3,年収:2,休み:2,通勤:2,病院:1,迷い:3,急ぎ:1} },
  { id:'mediwel', r:'病院やクリニックの求人も一緒に見たいなら候補に', name:'メディウェル薬剤師', url:'https://px.a8.net/svt/ejp?a8mat=4BAGHG+9Q3142+24CC+ZQ80I',
    tag:'病院など医療機関を視野に入れたい人に',
    types:['正社員','パート','派遣','契約社員'], places:['病院','調剤薬局'],
    point:'医療機関とのつながりを活かした紹介。希望エリア周辺の病院求人や、気になる医療機関の情報を案内',
    check:'希望の施設・エリアに求人があるか',
    w:{正社員:2,パート:1,派遣:1,年収:1,休み:1,通勤:1,病院:3,迷い:2,急ぎ:1} },
  { id:'labo', r:'パート・派遣も含めて、働き方から相談できる', name:'お仕事ラボ', url:'https://px.a8.net/svt/ejp?a8mat=4BAGHG+9RVBXE+3Q6K+62ENM',
    tag:'正社員にこだわらず、働き方から考えたい人に',
    types:['正社員','パート','派遣'], places:['調剤薬局','病院'],
    point:'薬剤師専任の担当者が、登録時のヒアリングから入社後のフォローまで。都道府県別に求人を探せる',
    check:'希望エリアの求人数と、相談の方法',
    w:{正社員:1,パート:3,派遣:3,年収:1,休み:2,通勤:2,病院:1,迷い:1,急ぎ:2} },
  { id:'mc', r:'勤務地と施設の種類で絞れるので、通える範囲で探しやすい', name:'MC-ファーマネット', url:'https://px.a8.net/svt/ejp?a8mat=4BAGHG+9U92CI+28MI+BYT9E',
    tag:'勤務地や施設の種類を決めて探したい人に',
    types:['正社員','パート','派遣'], places:['調剤薬局','病院'],
    point:'都道府県・施設区分・職種・働き方から求人を検索。職場見学や面接の日程調整をサポート',
    check:'気になる求人の更新状況',
    w:{正社員:2,パート:2,派遣:2,年収:1,休み:1,通勤:3,病院:2,迷い:1,急ぎ:2} },
  { id:'pc', r:'職場に条件を相談してから提案する仕組みで、休みや年収の希望を通しやすい', name:'ファーマキャリア', url:'https://h.accesstrade.net/sp/cc?rk=0100q2hy00p5l3',
    tag:'譲れない条件がはっきりしている人に',
    types:['正社員','パート','派遣'], places:['調剤薬局','病院'],
    point:'希望を聞いてから職場に条件を相談する「オーダーメイド求人」。電話窓口は9〜21時・年中無休',
    check:'希望条件をどこまで具体的に伝えるか',
    w:{正社員:3,パート:1,派遣:1,年収:3,休み:3,通勤:1,病院:1,迷い:1,急ぎ:1} }
];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function card(s, rank, reason){
  return `<article class="svc"><div class="svc-h"><span class="rk">${rank}</span><div><b>${esc(s.name)}</b><small>${esc(s.tag)}</small></div></div>
  ${reason?`<p class="why"><span class="mk">${esc(reason)}</span></p>`:''}
  <dl><dt>働き方</dt><dd>${s.types.join('・')}</dd><dt>特徴</dt><dd>${esc(s.point)}</dd><dt>先に確認</dt><dd>${esc(s.check)}</dd></dl>
  <div class="cta"><a href="${s.url}" rel="sponsored nofollow noopener" target="_blank" data-cta="${(document.body.dataset.lp||"lp")}_${s.id}_${rank}">${esc(s.name)}に無料で相談する</a></div></article>`;
}
