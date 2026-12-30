const fs=require('node:fs'),assert=require('node:assert/strict');
const host=fs.readFileSync('CNAME','utf8').trim(), root='https://'+host+'/';
const urls=[...fs.readFileSync('sitemap.xml','utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
assert(urls.length&&urls.length===new Set(urls).size);
const pages=new Map(),attrs=t=>Object.fromEntries([...t.matchAll(/([\w-]+)=(["'])(.*?)\2/gs)].map(m=>[m[1],m[3]]));
for(const url of urls){
 assert(url.startsWith(root),url);
 const path=url.slice(root.length)+(url.endsWith('/')?'index.html':'');
 const s=fs.readFileSync(path,'utf8'),tags=[...s.matchAll(/<(link|meta)\b[^>]+>/gi)].map(m=>attrs(m[0]));
 assert.equal(tags.find(t=>t.rel==='canonical')?.href,url);
 assert(!tags.some(t=>t.name==='robots'&&/noindex/i.test(t.content)),url);
 assert(tags.find(t=>t.name==='description')?.content&&/<title>[^<]+/.test(s)&&/<h1\b/i.test(s),url);
 const lang=attrs(s.match(/<html\b[^>]*>/i)[0]).lang;
 assert.equal(lang,path.startsWith('en/')?'en':'tr',url);
 for(const x of s.matchAll(/<script[^>]*application\/ld\+json[^>]*>(.*?)<\/script>/gs)){
  const data=JSON.parse(x[1]);
  for(const item of data['@graph']||[data])if(item['@type']==='WebSite'&&item['@id']==='https://kuzgungames.com.tr/#site'){
   assert.equal(item.name,'Kuzgun Oyun');assert.deepEqual(item.inLanguage,['tr','en']);assert.equal(item.publisher['@id'],'https://hrafel.com/#org');
  }
 }
 for(const m of s.matchAll(/<a\b[^>]*?\shref="([^"]+)"/gi)){
  const target=new URL(m[1],url);
  if(target.origin!==new URL(root).origin)continue;
  const local=decodeURIComponent(target.pathname.slice(1))+(target.pathname.endsWith('/')?'index.html':'');
  assert(fs.existsSync(local),path+' → '+local);
 }
 pages.set(url,tags.filter(t=>t.hreflang));
}
for(const [url,alts] of pages)for(const t of alts){
 assert(pages.get(t.href)?.some(other=>other.href===url),url+' ↔ '+t.href);
 assert(alts.some(a=>a.hreflang==='x-default'));
}
console.log(host,urls.length,'URLs OK');
