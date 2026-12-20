import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {album} from '../content/album.mjs';
import {reflections,albumPreface} from '../content/expanded.mjs';
const root=path.resolve('dist');
const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(x=>x.isDirectory()?walk(path.join(dir,x.name)):[path.join(dir,x.name)]);
const pages=walk(root).filter(p=>p.endsWith('.html'));
assert.equal(pages.length,13);
assert.equal(album.tracks.length,11);
assert.equal(albumPreface.length,5);
for(const track of album.tracks){
  assert.ok(reflections[track.slug]?.length>=2);
  assert.ok(fs.existsSync(path.join(root,'assets/covers',track.cover+'.webp')));
}
for(const page of pages){
  const html=fs.readFileSync(page,'utf8');
  for(const m of html.matchAll(/(?:href|src)="([^"]+)"/g)){
    const url=m[1];
    if(/^(?:https?:|mailto:|#)/.test(url))continue;
    let dest=path.resolve(path.dirname(page),decodeURIComponent(url.split(/[?#]/)[0]));
    assert.ok(dest===root||dest.startsWith(root+path.sep), 'Outside dist: '+dest);
    if(fs.existsSync(dest)&&fs.statSync(dest).isDirectory())dest=path.join(dest,'index.html');
    assert.ok(fs.existsSync(dest),page+': '+url);
  }
}
console.log('PASS: 13 pages, 11 covers, expanded essays, relative links');
