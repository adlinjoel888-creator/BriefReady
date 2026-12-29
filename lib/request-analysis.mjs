export function validAnalysisResponse(result) {
  const text=value=>typeof value==='string' && value.trim().length>0;
  const rows=(items,fields)=>Array.isArray(items) && items.every(item=>item && fields.every(key=>text(item[key])));
  return Boolean(result && rows(result.confirmed,['quote']) && rows(result.unclear,['quote','reason']) &&
    rows(result.missing,['label','question']) && Array.isArray(result.questions) && result.questions.every(text));
}

export async function requestAnalysis(payload,{fetcher=fetch,timeout=25000}={}) {
  for(let attempt=0;attempt<2;attempt++) {
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),timeout);
    try {
      const response=await fetcher('/api/analyse',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify(payload),signal:controller.signal});
      if(!response.ok) throw Error('Analysis unavailable');
      const result=await response.json();
      if(!validAnalysisResponse(result)) throw Error('Invalid analysis');
      return result;
    } catch(error) {
      if(attempt===1) throw error;
    } finally {clearTimeout(timer)}
  }
}
