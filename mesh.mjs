// Strict reader for our indexed, static, uncompressed KiCad GLB export only.
export function readPackage(buffer){
 const h=new DataView(buffer),len=h.getUint32(12,true)
 if(h.getUint32(0,true)!==0x46546c67||h.getUint32(4,true)!==2||h.getUint32(8,true)!==buffer.byteLength||len>250000||buffer.byteLength>8e6)throw Error('无效 GLB')
 const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,len)))
 if(!doc.meshes?.length||doc.meshes.length>32||doc.buffers?.length!==1||doc.buffers[0].uri)throw Error('封装文件不符合静态导出格式')
 const vertices=[],triangles=[],colors=[],names=[]
 function data(id,n,Type){
  const a=doc.accessors[id],v=doc.bufferViews[a.bufferView]
  if(v.buffer!==0||v.byteStride||v.byteLength!==a.count*n*Type.BYTES_PER_ELEMENT)throw Error('模型数据长度不符')
  return new Type(buffer,28+len+v.byteOffset,n*a.count)
 }
 for(const mesh of doc.meshes){
  const p=mesh.primitives[0],v=data(p.attributes.POSITION,3,Float32Array),t=data(p.indices,1,Uint16Array),base=vertices.length/3
  const rgb=doc.materials[p.material].pbrMetallicRoughness.baseColorFactor
  const ci=colors.push(rgb.slice(0,3).map(k=>Math.round(255*k**(1/2.2))))-1
  names.push(mesh.name)
  for(let i=0;i<v.length;i+=3)vertices.push(v[i],-v[i+2],v[i+1])
  for(let j=0;j<t.length;j+=3)triangles.push(base+t[j],base+t[j+1],base+t[j+2],ci)
 }
 return {vertices,triangles,colors,names,format:'kicad-vrml-mesh-v1'}
}
const meanings={
 '外壳':'包覆和保护器件，限定安装包络。','引脚':'连接 PCB 的金属导体，承载信号或功率电流。','引脚及金属片':'电气引出与导热结构。金属片可能带电，电位以规格书为准。','定位标记':'帮助确定器件方向和一脚位置。','极性标记':'用于识别方向，正负极含义取决于器件类别。','端电极':'内部电极与外部焊盘之间的导电连接。','焊球':'封装底部的焊接互连点。','陶瓷体':'承载内部叠层电极并提供绝缘。','电阻体':'包含形成阻值的导电路径，外表面通常有保护涂层。','包封':'为本体提供机械和环境保护。','磁芯':'引导磁通并影响电感值和饱和特性。','绕组':'载流导线绕制成线圈。','调节螺钉':'调节滑动接点的位置。','透镜':'保护发光结构并影响出光方向。','金属件':'提供电气连接及机械夹持。','绝缘座':'保持触点间距并隔离相邻电路。','磁性体':'提供磁路，影响电感值和高频损耗。','基体':'支撑电极及功能层。','表面层':'外表面区域，实际材料及功能需查具体系列。','金属端面及引脚':'原封装中归为同一材质的金属表面及电气引出。','套管':'外部包覆层，可印刷标识。','条纹':'外观方向提示。','印记':'辅助识别封装与朝向。','管体':'包覆结区并保护芯片与连接。','底面':'器件贴装时朝向电路板的表面。','封装体':'限定贴装空间，保护内部结构。'
}
export const describe=name=>name+' · '+(meanings[name]||'原始模型的外观区域。')
