import fs from 'node:fs';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import crypto from 'node:crypto';
import path from 'node:path';
const manifest=JSON.parse(fs.readFileSync('src/data/imageManifest.json'));
let original=0,mobile=0;
for(const [key,value] of Object.entries(manifest)){
assert.ok(fs.existsSync('public'+value.src));assert.ok(fs.existsSync('public'+value.small));
// 检查最终字节而非源图哈希，并验证发布目录既不缺图也不包含源图副本。
const source=path.join('images',key.slice('/images/'.length));
assert.ok(fs.existsSync(source), 'Missing source: '+source);
assert.deepEqual(fs.readFileSync(source),fs.readFileSync('public'+value.src));
assert.ok(!fs.existsSync('dist'+key), 'Source image leaked into deployment: '+key);
for(const url of new Set([value.src,value.small])){
const bytes=fs.readFileSync('public'+url);
const hash=crypto.createHash('sha256').update(bytes).digest('hex').slice(0,16);
assert.equal(path.basename(url).slice(0,16),hash,'Output hash mismatch: '+url);
assert.deepEqual(fs.readFileSync('dist'+url),bytes,'Deployment image mismatch: '+url);
}
const meta=await sharp('public'+value.small).metadata();assert.ok(meta.width<=960);assert.ok(meta.width<=value.width);
if(/^\/images\/(hero\/\d+|gallerys\/gallery-\d+)\.webp$/.test(key)){original+=fs.statSync('public'+value.src).size;mobile+=fs.statSync('public'+value.small).size;}
}
const built=fs.readFileSync('dist/index.html','utf8');assert.ok(built.includes('imagesrcset'));assert.ok(built.includes('loading="lazy"'));
const headers=fs.readFileSync('dist/_headers','utf8');
const rules=[];
for(const line of headers.split(/\r?\n/)){
if(!line.trim()||line.trim().startsWith('#'))continue;
if(!/^\s/.test(line))rules.push({pattern:line.trim(),cache:[]});
else if(line.trim().startsWith('Cache-Control:'))rules.at(-1).cache.push(line.trim().slice('Cache-Control:'.length).trim());
}
for(const url of [...Object.values(manifest).flatMap(value=>[value.src,value.small]),'/images/brand-mark.png']){
const matching=rules.filter(rule=>new RegExp('^'+rule.pattern.replace(/[.+?^${}()|[\]\\]/g,'\\$&').replaceAll('*','.*')+'$').test(url));
assert.deepEqual(matching.flatMap(rule=>rule.cache),['public, max-age=604800'],'Conflicting image cache: '+url);
}
console.log('Passed output hashes, source exclusion, deployment images, seven-day image cache, preload and lazy markup.');
console.log('Hero/gallery bytes: original '+original+', mobile '+mobile+'; reduction '+Math.round((1-mobile/original)*100)+'%.');
