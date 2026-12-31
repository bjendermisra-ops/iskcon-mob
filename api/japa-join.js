// Guest only. Never sign a caller-supplied meeting number, role or return URL.
const {createHmac}=require('node:crypto');
const {meetingSdkRooms}=require('../global-japa-live.json');
const meetings=['84368040601','9415113791','5067935173'];
const encode=value=>Buffer.from(JSON.stringify(value)).toString('base64url');
module.exports=function(req,res){
  res.setHeader('Cache-Control','private, no-store');
  if(req.method!=='POST')return res.status(405).end();
  if(req.headers.origin!=='https://iskcon-mob.vercel.app'||req.headers['x-japa-client']!=='web')return res.status(403).end();
  const room=req.body?.room;
  if(!Number.isInteger(room)||room<1||room>3)return res.status(400).end();
  const appKey=process.env.ZOOM_MEETING_CLIENT_ID, key=process.env.ZOOM_MEETING_CLIENT_SECRET;
  if(!meetingSdkRooms.includes(room)||!appKey||!key)return res.status(503).end();
  const mn=meetings[room-1],iat=Math.floor(Date.now()/1000)-30,exp=iat+1900;
  const payload=encode({alg:'HS256',typ:'JWT'})+'.'+encode({appKey,mn,role:0,iat,exp,tokenExp:exp});
  const signature=payload+'.'+createHmac('sha256',key).update(payload).digest('base64url');
  return res.status(200).json({mn,signature});
};
