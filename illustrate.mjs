// Generic circuit symbols, not footprint or pin number drawings.
const r='M13 46H48V33H112V59H48V46M112 46H147'
const d='M13 46H56V20L102 46 56 72V46M102 20V72M102 46H147'
const op='M51 11V83L118 47Z M14 31H51M14 63H51M118 47H146M60 31h12m-6 -6v12M60 63h12'
const bjt='M16 46H64M64 21V72M64 38L106 16V5M64 55L106 78V88'
const mos='M20 65H55V25M64 20V34M64 39V53M64 58V72M64 27H103V5M64 65H103V89M64 46H103V65M83 41L72 46 83 51'
const coil='M10 46H32c0 -28 24 -28 24 0c0 -28 24 -28 24 0c0 -28 24 -28 24 0c0 -28 24 -28 24 0H150'
const symbols={
 r:[r],rt:[r+'M51 72H62L104 20'],ptc:[r+'M51 72H62L104 20','+t'],ntc:[r+'M51 72H62L104 20','−t'],mov:[r+'M51 72H62L104 20','U'],
 pot:[r+'M80 4V30L75 22M80 30L85 22'],c:['M13 46H71M71 17V75M89 17V75M89 46H147'],
 cp:['M13 46H71M71 17V75M96 17Q80 46 96 75M88 46H147M43 22h15m-7 -7v14'],
 d:[d],z:[d+'M102 20H91M102 72H113'],f:[r+'M48 46H112'],xtal:['M14 46H56M56 18V74M68 18H92V74H68ZM104 18V74M104 46H146'],
 led:[d+'M86 28l18 -18m-8 0h8v8M107 30l18 -18m-8 0h8v8'],pd:[d+'M104 7L86 25h8M86 25v-8M125 8l-18 18h8M107 26v-8'],
 l:[coil],xf:['M10 25H32c0 -24 24 -24 24 0c0 -24 24 -24 24 0c0 -24 24 -24 24 0c0 -24 24 -24 24 0H150M32 40H128M32 50H128M10 66H32c0 24 24 24 24 0c0 24 24 24 24 0c0 24 24 24 24 0c0 24 24 24 24 0H150'],
 mos:[mos,'N'],igbt:['M20 65H55V23M65 20V72M65 38L106 16V5M65 54L106 78V89M94 78H106L100 66'],
 bjt:[bjt+'M93 77L105 78 99 67'],pnp:[bjt+'M80 56L69 58 75 69'],op:[op],cmp:[op+'M79 52h7V41h7'],
 relay:['M12 28H51V14H109V42H51V28M109 28H148M12 74H51L108 55M109 74H148M80 42V62'],
 gdt:['M13 46H64M64 29V63M96 29V63M96 46H147M80 13a33 33 0 1 1-.01 0M72 31l14 11h-9l12 14'],
 opto:['M25 6V26H9L25 58 41 26H25M9 58H41M25 58V88M94 23V70M94 40L130 18V6M94 53L130 74V88M118 74H130L124 62M50 47l26 -14h-9M76 33l-4 9M50 62l26 -14h-9M76 48l-4 9']
}
export function symbol(k){
 const a=symbols[k];if(!a)return ''
 return '<figure class="symbol"><svg viewBox="0 0 160 92" aria-label="原理符号示意"><path d="'+a[0]+'"/>'+(a[1]?'<text x="30" y="24">'+a[1]+'</text>':'')+'</svg><figcaption>基础符号 · '+({mos:'沟道示意',relay:'常开触点',xf:'双绕组',op:'差分放大',z:'单向型'}[k]||'电路图')+'</figcaption></figure>'
}
export const labels={photos:'实物图',package:'代表封装 3D',section:'结构图',internal:'可信内部 3D',internalBreakdown:'内部爆炸图',animations:'资料动画',lab:'交互实验',reference:'关联资料',sheet:'六项料号实参',application:'参考设计或手册',calculator:'独立计算器',selection:'选型说明',symbol:'基础符号',spice:'SPICE 原厂入口',measuredCurve:'原厂或实测曲线'}
