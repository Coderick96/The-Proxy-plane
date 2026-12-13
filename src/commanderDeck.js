import {uuid} from './uuid.js';
import {printingImage} from './printHistory.js';
export {commanderQueries,fetchCommanderSuggestions} from './commanderSources.js';
export const cardKey=card=>card?.oracle_id||card?.id||String(card?.name||'').toLowerCase();
export const commanderColors=card=>Array.isArray(card?.color_identity)?card.color_identity:[];
export const commandZone=deck=>[deck.commander,deck.partner].filter(Boolean);
export const deckColors=deck=>['W','U','B','R','G'].filter(c=>commandZone(deck).some(card=>commanderColors(card).includes(c)));
export const cardInColors=(card,commander)=>commanderColors(card).every(c=>commanderColors(commander).includes(c));
export const inDeckColors=(card,deck)=>commanderColors(card).every(c=>deckColors(deck).includes(c));
const text=card=>card?.oracle_text||card?.card_faces?.[0]?.oracle_text||'';
export function commanderEligible(card){return /Legendary.*Creature/.test(card?.card_faces?.[0]?.type_line||card?.type_line||'')||/can be your commander/i.test(text(card));}
export function validCommanderPair(a,b){
 if(!a||!b||cardKey(a)===cardKey(b))return false;
 const at=text(a),bt=text(b),plain=c=>/^Partner(?:\s*\([^)]*\))?\.?$/m.test(text(c));
 if(plain(a)&&plain(b)&&commanderEligible(a)&&commanderEligible(b))return true;
 if(/Friends forever/.test(at)&&/Friends forever/.test(bt)&&commanderEligible(a)&&commanderEligible(b))return true;
 if(at.includes('Partner with '+b.name)&&bt.includes('Partner with '+a.name)&&commanderEligible(a)&&commanderEligible(b))return true;
 if(/Choose a Background/.test(at)&&/Legendary Enchantment.*Background/.test(b.type_line))return true;
 if(/Choose a Background/.test(bt)&&/Legendary Enchantment.*Background/.test(a.type_line))return true;
 const doctor=c=>{const type=c?.type_line||'';return /Legendary Creature/.test(type)&&type.split('—')[1]?.trim()==='Time Lord Doctor';};
 return /Doctor’s companion|Doctor's companion/.test(at)&&doctor(b)||/Doctor’s companion|Doctor's companion/.test(bt)&&doctor(a);
}
export function copyLimit(card){
 if(/\bBasic\b/.test(card.type_line||'')||/a deck can have any number of cards named/i.test(text(card)))return 99;
 const match=text(card).match(/a deck can have up to (\d+|[a-z]+) cards named/i),words={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20};return match?(Number(match[1])||words[match[1].toLowerCase()]||1):1;
}
export const deckCount=deck=>commandZone(deck).length+(deck.cards||[]).reduce((n,e)=>n+e.quantity,0);
export function deckIssues(deck){
 if(!deck.commander)return ['Choose a commander first.'];const issues=[];
 for(const c of commandZone(deck))if(c.legalities?.commander!=='legal')issues.push(`${c.name} is not legal in Commander.`);
 if(!commanderEligible(deck.commander))issues.push('Choose a legendary creature or a card explicitly allowed as a commander.');
 if(deck.partner&&!validCommanderPair(deck.commander,deck.partner))issues.push('These two cards cannot share the command zone under supported Partner, Background or Doctor rules.');
 if(deckCount(deck)>100)issues.push('Commander decks contain exactly 100 cards, including commanders.');
 const seen=new Set(commandZone(deck).map(cardKey)),names=new Set(commandZone(deck).map(c=>c.name.toLowerCase()));
 for(const e of deck.cards||[]){
  if(!inDeckColors(e.card,deck))issues.push(`${e.card.name} is outside your commander’s color identity.`);
  if(e.card.legalities?.commander!=='legal')issues.push(`${e.card.name} is not Commander-legal.`);
  if(!Number.isInteger(e.quantity)||e.quantity<1||e.quantity>copyLimit(e.card)||seen.has(cardKey(e.card))||names.has(e.card.name.toLowerCase()))issues.push(`Check the copy count for ${e.card.name}.`);
  seen.add(cardKey(e.card));names.add(e.card.name.toLowerCase());
 }return issues;
}
export function addDeckCard(deck,card){
 if(!deck.commander)throw new Error('Choose a commander first.');if(card.legalities?.commander!=='legal'||!inDeckColors(card,deck))throw new Error('Choose a Commander-legal card in your commander’s colors.');if(commandZone(deck).some(c=>cardKey(c)===cardKey(card)||c.name===card.name))throw new Error('Your commander is already included.');if(deckCount(deck)>=100)throw new Error('Your deck already has 100 cards.');
 const entry=(deck.cards||[]).find(e=>cardKey(e.card)===cardKey(card)||e.card.name===card.name);if(entry&&entry.quantity>=copyLimit(card))throw new Error('This card has reached its Commander copy limit.');
 return {...deck,cards:entry?deck.cards.map(e=>e===entry?{...e,quantity:e.quantity+1}:e):[...(deck.cards||[]),{card,quantity:1}]};
}
export function setDeckQuantity(deck,card,quantity){
 if(!Number.isInteger(quantity)||quantity<0||quantity>99)throw new Error('Use a whole-number quantity from 0 to 99.');
 if(quantity===0)return {...deck,cards:deck.cards.filter(e=>cardKey(e.card)!==cardKey(card))};
 const current=deck.cards.find(e=>cardKey(e.card)===cardKey(card));if(!current)throw new Error('Card is not in this deck.');if(quantity>copyLimit(card)||deckCount(deck)-current.quantity+quantity>100)throw new Error('Quantity exceeds the copy limit or 100-card deck size.');
 return {...deck,cards:deck.cards.map(e=>e===current?{...e,quantity}:e)};
}
export function removeDeckCard(deck,card){return {...deck,cards:deck.cards.flatMap(e=>cardKey(e.card)!==cardKey(card)?[e]:e.quantity>1?[{...e,quantity:e.quantity-1}]:[])};}
export function commanderDeckText(deck){return `Commander\n${commandZone(deck).map(c=>'1 '+c.name).join('\n')}\n\nDeck\n${deck.cards.map(e=>`${e.quantity} ${e.card.name}`).join('\n')}\n`;}
export function commanderPrintItems(deck){const issues=deckIssues(deck);if(issues.length)throw new Error(issues[0]);return [...commandZone(deck).map(card=>({card,quantity:1})),...deck.cards].flatMap(e=>{const image=printingImage(e.card);if(!image)throw new Error('No printable image for '+e.card.name);return Array.from({length:e.quantity},()=>({id:uuid(),kind:'original',name:e.card.name,image,source:e.card,set:e.card.set_name||e.card.set||'',collector:e.card.collector_number||''}));});}
export function edhrecLink(commander){try{const u=new URL(commander.related_uris?.edhrec);if(u.protocol==='https:'&&['edhrec.com','www.edhrec.com'].includes(u.hostname))return u.href;}catch{}return 'https://edhrec.com/commanders/'+String(commander.name||'').normalize('NFD').replace(/[\u0300-\u036f'’]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');}
