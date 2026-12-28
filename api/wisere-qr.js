const crypto = require('node:crypto')
const QR = require('qrcode')
const {get, put, BlobPreconditionFailedError} = require('@vercel/blob')
const {pdf,title,paragraphs,clinic,name,date} = require('../ky-qr/lib/pdf')
const cover=require('../ky-qr/hc01')
const render=(s,...args)=>s.hc?cover.pdf(s,...args):pdf(s,...args)
const valid = key => typeof key==='string' && /^[0-9a-f]{48}$/.test(key)
const file = key => 'ky-qr/v1/'+key+'.json'
async function read(key){
  const data=await get(file(key),{access:'private',useCache:false})
  if(!data || !data.stream)return null
  return {s:await new Response(data.stream).json(),etag:data.blob.etag}
}
async function write(key,s,etag){
  await put(file(key), JSON.stringify(s), {
    access:'private',addRandomSuffix:false,ttlDays:1,contentType:'application/json',
    ...(etag?{ifMatch:etag,allowOverwrite:true}:{})
  })
}
function validLines(lines){
 return Array.isArray(lines)&&lines.length>0&&lines.length<=256&&
  lines.every(l=>Array.isArray(l)&&l.length>=2&&l.every(p=>Array.isArray(p)&&p.length===2&&
    p.every((n,i)=>Number.isFinite(n)&&n>=0&&n<=[900,400][i])))
}
// Best-effort burst limit per warm function instance.
const attempts=new Map()
function tooFast(req){
 const ip=String(req.headers['x-real-ip']||req.headers['x-forwarded-for']||'local').split(',')[0]
 const now=Date.now()
 for(const [k,v] of attempts)if(v.end<=now)attempts.delete(k)
 const item=attempts.get(ip)||{end:now+60000,count:0}
 if(attempts.size>4096)return true
 attempts.set(ip,item)
 return ++item.count>12
}
module.exports=async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('X-Robots-Tag','noindex')
 res.setHeader('Referrer-Policy','no-referrer')
 const fail=(code,msg)=>res.status(code).send(msg)
 const expired=()=>fail(410,'Phiên đã hết hạn. Hãy tạo mã QR mới trên máy tính.')
 try {
  const {op,key}=req.query
  const post=['new','open','sign','decline'].includes(op)
  if(!post&&!['state','pdf'].includes(op))return fail(404,'Không có chức năng này.')
  if(req.method!==(post?'POST':'GET'))return fail(405,'Sai phương thức.')
  const origin=(process.env.VERCEL?'https://':'http://')+req.headers.host
  if(post&&(req.headers.origin!==origin||req.headers['content-type']?.split(';')[0]!=='application/json'))
    return fail(403,'Hãy mở liên kết trong Chrome hoặc Safari.')
  if(op==='new'){
    if(tooFast(req))return fail(429,'Đã tạo nhiều mã liên tiếp. Hãy thử lại sau một phút.')
    const fresh=crypto.randomBytes(24).toString('hex')
    const hc=req.body.hc ? cover.checked(req.body.hc) : null
    if(req.body.hc&&!hc)return fail(400,'Vui lòng kiểm tra thông tin HC-01.')
    const url=origin+(hc?'/ky-qr/hc01.html#':'/ky-qr/phone.html#')+fresh
    const qr=await QR.toDataURL(url,{width:400,margin:4})
    const start=Date.now(),id=(hc?'HC01-':'CK-')+fresh.slice(0,8).toUpperCase()
    const previous=req.body.previous
    if(valid(previous)){
      const old=await read(previous)
      if(old?.s.state==='waiting'&&Boolean(old.s.hc)===Boolean(hc))await write(previous,{...old.s,state:'replaced'},old.etag)
    }
    await write(fresh,{start,id,state:'waiting',hc})
    return res.json({id,start,key:fresh,url,qr})
  }
  if(!valid(key))return fail(400,'Quét lại mã QR trên máy tính.')
  const data=await read(key)
  if(!data)return expired()
  const {s,etag}=data
  if(s.state==='replaced')return fail(409,'Đã có mã mới. Hãy quét lại mã trên máy tính.')
  const left=Math.max(0,Math.ceil((s.start+600000-Date.now())/1000))
  if(s.state==='signed'&&Date.now()>=s.until)return expired()
  if(s.state==='waiting'&&!left)s.state='expired'
  const info=()=>({title,paragraphs,clinic,name,created:date(s.start),id:s.id,
    state:s.state,open:s.open,left,time:s.time?date(s.time):null,until:s.until,...(s.hc?cover.info(s.hc):{})})
  if(op==='state')return res.json(info())
  if(s.state==='expired')return expired()
  if(op==='pdf'){
    if(!['waiting','signed'].includes(s.state))return expired()
    const bytes=s.result?Buffer.from(s.result,'base64'):await render(s)
    res.setHeader('Content-Type','application/pdf')
    res.setHeader('Content-Disposition','inline; filename="'+s.id+'.pdf"')
    return res.send(bytes)
  }
  if(op==='open'){
    if(!s.open&&s.state==='waiting'){s.open=true;await write(key,s,etag)}
    return res.json(info())
  }
  if(s.state!=='waiting')return fail(409,'Phiếu đã đóng. Tải lại để xem kết quả.')
  if(op==='sign'){
    const {lines,agree}=req.body||{}
    if(agree!==true||JSON.stringify(lines||[]).length>180000||!validLines(lines))
      return fail(400,'Vui lòng xóa và ký lại, sau đó đánh dấu đồng ý.')
    s.time=Date.now()
    s.until=s.time+3600000
    s.result=(await render(s,lines,s.time)).toString('base64')
    s.state='signed'
  }else s.state='declined'
  if(Date.now()>=s.start+600000)return expired()
  await write(key,s,etag)
  return res.json(info())
 }catch(e){
  if(e instanceof BlobPreconditionFailedError)return fail(409,'Phiếu vừa thay đổi. Hãy tải lại trang.')
  console.error('QR',e.name,e.status||'')
  return fail(503,'Không thể xử lý phiếu lúc này. Hãy thử lại.')
 }
}
