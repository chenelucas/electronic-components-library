import {symbol} from './illustrate.mjs'
export function profileHtml(d,E,photoHTML){
 const p=d.profile
 if(!p)return '<p>'+E(d.intro)+'</p>'
 return '<div class="identity"><div><p class="lead">'+E(d.intro)+'</p><dl class="facts">'+[['端口功能',p.pins],['常见封装',d.example?.package&&d.example.package!=='系列参数'?d.example.package:p.packages],...(d.example?.use&&d.example.use!==d.applications?[['该型号用途',d.example.use]]:[])].map(([k,v])=>'<dt>'+k+'</dt><dd>'+E(v)+'</dd>').join('')+'</dl><p class="caption muted">接线前请核对所选料号的引脚编号与视图方向。'+(photoHTML?'':'实物图待补。')+'</p></div><div class="media">'+symbol(p.symbol)+photoHTML+'</div></div>'
}
export function specs(d,E){
 const a=d.example
 if(!a)return ''
 const extra=a.extraRows?'<details><summary>附加电气参数 · '+a.extraRows.length+' 项</summary><div class="table"><table><thead><tr><th>项目</th><th>规格</th><th>性质</th><th>条件</th></tr></thead><tbody>'+a.extraRows.map(row=>'<tr>'+row.map(x=>'<td>'+E(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></details>':''
 return '<div class="example"><div class="row"><b>'+E(a.brand)+'　'+E(a.no)+'</b><span class="chip">'+E(a.package)+'</span></div><p class="caption muted">同类器件的具体料号案例 · '+E(a.source)+' · 数值只适用于表列条件</p><div class="table"><table><thead><tr><th>项目</th><th>规格</th><th>性质</th><th>条件</th></tr></thead><tbody>'+a.rows.map((row,j)=>'<tr>'+[row[0],row[1],a.ratings[j],row[2]].map(x=>'<td>'+E(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'+extra+'<div class="callout"><strong>工程读法　'+E(a.formula)+'</strong><p>'+E(a.meaning)+'</p></div></div>'
}
// Explicit equations and assumptions for illustrative comparisons only.
export function comparePlot(active){
 const ids=active.map(d=>d.id)
 let lines,xlabel,ylabel,caption
 if(ids.length<2)return ''
 if(active.every(d=>d.category==='电容')){
  lines=[['低寄生',1,5,1],['较大容量',10,20,3],['大容量',100,100,8]]
  xlabel='频率 / Hz';ylabel='|Z| / Ω'
  caption='串联 RLC 模型，|Z|=√(ESR²+(ωL−1/ωC)²)。三组假设不绑定上表器件。每组依次为 C (μF)、ESR (mΩ)、ESL (nH)。'
 }else if(ids.every(x=>/^(M\d|I\d|S0[12]|N0[13])/.test(x))){
  lines=[['等效电阻 A',12],['等效电阻 B',40],['压降模型',0,1.2,10]]
  xlabel='直流通态电流 / A';ylabel='导通损耗 / W'
  caption='工程假设，与具体料号无关。两条电阻曲线按 I²R 计算，R 用 mΩ。压降模型按 1.2I + 0.01I² 计算。恒温连续导通，不含开关与驱动损耗。'
 }else return ''
 const cap=active[0].category==='电容',colors=['#018583','#cb7421','#6476dc']
 const paths=lines.map(([n,a,b,c],j)=>{
  const pts=Array.from({length:161},(_,i)=>{
   const x=i/160,w=2*Math.PI*10**(2+6*x),i0=x*50
   const y=cap?(Math.log10(Math.hypot(b/1000,w*c*1e-9-1/(w*a*1e-6)))+3)/7:(a?i0*i0*a/1000:b*i0+i0*i0*c/1000)/100
   return (44+365*x)+','+(185-y*155)
  })
  return '<polyline stroke="'+colors[j]+'" fill="none" stroke-width="2.3" points="'+pts.join(' ')+'"/>'
 })
 const ticks=(cap?['1m','10m','0.1','1','10','100','1k','10k']:['0','20','40','60','80','100']).map((v,j,l)=>'<text x="39" text-anchor="end" y="'+(190-155*j/(l.length-1))+'">'+v+'</text>').join('')
 return '<div class="comparePlot"><h3>特性对照 · 假设模型</h3><p>'+caption+'</p><svg class="spark" viewBox="0 0 435 213"><path d="M44 30V185H409" stroke="currentColor" fill="none"/>'+ticks+paths.join('')+'<text x="43" y="15">'+ylabel+'</text><text x="43" y="203">'+(cap?'100':'0')+'</text><text x="214" y="203" text-anchor="middle">'+xlabel+'</text><text x="410" y="203" text-anchor="end">'+(cap?'100M':'50')+'</text></svg><div class="row">'+lines.map(([n,...v],j)=>'<span class="chip" style="border-left:5px solid '+colors[j]+'">'+n+' '+(cap?v.join(' / '):v[0]||'')+'</span>').join('')+'</div></div>'
}
