import {list} from './effective.mjs';
const E=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const S=x=>Array.isArray(x)?x.map(S).filter(Boolean).join('；'):x&&typeof x==='object'?Object.values(x).map(S).filter(Boolean).join('；'):String(x??'');
const ref=r=>typeof r.url==='string'&&r.url.startsWith('https://')?'<p><a href="'+E(r.url)+'" target="_blank" rel="noopener noreferrer">'+E(r.title||r.url)+'</a> <small>'+E([r.revision,r.locator].filter(Boolean).join(' · '))+'</small></p>':'';
const group=(d)=>d.effective||{parameters:[],models:[],references:[]};
const row=(t,values)=>'<tr><th scope="row">'+E(t)+'</th>'+values.map(v=>'<td>'+v+'</td>').join('')+'</tr>';
const grid=(d)=>list(group(d).parameters).map(p=>'<details class="param"><summary>'+E([p.symbol,p.name,p.unit].filter(Boolean).join(' · '))+'</summary><p>'+E(p.meaning)+'</p><p>'+E([p.conditions,p.reading,p.pitfall,p.origin].filter(Boolean).join(' · '))+'</p></details>').join('');
export function compareHtml(active){
 if(!active.length)return '';
 const first=active.map(d=>{const v=d.knowledgeV13,f=list(v?.figures)[0];return f&&/^assets\/[A-Za-z0-9_./%-]+$/.test(f.path)&&!f.path.includes('..')?'<img loading="lazy" src="'+E(f.path)+'" alt="'+E(f.title)+'"><p class="caption">'+E(f.dataType)+'</p>':''});
 const infos=[
 row('图解',first),
 row('核心结构',active.map(d=>E(group(d).lead||d.intro))),
 row('最易混淆的差异',active.map(d=>E(group(d).confusion||'—'))),
 row('应用场景',active.map(d=>E(list(group(d).applications).map(x=>x.title).join('、')||d.applications))),
 row('主要封装',active.map(d=>E(S(d.knowledgeV13?.appearance?.packages||d.profile?.packages)))),
 row('关键参数（重点）',active.map(d=>E(list(group(d).parameters).slice(0,6).map(p=>p.symbol||p.name).join('、')))),
 row('具体型号',active.map(d=>E(list(group(d).models).map(m=>m.part||m.label||m.id).join('、')||list(d.exampleModels).join('、')||'未核实'))),
 row('全部适用参数（含条件）',active.map(d=>'<details><summary>展开 '+list(group(d).parameters).length+' 项</summary>'+grid(d)+'</details>')),
 row('原厂资料',active.map(d=>'<details><summary>展开 '+list(group(d).references).length+' 条</summary>'+list(group(d).references).map(ref).join('')+'</details>'))
 ];
 return '<div class="k13-compare"><div class="table"><table><thead><tr><th>对比维度</th>'+active.map(d=>'<th><button data-id="'+E(d.id)+'">'+E(d.name)+'</button> <button data-remove="'+E(d.id)+'">移除</button></th>').join('')+'</tr></thead><tbody>'+infos.join('')+'</tbody></table></div><p class="caption muted">条件和来源不同不直接排名；展开查看所有适用参数与可追溯资料。</p></div>';
}
