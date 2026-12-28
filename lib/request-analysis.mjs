export async function requestAnalysis(payload,{fetcher=fetch,timeout=25000}={}) {
  for(let attempt=0;attempt<2;attempt++) {
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),timeout);
    try {
      const response=await fetcher('/api/analyse',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify(payload),signal:controller.signal});
      if(!response.ok) throw Error('Analysis unavailable');
      const result=await response.json();
      if(!result || !['confirmed','unclear','missing','questions'].every(key=>Array.isArray(result[key]))) throw Error('Invalid analysis');
      return result;
    } catch(error) {
      if(attempt===1) throw error;
    } finally {clearTimeout(timer)}
  }
}
