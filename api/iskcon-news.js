// Public feeds only. One pending fetch per normalized key per warm instance.
const pending=new Map(), pages=new Map()
const fresh=120000, stale=1800000, maxEntries=8
let cooldown=0
function fail(status){return Object.assign(new Error('Feed unavailable'),{status})}
function source(page,q){return 'https://iskconnews.org/wp-json/wp/v2/posts?per_page=8&page='+page+'&search='+encodeURIComponent(q)+'&_fields=id,date_gmt,link,title,content,yoast_head_json.author,yoast_head_json.og_image'}
async function upstream(page,q){
 const url=source(page,q)
 const r=await fetch(url,{signal:AbortSignal.timeout(8000),redirect:'manual',headers:{Accept:'application/json'}})
 if(r.status===429||r.status>=500){cooldown=Date.now()+12000;throw fail(503)}
 if(!r.ok&&r.status!==400)throw fail(502)
 if(Number(r.headers.get('content-length'))>3000000)throw fail(502)
 const chunks=[]
 let size=0
 for await(const part of r.body){
  size+=part.length
  if(size>3000000)throw fail(502)
  chunks.push(part)
 }
 const data=JSON.parse(Buffer.concat(chunks).toString('utf8'))
 if(r.status===400&&data?.code==='rest_post_invalid_page_number')return []
 if(!r.ok||!Array.isArray(data)||data.length>8)throw fail(502)
 return data.filter(p=>p?.title?.rendered&&p.content?.rendered&&!p.content.protected)
}
module.exports=async function news(req,res){
 res.setHeader('Access-Control-Allow-Origin','*')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Cache-Control','no-store')
 if(req.method!=='GET')return res.status(405).end()
 const {page='1',search=''}=req.query
 if(typeof page!=='string'||!/^[1-9][0-9]{0,4}$/.test(page)||typeof search!=='string'||search.length>90)return res.status(400).end()
 const q=search.trim().replace(/\s+/g,' ')
 const key=page+':'+q, saved=pages.get(key)
 function send(data,expired=false){
  if(!expired)res.setHeader('Cache-Control','public, max-age=60, s-maxage=300, stale-while-revalidate=1800')
  else {res.setHeader('X-Temple-Stale','1');res.setHeader('Access-Control-Expose-Headers','X-Temple-Stale')}
  return res.status(200).json(data)
 }
 if(saved&&Date.now()-saved.at<fresh)return send(saved.data)
 try{
  let work=pending.get(key)
  if(!work){
   if(pending.size>=6||Date.now()<cooldown)throw fail(503)
   work=upstream(page,q).then(data=>{
    if(!q&&+page<=maxEntries)pages.set(key,{data,at:Date.now()})
    return data
   }).finally(()=>pending.delete(key))
   pending.set(key,work)
  }
  return send(await work)
 }catch(e){
  if(saved&&Date.now()-saved.at<stale)return send(saved.data,true)
  if(e.status!==503){
   // Preserve the direct public feed on deployments where WordPress rejects server requests.
   res.setHeader('Cache-Control','public, max-age=30, s-maxage=120')
   res.setHeader('Location',source(page,q))
   return res.status(307).end()
  }
  res.setHeader('Retry-After','15')
  return res.status(e.status||502).json({error:'feed_unavailable'})
 }
}
