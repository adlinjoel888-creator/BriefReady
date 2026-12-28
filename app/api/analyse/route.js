import {analyseLocal} from '../../../lib/local-model.mjs';
import {validateRequestText} from '../../../lib/request-validation.mjs';
export const dynamic='force-dynamic';
export const maxDuration=30;
const noStore={'Cache-Control':'no-store, max-age=0'};
export async function POST(req){
 let body;
 try{body=await req.json()}catch{return Response.json({error:'Invalid JSON request.'},{status:400,headers:noStore})}
 const original=body?.text;
 const validationError=validateRequestText(original);
 if(validationError)return Response.json({error:validationError},{status:400,headers:noStore});
 const result=await analyseLocal(original,{mask:body.mask!==false});
 return Response.json(result,{headers:noStore});
}
