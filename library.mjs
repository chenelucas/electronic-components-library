/** Read-only access for hardware tools. All catalogue paths are relative to this module. */
import {enrichPowerCatalog} from './mosfet/index.mjs';
const resources=new Map()
function resource(path){
 if(!resources.has(path)){
  const url=new URL(path,import.meta.url)
  resources.set(path,fetch(url).then(r=>{if(!r.ok)throw Error('读取失败 '+path);return r.json()}).catch(e=>{resources.delete(path);throw e}))
 }
 return resources.get(path)
}
const copy=x=>JSON.parse(JSON.stringify(x))
export const catalog=async()=>enrichPowerCatalog(copy(await resource('./catalog.json')))
export const sources=async()=>copy(await resource('./reference.json'))
export const version=async()=>copy(await resource('./version.json'))
export async function device(id){
 const index=await resource('./catalog.json')
 if(!index.items.some(r=>r.id===id))throw new RangeError('未知器件 ID')
 return copy(await resource('./data/'+id+'.json'))
}
export async function match({category,model,parameter,experiment}={}){
 const {items}=await catalog()
 return items.filter(r=>(!category||r.category===category||r.also?.includes(category))&&
  (!model||r.exampleModels.some(n=>n.toLowerCase().includes(model.toLowerCase())))&&
  (!parameter||r.terms.some(n=>n.toLowerCase()===parameter.toLowerCase()))&&
  (!experiment||r.labs.includes(experiment)))
}
export {CALC,calculate,defaults} from './calc.mjs';
export const semiconductorData=()=>import('./mosfet/data.mjs');
export const semiconductorCalculators=()=>import('./mosfet/calculators.mjs');
