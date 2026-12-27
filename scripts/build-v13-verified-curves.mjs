import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const rows=JSON.parse(fs.readFileSync(path.join(root,'knowledge-v13/verified-curve-points.json'),'utf8')),out={};
const E=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const cols=['#176cba','#bc641b','#248b78','#8353aa'];
const fmt=v=>Number(v.toPrecision(4)).toString();
for(const d of rows){
 const points=d.series.flatMap(s=>s.points),xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
 const minx=Math.min(...xs),maxx=Math.max(...xs),lx=d.xScale==='log',ly=d.yScale==='log';
 const tX=x=>lx?Math.log10(x):x,tY=y=>ly?Math.log10(y):y;
 const x0=tX(minx),x1=tX(maxx);
 const rawY=ys.map(tY),low=Math.min(...rawY),high=Math.max(...rawY),span=high-low||1;
 const y0=ly?Math.floor(low):Math.max(0,low-span*.15),y1=ly?Math.ceil(high):high+span*.17;
 const W=760,H=460,L=90,R=30,T=78,B=124;
 const X=x=>L+(W-L-R)*(tX(x)-x0)/(x1-x0||1),Y=y=>H-B-(H-B-T)*(tY(y)-y0)/(y1-y0||1);
 const yTicks=ly?Array.from({length:y1-y0+1},(_,i)=>10**(y0+i)):Array.from({length:5},(_,i)=>y0+(y1-y0)*i/4);
 const xTicks=[...new Set(xs)].sort((a,b)=>a-b);
 let body='<rect width="760" height="460" fill="#ffffff"/><text x="24" y="31" font-size="20" font-weight="700">'+E(d.title)+'</text><text x="24" y="53" font-size="14" fill="#365572">'+E(d.model)+' · '+E(d.type)+'</text>';
 body+='<text x="'+L+'" y="71" font-size="14" font-weight="600">'+E(d.y+(ly?' 对数轴':''))+'</text><text x="'+(W-R)+'" y="'+(H-B+46)+'" text-anchor="end" font-size="14" font-weight="600">'+E(d.x+(lx?' 对数轴':''))+'</text>';
 for(const x of xTicks)body+='<path d="M'+X(x)+' '+T+'V'+(H-B)+'" stroke="#e3e9ee" stroke-dasharray="3 3"/><text x="'+X(x)+'" y="'+(H-B+21)+'" text-anchor="middle" font-size="13">'+E(fmt(x))+'</text>';
 for(const y of yTicks)body+='<path d="M'+L+' '+Y(y)+'H'+(W-R)+'" stroke="#e3e9ee" stroke-dasharray="3 3"/><text x="'+(L-9)+'" y="'+(Y(y)+4)+'" text-anchor="end" font-size="13">'+E(fmt(y))+'</text>';
 body+='<path d="M'+L+' '+T+'V'+(H-B)+'H'+(W-R)+'" stroke="#35536b" stroke-width="1.4" fill="none"/>';
 for(let i=0;i<d.series.length;i++){
  const s=d.series[i],cl=cols[i%cols.length],coords=s.points.map(([x,y])=>[X(x),Y(y)]);
  if(coords.length>1)body+='<polyline points="'+coords.map(p=>p.join(',')).join(' ')+'" stroke="'+cl+'" stroke-width="2.4" stroke-dasharray="'+(s.kind==='A'?'5 5':'0')+'" fill="none"/>';
  for(let j=0;j<s.points.length;j++){const [px,py]=coords[j],[x,y]=s.points[j];body+='<circle cx="'+px+'" cy="'+py+'" r="4.6" fill="'+cl+'" stroke="#fff" stroke-width="1.1"><title>'+E(s.label+' : '+x+' / '+y)+'</title></circle>';}
  const ly0=H-61+18*i;
  body+='<line x1="24" x2="42" y1="'+ly0+'" y2="'+ly0+'" stroke="'+cl+'" stroke-width="3"/><text x="49" y="'+(ly0+4)+'" font-size="13">'+E(s.label)+' · '+E(s.points.map(q=>fmt(q[0])+': '+fmt(q[1])).join(' / '))+'</text>';
 }
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="760" height="460" viewBox="0 0 760 460" role="img" aria-label="'+E(d.title)+'" font-family="Microsoft YaHei,Arial,sans-serif" fill="#16324a">'+body+'</svg>';
 const rel='assets/knowledge-v13/VERIFIED-'+d.id+'-'+d.tag+'.svg';fs.writeFileSync(path.join(root,rel),svg+'\n');
 const q=out[d.id]??={figures:[],characteristics:[]};
 q.figures.push({path:rel,kind:'characteristic',title:d.title,caption:d.model+' · '+d.conditions+' · '+d.locator+'。 '+d.limit,sourceRefs:[d.source],dataType:d.type,verifiedPoints:d.series});
 q.characteristics.push({title:d.title,reading:d.reading,limit:d.limit,source:d.source,locator:d.locator});
}
fs.writeFileSync(path.join(root,'knowledge-v13/curve-overlay.json'),JSON.stringify(out,null,2)+'\n');
console.log(JSON.stringify({charts:rows.length,deviceIds:Object.keys(out)}));
