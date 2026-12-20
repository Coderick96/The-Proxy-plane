import {silhouetteCutFiles} from './silhouetteCutFiles.js';
import {zipSync,unzipSync,strToU8,strFromU8} from 'fflate';
import {capturePrintPDF} from './printPDF.js';
import {createSVGAccumulator} from './printSVG.js';
import {printMemoryLimits} from './printMemory.js';
const PDF_NAME='the-proxy-plane-sheets.pdf';
export async function capturePrintPacket(root,pages,settings,capture){
 const limits=settings.memoryLimits||printMemoryLimits(),collector=createSVGAccumulator(pages,{...settings,memoryLimits:limits});
 try{
  const result=await capturePrintPDF(root,pages,{...settings,memoryLimits:limits,rasterSink:collector},capture);
  settings.signal?.throwIfAborted();
  const pdfBytes=new Uint8Array(result.pdf.output('arraybuffer')),files={[PDF_NAME]:[pdfBytes,{level:0}]};let used=pdfBytes.byteLength;
  for(const page of collector.pages){const bytes=strToU8(page.svg);used+=bytes.length;if(used>limits.maxRasterBytes*2)throw new Error('This print packet is too large. Select a smaller page range and retry.');files[page.name]=bytes;}
  for(const [name,text] of Object.entries(silhouetteCutFiles(pages,settings,settings.pageIndices||pages.map((_,i)=>i)))){const bytes=strToU8(text);used+=bytes.length;if(used>limits.maxRasterBytes*2)throw new Error('This print packet is too large. Select fewer pages.');files[name]=bytes;}
  files['PRINT-README.txt']=strToU8(`The Proxy Plane print packet\n\nPrint ${PDF_NAME} at Actual size / 100%, matching ${settings.width} x ${settings.height} inch paper. Each SVG is the matching full-size sheet with embedded card artwork and vector cut guides. Preview zoom does not change card size.\n`);
  const packetBlob=new Blob([zipSync(files,{level:1})],{type:'application/zip'});settings.signal?.throwIfAborted();
  return {pdfBlob:new Blob([pdfBytes],{type:'application/pdf'}),packetBlob,svgPages:collector.pages,width:settings.width,height:settings.height,qualityWarnings:result.qualityWarnings};
 }catch(error){collector.clear();throw error;}
}
// Only generated print archives are stored here; never execute markup from an archive.
export async function readPrintPacket(packetBlob,signal,limits=printMemoryLimits()){
 if(!packetBlob||typeof packetBlob.arrayBuffer!=='function'||packetBlob.size>limits.maxRasterBytes*2)throw new Error('This saved print packet is unavailable or too large. Restore its layout and export it again.');
 signal?.throwIfAborted();let expanded=0;const files=unzipSync(new Uint8Array(await packetBlob.arrayBuffer()),{filter:file=>{if(!/^(the-proxy-plane-sheets\.pdf|the-proxy-plane-page-\d+-(front|back)\.svg)$/.test(file.name))return false;expanded+=file.originalSize;if(!Number.isSafeInteger(file.originalSize)||file.originalSize<0||expanded>limits.maxRasterBytes*2)throw new Error('This saved print packet is too large on this device. Download its PDF instead.');return true;}});signal?.throwIfAborted();
 const svgPages=Object.entries(files).filter(([name])=>/^the-proxy-plane-page-\d+-(front|back)\.svg$/.test(name)).sort(([a],[b])=>Number(a.match(/page-(\d+)/)[1])-Number(b.match(/page-(\d+)/)[1])).map(([name,bytes])=>({name,svg:strFromU8(bytes)}));
 if(!svgPages.length||!files[PDF_NAME])throw new Error('This saved print packet is incomplete. Restore its layout and export it again.');
 return {svgPages,pdfBlob:new Blob([files[PDF_NAME]],{type:'application/pdf'}),packetBlob};
}
