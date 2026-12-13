import {cardType,oracleText,selectedStrategy,commanderStrategies} from './commanderStrategies.js';
import {deckColors,commandZone,deckCount,deckIssues,cardKey,addDeckCard} from './commanderDeck.js';
export const isLand=card=>/\bLand\b/.test(cardType(card));
export const manaValue=card=>Number.isFinite(card?.cmc)?card.cmc:0;
export const cardPrice=card=>{const value=card?.prices?.usd;return value!=null&&value!==''&&Number.isFinite(Number(value))&&Number(value)>=0?Number(value):null;};
const clauses=card=>oracleText(card).split(/[.\n]/);
const rampText=card=>oracleText(card).replace(/"[^"]*"/g,'');
const rampTest=card=>!isLand(card)&&(/add (?:\{[wubrgcx]|one mana|two mana|three mana|an amount|mana of any)/.test(rampText(card))||/search your library for.*land[\s\S]*battlefield/.test(rampText(card))||clauses(card).some(t=>/create.*treasure/.test(t)&&!/(?:opponent|controller|player) creates?/.test(t)));
const interactionTest=card=>clauses(card).some(t=>/destroy target|exile target|counter target (?:spell|noncreature|creature)|return target (?:nonland|permanent|creature).*owner/.test(t)&&!/(?:target[^.]*you (?:own|control)|from (?:a|your) graveyard)/.test(t));
export const ROLES=[
 {id:'lands',name:'Lands',target:37,query:'t:land',test:isLand},
 {id:'ramp',name:'Ramp',target:10,query:'-t:land (o:"add {" or o:"search your library for a basic land" or o:"search your library for up to two basic land")',test:rampTest},
 {id:'draw',name:'Card advantage',target:10,query:'-t:land (o:draw or o:"exile the top card of your library")',test:c=>!isLand(c)&&(/(?:you |controller )?draw (?:a|two|three|four|x|that many|cards|an additional)|whenever you draw|draws.*cards|exile the top.*(?:play|cast)/.test(oracleText(c)))},
 {id:'removal',name:'Targeted interaction',target:10,query:'-t:land (o:"destroy target" or o:"exile target" or o:"counter target spell" or o:"return target nonland")',test:interactionTest},
 {id:'wipes',name:'Board wipes',target:3,query:'-t:land (o:"destroy all" or o:"exile all" or o:"each creature")',test:c=>/destroy all|exile all|each creature gets -|damage to each creature|each player sacrifices all/.test(oracleText(c))},
 {id:'protection',name:'Protection',target:4,query:'-t:land (o:"you control gain" or o:"target creature gains hexproof" or o:"target creature gains indestructible" or o:"phase out")',test:c=>/you control (?:gain|have).*?(?:hexproof|indestructible)|target creature gains (?:hexproof|indestructible)|phase out|phases out|protection from/.test(oracleText(c))},
 {id:'recursion',name:'Recursion',target:3,query:'-t:land (o:"from your graveyard" or o:"from a graveyard")',test:c=>/(?:return|put).*from (?:your|a) graveyard|cast.*from your graveyard|play.*from your graveyard/.test(oracleText(c))},
 {id:'gravehate',name:'Graveyard answers',target:2,query:'-t:land (o:"exile target card from a graveyard" or o:"exile all cards from" or o:"exile all graveyards")',test:c=>/exile.*(?:from (?:a|target|an opponent.s) graveyard|all (?:cards (?:from|in).*graveyard|graveyards))/.test(oracleText(c))},
];
export const cardRoles=card=>ROLES.filter(role=>role.test(card)).map(role=>role.id);
export function manaDemand(deck){
 const result=Object.fromEntries(['W','U','B','R','G','C'].map(c=>[c,0]));
 for(const {card,quantity} of [...commandZone(deck).map(card=>({card,quantity:1})),...deck.cards]){
  if(isLand(card))continue;
  const cost=card.mana_cost||card.card_faces?.[0]?.mana_cost||'';
  for(const symbol of cost.match(/\{[^}]+\}/g)||[]){const colors=(symbol.match(/[WUBRGC]/g)||[]);for(const c of colors)result[c]+=quantity/colors.length;}
 }return result;
}
export function landOpeningProbability(library,lands,min=2,max=5){
 if(library<7||lands<0||lands>library)return null;
 const choose=(n,k)=>{if(k<0||k>n)return 0;let r=1;for(let i=1;i<=k;i++)r=r*(n-i+1)/i;return r;};let chance=0;
 for(let k=min;k<=Math.min(max,7);k++)chance+=choose(lands,k)*choose(library-lands,7-k)/choose(library,7);
 return chance;
}
export function analyzeDeck(deck){
 const strategy=selectedStrategy(deck),counts=Object.fromEntries(ROLES.map(r=>[r.id,0])),curve=Array(8).fill(0),sources=Object.fromEntries(['W','U','B','R','G','C'].map(c=>[c,0]));
 let totalMana=0,spellCount=0,knownCost=0,unknownPrices=0,synergy=0,modalLands=0;const tags=new Map();
 for(const entry of deck.cards||[]){const {card,quantity}=entry,roles=cardRoles(card);tags.set(cardKey(card),roles);for(const role of roles)counts[role]+=quantity;
  if(strategy?.match(card))synergy+=quantity;
  const cost=cardPrice(card);if(cost===null)unknownPrices+=quantity;else knownCost+=cost*quantity;
  if(isLand(card)){for(const color of card.produced_mana||[])if(color in sources)sources[color]+=quantity;}
  else{const cmc=manaValue(card);curve[Math.min(7,Math.floor(cmc))]+=quantity;totalMana+=cmc*quantity;spellCount+=quantity;}
  if(!isLand(card)&&card.layout==='modal_dfc'&&card.card_faces?.some(f=>/\bLand\b/.test(f.type_line)))modalLands+=quantity;
 }
 for(const card of commandZone(deck)){const cost=cardPrice(card);if(cost===null)unknownPrices++;else knownCost+=cost;}
 const targets=Object.fromEntries(ROLES.map(r=>[r.id,r.target]));Object.assign(targets,strategy?.targets);
 if(!strategy?.targets?.lands&&commandZone(deck).some(c=>manaValue(c)>=6))targets.lands=39;
 for(const r of ROLES){const custom=deck.targets?.[r.id];if(Number.isInteger(custom)&&custom>=(r.id==='lands'?20:0)&&custom<=(r.id==='lands'?60:30))targets[r.id]=custom;}
 const poisonStarters=(deck.cards||[]).reduce((n,e)=>n+(/infect|toxic|poison counter/.test(oracleText(e.card))?e.quantity:0),0);
 const issues=deckIssues(deck),warnings=[],total=deckCount(deck),demand=manaDemand(deck);
 if(total<100)warnings.push(`${100-total} slots remain before this is a complete Commander deck.`);
 if(strategy?.id==='poison'&&total>60&&poisonStarters<5)warnings.push('Few ways to establish poison counters detected. Proliferate cannot start poison on its own.');
 if(strategy?.id?.startsWith('tribal-')&&total>60&&synergy<20)warnings.push('Low density of the selected creature type. Add enough matching creatures to support your kindred payoffs.');
 if(total===100&&counts.lands<30)warnings.push('Fewer than 30 front-face lands: check that your mana plan can reliably support this.');
 if(total>60)for(const role of ROLES.filter(r=>['ramp','draw','removal'].includes(r.id)))if(counts[role.id]<targets[role.id]/2)warnings.push(`Low ${role.name.toLowerCase()} count; the deck may struggle without other ways to cover it.`);
 for(const color of deckColors(deck))if(demand[color]>0&&sources[color]===0&&counts.lands)warnings.push(`No ${color} land sources detected. Check your mana base; conditional and nonland sources are not included.`);
 return {total,complete:total===100&&!issues.length,counts,targets,curve,sources,demand,knownCost,unknownPrices,modalLands,synergy,strategy,tags,issues,warnings,averageMana:spellCount?totalMana/spellCount:0,openingChance:total===100?landOpeningProbability(total-commandZone(deck).length,counts.lands):null};
}
export function rankRecommendations(cards,deck,{role='all',maxPrice=deck.maxPrice||0,sort='fit'}={}){
 const analysis=analyzeDeck(deck),strategy=analysis.strategy,otherStrategies=commanderStrategies(deck.commander,deck.partner).filter(s=>s.id!=='balanced'),owned=new Set([...commandZone(deck),...deck.cards.map(e=>e.card)].map(cardKey));
 return [...new Map(cards.map(c=>[cardKey(c),c])).values()].filter(card=>!owned.has(cardKey(card))&&card.legalities?.commander==='legal'&&card.color_identity?.every(c=>deckColors(deck).includes(c))).flatMap(card=>{
  const price=cardPrice(card),roles=cardRoles(card);if(role!=='all'&&role!=='synergy'&&!roles.includes(role))return [];if(role==='synergy'&&!strategy?.match(card))return [];if(maxPrice>0&&(price===null||price>maxPrice))return [];
  const reasons=[],isSynergy=strategy?.match(card);let score=0;
  if(isSynergy){score+=45;reasons.push(`Supports ${strategy.name.toLowerCase()}`);}
  else if(strategy?.id==='balanced'){const match=otherStrategies.find(s=>s.match(card));if(match){score+=20;reasons.push(`Connects to ${match.name.toLowerCase()}`);}}
  for(const id of roles){const roleDef=ROLES.find(r=>r.id===id),missing=analysis.targets[id]-analysis.counts[id];if(missing>0){score+=Math.min(18,missing*2);reasons.push(`Adds ${roleDef.name.toLowerCase()} (${analysis.counts[id]}/${analysis.targets[id]} target)`);}}
  if(!isLand(card)&&manaValue(card)<=3){score+=5;reasons.push('Fits the early mana curve');}
  if(!isLand(card)&&manaValue(card)>=7&&analysis.averageMana>4){score-=8;reasons.push('High mana cost; check your ramp');}
  const popularity=Number(card.edhrec_rank);if(popularity>0)score+=Math.max(0,8-Math.log10(popularity)*1.6);
  if(!reasons.length)reasons.push(isLand(card)?'Legal mana-base option':'Legal option in your commander’s colors');
  return [{card,score,roles,reasons,price,isSynergy}];
 }).sort((a,b)=>sort==='price'?(a.price??Infinity)-(b.price??Infinity)||b.score-a.score:sort==='mana'?manaValue(a.card)-manaValue(b.card)||b.score-a.score:b.score-a.score||(a.card.name||'').localeCompare(b.card.name||''));
}
// A starting shell, never a claim of optimized play or a simulated win rate.
export function fillDeckDraft(deck,pool,basics){
 const issues=deckIssues(deck);if(issues.length)throw new Error(issues[0]);let next=structuredClone(deck),analysis=analyzeDeck(next);
 const landGoal=Math.max(analysis.counts.lands,Math.min(60,analysis.targets.lands));
 const spellTarget=100-commandZone(next).length-landGoal;
 while(next.cards.filter(e=>!isLand(e.card)).reduce((n,e)=>n+e.quantity,0)<spellTarget&&deckCount(next)<100){
  const ranked=rankRecommendations(pool,next).filter(e=>!isLand(e.card));if(!ranked.length)break;
  const state=analyzeDeck(next),needs=ROLES.filter(r=>r.id!=='lands'&&state.counts[r.id]<state.targets[r.id]).map(r=>({...r,urgency:(state.targets[r.id]-state.counts[r.id])/Math.max(1,state.targets[r.id])*({ramp:1.3,draw:1.2,removal:1.1}[r.id]||1)})).sort((a,b)=>b.urgency-a.urgency);
  const priority=needs.find(r=>ranked.some(e=>e.roles.includes(r.id)));const choice=priority?ranked.find(e=>e.roles.includes(priority.id)):ranked[0];next=addDeckCard(next,choice.card);
 }
 // Never fill missing spell slots with an excessive number of lands.
 const needed=Math.min(100-deckCount(next),Math.max(0,landGoal-analyzeDeck(next).counts.lands));
 const colors=deckColors(next),demand=manaDemand(next),available=basics.filter(c=>c.legalities?.commander==='legal'&&/Basic Land/.test(cardType(c))&&c.color_identity?.every(x=>colors.includes(x)));
 if(needed&&!available.length)throw new Error('Basic lands could not load. Retry before filling the deck.');
 for(let i=0;i<needed;i++){
  const state=analyzeDeck(next),totalWeight=colors.reduce((sum,c)=>sum+(demand[c]||1),0)||1;
  const sorted=available.map(card=>{const color=card.produced_mana?.find(c=>colors.includes(c))||'C',weight=colors.length?(demand[color]||1)/totalWeight:1;return {card,deficit:weight*(state.counts.lands+1)-(state.sources[color]||0)};}).sort((a,b)=>b.deficit-a.deficit);
  next=addDeckCard(next,sorted[0].card);
 }
 return next;
}
