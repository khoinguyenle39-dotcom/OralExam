import {getSource,securityHeaders} from '../../lib/oral.mjs'
export default function handler(req,res){
 if(req.method!=='GET')return res.status(405).json({})
 for(const [k,v] of Object.entries(securityHeaders))res.setHeader(k,v)
 const id=Array.isArray(req.query?.id)?req.query.id[0]:req.query?.id
 const excerpts=getSource(id)
 if(!excerpts)return res.status(403).json({})
 return res.status(200).json(excerpts)
}
