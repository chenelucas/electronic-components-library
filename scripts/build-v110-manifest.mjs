// Local manifest refresh only. No deployment.
import {readdir,readFile,writeFile} from 'node:fs/promises';
import {resolve,relative,extname,join} from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {deviceModels,parameterDefinitions,engineeringReferences,sourceCoverage} from '../mosfet/data.mjs';
import {curveCoverage,curveModes} from '../mosfet/curves.mjs';
import {calculatorDefinitions} from '../mosfet/calculators.mjs';
import {enrichPowerCatalog,newQualityLabels,isMosfet} from '../mosfet/index.mjs';
const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
const sha=x=>createHash('sha256').update(x).digest('hex');
const dump=(name,x)=>writeFile(join(root,name),JSON.stringify(x,null,2)+'\n');
const catalog=enrichPowerCatalog(JSON.parse(await readFile(join(root,'catalog.json'),'utf8')));
await dump('MOSFET-SOURCES.json',{schemaVersion:1,sourceNotice:'原厂 PDF 外链、参数和曲线人工读取数据与证据等级；不复制未获许可的图像或厂商模型。教学结构图及等效电路为原创定性示意。',sources:engineeringReferences,models:deviceModels,definitions:parameterDefinitions,curveCoverage});
await dump('MOSFET-COVERAGE.json',{schemaVersion:1,scope:catalog.items.filter(x=>isMosfet(x.id)).map(x=>({id:x.id,name:x.name,models:sourceCoverage[x.id]?.verifiedModels??[],...Object.fromEntries(Object.keys(newQualityLabels).map(k=>[k,!!x.coverage[k]]))})),curveModes:curveModes.length,verifiedCurveKinds:curveCoverage,calculators:calculatorDefinitions.length,newMeasuredData:0,newRealInternal3D:0,allExistingIDs:catalog.items.length});
const processDir=async(d)=>{let paths=[];for(const ent of await readdir(d,{withFileTypes:true})){if(ent.name.startsWith('.')||/\.(?:test|browser)\.mjs$/.test(ent.name)||['tests','docs','scripts','README.md','version.json'].includes(ent.name))continue;const p=join(d,ent.name);if(ent.isDirectory())paths.push(...await processDir(p));else paths.push(p)}return paths};
const hash=createHash('sha256');for(const f of (await processDir(root)).sort()){hash.update(relative(root,f).replaceAll('\\','/')+'\0');const bytes=await readFile(f);hash.update(sha(/\.(?:mjs|js|css|html|json|txt|md|svg)$/i.test(f)?bytes.toString('utf8').replaceAll('\r\n','\n'):bytes)+'\n');}
await dump('version.json',{version:'1.1.0',contentHash:hash.digest('hex'),contentHashMethod:'SHA256 sorted relative paths + file SHA256 (text CRLF normalized); excludes version.json, tests, docs and development tooling'});
console.log('Version 1.1.0 manifest generated, no publish.');
