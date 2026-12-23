import {createHash} from 'node:crypto';
import {createWriteStream} from 'node:fs';
import {mkdir, readFile, rename, rm} from 'node:fs/promises';
import {Readable} from 'node:stream';
import {pipeline} from 'node:stream/promises';
import path from 'node:path';

if(process.env.BRIEFREADY_STATIC_BUILD==='1'){
 console.log('Skipping server model preparation for the browser-only GitHub Pages build.');
 process.exit(0);
}

// Public, checksum-pinned model files. No request text is sent to the host.
const repo='onnx-community/SmolLM2-135M-Instruct-ONNX';
const files={
 'config.json':'88f5d2bbac13e61d28787184fa1aa13b7f81f7bda7c3869ece8a8930c27cc5ed',
 'generation_config.json':'3a6555a034b32bf2fc6d35cc16207dc95c8af520b2d45febe48a1ad6cb46ff63',
 'tokenizer_config.json':'7b85619980209ca801effcd87e5df7084a21abc3d8b8d27003a6b4ffcce170ef',
 'tokenizer.json':'7d27c493c729a66ecefc837280b05d948b1ed50d130eebdbf911b1b36cf38ed7',
 'onnx/model_quantized.onnx':'0fab87142e3eb1fcacb881f8282e7473e62ad66920c347b81f088da6fda2da37'
};
const hash=async file=>createHash('sha256').update(await readFile(file)).digest('hex');
for(const [name,expected] of Object.entries(files)){
 const dest=path.resolve('models',repo,name);
 try{if(await hash(dest)===expected)continue}catch{}
 await mkdir(path.dirname(dest),{recursive:true});
 const temp=dest+'.tmp';
 try{
  const response=await fetch(`https://huggingface.co/${repo}/resolve/main/${name}`);
  if(!response.ok||!response.body)throw Error('Model download failed');
  await pipeline(Readable.fromWeb(response.body),createWriteStream(temp));
  if(await hash(temp)!==expected)throw Error('Model checksum mismatch');
  await rename(temp,dest);
 }catch(error){await rm(temp,{force:true});throw error}
}
console.log('BriefReady local model is ready.');
