import {detail} from './page-data.mjs';
import {modelOptions,getModel,engineeringReferences,mountData,mountCompare} from './data.mjs';
const E=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const chapters=[['mos-name','名称/简介'],['mos-use','应用场景'],['mos-intro','简介及特点'],['mos-appearance','实物与封装'],['mos-structure','内部结构'],['mos-equivalent','等效模型'],['mos-params','关键参数'],['mos-curves','特性曲线'],['mos-switching','开关实验'],['mos-calc','工程计算'],['mos-boundary','适用边界'],['mos-reliability','失效排查'],['mos-compare','专项对比'],['mos-refs','原厂资料']];
const section=(id,title,body)=>'<section class="panel" id="'+id+'"><h2>'+title+'</h2>'+body+'</section>';
const host=id=>'<div class="mos-module" data-mos-module="'+id+'"></div>';
const sourceNames={physics:'MOSFET 技术与结构（Infineon）',loss:'MOSFET 损耗与同步整流选型',driver:'MOSFET/IGBT 栅极驱动设计（TI）',voltage:'漏源耐压与击穿定义',shield:'屏蔽栅结构（onsemi AN-4158）',sj:'超结技术（Infineon 应用资料）'};
const external=(url,label)=>/^https:\/\//.test(url)?'<a target="_blank" rel="noopener noreferrer" href="'+E(url)+'">'+E(label)+'</a>':'';
const referenceHtml=id=>'<h3>具体型号原厂资料</h3>'+(modelOptions(id).length?modelOptions(id).map(o=>{const m=getModel(o.id);return '<div class="callout"><strong>'+E(o.label)+'</strong><p>'+E(m.structureEvidence)+'</p><p>'+m.sources.map(a=>external(a.url,a.title)).join('；')+'</p></div>'}).join(''):'<p class="warn">当前没有经过核实的本类型专属具体型号资料。以下仅为共用物理原理与测试方法参考。</p>')+'<details><summary>共用结构/特性/驱动参考</summary><ul>'+Object.entries(engineeringReferences).map(([k,url])=>'<li>'+external(url,sourceNames[k]||k)+'</li>').join('')+'</ul></details>';
export function symbol(id){
 const p=id==='M05',depl=id==='M06',ch=depl?'M73 38V102':'M73 38V52M73 60V77M73 87V102',top=p?'S':'D',bottom=p?'D':'S';
 return '<svg class="mos-symbol" viewBox="0 0 190 145" role="img" aria-label="'+(p?'P沟道增强型':depl?'N沟道耗尽型':'N沟道增强型')+' 功率 MOSFET 简化符号，含体二极管"><g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M22 70H54M54 36V104M100 14V44H73 '+ch+' M73 94H100V131M73 69H89V'+(p?'44':'94')+'H100M100 26H147V69M147 90V119H100"/><path d="'+(p?'M83 65L88 69L83 73':'M82 65L77 69L82 73')+' M139 69H155M139 90L147 70L155 90Z"/></g><g fill="currentColor" font-size="13"><text x="7" y="74">G</text><text x="94" y="11">'+top+'</text><text x="94" y="143">'+bottom+'</text><text x="119" y="60">K</text><text x="119" y="98">A</text></g></svg>';
}
export function devicePage(d,h){
 const x=detail[d.id],photos=d.assets.photos.map(h.photo).join(''),models=h.models,original=h.legacyDetails,refs=h.sources,related=h.related;
 const uses=d.applications||d.profile?.applications||'—';
 return '<article class="mosfet-page" data-mos-id="'+d.id+'">'+
 section('mos-name','<span class="muted">'+E(d.category+' / '+d.id+' · 功率半导体 / Si MOSFET')+'</span>','<h1>'+E(d.name)+'</h1><p>'+E(d.en)+' · '+E(x.abbr)+'</p><div class="row actions"><button id="favorite">'+(h.favorite?'★ 已收藏':'☆ 收藏')+'</button><button id="compareAdd">'+(h.compared?'已加入对比':'加入对比')+'</button></div><nav class="mos-quick" aria-label="MOSFET详情快速跳转">'+chapters.slice(1).map(([id,label],i)=>'<button type="button" data-jump="'+id+'">'+(i+2)+' '+label+'</button>').join('')+'</nav>')+
 section('mos-use','02 应用场景','<p class="uses"><strong>应用场景：</strong>'+E(uses)+'</p>')+
 section('mos-intro','03 器件简介及特点','<p>'+E(x.lead)+'</p><div class="mos-feature-grid"><div><strong>技术特点</strong><p>'+E(x.advantages)+'</p></div><div><strong>使用重点</strong><p>'+E(x.design)+'</p></div></div><details><summary>原有资料：结构、工艺与简化等效</summary>'+original+'</details>')+
 section('mos-appearance','04 实物、电路符号及常见封装','<div class="mos-feature-grid"><div>'+symbol(d.id)+'<p class="caption">简化带体二极管的电气符号；引脚排序、封装金属片连接以原厂为准。'+(d.id==='M05'?'P沟道：源极 S 位于高电位端，D→S 为体二极管正向。':d.id==='M06'?'N沟道常开：连续通道表示耗尽型，VGS=0 默认导通。':'N沟道：S→D 为体二极管正向。')+'</p></div><div><strong>常见封装</strong><p>'+E(d.profile?.packages||'具体料号决定')+'</p><strong>端口</strong><p>'+E(d.profile?.pins||'G 栅极、D 漏极、S 源极')+'</p></div></div>'+(photos?'<div class="mos-feature-grid">'+photos+'</div>':'<p class="warn">尚无经许可核对的本条真实照片，以下不以教学图冒充实物。</p>')+'<details><summary>既有真实封装 3D、结构资源与爆炸状态</summary>'+models+'</details>')+
 section('mos-structure','05 内部结构与动态工作原理',host('structure')+'<details><summary>原有动态资源与实验</summary>'+h.anim+'</details>')+
 section('mos-equivalent','06 等效电路及寄生参数',host('equivalent'))+
 section('mos-params','07 关键参数详细说明','<div class="mos-model-select"><label for="mos-model">具体型号（参数/曲线/计算/实验同步）</label><select id="mos-model"><option value="">教学模型 / 结构级知识</option>'+modelOptions(d.id).map(x=>'<option value="'+E(x.id)+'">'+E(x.label)+'</option>').join('')+'</select><span class="caption">未查到某项原厂数据时保持缺失，不以其他型号填补。</span></div>'+host('data')+'<details><summary>原有参数资料（历史口径，以上方逐项核验为准）</summary>'+h.ps+'</details>')+
 section('mos-curves','08 交互式电气特性曲线',host('curves'))+
 section('mos-switching','09 动态开关交互实验',host('switching'))+
 section('mos-calc','10 工程计算与选型',host('calculators')+'<p>'+E(x.design)+'</p><details><summary>原有计算工具（兼容入口）</summary>'+h.selection+'</details>')+
 section('mos-boundary','11 优缺点与适用边界','<div class="mos-feature-grid"><div><strong>优点</strong><p>'+E(x.advantages)+'</p></div><div><strong>限制</strong><p>'+E(x.limits)+'</p></div></div>')+
 section('mos-reliability','12 失效机理与排查方法','<div class="table"><table><thead><tr><th>可能现象/失效</th><th>排查和评估方法</th></tr></thead><tbody>'+x.checks.map(([k,v])=>'<tr><td>'+E(k)+'</td><td>'+E(v)+'</td></tr>').join('')+'</tbody></table></div><p class="caption">故障排查以安全断电检查、合格隔离测量和原厂限制为前提；这些为工程建议，不代表器件已经通过可靠性验证。</p>')+
 section('mos-compare','13 MOSFET 同类器件与型号对比',host('compare')+related)+
 section('mos-refs','14 规格书及参考资料','<p class="caption">专项原厂参数与曲线的出处、版本和页码在参数/曲线模块逐项标示。以下保留已收录参考资料。</p>'+referenceHtml(d.id)+refs+'<details><summary>既有应用资料入口</summary>'+h.ap+'</details>')+
 '</article>';
}
const modules={
 structure:()=>import('./structure.mjs?v=1.1.0').then(x=>x.mountStructure),
 equivalent:()=>import('./equivalent.mjs?v=1.1.0').then(x=>x.mountEquivalent),
 data:()=>Promise.resolve(mountData),
 curves:()=>import('./curves.mjs?v=1.1.0').then(x=>x.mountCurves),
 switching:()=>import('./switching.mjs?v=1.1.0').then(x=>x.mountSwitching),
 calculators:()=>import('./calculators.mjs?v=1.1.0').then(x=>x.mountCalculators),
 compare:()=>Promise.resolve(mountCompare)
};
function css(path){let el=document.querySelector('link[href="'+path+'"]');if(!el){el=document.createElement('link');el.rel='stylesheet';el.href=path;document.head.append(el)}}
export function bindPage(article,id,main){
 css('./mosfet/page.css?v=1.1.0');css('./mosfet/structure.css?v=1.1.0');css('./mosfet/equivalent.css?v=1.1.0');css('./mosfet/engineering.css?v=1.1.0');
 let disposed=false,model=null,tick=0,stop=new Map(),visible=new Set(),lastHighlight=null;const select=article.querySelector('#mos-model');
 const fields=[...article.querySelectorAll('[data-mos-module]')];const byName=new Map(fields.map(x=>[x.dataset.mosModule,x]));
 const clear=k=>{const fn=stop.get(k);if(typeof fn==='function')try{fn()}catch{}stop.delete(k)};
 function launch(name){
  const node=byName.get(name);if(!node||disposed||stop.has(name))return;
  const epoch=tick,prior=model;let cancelled=false;
  const abort=()=>{cancelled=true};stop.set(name,abort);node.textContent='正在载入 '+name+'…';
  modules[name]().then(mount=>{if(disposed||cancelled||epoch!==tick)return;if(typeof mount!=='function')throw Error('模块接口未就绪');
   node.replaceChildren();const fn=mount(node,{id,model:prior});if(typeof fn==='function')stop.set(name,fn);else stop.set(name,()=>{});if(lastHighlight&&['data','curves','switching','equivalent','structure'].includes(name))document.dispatchEvent(new CustomEvent('mosfet-highlight',{bubbles:true,detail:{...lastHighlight,replay:true}}));
  }).catch(err=>{if(disposed||cancelled||epoch!==tick)return;clear(name);node.textContent='模块读取失败：'+err.message;const button=document.createElement('button');button.textContent='重试';button.onclick=()=>launch(name);node.append(button)});
 }
 const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){const name=entry.target.dataset.mosModule;visible.add(name);launch(name)}},{root:main,rootMargin:'240px'});
 fields.forEach(x=>{x.textContent='滚动到此处自动加载交互模块。';observer.observe(x)});
 launch('structure');
 const modelChange=()=>{model=select.value||null;tick++;for(const name of [...stop.keys()])clear(name);for(const name of visible)launch(name);launch('structure')};
 select.addEventListener('change',modelChange);
 const highlight=e=>{const {symbol,replay}=e.detail||{};if(!symbol||replay||!article.isConnected)return;lastHighlight=e.detail;const k=/VGS|Ciss|Coss|Crss|Qg|Qrr|Eoss|Qoss|RDS|ID|SOA|VDS|Co\(/i.test(symbol)?['structure','equivalent','data','curves','switching']:['data','switching','structure','equivalent'];
  for(const name of k){visible.add(name);launch(name)}
 };
 document.addEventListener('mosfet-highlight',highlight);
 return ()=>{disposed=true;tick++;observer.disconnect();select.removeEventListener('change',modelChange);document.removeEventListener('mosfet-highlight',highlight);for(const name of [...stop.keys()])clear(name)};
}
