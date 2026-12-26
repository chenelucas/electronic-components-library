import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {enrichPowerCatalog,powerGroups,powerCategory,isMosfet} from '../mosfet/index.mjs';
import {deviceModels,parameterDefinitions,modelOptions} from '../mosfet/data.mjs';
import {curveModes,curveCoverage} from '../mosfet/curves.mjs';
import {calculatorDefinitions} from '../mosfet/calculators.mjs';
import {detail} from '../mosfet/page-data.mjs';
import {symbol} from '../mosfet/page.mjs';
const old=JSON.parse(await readFile(new URL('../catalog.json',import.meta.url),'utf8'));
test('Power semiconductor catalogue keeps all 180 IDs and base classifications',()=>{
 const original=structuredClone(old);const c=enrichPowerCatalog(structuredClone(old));assert.equal(c.items.length,180);assert.deepEqual(c.items.map(r=>[r.id,r.category,r.sub]),original.items.map(r=>[r.id,r.category,r.sub]));assert.equal(c.categories.length,14);assert.equal(Object.keys(powerGroups).length,8);
 for(const ids of Object.values(powerGroups))for(const id of ids)assert(c.items.find(x=>x.id===id)?.also.includes(powerCategory),id);
 assert.equal(c.items.filter(r=>isMosfet(r.id)).length,7);assert.equal(new Set(c.items.map(r=>r.id)).size,180);
 for(const mod of Object.values(deviceModels)){const r=c.items.find(x=>x.id===mod.pageId);assert(r.exampleModels.includes(mod.id),mod.id)}
});
test('MOSFET modules distinct, indices and verified coverage internally consistent',()=>{
 assert.equal(Object.keys(detail).length,7);assert.equal(new Set(Object.values(detail).map(x=>x.lead)).size,7);
 assert.equal(curveModes.length,12);assert.equal(calculatorDefinitions.length,10);
 const need=['VDS','ID','IDM','VGS','VGS(th)','RDS(on)','gfs','IGSS','IDSS','Ciss','Coss','Crss','Co(er)','Co(tr)','Qg','Qgs','Qgd','Qoss','Eoss','VSD','Qrr','trr','Irrm','td(on)','tr','td(off)','tf','Eon','Eoff','SOA','EAS','RθJC','RθJA','ZθJC','Tj'];
 assert(need.every(k=>parameterDefinitions.some(p=>p.symbol===k)),JSON.stringify(need.filter(k=>!parameterDefinitions.some(p=>p.symbol===k))));
 for(const [id,mdl] of Object.entries(deviceModels)){assert.equal(mdl.id,id);assert(mdl.structureEvidence);assert(modelOptions(mdl.pageId).some(x=>x.id===id))}
 assert(modelOptions('M05').length===0);assert(modelOptions('M06').length===0);assert(modelOptions('M07').length===0);
 assert.match(symbol('M05'),/P沟道增强型/);assert.match(symbol('M06'),/N沟道耗尽型/);
 assert.notEqual(symbol('M05'),symbol('M01'));assert.notEqual(symbol('M06'),symbol('M01'));
})
