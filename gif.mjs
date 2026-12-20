export function mountGif(host,asset){
 let disposed=false,decoder=null,frame=0,playing=false,stamp=0,delay=0,epoch=0;
 const box=document.createElement('div');box.className='row';const canvas=document.createElement('canvas');canvas.setAttribute('aria-label',asset.title);
 const status=document.createElement('p');status.className='caption muted';host.replaceChildren(box,status,canvas);
 const abort=new AbortController();
 const clean=()=>{disposed=true;clearTimeout(stamp);abort.abort();try{decoder?.close()}catch{}};
 function fallback(reason){clearTimeout(stamp);const img=new Image();img.alt=asset.title;img.src=asset.path;img.onerror=()=>{status.textContent='动画文件加载失败，关闭后可重试。';img.remove()};status.textContent=reason;box.replaceChildren();canvas.replaceWith(img);}
 if(typeof ImageDecoder!=='function'){fallback('浏览器不支持 GIF 逐帧控制，显示原始 GIF。');return clean;}
 let count=0,rate=1;
 async function paint(idx,token){
  const r=await decoder.decode({frameIndex:idx});const image=r.image;
  if(disposed||token!==epoch){image.close();return}
  if(canvas.width!==image.displayWidth)canvas.width=image.displayWidth;
  if(canvas.height!==image.displayHeight)canvas.height=image.displayHeight;
  canvas.getContext('2d').drawImage(image,0,0);
  delay=Math.max(35,(image.duration||100000)/1000);image.close();
  status.textContent='原始 GIF · '+(idx+1)+' / '+count+' 帧';
 }
 async function draw(idx){
  clearTimeout(stamp);let mine=++epoch;frame=idx;
  try{await paint(frame,mine);if(!disposed&&playing&&mine===epoch)stamp=setTimeout(()=>draw((frame+1)%count),delay/rate);}
  catch(e){if(!disposed)fallback('逐帧读取失败，切换为原始 GIF。')}
 }
 function add(label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=fn;box.append(b);return b;}
 (async()=>{
  try{const r=await fetch(asset.path,{signal:abort.signal});if(!r.ok)throw Error('download');
   decoder=new ImageDecoder({data:await r.arrayBuffer(),type:'image/gif'});await decoder.tracks.ready;if(disposed){decoder.close();return;}
   count=decoder.tracks.selectedTrack.frameCount;
   const toggle=add('播放',()=>{playing=!playing;toggle.textContent=playing?'暂停':'播放';draw(frame);});
   const stop=()=>{playing=false;toggle.textContent='播放';};
   add('单步',()=>{stop();draw((frame+1)%count)});
   add('复位',()=>{stop();draw(0)});
   const s=document.createElement('select');s.setAttribute('aria-label','播放速度');for(const v of [.5,1,2]){const o=document.createElement('option');o.value=v;o.textContent=v+'×';s.append(o);}s.value='1';s.onchange=()=>{rate=Number(s.value);draw(frame)};box.append(s);
   await draw(0);
  }catch(e){if(!disposed)fallback('此浏览器不能逐帧解码，尝试直接播放原始 GIF。')}
 })();
 return clean;
}
