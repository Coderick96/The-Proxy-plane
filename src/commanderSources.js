import {deckColors,cardKey,cardInColors} from './commanderDeck.js';
import {selectedStrategy,commanderStrategies} from './commanderStrategies.js';
import {ROLES,cardPrice} from './commanderAnalysis.js';
import {parseDeckList,resolveDeck} from './deckImport.js';
const cache=new Map();let requestQueue=Promise.resolve(),lastRequest=0;
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
export function scryfallRequest(url,{signal,fetcher=fetch,...options}={}){
 const parsed=new URL(url);if(parsed.origin!=='https://api.scryfall.com'||!parsed.pathname.startsWith('/cards/'))return Promise.reject(new Error('Unsupported card-data source.'));
 const task=requestQueue.catch(()=>{}).then(async()=>{
  signal?.throwIfAborted();await pause(Math.max(0,140-(Date.now()-lastRequest)));signal?.throwIfAborted();
  for(let attempt=0;attempt<2;attempt++){
   const controller=new AbortController(),abort=()=>controller.abort(signal?.reason);signal?.addEventListener('abort',abort,{once:true});const timeout=setTimeout(()=>controller.abort(new DOMException('Card request timed out. Retry in a moment.','TimeoutError')),20000);
   try{
    lastRequest=Date.now();const response=await fetcher(url,{...options,headers:{Accept:'application/json',...options.headers},signal:controller.signal});const data=await response.json();signal?.throwIfAborted();
    if(response.status===429&&attempt===0){await pause(Math.min(10000,Math.max(1000,Number(response.headers?.get?.('Retry-After')||1)*1000)));continue;}
    if(response.status===404)return {data:[]};if(!response.ok)throw new Error(data.details||'Scryfall is unavailable. Please retry.');return data;
   }catch(error){signal?.throwIfAborted();throw error;}finally{clearTimeout(timeout);signal?.removeEventListener('abort',abort);}
  }
 });requestQueue=task;return task;
}
export async function searchDeckCards(query,options={}){
 const u=new URL('https://api.scryfall.com/cards/search');u.searchParams.set('q',query);u.searchParams.set('unique','cards');u.searchParams.set('order',options.order||'edhrec');
 const data=await scryfallRequest(u.href,options);if(!Array.isArray(data.data))throw new Error('Card search returned invalid data.');return data.data;
}
export function commanderQueries(commander,options={}){
 const deck={commander,partner:options.partner,strategy:options.strategy,cards:[]},identity=deckColors(deck).join('').toLowerCase()||'c',max=Number(options.maxPrice)||0;
 const base=`legal:commander game:paper -is:digital ci<=${identity}${max>0?' usd<='+max:''}`,strategy=selectedStrategy(deck);
 const themes=strategy?.id==='balanced'?commanderStrategies(commander,options.partner).filter(s=>s.id!=='balanced').map(s=>s.query).slice(0,4).join(' or '):strategy?.query;
 return [{name:'Commander themes',query:`${base} (${themes||'-t:land'})`,limit:64},...ROLES.map(r=>({name:r.name,query:`${base} ${r.query}`,limit:32}))];
}
export async function fetchCommanderSuggestions(commander,{signal,fetcher=fetch,partner,strategy,maxPrice=0,refresh=false,onProgress=()=>{}}={}){
 signal?.throwIfAborted();const key=JSON.stringify([cardKey(commander),partner&&cardKey(partner),strategy,maxPrice]),cached=cache.get(key);
 if(!refresh&&cached&&Date.now()-cached.at<60*60*1000)return cached.groups;
 const groups=[],queries=commanderQueries(commander,{partner,strategy,maxPrice});
 for(const [i,group] of queries.entries()){
  signal?.throwIfAborted();onProgress({done:i,total:queries.length,name:group.name});
  try{const cards=await searchDeckCards(group.query,{signal,fetcher});const identity={color_identity:deckColors({commander,partner})};groups.push({...group,fetchedAt:new Date().toISOString(),cards:cards.filter(c=>c.legalities?.commander==='legal'&&cardInColors(c,identity)&&![cardKey(commander),partner&&cardKey(partner)].includes(cardKey(c))&&(!(maxPrice>0)||(cardPrice(c)!==null&&cardPrice(c)<=maxPrice))).slice(0,group.limit)});}
  catch(error){signal?.throwIfAborted();groups.push({...group,cards:[],error:error.message});}
 }
 signal?.throwIfAborted();if(groups.every(g=>g.error))throw new Error('Card recommendations could not load. Check your connection and retry.');
 if(cache.size>=12)cache.delete(cache.keys().next().value);cache.set(key,{at:Date.now(),groups});onProgress({done:queries.length,total:queries.length,name:'Ready'});return groups;
}
export async function fetchBasicLands(deck,options={}){
 const names={W:'Plains',U:'Island',B:'Swamp',R:'Mountain',G:'Forest'},colors=deckColors(deck),query=colors.length?'t:basic ('+colors.map(c=>'name:'+names[c]).join(' or ')+')':'name:Wastes t:basic';
 return searchDeckCards('legal:commander game:paper '+query+(deck.maxPrice>0?' usd<='+Number(deck.maxPrice):''),options);
}
export async function importCommanderList(text,existing,options={}){
 const parsed=parseDeckList(text);if(parsed.issues.length)throw new Error(`Line ${parsed.issues[0].line}: ${parsed.issues[0].message}`);
 const entries=parsed.entries.filter(e=>['main','commander'].includes(e.board));if(!entries.length)throw new Error('Paste a decklist with card names and quantities.');if(entries.reduce((sum,e)=>sum+e.count,0)>100)throw new Error('Import at most 100 cards including commanders.');
 const rows=await resolveDeck(entries,{...options,fetcher:(url,request)=>scryfallRequest(url,{...request,signal:options.signal,fetcher:options.fetcher}).then(data=>({ok:true,status:200,json:async()=>data}))});options.signal?.throwIfAborted();
 const missing=rows.filter(row=>!row.card);if(missing.length)throw new Error('Unmatched cards: '+missing.slice(0,6).map(row=>row.name).join(', ')+'. No changes were made.');
 const commanders=rows.filter(e=>e.board==='commander');if(commanders.length>2||commanders.some(e=>e.count!==1))throw new Error('Use one or two commanders with quantity 1.');
 const commander=commanders[0]?.card||existing.commander,partner=commanders.length?commanders[1]?.card:existing.partner,main=rows.filter(e=>e.board!=='commander'),merged=new Map();
 for(const row of main){const key=cardKey(row.card),old=merged.get(key);merged.set(key,{card:row.card,quantity:(old?.quantity||0)+row.count});}
 return {...existing,commander,partner:partner||null,cards:[...merged.values()]};
}

export async function refreshCommanderDeck(deck,options={}){
 const entries=[deck.commander,deck.partner,...deck.cards.map(e=>e.card)].filter(Boolean).map((card,i)=>({key:String(i),name:card.name,scryfallId:card.id,count:1,board:'main'}));
 const rows=await resolveDeck(entries,{...options,fetcher:(url,request)=>scryfallRequest(url,{...request,signal:options.signal,fetcher:options.fetcher}).then(data=>({ok:true,json:async()=>data}))});options.signal?.throwIfAborted();
 if(rows.some(e=>!e.card))throw new Error('Some saved cards could not be refreshed. Your draft has not changed.');const byId=new Map(rows.map(e=>[e.card.id,e.card]));
 return {...deck,commander:byId.get(deck.commander.id),partner:deck.partner?byId.get(deck.partner.id):null,cards:deck.cards.map(e=>({...e,card:byId.get(e.card.id)})),checkedAt:new Date().toISOString()};
}
