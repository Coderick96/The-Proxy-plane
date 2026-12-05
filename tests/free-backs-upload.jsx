import React,{act} from 'react';import {createRoot} from 'react-dom/client';import assert from 'node:assert/strict';import BackSettings from '../src/CardBack.jsx';import {PremiumContext} from '../src/PremiumContext.jsx';import {FREE_ACCESS,ownsBack} from '../src/premiumCatalog.js';
async function run(){
 const root=createRoot(document.getElementById('root')),pending=[],changes=[],previous=global.FileReader;
 global.FileReader=class {readAsDataURL(){pending.push(this)}abort(){this.aborted=true}};
 const render=key=><PremiumContext.Provider value={{access:FREE_ACCESS,assets:{}}}><BackSettings key={key} value={{mode:'custom'}} onChange={v=>changes.push(v)}/></PremiumContext.Provider>;
 const pick=async()=>{const input=document.querySelector('input[type="file"]');Object.defineProperty(input,'files',{value:[{type:'image/png',size:50}],configurable:true});await act(async()=>input.dispatchEvent(new window.Event('change',{bubbles:true})));};
 try{
  await act(async()=>root.render(render('account-a/card-a')));assert([...document.querySelectorAll('option')].every(o=>!o.disabled));assert(ownsBack(FREE_ACCESS,{mode:'custom',image:'user.png'}));assert(ownsBack(FREE_ACCESS,{mode:'pack',pack:'celestial',design:'astral'}));assert(!ownsBack(FREE_ACCESS,{mode:'pack',pack:'unknown',design:'x'}));
  await pick();const first=pending[0];await act(async()=>{const select=document.querySelector('select');select.value='none';select.dispatchEvent(new window.Event('change',{bubbles:true}));});assert(first.aborted);first.result='old';await act(async()=>first.onload());assert.deepEqual(changes,[{mode:'none'}]);
  await pick();const second=pending.at(-1);await pick();const third=pending.at(-1);assert(second.aborted);second.result='stale';await act(async()=>second.onload());third.result='current';await act(async()=>third.onload());assert.equal(changes.at(-1).image,'current');assert(!changes.some(c=>c.image==='stale'));
  await pick();const last=pending.at(-1);await act(async()=>root.render(render('account-b/card-b')));assert(last.aborted);last.result='account-a-private-image';await act(async()=>last.onload());assert(!changes.some(c=>c.image==='account-a-private-image'));
 }finally{await act(async()=>root.unmount());global.FileReader=previous;}
 console.log('PASS free backing uploads: no paid gates, known free designs only, superseded/changed-selection reads canceled, and late card/account upload callbacks ignored.');
}run().catch(e=>{console.error(e);process.exitCode=1});
