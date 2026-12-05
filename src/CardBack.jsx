import React,{useEffect,useRef,useState} from 'react';
import {resolveBack} from './cardBacks.js';
import {PACKS} from './premiumCatalog.js';
import {usePremium} from './PremiumContext.jsx';
import './cardBacks.css';
export function CardBack({back}){return <div className="card-back" aria-label={back?.image?'The Proxy Plane card back':'Blank card back'}>{back?.image?<img src={back.image} alt="Card backing"/>:back?.missing?<span>Sign in to load this backing</span>:null}</div>}
export default function BackSettings({value={mode:'inherit'},onChange,allowInherit=true}){
 const {access,assets}=usePremium(),[error,setError]=useState('');
 const readerRef=useRef(null);
 useEffect(()=>()=>{readerRef.current?.abort();readerRef.current=null;},[]);
 const selected=value.mode==='pack'?`pack/${value.pack}/${value.design}`:value.mode||'inherit';
 const back=resolveBack({back:value},undefined,assets,access);
 function select(v){readerRef.current?.abort();readerRef.current=null;if(v.startsWith('pack/')){const [,pack,design]=v.split('/');onChange({mode:'pack',pack,design})}else onChange(v==='custom'?{mode:v,image:value.image||''}:{mode:v})}
 async function upload(file){if(!file)return;readerRef.current?.abort();readerRef.current=null;setError('');if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>20*1024*1024){setError('Use a PNG, JPG or WebP under 20 MB.');return;}const reader=new FileReader();readerRef.current=reader;reader.onerror=()=>{if(readerRef.current===reader)setError('Could not read the image.')};reader.onload=()=>{if(readerRef.current===reader){readerRef.current=null;onChange({mode:'custom',image:reader.result});}};reader.readAsDataURL(file)}
 return <div className="back-settings"><label>Card backing<select value={selected} onChange={e=>select(e.target.value)}>{allowInherit&&<option value="inherit">Use print-sheet setting</option>}<option value="none">None / blank back</option><option value="classic">The Proxy Plane · classic-inspired (Free)</option>{PACKS.map(p=><optgroup key={p.id} label={p.name}>{p.backs.map(d=><option key={d} value={`pack/${p.id}/${d}`}>{d} · Free</option>)}</optgroup>)}<option value="custom">Upload my own · Free</option></select></label>{value.mode==='custom'&&<label>Custom backing image<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>upload(e.target.files?.[0])}/></label>}{back.image&&<div className="back-preview"><CardBack back={back}/></div>}{back.missing&&<p role="alert">This backing could not load. Choose another design or upload the image again.</p>}{error&&<p role="alert">{error}</p>}<p className="muted">All built-in backs and custom uploads are free. Backs are 2.5 × 3.5 inches; uploaded images fill the card and may crop.</p></div>;
}
