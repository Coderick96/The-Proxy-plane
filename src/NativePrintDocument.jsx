import React,{useLayoutEffect,useRef} from 'react';
import {createPortal} from 'react-dom';
import PrintSheet from './PrintSheet.jsx';
import './printDocument.css';
export default function NativePrintDocument({job,onClose,onPrint}){
 const ref=useRef(null);
 useLayoutEffect(()=>{
  const previous=document.activeElement;document.body.classList.add('proxy-print-mode');ref.current?.querySelector('button')?.focus();
  return()=>{job.cancelArchive?.();document.body.classList.remove('proxy-print-mode');previous?.isConnected&&previous.focus();};
 },[]);
 function keys(e){if(e.key==='Escape')onClose();if(e.key==='Tab'){const nodes=[...ref.current.querySelectorAll('button')],first=nodes[0],last=nodes.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}}
 const {settings,pages,renderFront}=job;
 return createPortal(<section className="print-document-overlay native-print-overlay" ref={ref} role="dialog" aria-modal="true" aria-label="Printable sheets" onKeyDown={keys}><style>{'@page{size:'+settings.width+'in '+settings.height+'in;margin:0}'}</style><header className="print-document-toolbar"><h2>Print preview</h2><div><button className="primary" onClick={onPrint}>Open print settings</button><button className="secondary" onClick={onClose}>Back to app</button></div><p>Your browser's print preview opens automatically. Choose your printer, matching paper/orientation, Color and Actual size / 100%. If your browser blocks it, tap Open print settings.</p></header>{pages.map((sheet,i)=><div className="print-document-page native-print-sheet" key={i} style={{width:settings.width+'in',aspectRatio:settings.width/settings.height}}><PrintSheet sheet={sheet} layout={settings.layout} paperWidth={settings.width} paperHeight={settings.height} {...settings} offsetX={sheet.side==='back'?settings.backX:settings.frontX} offsetY={sheet.side==='back'?settings.backY:settings.frontY} renderFront={renderFront}/></div>)}</section>,document.body);
}
