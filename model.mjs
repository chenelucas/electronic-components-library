
/** Viewer for attributed, locally stored KiCad external package meshes. */
const el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n};
const clamp=(a,x,b)=>Math.max(a,Math.min(x,b));
const url=(p)=>new URL(p,import.meta.url);
const validExternal=(p)=>typeof p==='string'&&/^https:\/\/(github\.com\/KiCad\/|www\.kicad\.org\/|creativecommons\.org\/)/.test(p);
const AX=.75, EL=.48, ZOOM=1;
function anchor(label,href){const a=el('a',label);a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a}
function shader(gl,type,s){
 const sh=gl.createShader(type);gl.shaderSource(sh,s);gl.compileShader(sh);
 if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){const info=gl.getShaderInfoLog(sh);gl.deleteShader(sh);throw Error(info||'WebGL shader');}
 return sh;
}
const vertex='attribute vec3 position, normal, color;uniform vec2 angle,scale;varying vec3 lit;vec3 rot(vec3 p){float a=cos(angle.x),b=sin(angle.x), c=cos(angle.y),d=sin(angle.y);vec3 q=vec3(a*p.x-b*p.y,b*p.x+a*p.y,p.z);return vec3(q.x,c*q.y-d*q.z,d*q.y+c*q.z);}void main(){vec3 p=rot(position);float l=.71+.29*max(0.,dot(rot(normal),vec3(.40,.65,-.63)));lit=color*l;gl_Position=vec4(p.x*scale.x,p.y*scale.y,p.z*.6,1.);}';
const frag='precision mediump float;varying vec3 lit;void main(){gl_FragColor=vec4(lit,1.);}';
export function unpackMesh(m){
 if(!m||m.format!=='kicad-vrml-mesh-v1')throw Error('不支持的模型格式');
 const {vertices:v,triangles:t,colors}=m;
 if(!Array.isArray(v)||v.length<9||v.length%3||v.length>450000||!v.every(Number.isFinite)||!Array.isArray(t)||t.length%4||!t.length||t.length>180000||!Array.isArray(colors)||!colors.length)throw Error('几何数据不完整');
 const lo=[Infinity,Infinity,Infinity],hi=lo.map(()=>-Infinity);
 for(let i=0;i<v.length;i++){const j=i%3;lo[j]=Math.min(lo[j],v[i]);hi[j]=Math.max(hi[j],v[i])}
 const mid=lo.map((x,j)=>(x+hi[j])*.5);let sz=Math.hypot(...hi.map((x,j)=>x-lo[j]))*.5;
 if(!(sz>0))throw Error('几何尺寸无效');
 const out=new Float32Array(t.length*27/4);let idx=0;
 for(let i=0;i<t.length;i+=4){
  const p=t.slice(i,i+3),c=colors[t[i+3]];
  if(p.some(x=>!Number.isInteger(x)||x<0||x>=v.length/3)||!Array.isArray(c)||c.length!==3||c.some(x=>!Number.isInteger(x)||x<0||x>255))throw Error('网格索引或颜色无效');
  const a=p[0]*3,b=p[1]*3,d=p[2]*3;
  const ux=v[b]-v[a],uy=v[b+1]-v[a+1],uz=v[b+2]-v[a+2],wx=v[d]-v[a],wy=v[d+1]-v[a+1],wz=v[d+2]-v[a+2];
  let nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;
  const len=Math.hypot(nx,ny,nz);if(len<1e-12)continue;
  nx/=len;ny/=len;nz/=len;
  for(const n of p){const j=n*3;out.set([(v[j]-mid[0])/sz,(v[j+1]-mid[1])/sz,(v[j+2]-mid[2])/sz,nx,ny,nz,c[0]/255,c[1]/255,c[2]/255],idx);idx+=9}
 }
 if(!idx)throw Error('模型没有可显示的面');
 return out.subarray(0,idx);
}
export function mountModel(host,asset){
 const controller=new AbortController();let live=true,gl,prog,buf,resize,raf=0,count=0,az=AX,alt=EL,zoom=ZOOM,points=new Map(),retry=null;
 const section=el('section'), header=el('div'), title=el('strong',asset?.title||'3D 封装');
 const note=el('small','实际外部封装几何；不是制造商料号模型或内部结构。');
 header.append(title,el('br'),note);
 const msg=el('p');msg.setAttribute('role','status');
 const canvas=el('canvas');canvas.hidden=true;canvas.tabIndex=0;canvas.setAttribute('aria-label','3D 封装外形；拖动旋转，双指缩放，也可用下方按钮。');
 Object.assign(canvas.style,{display:'block',width:'100%',height:'clamp(220px, 45vw, 365px)',border:'1px solid #ccd8e2',borderRadius:'10px',touchAction:'none',boxSizing:'border-box',cursor:'grab'});
 const toolbar=el('div');toolbar.hidden=true;Object.assign(toolbar.style,{display:'flex',flexWrap:'wrap',gap:'7px',margin:'8px 0'});
 const controls={ '向左旋转':()=>{az-=.21},'向右旋转':()=>{az+=.21},'放大':()=>{zoom=clamp(.55,zoom*1.23,4)},'缩小':()=>{zoom=clamp(.55,zoom/1.23,4)},'重置视角':()=>{az=AX;alt=EL;zoom=ZOOM} };
 for(const [text,fn] of Object.entries(controls)){const b=el('button',text);b.type='button';b.style.minHeight='44px';b.onclick=()=>{fn();draw()};toolbar.append(b);}
 const refs=el('p');refs.style.fontSize='.83rem';
 if(asset&&validExternal(asset.source))refs.append(anchor('KiCad 原始模型',asset.source),' · ');
 if(asset&&validExternal(asset.licenseUrl))refs.append(anchor(asset.license||'CC BY-SA 4.0',asset.licenseUrl),' · ');
 if(asset?.licensePath&&asset.licensePath==='assets/models/LICENSE-KICAD.md')refs.append(anchor('本地许可文件',url(asset.licensePath)));
 else if(asset&&validExternal(asset.kicadLicenseUrl))refs.append(anchor('KiCad 许可说明',asset.kicadLicenseUrl));
 if(asset?.attribution)refs.append(el('br'),document.createTextNode(asset.attribution));
 section.append(header,msg,canvas,toolbar,refs);host.append(section);
 function state(text,ok=false){msg.textContent=text;canvas.hidden=!ok;toolbar.hidden=!ok;canvas.style.display=ok?'block':'none';toolbar.style.display=ok?'flex':'none'}
 function draw(){
  if(!live||!gl||raf)return;
  raf=requestAnimationFrame(()=>{raf=0;if(!gl||!live||!count||canvas.hidden)return;
   const r=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);
   if(!(r.width&&r.height))return;
   const w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
   gl.viewport(0,0,w,h);gl.clearColor(.943,.970,.988,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   const k=.90*zoom;gl.uniform2f(gl.getUniformLocation(prog,'angle'),az,alt);gl.uniform2f(gl.getUniformLocation(prog,'scale'),k*Math.min(1,h/w),k*Math.min(1,w/h));
   gl.drawArrays(gl.TRIANGLES,0,count);
  });
 }
 function free(){if(gl){if(buf)gl.deleteBuffer(buf);if(prog)gl.deleteProgram(prog)}buf=prog=null;count=0;gl=null;}
 function setGeometry(coords){
  const g=canvas.getContext('webgl',{alpha:false,antialias:true});if(!g)throw Error('此设备未提供 WebGL');
  gl=g;prog=g.createProgram();const v=shader(g,g.VERTEX_SHADER,vertex),f=shader(g,g.FRAGMENT_SHADER,frag);
  g.attachShader(prog,v);g.attachShader(prog,f);g.linkProgram(prog);g.deleteShader(v);g.deleteShader(f);
  if(!g.getProgramParameter(prog,g.LINK_STATUS))throw Error('WebGL 初始化失败');
  g.useProgram(prog);g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);buf=g.createBuffer();
  g.bindBuffer(g.ARRAY_BUFFER,buf);g.bufferData(g.ARRAY_BUFFER,coords,g.STATIC_DRAW);
  ['position','normal','color'].forEach((key,i)=>{const a=g.getAttribLocation(prog,key);g.enableVertexAttribArray(a);g.vertexAttribPointer(a,3,g.FLOAT,false,36,i*12)});
  count=coords.length/9;
 }
 canvas.onpointerdown=e=>{canvas.setPointerCapture?.(e.pointerId);points.set(e.pointerId,[e.clientX,e.clientY]);canvas.style.cursor='grabbing'};
 const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 canvas.onpointermove=e=>{
  if(!points.has(e.pointerId))return;
  const a=points.get(e.pointerId),b=[e.clientX,e.clientY],before=[...points.values()];points.set(e.pointerId,b);
  if(points.size===1){az+=(b[0]-a[0])*.011;alt=clamp(-Math.PI/2+0.01,alt+(b[1]-a[1])*.011,Math.PI/2-0.01);}
  else if(points.size===2){const was=length(...before),now=length(...points.values());if(was>3)zoom=clamp(.55,zoom*now/was,4);}
  draw();
 };
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{points.delete(e.pointerId);if(!points.size)canvas.style.cursor='grab'};
 canvas.addEventListener('wheel',e=>{if(!e.ctrlKey)return;e.preventDefault();zoom=clamp(.55,zoom*Math.exp(-e.deltaY*.002),4);draw()},{passive:false});
 canvas.onkeydown=e=>{const keys={'ArrowLeft':controls['向左旋转'],'ArrowRight':controls['向右旋转'],'+':controls['放大'],'=':controls['放大'],'-':controls['缩小'],'0':controls['重置视角'],Home:controls['重置视角']};if(!keys[e.key])return;e.preventDefault();keys[e.key]();draw()};
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();free();state('3D 绘图已中断，可重试。')});
 canvas.addEventListener('webglcontextrestored',()=>{if(live)load()});
 async function load(){
  retry?.remove();retry=null;
  if(!asset?.path||asset.kind!=='package-3d'||!/^assets\/models\/[A-Za-z0-9_.-]+\.mesh\.json$/.test(asset.path)){state('暂无已核实的 3D 封装模型。');return}
  state('正在读取本地 3D 模型…');
  try{
   const r=await fetch(url(asset.path),{signal:controller.signal,credentials:'same-origin'});if(!r.ok)throw Error('模型文件读取失败：HTTP '+r.status);
   const coords=unpackMesh(await r.json());if(!live)return;
   free();setGeometry(coords);state('',true);
   if(!resize&&typeof ResizeObserver==='function'){resize=new ResizeObserver(draw);resize.observe(canvas)}
   draw();
  }catch(e){if(!live||e.name==='AbortError')return;free();state('3D 模型加载失败：'+e.message);retry=el('button','重试 3D');retry.type='button';retry.onclick=load;msg.after(retry);}
 }
 window.addEventListener('resize',draw);load();
 return ()=>{if(!live)return;live=false;controller.abort();resize?.disconnect();window.removeEventListener('resize',draw);cancelAnimationFrame(raf);points.clear();free();section.remove()};
}
