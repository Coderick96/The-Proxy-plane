import {uuid} from './uuid.js';
import {printingImage} from './printHistory.js';
export const cardKey=card=>card?.oracle_id||card?.id||String(card?.name||'').toLowerCase();
export const commanderColors=card=>Array.isArray(card?.color_identity)?card.color_identity:[];
export const cardInColors=(card,commander)=>commanderColors(card).every(c=>commanderColors(commander).includes(c));
export function copyLimit(card){
 if(/\bBasic\b/.test(card.type_line||'')||/a deck can have any number of cards named/i.test(card.oracle_text||''))return 99;
 const match=(card.oracle_text||'').match(/a deck can have up to (\d+|seven|nine) cards named/i);return match?(Number(match[1])||{seven:7,nine:9}[match[1].toLowerCase()]):1;
}
export const deckCount=deck=>(deck.commander?1:0)+(deck.cards||[]).reduce((n,e)=>n+e.quantity,0);
export function deckIssues(deck){
 if(!deck.commander)return ['Choose a commander first.'];const issues=[];if(deck.commander.legalities?.commander!=='legal')issues.push('Your commander is not legal in Commander.');if(deckCount(deck)>100)issues.push('Commander decks contain at most 100 cards.');
 const seen=new Set([cardKey(deck.commander)]);
 for(const e of deck.cards||[]){if(!cardInColors(e.card,deck.commander))issues.push(`${e.card.name} is outside your commander’s color identity.`);if(e.card.legalities?.commander!=='legal')issues.push(`${e.card.name} is not Commander-legal.`);if(!Number.isInteger(e.quantity)||e.quantity<1||e.quantity>copyLimit(e.card)||seen.has(cardKey(e.card)))issues.push(`Check the copy count for ${e.card.name}.`);seen.add(cardKey(e.card));}return issues;
}
export function addDeckCard(deck,card){
 if(!deck.commander)throw new Error('Choose a commander first.');if(card.legalities?.commander!=='legal'||!cardInColors(card,deck.commander))throw new Error('Choose a Commander-legal card in your commander’s colors.');if(cardKey(card)===cardKey(deck.commander))throw new Error('Your commander is already included.');if(deckCount(deck)>=100)throw new Error('Your deck already has 100 cards.');
 const entry=(deck.cards||[]).find(e=>cardKey(e.card)===cardKey(card));if(entry&&entry.quantity>=copyLimit(card))throw new Error('This card has reached its Commander copy limit.');
 return {...deck,cards:entry?deck.cards.map(e=>e===entry?{...e,quantity:e.quantity+1}:e):[...(deck.cards||[]),{card,quantity:1}]};
}
export function removeDeckCard(deck,card){return {...deck,cards:deck.cards.flatMap(e=>cardKey(e.card)!==cardKey(card)?[e]:e.quantity>1?[{...e,quantity:e.quantity-1}]:[])};}
export function commanderDeckText(deck){return `Commander\n1 ${deck.commander.name}\n\nDeck\n${deck.cards.map(e=>`${e.quantity} ${e.card.name}`).join('\n')}\n`;}
export function commanderPrintItems(deck){const issues=deckIssues(deck);if(issues.length)throw new Error(issues[0]);return [{card:deck.commander,quantity:1},...deck.cards].flatMap(e=>Array.from({length:e.quantity},()=>({id:uuid(),kind:'original',name:e.card.name,image:printingImage(e.card),source:e.card,set:e.card.set_name||e.card.set||'',collector:e.card.collector_number||''})));}
export function edhrecLink(commander){try{const u=new URL(commander.related_uris?.edhrec);if(u.protocol==='https:'&&['edhrec.com','www.edhrec.com'].includes(u.hostname))return u.href;}catch{}return 'https://edhrec.com/commanders/'+String(commander.name||'').normalize('NFD').replace(/[\u0300-\u036f'’]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');}
export function commanderQueries(commander){
 const identity=commanderColors(commander).join('').toLowerCase()||'c',base=`legal:commander -is:digital ci<=${identity}`,text=(commander.oracle_text||commander.card_faces?.map(c=>c.oracle_text||'').join(' ')||'').toLowerCase();
 const theme=/counter|proliferate/.test(text)?'(o:"+1/+1 counter" or o:proliferate)':/treasure/.test(text)?'o:treasure':/sacrifice|dies/.test(text)?'(o:sacrifice or o:dies)':/graveyard|reanimate/.test(text)?'o:graveyard':/enchantment/.test(text)?'t:enchantment':/artifact/.test(text)?'t:artifact':/token/.test(text)?'o:token':'-t:land';
 return [{name:'Commander themes',query:`${base} ${theme}`},{name:'Ramp',query:`${base} (o:"add {" or o:"search your library for a basic land") -t:land`},{name:'Card draw',query:`${base} o:draw -t:land`},{name:'Interaction',query:`${base} (o:"destroy target" or o:"exile target" or o:"counter target spell") -t:land`},{name:'Lands',query:`${base} t:land`}];
}
const cache=new Map();
export async function fetchCommanderSuggestions(commander,{signal,fetcher=fetch}={}){
 signal?.throwIfAborted();const key=cardKey(commander),cached=cache.get(key);if(cached&&Date.now()-cached.at<15*60*1000)return cached.groups;
 const groups=[];
 for(const group of commanderQueries(commander)){
  signal?.throwIfAborted();const u=new URL('https://api.scryfall.com/cards/search');u.searchParams.set('q',group.query);u.searchParams.set('order','edhrec');u.searchParams.set('unique','cards');const response=await fetcher(u.href,{signal});const data=await response.json();
  if(response.status===404){groups.push({...group,cards:[]});continue;}if(!response.ok)throw new Error(data.details||'Card suggestions could not load. Retry in a moment.');if(!Array.isArray(data.data))throw new Error('Card suggestions returned an invalid response.');
  groups.push({name:group.name,cards:data.data.filter(c=>c.legalities?.commander==='legal'&&cardInColors(c,commander)&&cardKey(c)!==key).slice(0,12)});
  await new Promise(resolve=>setTimeout(resolve,140));
 }
 signal?.throwIfAborted();if(cache.size>=16)cache.delete(cache.keys().next().value);cache.set(key,{at:Date.now(),groups});return groups;
}
