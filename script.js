const $=s=>document.querySelector(s);
// 控えめな陰影
for(const [id,a,b] of [['lac','#38312d','#110e0d'],['raku','#453832','#1a1412'],['bam','#d6b577','#8d6c3a'],['iron','#57534d','#24221f'],['cel','#e6e4d8','#a7aa9e'],['bz','#9c7f4e','#53401f']])
 $('#defs').innerHTML+=`<linearGradient id="${id}"><stop offset=".25" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
let ac;
// 水や茶筅の音(雑音を帯域で絞る)
function sound(f,d,v){try{ac??=new AudioContext;const b=ac.createBuffer(1,ac.sampleRate*d,ac.sampleRate),a=b.getChannelData(0);a.forEach((_,i)=>a[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/a.length));const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;q.type='bandpass';q.frequency.value=f;q.Q.value=3;g.gain.value=v;s.connect(q).connect(g).connect(ac.destination);s.start()}catch{}}
const E=(x,y,rx,ry,f,a='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${a}/>`;
const shadow=(y,r)=>E(56,y,r,r*.35,'#0005');
// 円筒: 上面の高さ, 上の半径, 高さ, 下の半径, 材質
const cyl=(t,r,h,b,m)=>shadow(t+h+4,b+6)+`<path class="h" d="M${50-r} ${t}Q${50-r} ${t+h*.7} ${50-b} ${t+h}A${b} ${b*.4} 0 0 0 ${50+b} ${t+h}Q${50+r} ${t+h*.7} ${50+r} ${t}Z" fill="url(#${m})"/>`+E(50,t,r,r*.42,`url(#${m})`,'class="h" stroke="#fff5"');
// 写真をもとにした茶室(風炉先屏風、敷板、畳の縁、亭主の膝)
const ROOM=`<svg viewBox="0 0 100 125" style="position:absolute;inset:0;width:100%;height:100%"><defs><pattern id="tm" width="1.4" height="1.4" patternUnits="userSpaceOnUse"><path fill="#d8d1ac" d="M0 0H1.4V1.4H0Z"/><path fill="#c6be97" d="M0 0H1.4V.25H0Z"/></pattern></defs>
<path fill="url(#tm)" d="M0 0H100V125H0Z"/><path fill="#46362f" d="M0 0H2V125H0ZM98 0H100V125H98Z"/><rect x="7" y="8.5" width="38" height="38" fill="#231c16"/>
<path fill="#cbc0a8" stroke="#948873" stroke-width=".6" d="M33 111Q36 98 45 97Q49 98 50 101Q51 98 55 97Q64 98 67 111L69 126H31Z"/></svg>`;
let sel,tea,foam,n,miss,pos,el,drag,acc;
// 名前, x, y, 幅%, 重なり, 絵
const C=(r,f,a='')=>E(50,50,r,r,f,'class="h" '+a);
const D={
kama:['釜',26,22,34,1,()=>C(48,'url(#iron)')+C(42,'#2b2825')+C(32,'url(#iron)','stroke="#000"')+'<path d="M14 46h-7v8h7M86 46h7v8h-7" stroke="#8d7446" stroke-width="3" fill="none"/>'+C(19,'#0b0a09','stroke="#8a847a" stroke-width="2"')+C(15,'#3d5254')],
kfuta:['釜の蓋',26,22,13,3,()=>C(48,'url(#iron)','stroke="#8a847a" stroke-width="3"')+C(30,'none','stroke="#0007" stroke-width="3"')+C(11,'#a58a52')],
mizu:['水指',74,22,21,1,()=>C(48,'url(#cel)')+C(40,'#8d9187')+C(36,'#35525a')+C(24,'none','stroke="#fff4"')],
mfuta:['水指の蓋',74,22,18,2,()=>C(48,'url(#lac)','stroke="#6d5a45" stroke-width="2"')+'<rect class="h" x="36" y="46" width="28" height="8" rx="4" fill="#8d7446"/>'],
ken:['建水',15,74,18,1,()=>C(48,'url(#bz)')+C(40,'#3a2a14')+C(30,'#2a1e0e')],
futa:['蓋置',10,47,10,1,()=>C(47,'url(#bam)')+C(30,'#5c4522')],
hishaku:['柄杓',23,54,42,4,()=>'<path class="h" d="M24 32L95 72" stroke="#d2ab68" stroke-width="3.2" stroke-linecap="round"/><path class="h" d="M24 32L95 72" stroke="transparent" stroke-width="9"/>'+E(18,28,10,10,'url(#bam)','class="h"')+E(18,28,7,7,free&&F?.ladle?(F.ladle=='hot'?'#d9ece8':'#4d7c8c'):'#8a6630','class="h"')],
wan:['茶碗',63,44,17,3,()=>C(48,'url(#raku)')+C(41,'#0c0909','stroke="#4a3b34" stroke-width="2"')+(free&&F?(F.bowl.matcha?C(31,F.bowl.hot+F.bowl.cold?(F.bowl.whisk>=70?'#9dbb4e':'#5f7c22'):'#6f8a2c'):F.bowl.hot+F.bowl.cold?C(31,'#bfd4d0'):''):tea?C(31,tea):'')+((free&&F?F.bowl.whisk>=350:foam)?C(19,'#c9dd8c')+C(8,'#dbe9ab'):'')],
natsume:['棗',85,45,11,4,()=>C(47,'url(#lac)')+C(34,'none','stroke="#b89445" stroke-width="2"')],
kin:['茶巾',62,41,9,5,()=>'<rect class="h" x="10" y="30" width="80" height="40" rx="5" fill="#f7f5ec" stroke="#bbb6a4"/><path d="M12 50H88" stroke="#c9c5b5" stroke-width="3"/>'],
sen:['茶筅',61,45,10,6,()=>C(40,'#0001')+Array.from({length:32},(_,i)=>`<path class="h" d="M50 50L${50+40*Math.cos(i/5.09)} ${50+40*Math.sin(i/5.09)}" stroke="#dcbc7e" stroke-width="3"/>`).join('')+C(20,'url(#bam)')+C(9,'#4a3518')],
shaku:['茶杓',68,44,12,7,()=>'<path class="h" d="M46 96L44 12Q45 2 53 5L56 13L54 96Z" fill="url(#bam)" stroke="#6e5228"/><path class="h" d="M50 96V6" stroke="transparent" stroke-width="24"/>'],
fukusa:['帛紗',50,93,14,8,()=>'<path class="h" d="M12 28H88V74H12Z" fill="#c4481f"/><path d="M12 28L88 74" stroke="#8c2f12" stroke-width="2"/>']
};
const to=(k,x,y)=>()=>pos[k]=[x,y];
const inBowl=(x,y)=>{pos.wan=[x,y];pos.kin=[x-1,y-3];pos.sen=[x-2,y+1];pos.shaku=[x+5,y]};
// 指示, 道具, 行き先, こする量, 完了時の変化
// 柄杓を釜に預けたときの位置
const K=[39.4,29.4],rest=(f)=>()=>{pos.hishaku=K;f?.()};
const water='#bfd4d0';
const scoop=t=>[t,'hishaku','kama',30];
const S=[
['茶碗を膝の前へ','wan',[54,62],0,()=>inBowl(54,62)],
['棗を膝と茶碗の間へ','natsume',[54,74],0,to('natsume',54,74)],
['帛紗で棗を清める','fukusa','natsume',90],
['清めた棗を水指の前へ','natsume',[63,44],0,to('natsume',63,44)],
['帛紗で茶杓を清める','fukusa','shaku',90],
['茶杓を棗の上に置く','shaku','natsume',0,to('shaku',63,44)],
['茶筅を棗の右へ','sen',[83,44],0,to('sen',83,44)],
['釜の蓋を取り、蓋置にのせる','kfuta','futa',0,()=>{pos.kfuta=[10,47];pos.hishaku=[28,61]}],
['茶巾を釜の蓋の上に置く','kin','kfuta',0,to('kin',10,47)],
scoop('柄杓で釜の湯を汲む'),
['茶碗に湯を注ぐ','hishaku','wan',0,()=>tea=water],
['置き柄杓で、柄杓を釜に預ける','hishaku','kama',0,rest()],
['茶碗を両手で揺らして温める','wan','wan',150],
['茶筅通しをする','sen','wan',80],
['温めた湯を建水に捨てる','wan','ken',0,()=>tea=''],
['茶巾で茶碗を拭く','kin','wan',120,to('kin',10,47)],
['「お菓子をどうぞ」とすすめ、一杓目の抹茶を入れる','shaku','wan',0,()=>tea='#6f8a2c'],
['二杓目の抹茶を入れる','shaku','wan',0],
['茶杓を茶碗の縁で軽く打ち、粉を払う','shaku','wan',30,to('shaku',63,44)],
['水指の蓋を開ける','mfuta',[53,24],0,to('mfuta',53,24)],
['中水：水指の水を一杓汲む','hishaku','mizu'],
['汲んだ水を釜に差す','hishaku','kama',0,rest()],
scoop('柄杓で湯を汲む'),
['抹茶に湯を注ぐ','hishaku','wan',0,()=>tea='#5f7c22'],
['切り柄杓で、残りの湯を釜に返して預ける','hishaku','kama',0,rest()],
['茶筅を細かく振って点てる','sen','wan',420,()=>{foam=1;tea='#9dbb4e'}],
['茶碗を客付へ出す','wan',[89,66],0,to('wan',89,66)],
['返された茶碗を取り込む','wan',[54,62],0,()=>{pos.wan=[54,62];foam=0;tea=''}],
scoop('すすぎの湯を汲む'),
['茶碗に湯を注ぐ','hishaku','wan',0,()=>tea=water],
['置き柄杓で、柄杓を釜に預ける','hishaku','kama',0,rest()],
['湯を建水に捨て「おしまいいたします」','wan','ken',0,()=>tea=''],
['柄杓で水指の水を汲む','hishaku','mizu'],
['茶碗に水を注ぐ','hishaku','wan',0,()=>tea=water],
['引き柄杓で、柄杓を釜に預ける','hishaku','kama',0,rest()],
['水で茶筅通しをする','sen','wan',80],
['水を建水に捨てる','wan','ken',0,()=>tea=''],
['茶巾を茶碗に戻す','kin','wan',0,to('kin',54,60)],
['茶筅を茶碗に戻す','sen','wan',0,to('sen',54,63)],
['帛紗で茶杓を清める','fukusa','shaku',90],
['茶杓を茶碗にかける','shaku','wan',0,to('shaku',59,62)],
['棗を水指の右前へ','natsume',[85,45],0,to('natsume',85,45)],
['茶碗を棗の左に置き合わせる','wan',[63,44],0,()=>inBowl(63,44)],
['柄杓で水指の水を汲む','hishaku','mizu'],
['釜に水を一杓差す','hishaku','kama',0,rest()],
['湯返し：釜の湯を汲み上げて戻す','hishaku','kama',90,to('hishaku',28,61)],
['釜の蓋を閉める','kfuta','kama',0,to('kfuta',26,22)],
['柄杓を蓋置に引く','hishaku','futa',0,to('hishaku',23,54)],
['水指の蓋を閉める','mfuta','mizu',0,to('mfuta',74,22)]
];
// 段の切れ目
const at=t=>S.findIndex(s=>s[0]==t),P=[at('帛紗で棗を清める'),at('柄杓で釜の湯を汲む'),at('返された茶碗を取り込む')];
// 道具の「先端」(柄杓は合)の位置
const hot=(k,p)=>k=='hishaku'?[p[0]-13.4,p[1]-7.4]:p;
const target=()=>{const t=S[n][2];return typeof t=='string'?hot(t,pos[t]):t};
const near=p=>Math.hypot(p[0]-target()[0],p[1]-target()[1])<14;
function place(k,p){const e=el[k];e.style.left=e.lab.style.left=p[0]+'%';e.style.top=p[1]+'%';e.lab.style.top=p[1]+D[k][3]*.42+'%'}
function draw(){
 const s=free?null:S[n];
 for(const k in D){
  const e=el[k];e.innerHTML=`<svg viewBox="0 0 100 100">${D[k][5]()}${s&&s[1]==k?'<circle class="h" cx="50" cy="50" r="42" fill="transparent"/>':''}</svg>`;
  e.className='i'+(s&&s[1]==k?' now':'');e.style.width=D[k][3]+'%';e.style.zIndex=D[k][4];place(k,pos[k]);
  e.lab.hidden=s?.[1]!=k;
 }
 $('#ring').hidden=!s;sel=null;$('#guide').style.display=s?'':'none';
 if(free){$('#rub').style.width=0;return}
 if(s){const a=hot(s[1],pos[s[1]]),b=target(),l=$('#guide line');['x1','y1','x2','y2'].forEach((q,i)=>l.setAttribute(q,[...a,...b][i]))}$('#rub').style.width=s&&s[3]?Math.min(100,acc/s[3]*100)+'%':0;$('#all').style.width=n/S.length*100+'%';
 if(s){const t=target();$('#ring').style.left=t[0]+'%';$('#ring').style.top=t[1]+'%';
  const ph=P.filter(i=>n>=i).length;document.querySelectorAll('#ph b').forEach((b,i)=>b.className=i==ph?'on':i<ph?'done':'');$('#no').innerHTML=`<b>${n+1}</b>／${S.length}`;text('#q',s[0]);$('#nx').innerHTML=S[n+1]?'次　'+rb(S[n+1][0]):'これが最後の所作です';
  const ic=k=>`<figure><svg viewBox="0 0 100 100">${D[k][5]()}</svg><figcaption>${rb(D[k][0])}</figcaption></figure>`;$('#tip').innerHTML=ic(s[1])+`<span>${s[3]?(acc>=s[3]?'指を離す':'往復させる'):'運ぶ'}</span>`+(s[1]==s[2]?'':typeof s[2]=='string'?ic(s[2]):'<figure><i></i><figcaption>輪の中</figcaption></figure>');
 }else{panel(`<h1>${rb('お点前を終えました')}</h1><p class="score">迷った回数 <b>${miss}</b><small>${secs()}</small></p>`)}
}
function next(){const [,k,t]=S[n];if(k=='hishaku'&&t!='futa'&&!S[n][0].includes('預け'))sound(900,.9,.5);S[n][4]?.();n++;acc=0;draw()}
function end(cancel){
 if(!drag)return;if(free){const d=drag;drag=null;if(!cancel&&d.moved)freeDrop(d);return draw()}const {k,p,moved}=drag,s=S[n],hit=!cancel&&s&&near(hot(k,p));drag=null;
 if(s&&s[1]==k&&(s[3]?acc>=s[3]:hit))return next();
 if(hit&&s[1]!=k)miss++;draw();
 if(!cancel&&!moved&&s&&s[1]==k&&!s[3]){sel=k;el[k].classList.add('sel');$('#tip').textContent='このまま輪をタップしても置けます'}
}
$('#stage').addEventListener('pointerdown',ev=>{
 if(!sel)return;const b=$('#stage').getBoundingClientRect();
 if(near([(ev.clientX-b.left)/b.width*100,(ev.clientY-b.top)/b.height*100])){ev.stopPropagation();ev.preventDefault();next()}
},true);
function start(){
 end(1);n=miss=foam=acc=0;tea='';pos={};el={};sel=null;free=!opt.guide;F=null;t0=Date.now();
 $('main').classList.toggle('free',free);$('#done').hidden=!free;
 $('#stage').innerHTML=ROOM+'<svg id="guide" viewBox="0 0 100 100" preserveAspectRatio="none"><line/></svg><div id="ring"></div>'+[0,1,2].map(i=>`<div class="steam" style="animation-delay:${i}s"></div>`).join('');
 for(const k in D){
  pos[k]=[D[k][1],D[k][2]];
  const e=el[k]=document.createElement('button');e.setAttribute('aria-label',D[k][0]);
  e.lab=document.createElement('span');e.lab.className='lab';e.lab.innerHTML=rb(D[k][0]);$('#stage').append(e,e.lab);
  e.onpointerdown=ev=>{
   if(drag)return;ev.preventDefault();
   if(!free&&S[n]?.[1]=='wan'&&['kin','sen','shaku'].includes(k)&&Math.hypot(pos[k][0]-pos.wan[0],pos[k][1]-pos.wan[1])<10)return el.wan.onpointerdown(ev);
   const r=$('#stage').getBoundingClientRect(),at=v=>[(v.clientX-r.left)/r.width*100,(v.clientY-r.top)/r.height*100],a=at(ev);
   // 茶碗の中の道具は一緒に動く
   const load=k=='wan'?['kin','sen','shaku'].filter(j=>Math.hypot(pos[j][0]-pos.wan[0],pos[j][1]-pos.wan[1])<10):[];
   drag={k,at,id:ev.pointerId,off:[a[0]-pos[k][0],a[1]-pos[k][1]],p:pos[k],load};
   e.setPointerCapture(ev.pointerId);e.classList.add('drag');for(const j of [k,...load])el[j].style.zIndex=D[j][4]+20;e.lab.hidden=true;
   if(free){e.lab.hidden=false}else if(S[n]&&S[n][1]!=k)$('#tip').innerHTML=rb(D[k][0]+'は今は使いません。離すと元へ戻ります');
  };
  e.onpointermove=ev=>{
   if(drag?.k!=k||drag.id!=ev.pointerId)return;
   const a=drag.at(ev),p=a.map((v,i)=>Math.max(3,Math.min(97,v-drag.off[i]))),s=free?null:S[n];
   if(free)freeRub(k,p,Math.hypot(p[0]-drag.p[0],p[1]-drag.p[1]));
   if(s&&s[1]==k&&s[3]&&near(hot(k,p))){acc+=Math.min(12,Math.hypot(p[0]-drag.p[0],p[1]-drag.p[1]));$('#rub').style.width=Math.min(100,acc/s[3]*100)+'%';const h=$('#tip>span');if(h&&acc>=s[3])h.textContent='指を離す'}
   if(k=='sen'&&s&&s[1]==k&&near(p)&&Math.floor(acc/25)!=drag.tick){drag.tick=Math.floor(acc/25);sound(3200,.09,.35)}if(Math.hypot(p[0]-pos[k][0],p[1]-pos[k][1])>1.5)drag.moved=1;drag.p=p;place(k,p);e.lab.hidden=!free;
   for(const j of drag.load){el[j].classList.add('drag');place(j,[pos[j][0]+p[0]-pos[k][0],pos[j][1]+p[1]-pos[k][1]])}
  };
  e.onpointerup=ev=>drag?.id==ev.pointerId&&end();
  e.onpointercancel=e.onlostpointercapture=ev=>drag?.id==ev.pointerId&&end(1);
  e.onclick=ev=>{if(!free&&!ev.detail&&S[n]?.[1]==k)next()};
 }
 if(free)freeStart();
 draw();
}
// ---- 設定・ふりがな ----
let opt={ruby:true,guide:true},free=false,F,t0;
try{Object.assign(opt,JSON.parse(localStorage.getItem('temae-opt')))}catch{}
const YOMI={'蓋置':'ふたおき','水指':'みずさし','建水':'けんすい','柄杓':'ひしゃく','茶碗':'ちゃわん','茶筅':'ちゃせん','茶巾':'ちゃきん','茶杓':'ちゃしゃく','帛紗':'ふくさ','抹茶':'まっちゃ','点前':'てまえ','客付':'きゃくつき','中水':'なかみず','湯返し':'ゆがえし','裏千家':'うらせんけ','風炉':'ふろ','薄茶':'うすちゃ','一杓':'いっしゃく','二杓':'にしゃく','膝':'ひざ','棗':'なつめ','釜':'かま','蓋':'ふた','清':'きよ','汲':'く','注':'そそ','点':'た','拭':'ふ','預':'あず','揺':'ゆ','温':'あたた'};
const YRE=new RegExp(Object.keys(YOMI).sort((a,b)=>b.length-a.length).join('|'),'g');
const rb=t=>opt.ruby?t.replace(YRE,w=>`<ruby>${w}<rt>${YOMI[w]}</rt></ruby>`):t;
const text=(q,t)=>$(q).innerHTML=`<span>${rb(t)}</span>`;

