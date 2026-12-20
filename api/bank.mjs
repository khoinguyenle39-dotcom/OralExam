import {bank,securityHeaders} from '../lib/oral.mjs'
export default function handler(req,res){
 if(req.method!=='GET')return res.status(405).json({})
 for(const [k,v] of Object.entries(securityHeaders))res.setHeader(k,v)
 return res.status(200).json(bank)
}
