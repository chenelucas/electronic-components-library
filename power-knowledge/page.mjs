// Shared static detail renderer for the non-MOSFET power-device supplement.
// No new experiment, calculator, simulation or independent workflow is installed.
import {symbol} from '../illustrate.mjs';
let packagePromise;
function packageData(){
 if(!packagePromise)packagePromise=fetch(new URL('./packages.json?v=1.2.0',import.meta.url))
  .then(r=>{if(!r.ok)throw Error('封装资料读取失败');return r.json()})
  .catch(()=>{packagePromise=null;return null});
 return packagePromise;
}
const list=v=>Array.isArray(v)?v:[];
const txt=v=>v===null||v===undefined?'':Array.isArray(v)?v.map(txt).filter(Boolean).join('、'):typeof v==='object'?Object.values(v).map(txt).filter(Boolean).join('；'):String(v);
const has=v=>txt(v).trim().length>0;
function genericSymbol(d){
 // The old library's simple symbols are retained as generic electrical symbols only.
 // A Schottky cathode mark is drawn separately from the original PN-diode symbol.
 if(d.id==='D04'||d.id==='D05')return '<figure class="symbol"><svg viewBox="0 0 160 92" role="img" aria-label="肖特基二极管通用电路符号"><g fill="none" stroke="currentColor" stroke-width="2"><path d="M14 46H56 M56 22L101 46L56 70V22 M101 23V69 M101 23H92V31 M101 69H110V61 M101 46H146"/></g><text x="14" y="76" font-size="11" fill="currentColor">A</text><text x="137" y="76" font-size="11" fill="currentColor">K</text></svg><figcaption>通用肖特基整流符号 · 不是引脚图</figcaption></figure>';
 if(d.id==='D06'||!d.profile?.symbol||d.profile.symbol==='-')return '';
 return symbol(d.profile.symbol);
}
// All package artwork below is original qualitative SVG, with no mechanical measurements.
// Conductors and thermal layers are intentionally schematic; arrows denote heat, not pins.
const rect=(x,y,w,h,fill,stroke='none',rx=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+fill+'" stroke="'+stroke+'"/>';
const path=(d,stroke='currentColor',w=1.8)=>'<path d="'+d+'" stroke="'+stroke+'" stroke-width="'+w+'" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
const label=(x,y,t,anchor='start',size=13)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="currentColor" font-size="'+size+'">'+t+'</text>';
const metallic='#b9c6d0',dark='#344955',copper='#cb8d4f',cream='#d9d8c4',heat='#bd7430',tim='#8caec7',die='#98aeca';
function figureSVG(body,view,desc,caption){
 return '<figure class="resource"><svg viewBox="'+view+'" role="img" aria-label="'+desc+'" style="width:100%;height:auto;max-width:580px;display:block;margin:auto">'+body+'</svg><figcaption class="caption muted">'+caption+'</figcaption></figure>';
}
function heatArrow(x,y,d='down'){
 return d==='down'?path('M'+x+' '+y+'v23m-6 -8l6 8 6 -8',heat,3):path('M'+x+' '+y+'v-23m-6 8l6 -8 6 8',heat,3);
}
function topSmd(p){
 const q=p.view==='qd',n=q?11:8;let a=rect(23,36,205,114,dark,'#637888',7)+rect(45,58,161,70,metallic,'#a0b3be',3);
 for(let j=0;j<n;j++){const y=40+j*(104/(n-1));a+=rect(7,y,21,5,copper,'#8b6b4d',1)+rect(222,y,21,5,copper,'#8b6b4d',1)}
 a+=label(125,28,q?'Q-DPAK 单管 TSC 示例':'TOLT · HDSOP-16 示例','middle')+label(125,88,'顶部露铜热片','middle',14).replace('fill="currentColor"','fill="#263b49"')+label(125,109,'示例为 D 电位','middle',12).replace('fill="currentColor"','fill="#263b49"')+label(23,169,'两侧引脚：主功率端 / 驱动端')+label(23,186,'准确引脚定义看原厂图','start',12);
 a+=rect(295,19,175,16,'#7b98a9')+rect(303,36,159,8,tim)+rect(321,45,126,10,metallic)+rect(321,55,126,55,dark,'#526977')+rect(350,58,67,20,die)+rect(307,109,154,5,copper)+rect(280,116,212,12,'#79a99c')+heatArrow(380,48,'up');
 a+=label(382,14,'上部冷却器','middle',12)+label(473,43,'TIM','start',11)+label(380,148,'PCB / 焊端负责电连接','middle',12)+label(380,166,'热路向上（非电气隔离）','middle',12);
 return figureSVG(a,'0 0 520 200','顶部散热封装定性外形与热路径','自绘定性图 · 端子示意，不按比例，不可作为焊盘或引脚编号。橙色箭头表示热量主要流向。');
}
function tht(p){
 const four=p.view==='tht4',wide=p.id!=='TO220',x=wide?38:62,w=wide?190:144;
 let a=rect(x,8,w,47,metallic,'#8697a5',6)+'<circle cx="'+(x+w/2)+'" cy="25" r="9" fill="var(--panel,#fff)" stroke="#708898"/>'+rect(x,47,w,79,dark,'#6d808e',7);
 const n=four?4:3;for(let j=0;j<n;j++){const z=x+23+j*(w-46)/(n-1);a+=rect(z-4,120,8,41,copper,'#8a6748',1)}
 a+=label(x+w/2,83,wide?'TO-247':'TO-220','middle',15).replace('fill="currentColor"','fill="#f0f5fa"')+label(x+w/2,102,n+' 引线','middle',12).replace('fill="currentColor"','fill="#f0f5fa"')+label(x+w/2,180,four?'主电流端 + 独立驱动回流':'典型三端 · 共享 S/E 回流','middle',12);
 a+=rect(312,49,27,103,'#7c98a9')+rect(340,54,7,88,tim)+rect(348,54,11,72,metallic)+rect(360,54,35,72,dark,'#526977')+rect(361,79,12,23,die)+path('M386 128v32h22',copper,4)+path('M361 91h-18m9 -6l-9 6 9 6',heat,2.6);
 a+=label(325,39,'散热器','middle')+label(343,172,'界面材料／可能绝缘','middle',12)+label(396,106,'芯片','start',11)+label(396,61,'金属耳','start',11);
 return figureSVG(a,'0 0 510 193','通孔封装正面与背向散热示意','自绘封装识别示意 · 不按尺寸，不给定引脚次序；金属耳电位、绝缘片与装配以型号为准。');
}
function bottomSmd(p){
 const two=p.view==='dfn',toll=p.view==='toll';let a=rect(29,29,194,108,dark,'#627d8c',7)+label(126,21,toll?'TOLL · 无长引脚':two?'功率 DFN · 底端焊接':'D²PAK · 表面贴装','middle')+label(126,84,'塑封顶面','middle',15).replace('fill="currentColor"','fill="#eef4f6"');
 const n=toll?8:two?4:3;for(let j=0;j<n;j++){const x=40+j*(172/(n-1));a+=rect(x-4,132,8,two?11:18,copper,'#836144',1);if(two)a+=rect(x-4,24,8,11,copper,'#836144',1)}
 a+=label(126,171,'概念外观（不是封装尺寸图）','middle',12)+rect(293,29,190,108,dark,'#627d8c',7)+rect(311,43,154,64,metallic,'#8699a6',3)+label(388,68,'底部大焊盘','middle',14).replace('fill="currentColor"','fill="#253c49"')+label(388,88,'电位查端口图','middle',12).replace('fill="currentColor"','fill="#253c49"');
 for(let j=0;j<n;j++){const x=303+j*(169/(n-1));a+=rect(x-4,119,8,16,copper,'#836144',1);if(two)a+=rect(x-4,24,8,11,copper,'#836144',1)}
 a+=label(388,22,'底面概念','middle')+rect(288,148,200,12,'#79a99c')+heatArrow(388,120)+label(388,177,'向 PCB／底部冷却路径','middle',12);
 return figureSVG(a,'0 0 510 190','底部散热封装外形与底部焊盘定性示意','自绘定性图 · 示意底部冷却型，不等价于任一厂家焊盘图；多面散热或不同露铜网络须按实际数据资料。');
}
function moduleStack(p){
 const no=p.view==='moduleNoBase',layers=[
  ['芯片连接层',copper,8],['基板上铜（主节点）',copper,19],['绝缘陶瓷',cream,28],['基板下铜',copper,16],
  ...(!no?[['底板连接层',copper,7],['金属底板',metallic,28]]:[]),['TIM 导热界面材料',tim,14],['散热器／冷板','#7d9baa',29]
 ];
 let y=88,a=rect(68,50,112,38,die,'#5d7890',2)+rect(207,50,112,38,die,'#5d7890',2)+path('M103 50Q123 17 192 29T329 69',copper,4)+path('M246 50Q264 23 330 34',copper,4)+label(194,17,'互连：键合线 / 铜片（典型）','middle')+label(95,73,'芯片','start',14).replace('fill="currentColor"','fill="#233643"')+label(234,73,'芯片','start',14).replace('fill="currentColor"','fill="#233643"');
 const left=45,w=310;
 for(const [t,col,h] of layers){a+=rect(left,y,w,h,col,'#7891a0');a+=path('M'+(left+w)+' '+(y+h/2)+'h12','#76909e',1)+label(372,y+h/2+4,t,'start',h<10?10:12);y+=h}
 a+=heatArrow(23,112)+heatArrow(23,152)+label(7,198,'热 ↓','start',11);
 return figureSVG(a,'0 0 520 '+(y+19),no?'无底板功率模块静态分层示意':'带底板功率模块静态分层示意','自绘抽象层图 · '+(no?'省略传统厚金属底板及底板连接层。':'有底板型示例；其他产品可省略底板、采用不同基板与互连。')+' DBC/AMB 对应 A02，TIM 对应 A03；不代表具体模块的实际尺寸、芯片工艺或绝缘等级。');
}
function pressStack(){
 let a=rect(63,22,282,19,'#7d9baa')+rect(73,44,263,21,metallic,'#78919e')+rect(65,67,24,82,cream,'#8399a3',2)+rect(321,67,24,82,cream,'#8399a3',2)+rect(73,149,263,21,metallic,'#78919e')+rect(63,172,282,19,'#7d9baa');
 for(const x of [105,180,255])a+=rect(x,72,51,13,copper,'#9b7b4f')+rect(x+3,87,45,29,die,'#6f899d')+rect(x,118,51,23,copper,'#9b7b4f');
 a+=path('M108 68v-10m-6 6l6 4 6 -4 M292 150v10m-6 -6l6 -4 6 4',heat,2.2)+label(351,34,'上侧冷却器')+label(351,59,'上极板（功率端）')+label(351,87,'压力接触层')+label(351,107,'并列芯片单元')+label(351,140,'下压力接触')+label(351,167,'下极板（功率端）')+label(351,185,'下侧冷却器')+label(203,212,'外部绝缘壳/环与控制端按具体结构','middle',12);
 return figureSVG(a,'0 0 520 227','压接式模块典型极板与并列芯片接触静态分层图','自绘压接概念示意 · 不代表 StakPak 或任一具体料号内部细节，箭头仅示意相对夹持，未给定压力或尺寸。');
}
function illustration(p){
 if(p.view==='tht3'||p.view==='tht4')return tht(p);
 if(p.view==='tolt'||p.view==='qd')return topSmd(p);
 if(['toll','dfn','dpak'].includes(p.view))return bottomSmd(p);
 if(p.view==='module'||p.view==='moduleNoBase')return moduleStack(p);
 if(p.view==='press')return pressStack();
 return '';
}
const keysForPack=[['正式封装名称','formal'],['外形识别','outline'],['端子或焊盘','pins'],['主电流路径','current'],['驱动回流','driver'],['主要散热面','heat'],['裸露金属面电位','metal'],['隔离属性','insulation'],['装配方式','assembly'],['常见用途','uses'],['使用边界','warning']];
function factory(h){
 const {E,foreign,section}=h;
 const esc=v=>E(has(v)?txt(v):'—（未核实或不适用）');
 const para=v=>has(v)?'<p>'+E(txt(v))+'</p>':'';
 const empty=t=>'<p class="warn">'+E(t)+'</p>';
 const bullets=(a,missing)=>list(a).length?'<ul class="list">'+list(a).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':empty(missing);
 const dl=rows=>'<dl class="facts">'+rows.map(([k,v])=>'<dt>'+E(k)+'</dt><dd>'+esc(v)+'</dd>').join('')+'</dl>';
 const legacy=(title,body)=>body?'<details><summary>'+E(title)+'（原有资料）</summary>'+body+'</details>':'';
 const link=(url,label)=>{const u=foreign(url);return u?'<a href="'+u+'" target="_blank" rel="noopener noreferrer">'+E(label||'查看官方资料')+'</a>':has(url)?E(txt(url)):''};
 const hrefInfo=(r,title)=>{const k=typeof r==='object'&&r?(r.url||r.sourceURL||r.source):r;return link(k,title||(typeof r==='object'&&r?r.title:''))};
 const refs=items=>list(items).length?list(items).map(r=>'<div class="callout"><strong>'+hrefInfo(r,r.title||'原厂参考资料')+'</strong>'+para([r.manufacturer,r.revision,r.locator].filter(has).join(' · '))+para(r.scope)+'</div>').join(''):empty('暂无可核对的专项来源条目；保留原有资料。');
 const table=(headers,rows)=>'<div class="table"><table><thead><tr>'+list(headers).map(x=>'<th scope="col">'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+list(rows).map(r=>'<tr>'+list(r).map((x,i)=>(i===0?'<th scope="row">'+esc(x)+'</th>':'<td>'+esc(x)+'</td>')).join('')+'</tr>').join('')+'</tbody></table></div>';
 return {E,section,esc,para,empty,bullets,dl,legacy,link,hrefInfo,refs,table};
}
function packaging(d,db,f,h){
 if(!db)return '<div id="pk-packages">'+f.empty('封装专项静态资料暂未载入，不影响本器件其他正文及原有功能。')+'</div>';
 const ids=db.byDevice?.[d.id]??[],selected=list(db.packages).filter(p=>ids.includes(p.id));if(!selected.length)return '';
 const all=d.id===db.allOn,
  rows=selected.map(p=>[p.name,p.outline,p.driver,p.heat,p.metal]);
 return '<div id="pk-packages"><details '+(all?'open':'')+'><summary>功率封装识别与对照（'+selected.length+' 类'+(all?'，完整条目':'，相关参考')+'）</summary>'+
 '<p class="caption muted">'+f.E(db.scope)+' 此处为封装选识知识，不表示本器件每一种工艺都有所列全部封装。</p>'+
 f.table(['封装','外形','驱动回流','主要散热面','裸露金属电位'],rows)+
 selected.map(p=>'<details class="param"><summary>'+f.E(p.name)+' <small>'+f.E(p.formal)+'</small></summary>'+illustration(p)+f.dl(keysForPack.map(([k,v])=>[k,p[v]]))+f.refs(p.references)+'</details>').join('')+
 '<p class="caption">相关材料：'+list(db.relatedMaterials).map(h.entry).join('')+'</p>'+
 (!all?'<p class="caption">需要完整封装分类与所有示意图，参见：'+h.entry(db.allOn)+'</p>':'')+f.bullets(db.gaps,'')+'</details></div>';
}
export async function devicePage(d,h){
 const pk=d.powerKnowledge,f=factory(h),E=f.E,db=await packageData();
 const applications=list(pk.applications);
 // Reuse the existing IDs needed by bind(). All new sections use their own unique IDs.
 const title='<section class="panel" id="intro"><p class="muted">'+E(d.category+' / '+d.sub+' / '+d.id)+'</p><h1>'+E(d.name)+'</h1><p>'+E(d.en)+'</p>'+
 '<div class="uses"><strong>应用场景：</strong><span>'+(applications.length?applications.map((v,i)=>'<span class="useItem">'+E(txt(v))+(i+1<applications.length?'、':'')+'</span>').join(''):'专项应用场景暂未完善。')+'</span></div>'+
 (list(pk.aliases).length?'<p class="caption muted">别名与检索词：'+E(pk.aliases.join('、'))+'</p>':'')+
 '<div class="callout"><strong>一句话简介</strong>'+f.para(pk.summary||d.intro)+'</div>'+
 '<div class="row actions"><button id="favorite">'+(h.favorite?'★ 已收藏':'☆ 收藏')+'</button><button id="compareAdd">'+(h.compared?'已加入对比':'加入对比')+'</button></div>'+
 '<div class="quick">'+[['pk-appearance','外观/封装'],['pk-structure','内部结构'],['pk-working','工作原理'],['pk-parameters','关键参数'],['pk-characteristics','典型特性'],['pk-tradeoff','优点/局限'],['pk-failure','失效机理'],['pk-compare','同类对比'],['pk-models','型号/资料']].map(([id,t])=>'<button type="button" data-jump="'+id+'">'+E(t)+'</button>').join('')+'</div></section>';
 const figureLinks=list(pk.figures).length?list(pk.figures).map(r=>'<div class="callout"><strong>'+f.hrefInfo(r,r.title||'原厂结构图')+'</strong>'+f.para(r.locator)+f.para(r.caption)+'</div>').join(''):f.empty('本条目暂无可直接核对的专属内部图；仅以文字说明，不用通用结构冒充真实切片。');
 const sig=genericSymbol(d);
 const appearance=f.section('pk-appearance','外观、符号、引脚与封装','<div class="identity"><div>'+f.dl([['引脚与端子作用',pk.appearance?.pins],['常见封装',pk.appearance?.packages],['识别边界',pk.appearance?.notes]])+
 '<p class="caption muted">实际料号以原厂符号、引脚顺序、观察方向和封装图为准。</p></div><div class="media">'+(sig?sig+'<p class="caption muted">通用原理符号，不表示专属结构、具体反向通路或引脚编号。</p>':'<p class="caption muted">尚无已核对的专属符号文件；原厂内部/端口连接图见下文资料链接。</p>')+
 (h.photoHTML||f.empty('原有实物照片暂缺。新增原厂图只给链接，不复制许可未明图片。'))+'</div></div>'+
 packaging(d,db,f,h)+f.legacy('外观 3D 与结构资源',h.models));
 const structure=f.section('pk-structure','内部结构',list(pk.structure).length?list(pk.structure).map(x=>'<div class="callout"><strong>'+f.esc(x.region)+'</strong>'+f.para(x.description)+'</div>').join('')+
 '<h3>原理与结构资料定位</h3>'+figureLinks+f.legacy('旧版简化等效与结构说明',h.legacyDetails):figureLinks+f.legacy('旧版简化等效与结构说明',h.legacyDetails));
 const working=f.section('pk-working','工作原理',list(pk.working).length?list(pk.working).map((x,i)=>'<div class="callout"><strong>'+String(i+1)+'．'+f.esc(x.state)+'</strong>'+f.para(x.description)+'</div>').join('')+f.legacy('原有动画 / 交互资源',h.anim):f.empty('专项工作状态资料待补。')+f.legacy('原有动画 / 交互资源',h.anim));
 const parameters=f.section('pk-parameters','关键参数',
 '<p class="caption muted">以下字段说明物理含义及原厂读法，不构成具体料号保证值；原厂 Typ 典型值、Min/Max 条件限值与绝对最大额定值应区分。</p>'+
 (list(pk.parameters).length?list(pk.parameters).map(x=>'<details class="param"><summary>'+f.esc(x.symbol)+' · '+f.esc(x.zh)+' <small>'+f.esc(x.unit)+'</small></summary>'+f.dl([['英文名称',x.en],['物理含义',x.meaning],['影响因素',x.factors],['规格书读法',x.read],['常见误解',x.misconception]])+'</details>').join(''):f.empty('专项参数内容待补。'))+f.legacy('旧版参数与型号信息',h.ps));
 const characteristics=f.section('pk-characteristics','典型特性及曲线读法',
 list(pk.characteristics).length?list(pk.characteristics).map(x=>'<div class="callout"><strong>'+f.esc(x.title)+'</strong>'+f.para(x.description)+'<p class="caption muted">'+f.hrefInfo(x.source,'原厂资料')+(has(x.locator)?' · '+E(txt(x.locator)):'')+'</p></div>').join(''):f.empty('本条暂无可核实的专项曲线或定性特性资料。'));
 const strengths=f.section('pk-tradeoff','优点与局限','<h3>有条件的优势</h3>'+f.bullets(pk.strengths,'优势待补。')+'<h3>使用限制与易混淆点</h3>'+f.bullets(pk.limitations,'限制待补。')+f.legacy('原有选型及计算工具',h.selection));
 const failures=f.section('pk-failure','常见失效机理',
 list(pk.failures).length?f.table(['现象','物理原因','敏感部位'],pk.failures.map(x=>[x.symptom,x.cause,x.sensitive])):f.empty('未核实专项失效机理。'));
 const comparisons=f.section('pk-compare','同类对比',
 list(pk.comparisons?.headers).length&&list(pk.comparisons?.rows).length?f.table(pk.comparisons.headers,pk.comparisons.rows)+'<p class="caption muted">各条目按结构和使用条件对比；不同测试工况的原厂实参不直接排名。</p>':f.empty('同类专项对比暂缺。'));
 const models=f.section('pk-models','代表型号及参考资料',
 (list(pk.models).length?list(pk.models).map(m=>'<details class="param"><summary>'+f.esc(m.part)+' · '+f.esc(m.manufacturer)+'</summary>'+
 f.dl([['封装',m.package],['结构归类依据',m.structureStatus],['版本 / 页码 / 图号',[m.revision,m.locator].filter(has).join(' · ')]])+
 '<p>'+f.hrefInfo(m.source,'原厂规格书')+'</p>'+
 (list(m.specs).length?f.table(['参数','数值','数据性质','适用测试条件'],m.specs.map(x=>[x.parameter,x.value,x.kind,x.conditions])):f.empty('暂无已核查的具体参数；不以家族数据代替本料号。'))+'</details>').join(''):f.empty('尚未核实可明确归入本条结构的代表型号，不编造实参。'))+
 '<h3>资料出处</h3>'+f.refs(pk.references)+'<h3>资料缺口与边界</h3>'+f.bullets(pk.gaps,'未公开/未能合法取得的具体型号结构、图纸或实测资料按上文边界处理。')+
 f.legacy('原有应用手册与参考设计入口',h.ap)+f.legacy('原有参考资料',h.sources));
 const related=f.section('pk-related','关联器件',[...new Set([...list(pk.related),...list(d.related)])].map(h.entry).filter(Boolean).join('')||f.empty('暂无关联条目。'));
 return title+appearance+structure+working+parameters+characteristics+strengths+failures+comparisons+models+related;
}

// Independent package route; classification entries are not additional device IDs.
export function packagePage(id,db,h,supplement){
 const f=factory(h),p=list(db?.packages).find(x=>x.id===id);
 if(!p)return f.section('package-missing','未找到封装',f.empty('封装编号无效。'));
 const related=Object.entries(db.byDevice||{}).filter(([did,ids])=>list(ids).includes(id)&&did!==db.allOn).map(([did])=>h.entry(did)).filter(Boolean);
 const extra=list(supplement?.packages||supplement).find(q=>q.id===id),newFigures=list(extra?.figures).filter(a=>typeof a.path==='string'&&/^assets\/[A-Za-z0-9_./%-]+$/.test(a.path)&&!a.path.includes('..'));
 const images=newFigures.map(a=>'<figure class="k13-figure"><div class="k13-image"><img loading="lazy" src="./'+f.E(a.path)+'" alt="'+f.E(a.title)+'"></div><figcaption><strong>'+f.E(a.title)+'</strong> '+f.E(a.dataType)+f.para(a.caption)+'<button data-k13-image="'+f.E(a.path)+'" data-k13-title="'+f.E(a.title)+'" class="k13-enlarge">放大查看</button></figcaption></figure>').join('');
 return '<article class="k13-page k13-package-item"><section class="panel" id="pkg-'+f.E(id)+'"><div class="k13-eyebrow">功率半导体 / 功率封装 · 独立索引（不计器件 ID）</div><h1>'+f.E(p.name)+'</h1>'+f.para(p.formal)+'<div class="k13-two"><div>'+f.dl(keysForPack.map(([k,v])=>[k,p[v]]))+'</div><div>'+(images||illustration(p))+'</div></div>'+f.para(extra?.lead||extra?.notes)+f.dl([['补充热路径',extra?.thermal||'见以上热路径'],['补充裸露金属电位',extra?.metal||'见型号资料'],['补充驱动回路',extra?.driver||'见典型图'],['装配与替代边界',extra?.boundary||'按原厂尺寸、引脚和热路逐项核对']])+'</section>'+f.section('pkg-difference','同类封装区别',Array.isArray(extra?.comparison)&&extra.comparison.length?f.bullets(extra.comparison,'')+f.table(['封装','主要散热面','驱动回流','裸露金属电位'],list(db.packages).map(z=>[z.name,z.heat,z.driver,z.metal])):extra?.comparison?.headers?f.table(extra.comparison.headers,extra.comparison.rows):f.table(['封装','主要散热面','驱动回流','裸露金属电位'],list(db.packages).map(z=>[z.name,z.heat,z.driver,z.metal])))+f.section('pkg-references','原厂资料与封装边界',f.refs([...list(p.references),...list(extra?.references)])+f.bullets([...list(db.gaps),...list(extra?.gaps).map(g=>g.reason||g)],'暂无补充缺口'))+f.section('pkg-related','关联器件及散热材料',related.join('')+'<h3>基板与导热界面</h3>'+list(db.relatedMaterials).map(h.entry).join('')+'<h3>全部11类</h3><div class="k13-package-links">'+list(db.packages).map(z=>'<a href="#package-'+f.E(z.id)+'">'+f.E(z.name)+'</a>').join('')+'</div><p class="caption muted">旧压接式 IGBT 模块入口仍保留：'+h.entry(db.allOn)+'</p>')+'</article>';
}

