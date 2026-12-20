import {grade,securityHeaders,validateGradeInput} from '../lib/oral.mjs'
export default async function handler(req,res){
 for(const [k,v] of Object.entries(securityHeaders))res.setHeader(k,v)
 if(req.method!=='POST')return res.status(403).json({})
 const origin=req.headers.origin
 const host=req.headers.host
 if(!origin||!host||origin!=='https://'+host&&origin!=='http://'+host)return res.status(403).json({})
 if(!String(req.headers['content-type']||'').startsWith('application/json'))return res.status(403).json({})
 try{
  const body=typeof req.body==='string'?JSON.parse(req.body):req.body
  if(JSON.stringify(body||'').length>12000)return res.status(413).json({})
  const valid=validateGradeInput(body)
  if(!valid)return res.status(400).json({error:'Kiểm tra câu trả lời hoặc chọn lại câu chính.'})
  return res.status(200).json(await grade(valid.item,valid.question,valid.answer,valid.topic))
 }catch(e){
  if(e?.failures||e?.message==='grading failed'){
   const error=e.failures?.join(', ')||'Chưa cấu hình dịch vụ chấm bài.'
   return res.status(503).json({error:error+' Bạn có thể xem ý chính để tự ôn.'})
  }
  return res.status(400).json({})
 }
}
