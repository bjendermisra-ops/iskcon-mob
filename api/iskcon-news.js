// Keep the upstream fixed. No cookies or client headers are forwarded.
module.exports = async function news(req,res) {
  res.setHeader('Access-Control-Allow-Origin','*');
  if(req.method !== 'GET') return res.status(405).end();
  const page = String(req.query.page || '1');
  if(!/^[1-9][0-9]{0,4}$/.test(page)) return res.status(400).end();
  const query = String(req.query.search || '').trim();
  if(query.length > 90) return res.status(400).end();
  const url = 'https://iskconnews.org/wp-json/wp/v2/posts?per_page=8&page='+page+'&search='+encodeURIComponent(query)+'&_fields=id,date_gmt,link,title,content,yoast_head_json.author,yoast_head_json.og_image';
  try {
    const upstream = await fetch(url,{signal:AbortSignal.timeout(8500),redirect:'manual',headers:{Accept:'application/json'}});
    if(upstream.status===400 && (await upstream.json()).code==='rest_post_invalid_page_number') return res.status(200).json([]);
    if(!upstream.ok) throw Error(String(upstream.status));
    const posts = await upstream.json();
    if(!Array.isArray(posts)) throw Error(String(upstream.status));
    res.setHeader('Cache-Control','public, max-age=60, s-maxage=300, stale-while-revalidate=1800');
    res.setHeader('X-Content-Type-Options','nosniff');
    return res.status(200).json(posts);
  } catch (err) {
    // WordPress accepts public cross-origin reads. Keep the endpoint usable
    // when server-side access is temporarily unavailable.
    console.warn('News upstream', err.cause?.code || err.message);
    res.setHeader('Cache-Control','public, max-age=60, s-maxage=300');
    res.setHeader('Location',url);
    return res.status(307).end();
  }
};
