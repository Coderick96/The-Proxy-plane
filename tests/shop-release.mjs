import assert from 'node:assert/strict';import {createApp} from '../server/index.js';import {catalog} from '../server/premium.js';import {shopPlans} from '../server/shopPlans.js';
const env={DEVICE_AI_PAID_RELEASE_VERIFIED:'true',STRIPE_SECRET_KEY:'sk_test_fixture',STRIPE_WEBHOOK_SECRET:'whsec_fixture',SHOP_MONTHLY_ENABLED:'true',SHOP_CREDITS_30_CENTS:'999',SHOP_CREDITS_80_CENTS:'2099',STRIPE_PRICE_CREDITS_30:'price_pack30'};
for(const [n,cents] of [[20,699],[50,1799],[100,2500]]){env['STRIPE_PRICE_CREDITS_MONTHLY_'+n]='price_tier_'+n;env['SHOP_CREDITS_MONTHLY_'+n+'_CENTS']=String(cents);}
assert.deepEqual(shopPlans(env).filter(p=>p.credits).map(p=>[p.credits,p.expectedAmount]),[[20,699],[50,1799],[100,2500]]);
let active=null,access={},wrongAmount=false;const attempts=[],keys=new Map();
const stripe={prices:{retrieve:async id=>{const p=catalog(env).find(p=>p.price===id);return {id,active:true,livemode:false,currency:'usd',unit_amount:p.expectedAmount+(wrongAmount?1:0),...(p.kind==='subscription'?{recurring:{interval:'month',interval_count:1}}:{})};}},subscriptions:{async *list(){if(active)yield active;}},checkout:{sessions:{create:async(body,options)=>{attempts.push([body,options]);if(options?.idempotencyKey){const old=keys.get(options.idempotencyKey);if(old&&old!==JSON.stringify(body))throw Object.assign(Error('A different monthly checkout is already in progress.'),{status:409});keys.set(options.idempotencyKey,JSON.stringify(body));}return {url:'https://checkout.stripe.com/test'};}}}};
const services={configured:false,stripe,user:async()=>({id:'release-owner'}),products:async()=>catalog(env),billingReady:async()=>true,access:async()=>access,customer:async()=>'cus_fixture'};
const server=createApp({env,services}).listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));const base='http://127.0.0.1:'+server.address().port;
const buy=product=>fetch(base+'/api/billing/checkout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({product})});
try{
 assert.equal((await buy('credits_monthly_20')).status,200);assert.equal((await buy('credits_monthly_20')).status,200);assert.deepEqual(attempts[0],attempts[1],'Retry must reuse every Checkout parameter, including the integration identifier');assert.equal(keys.size,1);
 assert.equal((await buy('credits_monthly_50')).status,409,'Simultaneous tier requests cannot start two checkouts');
 active={status:'active',livemode:false,items:{data:[{price:{id:'price_tier_100'}}]}};const before=attempts.length;assert.equal((await buy('credits_monthly_50')).status,409);assert.equal(attempts.length,before);active=null;
 access={shopSubscriptions:[{sku:'credits_monthly_100'}]};assert.equal((await buy('credits_monthly_50')).status,409);access={};
 assert.equal((await buy('credits_30')).status,200,'Owner-configured live catalog amount replaces the legacy default');wrongAmount=true;assert.equal((await buy('credits_30')).status,503);const data=await(await fetch(base+'/api/premium/catalog')).json();assert.equal(data.products.find(p=>p.id==='credits_30').available,false);
}finally{await new Promise(r=>server.close(r));}
console.log('PASS shop release: configured 20/50/100 tiers, stable retry parameters, shared checkout lock, active-tier duplication protection, configured pack amounts and catalog/checkout mismatch denial (mock Stripe; no charges).');
