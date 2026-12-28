import {analyseLocal,suggestWithLocalModel} from '../../../lib/local-model.mjs';
import {validateRequestText} from '../../../lib/request-validation.mjs';
import {validAssistantFlag} from '../../../lib/voice-assistant.mjs';
import {analyseGemini,providerConfigured} from '../../../lib/structured-ai.mjs';
export const dynamic='force-dynamic';
export const maxDuration=30;
const noStore={'Cache-Control':'no-store, max-age=0'};
export async function GET(){
 return Response.json({externalAvailable:providerConfigured()},{headers:noStore});
}
export async function POST(req){
 let body;
 try{body=await req.json()}catch{return Response.json({error:'Invalid JSON request.'},{status:400,headers:noStore})}
 if(body?.action==='assistant'){
  if(!validAssistantFlag(body.flag))return Response.json({error:'Invalid flagged item.'},{status:400,headers:noStore});
  return Response.json(await suggestWithLocalModel(body.flag),{headers:noStore});
 }
 const original=body?.text;
 const validationError=validateRequestText(original);
 if(validationError)return Response.json({error:validationError},{status:400,headers:noStore});
 const options={mask:body.mask!==false};
 const result=providerConfigured()&&body.externalConsent===true
   ? await analyseGemini(original,options)
   : await analyseLocal(original,options);
 return Response.json(result,{headers:noStore});
}
