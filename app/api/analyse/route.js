import {analyseRequest} from '../../../lib/analyse.mjs';
export const dynamic='force-dynamic';
export const maxDuration=30;
export async function POST(req){
 let body;
 try{body=await req.json()}catch{return Response.json({error:'Invalid request'},{status:400})}
 const original=body?.text;
 if(typeof original!=='string'||!original.trim()||original.length>10000)
  return Response.json({error:'Enter between 1 and 10,000 characters.'},{status:400});
 const result=await analyseRequest(original,{mask:body.mask!==false,apiKey:process.env.OPENAI_API_KEY});
 return Response.json(result);
}
