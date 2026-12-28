import path from 'node:path';
import {fallback,verifyItems,maskPII} from './engine.mjs';
import {assistantContent,validAssistantFlag} from './voice-assistant.mjs';

let loading;
async function getGenerator(){
 if(!loading)loading=(async()=>{
  const {env,pipeline}=await import('@huggingface/transformers');
  env.allowRemoteModels=false;
  env.allowLocalModels=true;
  env.localModelPath=path.resolve('models')+path.sep;
  return pipeline('text-generation','onnx-community/SmolLM2-135M-Instruct-ONNX',{dtype:'q8',device:'cpu'});
 })().catch(e=>{loading=undefined;throw e});
 return loading;
}
const uncertain=/\b(maybe|perhaps|might|possibly|roughly|around|about|modern|simple|quickly|asap|professional|clean|user-friendly|fast|soon|nice|good|appropriate|elegant|scalable|robust|tight|kinda|not|never|no)\b/i;
export function candidateQuotes(original,base,sent){
 return [...new Set(original.split(/(?<=[.!?])\s+|[\n\r]+/).map(s=>s.trim()))]
  .filter(s=>s.length>=8&&s.length<=240&&sent.includes(s)&&
   /\b(must|needs? to|should|requires?|include|includes|will provide|will deliver)\b/i.test(s)&&
   !uncertain.test(s)&&!/[?]|\b(?:if|whether|should we|could we|would we)\b/i.test(s)&&
   !base.confirmed.some(x=>s.includes(x.quote))&&!base.unclear.some(x=>s.includes(x.quote)))
  .slice(0,4);
}
async function withTimeout(task,ms){
 let timer;
 try{return await Promise.race([task,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Local model timeout')),ms)})])}
 finally{clearTimeout(timer)}
}

export async function suggestWithLocalModel(flag,{generate}={}){
 if(!validAssistantFlag(flag))throw Error('Invalid flag');
 const base=assistantContent(flag);
 async function run(){
  const model=generate||await getGenerator();
  const label=maskPII(flag.quote).text;
  const prompt='Suggest a clarification question and placeholder brief wording for a vague project request. '+
   'Return only JSON with string keys "question" and "wording". Do not invent answers.\nFlag: '+JSON.stringify(label)+'\nJSON:';
  const output=await model(prompt,{max_new_tokens:90,do_sample:false,return_full_text:false});
  const parsed=JSON.parse(output?.[0]?.generated_text||'');
  if(typeof parsed.question!=='string'||typeof parsed.wording!=='string'||
    !parsed.question.trim().endsWith('?')||parsed.question.length>240||
    !parsed.wording.trim()||parsed.wording.length>240)throw Error('Invalid suggestion');
  return {...base,question:parsed.question.trim(),wording:parsed.wording.trim(),mode:'local-llm'};
 }
 try{return await withTimeout(run(),8000)}
 catch{return {...base,mode:'rules'}}
}
export async function analyseLocal(original,{mask=true,generate}={}){
 const base=fallback(original),sent=mask?maskPII(original).text:original;
 async function run(){
  const model=generate||await getGenerator();
  const candidates=candidateQuotes(original,base,sent);
  const selected=[];
  for(const quote of candidates){
   const prompt='Classify the text as requirement or other.\nText: The app must allow login.\nClass: requirement\nText: Hello there.\nClass: other\nText: '+quote+'\nClass:';
   const out=await model(prompt,{max_new_tokens:2,do_sample:false,return_full_text:false});
   if(/^\s*requirement\b/i.test(out?.[0]?.generated_text||''))selected.push({quote});
  }
  return {...base,confirmed:verifyItems([...base.confirmed,...selected],original),unclear:verifyItems(base.unclear,original),mode:'local-llm'};
 }
 for(let attempt=0;attempt<2;attempt++)try{return await withTimeout(run(),10000)}catch{}
 return {...base,warning:'Local AI is unavailable. Rule-based analysis was used.'};
}