// ---- スタート画面と結果画面 ----
function title(){
 end(1);
 const o=$('#ov');o.hidden=false;
 const row=(k,name,on,off,note)=>`<fieldset><legend>${name}</legend>${[[true,on],[false,off]].map(([v,l])=>`<label><input type="radio" name="${k}" value="${v?1:0}" ${opt[k]==v?'checked':''}><span>${l}</span></label>`).join('')}<small>${note}</small></fieldset>`;
 o.innerHTML=`<div class="card"><h1>${rb('裏千家')}<br>${rb('風炉の薄茶点前')}</h1>${row('ruby','ふりがな','あり','なし','道具の名前と説明に付きます')}${row('guide','ガイド','あり','なし','なしの場合は自由に点てて、最後に結果を見ます')}<button id="go" class="big">始める</button></div>`;
 o.querySelectorAll('input').forEach(i=>i.onchange=()=>{opt[i.name]=i.value=='1';try{localStorage.setItem('temae-opt',JSON.stringify(opt))}catch{}title()});
 $('#go').onclick=()=>{o.hidden=true;start()};
}
const secs=()=>{const s=Math.round((Date.now()-t0)/1000);return `${Math.floor(s/60)}分${s%60}秒`};
function panel(html){
 const o=$('#ov');o.hidden=false;o.scrollTop=0;
 o.innerHTML=`<div class="card">${html}<button id="redo" class="big">もう一服</button><button id="home" class="sub">設定に戻る</button></div>`;
 $('#redo').onclick=()=>{o.hidden=true;start()};$('#home').onclick=title;
}

