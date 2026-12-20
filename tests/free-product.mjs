import assert from 'node:assert/strict';
import {createApp} from '../server/index.js';
import {FREE_ACCESS} from '../src/premiumCatalog.js';
let calls=0;const forbidden=()=>{calls++;throw Error('Paid service was called');};
const services=new Proxy({configured:true},{get:(obj,key)=>key in obj?obj[key]:forbidden});
const app=createApp({env:{BETA_MODE:'false',OPENAI_API_KEY:'test-key',SERVE_WEB:'false'},services,fetcher:forbidden});const server=app.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));
try{
 const base='http://127.0.0.1:'+server.address().port;
 for(const p of ['/api/generate-art','/api/ai/resketch','/api/ai/device/charge','/api/internal/ai/verify','/api/internal/ai/reconcile','/api/billing/checkout','/api/billing/portal','/api/billing/webhook','/api/dev/credits/topoff','/api/premium/catalog','/api/deck-products']){
  for(const method of ['GET','POST'])assert.equal((await fetch(base+p,{method})).status,410,p);
 }
 const health=await(await fetch(base+'/api/health')).json();assert.equal(health.aiConfigured,false);assert.equal(health.deviceAIEnabled,false);assert.equal(health.cloudAIEnabled,false);assert.equal(health.billingConfigured,false);assert.equal(calls,0);assert.equal(FREE_ACCESS.studio,true);
 console.log('PASS free product: AI, credits and purchases blocked before provider/customer/auth calls; Studio tools free; health reports no AI or billing.');
}finally{await new Promise(r=>server.close(r));}
