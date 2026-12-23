const staticBuild=process.env.BRIEFREADY_STATIC_BUILD==='1';
module.exports={
 ...(staticBuild?{output:'export',basePath:'/BriefReady',assetPrefix:'/BriefReady',images:{unoptimized:true}}:{}),
 experimental:{
  serverComponentsExternalPackages:['@huggingface/transformers','onnxruntime-node','sharp'],
  outputFileTracingIncludes:{'/api/analyse':['./models/**/*','./node_modules/onnxruntime-node/bin/napi-v3/linux/x64/*']},
  outputFileTracingExcludes:{'/api/analyse':['./node_modules/onnxruntime-node/bin/napi-v3/darwin/**/*','./node_modules/onnxruntime-node/bin/napi-v3/win32/**/*','./node_modules/onnxruntime-node/bin/napi-v3/linux/arm64/**/*']}
 }
};
