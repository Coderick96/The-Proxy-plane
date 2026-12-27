import React,{act} from 'react';import {createRoot} from 'react-dom/client';import assert from 'node:assert/strict';import BetaGate from '../src/BetaGate.jsx';import PublicInfoPage,{publicPageForPath} from '../src/PublicInfoPage.jsx';
async function run(){
 global.localStorage=window.localStorage;global.IS_REACT_ACT_ENVIRONMENT=true;const state=new Map();
 global.indexedDB={open(){const r={},db={close(){},transaction(){const tx={objectStore(){return {get(k){const q={};queueMicrotask(()=>{q.result=state.get(k);q.onsuccess?.();});return q;},put(v,k){state.set(k,v);queueMicrotask(()=>tx.oncomplete?.());}};}};return tx;}};queueMicrotask(()=>{r.result=db;r.onsuccess?.();});return r;}};
 const session={user:{id:'00000000-0000-4000-8000-000000000001',email:'owner@example.test'}},updates=[];let betaCalls=0;
 const client={auth:{getSession:async()=>({data:{session}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}),updateUser:async values=>{updates.push(values);return {error:null};}}};
 window.history.replaceState({},'','/?auth=recovery');const root=createRoot(document.getElementById('root'));await act(async()=>{root.render(<BetaGate client={client} privateBeta={false} request={async()=>{betaCalls++;throw Error('Public mode must not request beta admission');}}/>);await new Promise(r=>setTimeout(r,20));});
 assert.equal(document.querySelector('h1').textContent,'Reset your password');
 const fields=document.querySelectorAll('input[type=password]');await act(async()=>{for(const input of fields){Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set.call(input,'new-password-for-test');input.dispatchEvent(new window.Event('input',{bubbles:true}));}});
 await act(async()=>{document.querySelector('form').dispatchEvent(new window.Event('submit',{bubbles:true,cancelable:true}));await new Promise(r=>setTimeout(r,30));});
 assert.deepEqual(updates,[{password:'new-password-for-test'}]);assert.equal(betaCalls,0);assert(document.querySelector('.main-nav'));assert(!document.querySelector('.beta-banner'));assert(!window.location.search.includes('auth=recovery'));
 for(const [path,page] of [['/privacy','privacy'],['/terms/','terms'],['/support','support']])assert.equal(publicPageForPath(path),page);assert.equal(publicPageForPath('/studio'),null);
 await act(async()=>root.render(<PublicInfoPage page="support"/>));assert(document.body.textContent.includes('manafiquetcg@yahoo.com'));assert(document.querySelector('a[href^="mailto:manafiquetcg@yahoo.com"]'));assert.equal(document.querySelectorAll('.legal-links a').length,3);
 await act(async()=>root.unmount());console.log('PASS public UI: password recovery remains functional without private beta, no admission calls/banner, stable legal routes and approved support address.');
}
run().catch(e=>{console.error(e);process.exitCode=1;});
