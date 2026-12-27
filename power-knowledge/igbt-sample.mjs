// IGBT editorial prototype, isolated from the original device pages.
import {igbtSample as D} from './igbt-sample-data.mjs';
import {mountIGBTVisual} from './igbt-visual.mjs';
import {symbol} from '../illustrate.mjs';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const arr=v=>Array.isArray(v)?v:[];
const str=v=>Array.isArray(v)?v.map(str).join('；'):v&&typeof v==='object'?Object.values(v).map(str).join('；'):String(v??'');
const p=v=>v?'<p>'+esc(str(v))+'</p>':'';
const link=(url,label='查看原厂资料')=>/^https:\/\//i.test(url||'')?'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' ↗</a>':'';
const table=(head,rows)=>'<div class="table ig-table"><table><thead><tr>'+head.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map((x,i)=>(i?' <td>':'<th scope="row">')+esc(str(x))+(i?'</td>':'</th>')).join('')+'</tr>').join('')+'</tbody></table></div>';
const section=(id,n,title,desc,html)=>'<section class="panel ig-chapter" id="'+id+'"><header class="ig-section-head"><span class="ig-num">'+n+'</span><div><h2>'+title+'</h2><p>'+esc(desc)+'</p></div></header>'+html+'</section>';
const legacy=(t,body)=>body?'<details class="ig-legacy"><summary>'+esc(t)+'</summary>'+body+'</details>':'';
const chips=a=>arr(a).map(v=>'<span class="ig-chip">'+esc(str(v))+'</span>').join('');
const legend=(s,i)=>'<span class="ig-series"><i style="--series:'+colors[i%colors.length]+'"></i>'+esc(s.label)+(s.dataType?' <small>('+esc(s.dataType)+')</small>':'')+'</span>';
const colors=['#287ac4','#d87925','#159e88','#9863bf','#b94f67'];
function chart(c,i){
 const lx=c.xScale==='log',ly=c.yScale==='log'; const tx=x=>lx?Math.log10(x):x,ty=y=>ly?Math.log10(y):y,ux=x=>lx?10**x:x,uy=y=>ly?10**y:y;
 const series=arr(c.series).map(s=>({...s,points:arr(s.points).filter(q=>Array.isArray(q)&&q.length===2&&q.every(Number.isFinite)&&(!lx||q[0]>0)&&(!ly||q[1]>0))})).filter(s=>s.points.length);
 const pts=series.flatMap(s=>s.points), xs=pts.map(q=>tx(q[0])),ys=pts.map(q=>ty(q[1]));
 if(!pts.length)return '<div class="ig-note">原厂数据尚未获得可核实的数值点。'+p(c.limitation)+link(c.source)+'</div>';
 let xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(...ys),ymax=Math.max(...ys);
 if(xmin===xmax){xmin-=1;xmax+=1} if(ymin===ymax){ymin-=Math.max(1,Math.abs(ymin)*.1);ymax+=Math.max(1,Math.abs(ymax)*.1)}
 const W=600,H=300,l=68,r=24,t=42,b=64,X=x=>l+(W-l-r)*(tx(x)-xmin)/(xmax-xmin),Y=y=>H-b-(H-t-b)*(ty(y)-ymin)/(ymax-ymin);
 const fmt=x=>Number(x.toPrecision(4)).toString();
 let g='';
 for(let j=0;j<=4;j++){let u=ux(xmin+(xmax-xmin)*j/4),v=uy(ymin+(ymax-ymin)*j/4);g+='<path d="M'+X(u)+' '+t+'V'+(H-b)+' M'+l+' '+Y(v)+'H'+(W-r)+'" class="ig-chart-grid"/><text x="'+X(u)+'" y="'+(H-b+23)+'" text-anchor="middle">'+esc(fmt(u))+'</text><text x="'+(l-9)+'" y="'+(Y(v)+4)+'" text-anchor="end">'+esc(fmt(v))+'</text>'}
 g+='<path d="M'+l+' '+t+'V'+(H-b)+'H'+(W-r)+'" class="ig-axis"/><text x="'+l+'" y="20" font-weight="600">'+esc((c.yLabel||'Y')+(ly?' · 对数轴':''))+'</text><text x="'+(W-r)+'" y="'+(H-12)+'" text-anchor="end" font-weight="600">'+esc((c.xLabel||'X')+(lx?' · 对数轴':''))+'</text>';
 series.forEach((s,j)=>{const color=colors[j%colors.length],q=s.points.slice().sort((a,b)=>a[0]-b[0]);if(q.length>1&&!s.markerOnly)g+='<polyline points="'+q.map(([x,y])=>X(x)+','+Y(y)).join(' ')+'" stroke="'+color+'" stroke-width="2.6" fill="none"/>';q.forEach(([x,y])=>g+='<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="4" fill="'+color+'"><title>'+esc(s.label)+' · '+fmt(x)+' / '+fmt(y)+'</title></circle>')})
 return '<svg class="ig-plot" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(c.title)+'">'+g+'</svg><div class="ig-legend">'+series.map(legend).join('')+'</div><p class="caption muted">A 类为规格书表值；B 类为人工近似读图，非精确原始测量数据。连线仅帮助阅读趋势，不表示最坏值或插值保证。</p>'+ '<details class="ig-data"><summary>查看数据点与条件</summary>'+table(['系列','X','Y'],series.flatMap(s=>s.points.map(([x,y])=>[s.label,x,y])))+'</details>';
}
function curvesHtml(){return arr(D.curves).map((c,i)=>'<article class="ig-curve"><div class="ig-curve-heading"><h3>'+esc(c.title)+'</h3><span class="ig-chip">'+esc(c.dataType||c.kind||'原厂资料 · 见说明')+'</span></div>'+chart(c,i)+'<div class="ig-curve-read"><strong>怎么看</strong>'+p(c.reading)+'<strong>使用边界</strong>'+p(c.limitation)+'</div><p class="caption muted">'+esc(str(c.conditions))+' · '+esc(c.locator)+' · '+link(c.source)+'</p></article>').join('')}
export function devicePage(d,h){
 const a=D.appearance||{},hero=D.hero||{},m=arr(D.models)[0],intro='<section class="panel ig-hero" id="intro"><div class="ig-kicker">功率半导体 / IGBT / I03 <span class="ig-preview">V1.3 专项</span></div><h1>'+esc(D.title||d.name)+'</h1><p class="ig-subtitle">'+esc(d.en)+' · '+esc(D.aliases?.join(' / '))+'</p><p class="ig-lead">'+esc(str(hero.lead||hero.oneSentence))+'</p><div class="ig-top-tags">'+chips(hero.tags)+'</div><div class="ig-keygrid">'+arr(hero.highlights).map(q=>'<div class="ig-key">'+(typeof q==='object'?'<b>'+esc(q.title||q.label||q.key||'重点')+'</b>'+p(q.body||q.text||q.description||q.value):p(q))+'</div>').join('')+'</div><div class="row actions"><button id="favorite">'+(h.favorite?'★ 已收藏':'☆ 收藏')+'</button><button id="compareAdd">'+(h.compared?'已加入对比':'加入对比')+'</button></div><nav class="quick ig-jump" aria-label="IGBT快速跳转">'+[['ig-structure','内部结构'],['ig-equivalent','等效电路'],['ig-application','应用场景'],['ig-appearance','外观封装'],['ig-parameters','关键参数'],['ig-curves','原厂特性'],['ig-compare','技术对比'],['ig-failures','失效与选型'],['ig-references','参考资料']].map(([id,t])=>'<button data-jump="'+id+'">'+t+'</button>').join('')+'</nav></section>';
 const visual=section('ig-structure','01','先看懂 IGBT 为什么能导通','结构、载流子与关断过程。', '<div class="ig-explain">'+p(D.structure?.lead)+'</div><div id="ig-visual-host"></div><div class="ig-details">'+arr(D.structure?.dimensions).map(q=>'<article><h3>'+esc(q.axis)+' · '+esc(q.choice)+'</h3>'+p(q.meaning)+'</article>').join('')+'</div><details class="ig-legacy"><summary>逐层结构与工程影响</summary>'+table(['结构','物理作用','工程影响'],arr(D.structure?.regions).map(q=>[q.title,q.description,q.impact]))+'</details><p class="caption muted">'+esc(D.structure?.diagram?.caption)+' '+esc(D.structure?.diagram?.locator)+' '+link(D.structure?.diagram?.source,'结构依据')+'</p>');
 const equiv=section('ig-equivalent','02','等效电路与物理特性','从 MOS 沟道、电导调制和独立续流路径理解 IGBT。','<div id="ig-equivalent-host"></div><h3>原理图解：电场、通态压降和尾流</h3><div id="ig-qual-host"></div>');
 const uses=section('ig-application','03','在哪里使用','用应用场景帮助理解技术边界，不新增应用案例或计算。','<div class="ig-usegrid">'+arr(D.applications).map(q=>'<div><strong>'+esc(q.title)+'</strong>'+p(q.role)+'</div>').join('')+'</div>');
 const appear=section('ig-appearance','04','外观、端子与封装','具体引脚和散热电位必须按料号规格书核对。','<div class="ig-media"><div><h3>'+esc(a.name||m?.part)+'</h3>'+p(a.package)+p(a.note)+table(['引脚','名称','作用'],arr(a.pins).map(q=>[q.pin,q.name,q.meaning]))+'<p class="caption">'+link(a.source,'原厂封装与引脚图')+'</p></div><div>'+(h.photoHTML||symbol('igbt')+'<p class="caption muted">电气通用符号；实物照片尚无经核实可复用资源。</p>')+legacy('查看原有 3D / 封装资源',h.models)+'</div></div>');
 const params=section('ig-parameters','05','关键参数：先知道为什么重要','术语、条件、物理含义与工程读法放在一起，避免只记参数名称。','<div class="ig-params">'+arr(D.parameters).map((q,i)=>'<details class="ig-param" '+(i<3?'open':'')+'><summary><span class="ig-symbol">'+esc(q.symbol)+'</span><b>'+esc(q.name)+'</b><small>'+esc(q.unit)+'</small></summary><div class="ig-param-body"><div><strong>物理含义</strong>'+p(q.meaning)+'</div><div><strong>怎样读规格书</strong>'+p(q.read)+p(q.point)+'</div><div class="ig-note"><strong>常见误区</strong>'+p(q.warning)+'</div><p class="caption muted">'+esc(q.locator)+' '+link(q.source,'资料依据')+'</p></div></details>').join('')+'</div>'+legacy('旧版参数、型号补充',h.ps));
 const curves=section('ig-curves','06','原厂典型特性：直接看数据','STGW40H120DF2 规格书 DS9298 Rev.6 · 数值及条件逐图标示。','<div class="ig-curve-grid">'+curvesHtml()+'</div>');
 const comp=section('ig-compare','07','不同 IGBT 技术怎么区分','纵向电场设计、栅结构和反向能力是不同维度。',D.compare?.headers?table(D.compare.headers,D.compare.rows):'');
 const failure=section('ig-failures','08','可靠性与工程关注点','把失效现象、原因和敏感部位联系起来。','<div class="ig-failure-grid">'+arr(D.failures).map(q=>'<div><h3>'+esc(q.title)+'</h3><p><b>现象</b> '+esc(q.sign)+'</p><p><b>机理</b> '+esc(q.mechanism)+'</p><p><b>部位</b> '+esc(q.location)+'</p></div>').join('')+'</div>'+legacy('原有选型与计算工具（本轮未修改）',h.selection));
 const modelHtml=arr(D.models).map(m=>'<article class="ig-model"><h3>'+esc(m.part)+' <small>'+esc(m.manufacturer)+'</small></h3>'+p(m.proof)+'<p class="caption muted">'+esc(m.package)+' · '+esc(m.revision)+' · '+link(m.source,'规格书')+'</p>'+table(['参数','数值','性质','条件','位置'],arr(m.specs).map(q=>[q.name,q.value,q.kind,q.conditions,q.locator]))+'</article>').join('');
 const refs=section('ig-references','09','原厂型号与资料','结构及参数可追溯，原厂图的许可和可获得性明确记录。',modelHtml+'<h3>参考资料</h3><ul class="ig-refs">'+arr(D.references).map(r=>'<li>'+link(r.url,r.title)+p([r.manufacturer,r.revision,r.locator,r.scope].filter(Boolean).join(' · '))+'</li>').join('')+'</ul><details class="ig-legacy"><summary>数据缺口与原有资料</summary><ul>'+arr(D.gaps).map(q=>'<li>'+esc(str(q))+'</li>').join('')+'</ul>'+h.legacyDetails+h.anim+h.ap+h.sources+'</details>');
 return '<article class="igbt-sample">'+intro+visual+equiv+uses+appear+params+curves+comp+failure+refs+'</article>';
}
export function bindPage(host){
 if(!host)return ()=>{};
 ['igbt-sample.css','igbt-visual.css'].forEach(name=>{if(!document.querySelector('link[data-igbt-style="'+name+'"]')){const el=document.createElement('link');el.rel='stylesheet';el.href='./power-knowledge/'+name+'?v=1.3.0';el.dataset.igbtStyle=name;document.head.append(el)}});
 const sources=[['#ig-visual-host','structure'],['#ig-equivalent-host','equivalent'],['#ig-qual-host','characteristics']];const cleanup=sources.map(([sel,section])=>mountIGBTVisual(host.querySelector(sel),{section}));return ()=>cleanup.forEach(fn=>fn());
}
