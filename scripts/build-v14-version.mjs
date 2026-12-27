import {readdir,readFile,writeFile} from 'node:fs/promises';
import {resolve,relative,join} from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
const sha=x=>createHash('sha256').update(x).digest('hex');
const dirs=async d=>{let paths=[];for(const ent of await readdir(d,{withFileTypes:true})){if(ent.name.startsWith('.')||/\.(?:test|browser)\.mjs$/.test(ent.name)||['tests','docs','scripts','README.md','version.json'].includes(ent.name))continue;const p=join(d,ent.name);if(ent.isDirectory())paths.push(...await dirs(p));else paths.push(p)}return paths};
const hash=createHash('sha256');const files=(await dirs(root)).sort();
for(const f of files){hash.update(relative(root,f).replaceAll('\\','/')+'\0');const bytes=await readFile(f);hash.update(sha(/\.(?:mjs|js|css|html|json|txt|md|svg)$/i.test(f)?bytes.toString('utf8').replaceAll('\r\n','\n'):bytes)+'\n');}
const v={version:'1.4.0',basePublishedVersion:'1.3.0',state:'released',contentHash:hash.digest('hex'),contentHashMethod:'SHA256 sorted relative paths + file SHA256 (text CRLF normalized); excludes version.json, tests, docs and development tooling'};
await writeFile(join(root,'version.json'),JSON.stringify(v,null,2)+'\n');console.log(JSON.stringify({...v,files:files.length}));
