// Lightweight index for catalogue navigation. Original categories and IDs remain unchanged.
export const powerCategory='功率半导体';
export const powerGroups={
 '功率二极管':['D01','D02','D03','D04','D05','D06'],
 'Si MOSFET':['M01','M02','M03','M04','M05','M06','M07'],
 'IGBT':['I01','I02','I03','I04','I05'],
 'SiC':['S01','S02','S03','S04','D05'],
 'GaN':['N01','N02','N03','N04'],
 '晶闸管':['EX14','EX15','R04','R05','R06'],
 '功率模块':['R01','R02','R03','R04','R05','R06','P01','P02','P03','P04','P05','P06','P07','P08','P09'],
 '功率封装':['M01','M02','M03','M04','M05','M06','M07','P05','A02','A03']
};
export const mosfetIds=powerGroups['Si MOSFET'];
export const isMosfet=id=>mosfetIds.includes(id);
const common=['MOS管','场效应管','功率管','Si MOSFET','VDMOS','米勒平台','Miller','第三象限','反向恢复','体二极管','Qoss','Eoss','Co(er)','Co(tr)','Qrr','VDS','ID','IDM','VGS','VGS(th)','RDS(on)','gfs','IGSS','IDSS','Ciss','Coss','Crss','Co(er)','Co(tr)','Qgs','Qgd','VSD','trr','Irrm','td(on)','tr','td(off)','tf','Eon','Eoff','EAS','RθJC','RθJA','ZθJC','Tj','Rg','Lcs','热阻','SOA','原厂规格书','Qg','VGS','RDS(on)','开关损耗','TO-220','贴片功率管','栅氧','栅漏电容'];
const aliases={
 M01:['planar','平面栅','普通高压','增强型','纵向双扩散','IRF540','IRF540N','100V','TO-220'],
 M02:['Trench','沟槽','垂直沟槽','同步整流','IPT015N10N5','100V','TOLL','TO-Leadless'],
 M03:['SGT','shielded gate','屏蔽栅','分裂栅','FDP2D3N10C','100V','TO-220'],
 M04:['SJ','Super Junction','超结','超结柱','高压母线','650V','IPW65R041CFD7','TO-247'],
 M05:['PMOS','P-channel','P沟道','负栅压','高边开关'],
 M06:['depletion','耗尽型','常开管','零栅压导通','负栅压关断'],
 M07:['LDMOS','lateral DMOS','横向双扩散','场板','射频功率','横向漂移区']
};
const verifiedNames={M01:['IRF540','IRF540N'],M02:['IPT015N10N5'],M03:['FDP2D3N10C'],M04:['IPW65R041CFD7']};
export const newQualityLabels={mosStructure:'MOSFET 结构交互剖面（教学）',mosMotion:'MOSFET 动态原理交互',mosDataCurve:'MOSFET 至少一项原厂表数据/曲线数字化（部分覆盖）',mosTeachingCurve:'MOSFET 教学特性曲线',mosVerifiedModel:'MOSFET 已核实真实料号',mosCalculator:'MOSFET 专项计算工具'};
export function enrichPowerCatalog(catalog){
 if(!catalog.categories.includes(powerCategory))catalog.categories.push(powerCategory);
 for(const r of catalog.items){
  const memberships=Object.entries(powerGroups).filter(([,ids])=>ids.includes(r.id)).map(([group])=>group);
  if(memberships.length){r.also=[...new Set([...(r.also||[]),powerCategory])];r.powerGroups=memberships;}
  if(isMosfet(r.id)){
   r.terms=[...new Set([...(r.terms||[]),...common,...aliases[r.id]])];r.exampleModels=[...new Set([...(r.exampleModels||[]),...(verifiedNames[r.id]||[])])];
   // These are added only for implemented modules, never counted as genuine internal 3D, measured data or photos.
   r.coverage={...r.coverage,mosStructure:true,mosMotion:true,mosTeachingCurve:true,mosCalculator:true,mosDataCurve:['M01','M02','M03','M04'].includes(r.id),mosVerifiedModel:['M01','M02','M03','M04'].includes(r.id)};
  }
 }
 return catalog;
}
export const mosComparePresets=[{label:'平面栅 / 沟槽栅',ids:['M01','M02']},{label:'沟槽栅 / 屏蔽栅',ids:['M02','M03']},{label:'普通高压 / 超结 MOSFET',ids:['M01','M04']},{label:'N 沟道 / P 沟道',ids:['M01','M05']},{label:'增强型 / 耗尽型',ids:['M01','M06']}];
