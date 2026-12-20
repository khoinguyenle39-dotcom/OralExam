import http from 'node:http'
import {readFileSync} from 'node:fs'
import {loadEnvFile} from 'node:process'
import {fileURLToPath} from 'node:url'
import {bank,getSource,grade,securityHeaders,validateGradeInput} from './lib/oral.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
try{loadEnvFile('.env')}catch(e){if(e.code!=='ENOENT')throw e}
const host='127.0.0.1:3864'
let busy=false
const files={'/':'text/html','/app.js':'text/javascript','/style.css':'text/css'}
http.createServer(async(req,res)=>{
 const send=(status,obj,type='application/json')=>{
  res.writeHead(status,{'Content-Type':type+'; charset=utf-8',...securityHeaders})
  res.end(type==='application/json'?JSON.stringify(obj):obj)
 }
 const url=req.url
 if(req.headers.host!==host)return send(403,{})
 if(req.method==='GET'){
  if(url==='/favicon.ico')return send(204,{})
  if(Object.hasOwn(files,url))return send(200,readFileSync('public'+(url==='/'?'/index.html':url)),files[url])
  if(url==='/bank')return send(200,bank)
  if(url.startsWith('/source/')){
   const excerpts=getSource(decodeURIComponent(url.slice('/source/'.length)))
   if(excerpts)return send(200,excerpts)
  }
 }
 if(url!=='/grade'||req.method!=='POST'||req.headers.origin!=='http://'+host||req.headers['content-type']!=='application/json')return send(403,{})
 try{
  let body=''
  req.setEncoding('utf8')
  for await(const chunk of req){body+=chunk;if(body.length>12000)return send(413,{})}
  const valid=validateGradeInput(JSON.parse(body))
  if(!valid)return send(400,{error:'Kiểm tra câu trả lời hoặc chọn lại câu chính.'})
  if(busy)return send(429,{error:'AI đang chấm một bài. Hãy thử lại sau.'})
  busy=true
  try{return send(200,await grade(valid.item,valid.question,valid.answer,valid.topic))}
  catch(e){
   const error=e.failures?.join(', ')||'Chưa cấu hình dịch vụ chấm bài.'
   return send(503,{error:error+' Bạn có thể xem ý chính để tự ôn.'})
  }
  finally{busy=false}
 }catch{return send(400,{})}
}).listen(3864,'127.0.0.1',()=>console.log('http://'+host,bank.length,'câu'))
