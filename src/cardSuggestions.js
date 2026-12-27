// Card names are public metadata from Scryfall. Fetch once per session, then rank locally.
const catalogs=new Map();
export async function cardCatalog(kind,fetcher=fetch){
 if(!['card-names','creature-types'].includes(kind))throw new Error('Unsupported card catalog.');
 if(!catalogs.has(kind)){
  const request=fetcher('https://api.scryfall.com/catalog/'+kind,{signal:AbortSignal.timeout(20000)}).then(async response=>{
   if(!response.ok)throw new Error('Card suggestions are temporarily unavailable.');
   const value=await response.json();
   if(!Array.isArray(value.data)||value.data.length>100000||value.data.some(name=>typeof name!=='string'||name.length>300))throw new Error('Invalid card catalog.');
   return value.data;
  }).catch(error=>{catalogs.delete(kind);throw error;});
  catalogs.set(kind,request);
 }
 return catalogs.get(kind);
}
export const plainCardName=value=>String(value||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
export const isNameQuery=value=>String(value||'').trim().length>=2&&!/[:<>=!(){}"]/.test(value);
export function editDistance(a,b,limit=3){
 if(Math.abs(a.length-b.length)>limit)return limit+1;
 let previous=Array.from({length:b.length+1},(_,i)=>i),before=null;
 for(let i=1;i<=a.length;i++){
  const row=[i];let minimum=i;
  for(let j=1;j<=b.length;j++){
   let n=Math.min(row[j-1]+1,previous[j]+1,previous[j-1]+(a[i-1]===b[j-1]?0:1));
   if(before&&i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])n=Math.min(n,before[j-2]+1);
   row[j]=n;minimum=Math.min(minimum,n);
  }
  if(minimum>limit)return limit+1;
  before=previous;previous=row;
 }
 return previous[b.length];
}
export function prepareCardNames(names){return names.map(name=>({name,normalized:plainCardName(name),tokens:plainCardName(name).split(' ')}));}
export function suggestCardNames(names,query,limit=8){
 if(!isNameQuery(query))return [];
 const q=plainCardName(query),words=q.split(' ');if(q.length<2||q.length>150||words.length>12)return [];
 const records=names[0]&&typeof names[0]==='object'?names:prepareCardNames(names),ranked=[];
 for(const record of records){
  const n=record.normalized;let score;
  if(n===q)score=0;
  else if(n.startsWith(q))score=1+(n.length-q.length)/1000;
  else if(n.includes(q))score=3+n.indexOf(q)/1000;
  else{
   let total=0,valid=true;
   for(const word of words){
    const bound=word.length<4?0:word.length<8?1:2;let best=bound+1;
    for(const token of record.tokens){
     if(token.startsWith(word)){best=0;break;}
     if(bound===0)continue;
     // A bounded prefix also supports a misspelled partial name.
     for(const size of new Set([token.length,word.length-1,word.length,word.length+1])){
      if(size<2||size>token.length)continue;
      best=Math.min(best,editDistance(word,token.slice(0,size),bound));
     }
    }
    if(best>bound){valid=false;break;}total+=best;
   }
   if(!valid)continue;score=5+total*3+n.length/1000;
  }
  ranked.push({name:record.name,score});
 }
 return ranked.sort((a,b)=>a.score-b.score||a.name.localeCompare(b.name)).slice(0,limit).map(x=>x.name);
}
