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

// Discovery and analytics must cover every generated page, including the homepage.
const {origin,gaId,faq,albumPath,trackPath}=await import('../content/discovery.mjs');
const sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
const canonicals=new Set();
for(const page of pages){
 const html=fs.readFileSync(page,'utf8');
 const expected=origin+path.relative(root,page).replace(/index\.html$/,'').split(path.sep).join('/');
 const canonical=[...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)];
 assert.equal(canonical.length,1,page);
 assert.equal(canonical[0][1],expected,page);
 canonicals.add(expected);
 assert.ok(html.includes('<meta property="og:url" content="'+expected+'">'),page);
 assert.ok(html.includes('name="twitter:card"'),page);
 assert.equal(html.split('gtag/js?id='+gaId).length-1,1,page);
 assert.equal(html.split('gtag("config","'+gaId+'"').length-1,1,page);
 assert.equal((html.match(/src="[^"]*analytics\.js"/g)||[]).length,1,page);
 const schema=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
 assert.equal(schema['@context'],'https://schema.org');
 const pageNode=schema['@graph'].find(n=>n['@type']==='WebPage');
 assert.equal(pageNode.url,expected);
 assert.ok(schema['@graph'].some(n=>n['@id']===pageNode.mainEntity['@id']));
 assert.ok(sitemap.includes('<loc>'+expected+'</loc>'));
}
assert.equal(canonicals.size,pages.length);
assert.equal([...sitemap.matchAll(/<loc>/g)].length,pages.length);
const robots=fs.readFileSync(path.join(root,'robots.txt'),'utf8');
assert.ok(robots.includes('Allow: /')&&robots.includes(origin+'sitemap.xml'));
const llms=fs.readFileSync(path.join(root,'llms.txt'),'utf8');
for(const t of album.tracks)assert.ok(llms.includes(origin+albumPath(album)+trackPath(t)));
const home=fs.readFileSync(path.join(root,'index.html'),'utf8');
for(const [q,a] of faq){assert.ok(home.includes(q));assert.ok(home.includes(a));}
assert.ok(home.includes('id="privacy"'));
console.log('PASS: shared GA4, 13 canonicals and schema graphs, sitemap, robots, llms.txt, FAQ and privacy notice');

// Each confirmed single must have consistent links, release date and discovery data.
const app=fs.readFileSync(path.join(root,'app.js'),'utf8');
for(const t of album.tracks.filter(t=>t.releaseDate)){
 const page=fs.readFileSync(path.join(root,albumPath(album),trackPath(t),'index.html'),'utf8');
 for(const link of [t.spotify,t.hyperfollow]){
  assert.ok(link&&page.includes(link)&&app.includes(link),'Missing release link: '+t.title);
  assert.ok(llms.includes(link.split('?')[0]),'Missing discovery link: '+t.title);
 }
 assert.ok(page.includes('已正式發行 · '+t.releaseDate));
 assert.ok(llms.includes('已發行：'+t.releaseDate));
 const schema=JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
 assert.equal(schema['@graph'].find(n=>n['@type']==='MusicRecording').datePublished,t.releaseDate.replaceAll('.','-'));
 assert.ok(faq.some(([,answer])=>answer.includes('《'+t.title+'》')));
}
console.log('PASS: confirmed single release dates, streaming links, homepage FAQ and AI catalog');
