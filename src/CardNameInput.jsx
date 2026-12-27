import React,{useEffect,useId,useMemo,useState} from 'react';
import {cardCatalog,prepareCardNames,suggestCardNames,isNameQuery} from './cardSuggestions.js';
export default function CardNameInput({value,onChange,onChoose,showOnError=false}){
 const id=useId(),[names,setNames]=useState([]),[suggestions,setSuggestions]=useState([]),[open,setOpen]=useState(false),[active,setActive]=useState(-1),[unavailable,setUnavailable]=useState(false),[dismissed,setDismissed]=useState('');
 const indexed=useMemo(()=>prepareCardNames(names),[names]);
 useEffect(()=>{
  setActive(-1);setSuggestions([]);
  if(!isNameQuery(value)||(!open&&!showOnError))return;
  let current=true;const timer=setTimeout(()=>{cardCatalog('card-names').then(data=>{if(current){setNames(data);setUnavailable(false);}}).catch(()=>{if(current)setUnavailable(true);});},200);
  return()=>{current=false;clearTimeout(timer);};
 },[value,open,showOnError]);
 useEffect(()=>{setSuggestions(suggestCardNames(indexed,value));setActive(-1);},[indexed,value]);
 const visible=isNameQuery(value)&&suggestions.length>0&&(open||showOnError)&&dismissed!==value;
 function choose(name){setDismissed(name);setOpen(false);setActive(-1);onChoose(name);}
 function keys(e){
  if(e.key==='Escape'){setDismissed(value);setOpen(false);setActive(-1);return;}
  if(!visible)return;
  if(e.key==='ArrowDown'){e.preventDefault();setActive(n=>(n+1)%suggestions.length);}
  if(e.key==='ArrowUp'){e.preventDefault();setActive(n=>(n+suggestions.length-1)%suggestions.length);}
  if(e.key==='Enter'&&active>=0){e.preventDefault();choose(suggestions[active]);}
 }
 return <div className="card-name-field"><input role="combobox" aria-label="Search cards on Scryfall" aria-autocomplete="list" aria-expanded={visible} aria-controls={visible?id:undefined} aria-activedescendant={visible&&active>=0?id+'-'+active:undefined} value={value} maxLength={500} onChange={e=>{setDismissed('');setOpen(true);onChange(e.target.value);}} onFocus={()=>{setOpen(true);setDismissed('');}} onBlur={()=>setOpen(false)} onKeyDown={keys} autoComplete="off" placeholder="Card name or close spelling, e.g. Sheoldred…"/>{visible&&<div className="card-name-options"><p>Suggested card names</p><ul role="listbox" id={id} aria-label="Suggested card names">{suggestions.map((name,index)=><li key={name}><button type="button" role="option" tabIndex={-1} id={id+'-'+index} aria-selected={index===active} onMouseDown={e=>e.preventDefault()} onMouseEnter={()=>setActive(index)} onClick={()=>choose(name)}>{name}</button></li>)}</ul></div>}{unavailable&&open&&<small role="status" className="card-name-unavailable">Suggestions unavailable. You can still search normally.</small>}</div>;
}