// ---- ガイドなし ----
// S と同じ順の所作コード
const CODE='wan.front nat.mid wipe.nat nat.mizu wipe.shaku shaku.nat sen.right lid.open kin.lid scoop.hot pour.hot rest warm toshi discard wipe.wan matcha matcha tap mizu.open scoop.cold naka scoop.hot pour.hot rest whisk serve retrieve scoop.hot pour.hot rest discard scoop.cold pour.cold rest toshi discard kin.back sen.back wipe.shaku shaku.kake nat.right wan.awase scoop.cold naka yugaeshi lid.close hiki mizu.close'.split(' ');
const NAME={'wan.front':'茶碗を膝の前へ','nat.mid':'棗を膝と茶碗の間へ','nat.mizu':'棗を水指の前へ','nat.right':'棗を水指の右前へ','wipe.nat':'帛紗で棗を清めた','wipe.shaku':'帛紗で茶杓を清めた','shaku.nat':'茶杓を棗の上へ','sen.right':'茶筅を棗の右へ','lid.open':'釜の蓋を開けた','lid.close':'釜の蓋を閉めた','kin.lid':'茶巾を釜の蓋の上へ','scoop.hot':'湯を汲んだ','scoop.cold':'水を汲んだ','pour.hot':'茶碗に湯を注いだ','pour.cold':'茶碗に水を注いだ',rest:'柄杓を釜に預けた',naka:'釜に水を差した',back:'釜に湯を戻した',warm:'茶碗を揺らして温めた',toshi:'茶筅通しをした',whisk:'茶筅で点てた',discard:'建水に捨てた','wipe.wan':'茶巾で茶碗を拭いた',matcha:'抹茶を入れた',tap:'茶杓を茶碗の縁で打った','mizu.open':'水指の蓋を開けた','mizu.close':'水指の蓋を閉めた',serve:'茶碗を客付へ出した',retrieve:'茶碗を取り込んだ','kin.back':'茶巾を茶碗に戻した','sen.back':'茶筅を茶碗に戻した','shaku.kake':'茶杓を茶碗にかけた','wan.awase':'茶碗を置き合わせた',yugaeshi:'湯返しをした',hiki:'柄杓を蓋置に引いた'};
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const NEED={fukusa:70,sen:70,kin:80,shaku:40,wan:100,hishaku:90};
const freshBowl=()=>({hot:0,cold:0,matcha:0,whisk:0,swirl:false,warmed:false,wet:false});
function freeStart(){
 F={log:[],bowl:freshBowl(),ladle:'',poured:false,open:false,mizu:false,served:null,clean:{},cold:0};
 $('#q').innerHTML=rb('思うままに点ててください');$('#tip').innerHTML=`<span id="msg">${rb('道具をドラッグします。こする動きや揺らす動きもできます')}</span>`;
 $('#nx').innerHTML='';$('#no').innerHTML='';
}
function say(m,code){if(code){F.log.push(code);$('#no').innerHTML=`<b>${F.log.length}</b>手`}$('#msg').innerHTML=rb(m||NAME[code])}
const note=c=>say('',c);
// こすれる相手
function rubTargets(k){return k=='fukusa'?['shaku','natsume']:k=='sen'||k=='kin'||k=='shaku'?['wan']:k=='hishaku'?['kama']:k=='wan'?['wan']:[]}
function freeRub(k,p,d){
 const hit=rubTargets(k).map(j=>[j,dist(hot(k,p),pos[j])]).filter(c=>c[1]<14).sort((x,y)=>x[1]-y[1])[0]?.[0];
 if(!hit)return;
 if(drag.on!=hit){drag.on=hit;drag.rub=0}
 drag.rub+=Math.min(12,d);$('#rub').style.width=Math.min(100,drag.rub/NEED[k]*100)+'%';
 if(k=='sen'&&Math.floor(drag.rub/25)!=drag.tick){drag.tick=Math.floor(drag.rub/25);sound(3200,.09,.35)}
}
function freeDrop({k,p,load,rub=0,on}){
 const h=hot(k,p),B=F.bowl,home=pos[k].slice(),rubbed=j=>on==j&&rub>=NEED[k];
 // いちばん近い相手
 const near1=list=>list.map(j=>[j,dist(h,Array.isArray(j)?j:pos[j])]).filter(a=>a[1]<12).sort((a,b)=>a[1]-b[1])[0]?.[0];
 const put=q=>{const d=[q[0]-pos[k][0],q[1]-pos[k][1]];for(const j of load)pos[j]=[pos[j][0]+d[0],pos[j][1]+d[1]];pos[k]=q.slice()};
 const liquid=()=>B.hot+B.cold>0;
 if(k=='fukusa'){
  for(const j of ['natsume','shaku'])if(rubbed(j)){const c=j=='natsume'?'wipe.nat':'wipe.shaku';F.clean[c]=true;return note(c)}
  return say('帛紗は、こすると清められます');
 }
 if(k=='hishaku'){
  const t=near1(['kama','mizu','wan','ken','futa']),side=[28,61];
  if(!t)return put(p);
  if(t=='kama'){
   if(!F.open)return say('釜の蓋が閉まっています');
   if(F.ladle){const c=F.ladle=='cold'?'naka':'back';if(F.ladle=='cold')F.cold++;F.ladle='';F.poured=false;pos.hishaku=K.slice();sound(900,.9,.5);return note(c)}
   if(F.cold&&rubbed('kama')){F.poured=false;pos.hishaku=K.slice();sound(900,.9,.5);return note('yugaeshi')}
   if(F.poured){F.poured=false;pos.hishaku=K.slice();return note('rest')}
   F.ladle='hot';if(dist(home,K)<8)pos.hishaku=side.slice();sound(900,.9,.5);return note('scoop.hot');
  }
  if(t=='mizu'){if(!F.mizu)return say('水指の蓋が閉まっています');F.ladle='cold';if(dist(home,K)<8)pos.hishaku=side.slice();sound(900,.9,.5);return note('scoop.cold')}
  if(t=='futa'){if(dist(pos.kfuta,pos.futa)<8)return say('蓋置には釜の蓋がのっています');pos.hishaku=[23,54];return note('hiki')}
  if(!F.ladle)return say('柄杓は空です');
  const c=F.ladle;F.ladle='';F.poured=true;pos.hishaku=side.slice();sound(900,.9,.5);
  if(t=='ken')return note('discard');
  B[c]++;return note('pour.'+c);
 }
 if(k=='sen'){
  if(rubbed('wan')){
   if(!liquid())return say('茶碗に湯も水も入っていません');
   if(B.matcha){B.whisk+=rub;return note('whisk')}
   return note('toshi');
  }
  const t=near1(['wan',[83,44]]);
  if(t=='wan'){put(p);return F.served&&!liquid()?note('sen.back'):say('茶筅を茶碗に入れた')}
  if(t){put(t);return note('sen.right')}
  return put(p);
 }
 if(k=='kin'){
  if(rubbed('wan')){if(liquid())return say('茶碗の中身を先に捨てましょう');B.wet=false;return note('wipe.wan')}
  const t=near1(['wan','kfuta']);put(p);
  if(t=='kfuta'){put(pos.kfuta);return note('kin.lid')}
  if(t=='wan'&&F.served&&!liquid())return note('kin.back');
  return;
 }
 if(k=='shaku'){
  if(rubbed('wan')){pos.shaku=pos.natsume.slice();return note('tap')}
  const t=near1(['wan','natsume']);
  if(t=='wan'){
   if(F.served&&!liquid()&&!B.matcha){put(p);return note('shaku.kake')}
   B.matcha++;return note('matcha');
  }
  if(t){put(pos.natsume);return note('shaku.nat')}
  return put(p);
 }
 if(k=='wan'){
  if(rubbed('wan')&&dist(p,home)<10){if(!B.hot)return say('温める湯が入っていません');B.swirl=true;return note('warm')}
  if(dist(p,pos.ken)<12){
   if(!liquid()&&!B.matcha)return say('茶碗は空です');
   const w=B.warmed||(B.hot>0&&!B.matcha);F.bowl={...freshBowl(),warmed:w,swirl:B.swirl,wet:true};sound(900,.9,.5);return note('discard');
  }
  if(dist(p,[89,66])<10){put([89,66]);if(!F.served&&B.matcha){F.served={...B};return note('serve')}return say('茶碗を客付へ置いた')}
  if(dist(p,[54,62])<9){put([54,62]);if(!F.served)return note('wan.front');F.bowl={...freshBowl(),warmed:B.warmed};return note('retrieve')}
  if(dist(p,[63,44])<9){put([63,44]);return F.served?note('wan.awase'):say('茶碗を水指の前へ置いた')}
  return put(p);
 }
 if(k=='natsume'){for(const [q,c] of [[[54,74],'nat.mid'],[[63,44],'nat.mizu'],[[85,45],'nat.right']])if(dist(p,q)<8){put(q);return note(c)}return put(p)}
 if(k=='kfuta'){
  if(dist(p,pos.kama)<12){put(pos.kama);if(F.open){F.open=false;return note('lid.close')}return}
  put(dist(p,pos.futa)<12?pos.futa:p);
  if(dist(pos.kfuta,pos.futa)<1&&dist(hot('hishaku',pos.hishaku),pos.futa)<8)pos.hishaku=[28,61];
  if(!F.open){F.open=true;return note('lid.open')}return;
 }
 if(k=='mfuta'){
  if(dist(p,pos.mizu)<12){put(pos.mizu);if(F.mizu){F.mizu=false;return note('mizu.close')}return}
  put(p);if(!F.mizu){F.mizu=true;return note('mizu.open')}return;
 }
 put(p);
}
function result(){
 // 手順の一致 (最長共通部分列)
 const a=F.log,b=CODE,L=Array.from({length:a.length+1},()=>Array(b.length+1).fill(0));
 for(let i=a.length;i--;)for(let j=b.length;j--;)L[i][j]=a[i]==b[j]?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
 const okA=new Set,okB=new Set;
 for(let i=0,j=0;i<a.length&&j<b.length;){if(a[i]==b[j]){okA.add(i);okB.add(j);i++;j++}else if(L[i+1][j]>=L[i][j+1])i++;else j++}
 const T=F.served||F.bowl,water=T.hot+T.cold;
 const tea=!T.matcha?'抹茶が入っていません':!water?'粉のままで、湯がありません':!T.hot?'水で点てたお茶になりました':T.whisk<70?'抹茶が溶けきっていません':[T.matcha<2?'薄め':T.matcha>2?'濃いめ':'ちょうどよい濃さ',T.hot>1?'たっぷりの湯':'',T.whisk>=350?'泡がふんわり立った一服':'泡は控えめの一服'].filter(Boolean).join('、');
 const yn=(v,y='できた',n='していない')=>`<td class="${v?'ok':'ng'}">${v?y:n}</td>`;
 const tr=(h,c)=>`<tr><th>${rb(h)}</th>${c}</tr>`;
 const li=(t,c)=>`<li class="${c}">${rb(t)}</li>`;
 panel(`<h1>結果</h1><p class="lead">${rb(tea)}</p>
 <p class="score">手順の一致 <b>${Math.round(okB.size/b.length*100)}</b>%<small>${b.length}所作中 ${okB.size}／操作 ${a.length}回／${secs()}</small></p>
 <h2>お茶の仕上がり</h2><table>${tr('客に出した',yn(F.served,'出した','出していない'))}${tr('抹茶',`<td>${T.matcha}杓</td>`)}${tr('湯',`<td>${T.hot}杯${T.cold?`・水${T.cold}杯`:''}</td>`)}${tr('点て方',`<td>${T.whisk>=350?'しっかり':T.whisk>=70?'軽め':'点てていない'}</td>`)}${tr('茶碗を温めた',yn(T.warmed))}${tr('茶碗の水気',yn(!T.wet,'残っていない','残っている'))}${tr('中水',yn(F.log.includes('naka'),'した'))}</table>
 <h2>清めと後始末</h2><table>${tr('棗の清め',yn(F.clean['wipe.nat']))}${tr('茶杓の清め',yn(F.clean['wipe.shaku']))}${tr('釜の蓋',yn(!F.open,'閉めた','開いたまま'))}${tr('水指の蓋',yn(!F.mizu,'閉めた','開いたまま'))}${tr('湯返し',yn(a.includes('yugaeshi'),'した'))}</table>
 <details><summary>あなたの手順（○はお手本の順に合ったもの）</summary><ol>${a.map((c,i)=>li(NAME[c],okA.has(i)?'ok':'ng')).join('')||'<li>操作なし</li>'}</ol></details>
 <details><summary>お手本と抜けた所作（△）</summary><ol>${S.map((s,i)=>li(s[0],okB.has(i)?'ok':'miss')).join('')}</ol></details>`);
}
$('#done').onclick=()=>{end(1);result()};$('#quit').onclick=title;
start();$('#ov').hidden=false;title();
title=function(){
 end(1);
 const o=$('#ov');o.hidden=false;o.scrollTop=0;
 const row=(k,name,note)=>`<fieldset><legend>${name}</legend>${[[true,'あり'],[false,'なし']].map(([v,l])=>`<label><input type="radio" name="${k}" value="${v?1:0}" ${opt[k]==v?'checked':''}><span>${l}</span></label>`).join('')}<small>${note}</small></fieldset>`;
 o.innerHTML=`<div class="card"><p class="hello">お稽古をはじめましょう</p><p class="name">${rb('裏千家　風炉の薄茶点前')}</p>
 ${row('ruby','ふりがな','道具の名前と説明に付きます')}
 ${row('guide','ガイド',opt.guide?'次の所作を案内します。初めての方に':'自由に点てて、最後に結果を見ます')}
 <button id="go" class="big">お茶を点てる</button></div>`;
 o.querySelectorAll('input').forEach(i=>i.onchange=()=>{opt[i.name]=i.value=='1';try{localStorage.setItem('temae-opt',JSON.stringify(opt))}catch{}title()});
 $('#go').onclick=()=>{o.hidden=true;start()};
};
panel=function(html){
 const o=$('#ov');o.hidden=false;o.scrollTop=0;
 o.innerHTML=`<div class="card">${html}<button id="redo" class="big">もう一服</button><button id="home" class="sub">最初の画面へ</button></div>`;
 $('#redo').onclick=()=>{o.hidden=true;start()};$('#home').onclick=title;
 const hs=o.querySelectorAll('h2');
 if(hs.length){const c=document.createElement('div');c.className='cols';hs[0].before(c);hs.forEach(h=>{const d=document.createElement('div');d.append(h,h.nextElementSibling);c.append(d)})}
};
$('#quit').onclick=title;
title();
