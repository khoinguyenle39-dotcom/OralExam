import assert from 'node:assert/strict'
import fs from 'node:fs'
const base='http://127.0.0.1:3864'
const get=async path=>{const r=await fetch(base+path);assert.equal(r.status,200);return r.json()}
const bank=await get('/bank')
const topics=JSON.parse(fs.readFileSync('data/de-cuong.json'))
const ranges=['2–3','3–4','4','4–5','6–7','10–11','11','12']
const notes=fs.readFileSync('DOI-CHIEU-DE-CUONG-TRIET.md','utf8')
assert.deepEqual(bank.map(x=>x.number),[3,4,5,6,8,10,11,13])
assert.deepEqual(bank.map(x=>x.page),ranges)
const post=(id,question)=>fetch(base+'/grade',{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:JSON.stringify({id,question,answer:'Kiểm tra phạm vi'})})
for(const [i,item] of bank.entries()){
 const t=topics[i]
 assert.ok(notes.includes('| '+item.number+' | '+item.page+' | '+item.title+' |'))
 assert.equal(item.id,'ntu-'+item.number)
 assert.equal(item.q,t.q)
 assert.equal(item.version,1)
 assert.deepEqual(item.points,t.criteria.map(c=>c[1]).filter(Boolean))
 const excerpts=await get('/source/'+item.id)
 assert.deepEqual(excerpts,t.criteria.map(([page,,quote])=>({page,quote})))
 assert.ok(excerpts.every(e=>item.page.split('–').includes(String(e.page))&&e.quote.trim()))
 assert.deepEqual(item.theory,[t.q,...t.variants])
 assert.deepEqual(item.probes,t.probes)
 assert.deepEqual([item.theory,t.probes,t.cases].map(a=>a.length),[3,3,3])
 assert.equal(new Set([...item.theory,...t.probes,...t.cases]).size,9)
 assert.equal((await post(item.id,topics[(i+1)%8].cases[0])).status,400)
 assert.equal((await post(item.id,topics[(i+1)%8].probes[0])).status,400)
}
for(const id of [1,2,7,9,12,14,15,16,17,18]){
 assert.equal((await fetch(base+'/source/ntu-'+id)).status,403)
 assert.equal((await post('ntu-'+id,'Ngoài phạm vi')).status,400)
}
console.log('Trích đoạn:',topics.reduce((n,t)=>n+t.criteria.length,0))
for(const path of ['/','/style.css','/app.js'])assert.equal((await fetch(base+path)).status,200)
for(const path of ['/server.mjs','/pages.txt','/data/ntu.json','/data/de-cuong.json'])assert.equal((await fetch(base+path)).status,403)
for(const [origin,status] of [[base,400],['https://example.org',403]]){
 const r=await fetch(base+'/grade',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({id:bank[0].id,question:bank[0].q,answer:' '})})
 assert.equal(r.status,status)
}
console.log('OK',bank.length,'mục, 24 câu lý thuyết, 24 câu phụ, 24 tình huống,',bank.reduce((n,x)=>n+x.points.length,0),'ý. Đã kiểm tra trang nguồn, tệp web và yêu cầu không hợp lệ.')
