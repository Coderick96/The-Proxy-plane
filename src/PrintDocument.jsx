import React,{useEffect,useMemo,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import './printDocument.css';
import {printMemoryLimits} from './printMemory.js';
export function safePrintSVG(svg){
 if(typeof svg!=='string'||svg.length>32*1024*1024)throw new Error('Saved sheet is too large.');
 const doc=new DOMParser().parseFromString(svg,'image/svg+xml'),root=doc.documentElement;
 if(doc.querySelector('parsererror')||root.localName!=='svg'||root.namespaceURI!=='http://www.w3.org/2000/svg')throw new Error('Saved sheet is not a valid SVG.');
 const tags=new Set(['svg','title','rect','image','g','line','circle','text']),attrs=new Set(['xmlns','xmlns:xlink','width','height','viewbox','x','y','fill','stroke','stroke-width','x1','x2','y1','y2','cx','cy','r','preserveaspectratio','xlink:href','href','font-size','font-family']);
 for(const node of [root,...root.querySelectorAll('*')]){if(!tags.has(node.localName))throw new Error('Unsupported saved sheet content.');for(const attr of node.attributes){const name=attr.name.toLowerCase();if(!attrs.has(name)||/url\s*\(/i.test(attr.value))throw new Error('Unsupported saved sheet content.');if(['href','xlink:href'].includes(name)&&!/^data:image\/png;base64,[a-z\d+/=]+$/i.test(attr.value))throw new Error('Saved sheet contains an external image.');}}
 const dimension=name=>{const value=root.getAttribute(name)||'';if(!/^\d+(?:\.\d+)?in$/.test(value))throw new Error('Saved sheet has invalid paper dimensions.');const n=parseFloat(value);if(n<=0||n>60)throw new Error('Saved sheet has invalid paper dimensions.');return n;};
 return {markup:root.outerHTML,width:dimension('width'),height:dimension('height')};
}
export function preparePrintDocument(job){
 if(printMemoryLimits().constrained&&job.svgPages.length>4)throw new Error('For direct printing on this device, select up to four pages at a time. The saved packet and PDF remain available in Previous prints.');
 const sheets=job.svgPages.map(p=>safePrintSVG(p.svg));if(!sheets.length||sheets.some(p=>p.width!==sheets[0].width||p.height!==sheets[0].height))throw new Error('Saved sheets must use the same paper size.');
 const {svgPages,...rest}=job;return {...rest,sheets};
}
export default function PrintDocument({job,onClose,onDownload}){
 const ref=useRef(null),[notice,setNotice]=useState('');const sheets=useMemo(()=>job.sheets||preparePrintDocument(job).sheets,[job]);
 function print(){try{window.print()}catch{setNotice('Use your browser’s Share → Print, or download the PDF.');}}
 useEffect(()=>{const previous=document.activeElement;document.body.classList.add('proxy-print-mode');ref.current?.querySelector('button')?.focus();let active=true,image;
  (async()=>{try{for(const node of ref.current.querySelectorAll('image')){if(!active)return;image=new Image();image.src=node.getAttribute('href')||node.getAttribute('xlink:href');await image.decode();image.src='';}await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));if(active)print();}catch{if(active)setNotice('The print view is ready. Tap Print sheets, or download the PDF.');}})();
  return()=>{active=false;if(image)image.src='';document.body.classList.remove('proxy-print-mode');previous?.isConnected&&previous.focus();};
 },[job]);
 function keys(e){if(e.key==='Escape')onClose();if(e.key==='Tab'){const nodes=[...ref.current.querySelectorAll('button')],first=nodes[0],last=nodes.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}}
 return createPortal(<section className="print-document-overlay" ref={ref} role="dialog" aria-modal="true" aria-label="Printable sheets" onKeyDown={keys}><style>{`@page{size:${sheets[0].width}in ${sheets[0].height}in;margin:0}`}</style><header className="print-document-toolbar"><h2>Print sheets</h2><div><button className="primary" onClick={print}>Print sheets</button>{job.packetBlob&&<button className="secondary" onClick={()=>onDownload(job.packetBlob,'the-proxy-plane-print-packet.zip')}>Download print packet</button>}<button className="secondary" onClick={()=>onDownload(job.pdfBlob,'the-proxy-plane-sheets.pdf')}>Download PDF</button><button className="secondary" onClick={onClose}>Back to app</button></div><p>If a print dialog does not open, tap Print sheets. On iPhone, Share → Print is also available. Use Actual size / 100%.</p>{notice&&<p role="status">{notice}</p>}</header>{sheets.map((sheet,i)=><div key={i} className="print-document-page" style={{width:sheet.width+'in',aspectRatio:sheet.width/sheet.height}} dangerouslySetInnerHTML={{__html:sheet.markup}}/>)}</section>,document.body);
}
