import {printGeometry,validatePrintJob} from './printOutput.js';
import {CARD_WIDTH_IN,CARD_HEIGHT_IN} from './printSettings.js';
import {silhouetteSettings,isSilhouette} from './printRegistration.js';
const number=value=>Number(value.toFixed(6));
function svg(width,height,rects){return `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="${width}in" height="${height}in" viewBox="0 0 ${width} ${height}"><title>The Proxy Plane - trim cut lines only</title><g fill="none" stroke="#ff0000" stroke-width="0.002">${rects.map(r=>`<rect x="${r.x}" y="${r.y}" width="${r.width}" height="${r.height}"/>`).join('')}</g></svg>`;}
function dxf(width,height,rects){
 const data=['0','SECTION','2','HEADER','9','$ACADVER','1','AC1009','9','$INSUNITS','70','1','9','$LUNITS','70','2','9','$EXTMIN','10','0','20','0','30','0','9','$EXTMAX','10',String(width),'20',String(height),'30','0','0','ENDSEC','0','SECTION','2','ENTITIES'];
 for(const r of rects){data.push('0','POLYLINE','8','CARD_TRIM','62','1','66','1','70','1');for(const [x,y] of [[r.x,height-r.y-r.height],[r.x+r.width,height-r.y-r.height],[r.x+r.width,height-r.y],[r.x,height-r.y]])data.push('0','VERTEX','8','CARD_TRIM','10',String(number(x)),'20',String(number(y)),'30','0');data.push('0','SEQEND','8','CARD_TRIM');}
 data.push('0','ENDSEC','0','EOF');return data.join('\r\n')+'\r\n';
}
export function silhouetteCutFiles(pages,settings,indices){
 if(!isSilhouette(settings.registration))return {};
 const config=silhouetteSettings(settings.silhouetteMarks),selected=indices.map(i=>({page:pages[i],index:i})),files={},positions=[];
 for(const {page,index} of selected){
  // For paired duplex output cut each physical sheet once, from its front.
  if(page.side==='back'&&selected.some(e=>e.page.sheet===page.sheet&&e.page.side==='front'))continue;
  const geometry=printGeometry(settings,page);validatePrintJob({width:settings.width,height:settings.height,pages:[geometry]});
  const rects=geometry.cells.map(c=>({x:number(c.x+geometry.bleed),y:number(c.y+geometry.bleed),width:geometry.trimWidth,height:geometry.trimHeight}));
  const prefix=`the-proxy-plane-page-${index+1}-${page.side}-cut`;files[prefix+'.svg']=svg(settings.width,settings.height,rects);files[prefix+'.dxf']=dxf(settings.width,settings.height,rects);
  const left=Math.min(...rects.map(r=>r.x)),top=Math.min(...rects.map(r=>r.y)),right=Math.max(...rects.map(r=>r.x+r.width)),bottom=Math.max(...rects.map(r=>r.y+r.height));
  positions.push(`${prefix}: top-left X ${number(left)} in, Y ${number(top)} in; selected-cut bounding box ${number(right-left)} x ${number(bottom-top)} in. ${rects.length} card trims.`);
 }
 files['SILHOUETTE-SETUP.txt']=`THE PROXY PLANE — SILHOUETTE PRINT & CUT\n\n${settings.registration==='silhouette-alpha'?'Alpha four-point corner pattern':'Classic three-point / Type 1 pattern'}.\nPaper: ${settings.width} x ${settings.height} inches.\nMatch Studio settings: inset ${config.inset} mm on all edges; arm length ${config.length} mm; thickness ${config.thickness} mm; ${settings.registration==='silhouette-alpha'?'four L-shaped corners':`printed top-left square ${config.square} mm`}. Studio versions differ; compare the complete mark pattern and positions before cutting.\n\n1. Print the PDF in Color at Actual size / 100%, matching paper and orientation. Disable Fit/Shrink, borderless expansion and headers/footers. Keep the corner scanning regions blank.\n2. In Silhouette Studio choose your machine, mat and exactly the same paper size/orientation. Use ${settings.registration==='silhouette-alpha'?'Alpha four-point':'classic three-point'} registration with matching mark settings. A four-corner crosshair is NOT a Silhouette mark.\n3. Import the matching cut-only DXF for Basic Edition, or SVG for editions supporting SVG. Use inches / As Is and disable automatic scaling. These files contain ONLY closed full-size card trims (2.5 x 3.5 inches, or 3.5 x 2.5 when rotated), not the registration marks or bleed outlines.\n4. Verify that a trim measures exactly 2.5 x 3.5 inches (3.5 x 2.5 when rotated). If Studio moves/centers the imported paths, set their bounding-box top-left X/Y to the values below (top-left reference point), or align against the matching full-sheet print SVG. Do not resize the paths.\n5. Compare Studio's marks and cut preview with the printed sheet. Load the mat in the displayed direction. Glossy glare can affect sensing. Test one plain-paper sheet and calibrate the cutter before valuable stock.\n6. For duplex jobs cut once from the front, not once per side. Back-only selections include a back cut file for deliberately cutting from that side.\n\nCUT PLACEMENT (paper top-left origin):\n${positions.join('\n')}\n\nThis preset and the cut files are not hardware-certified. Physical scan/cut accuracy must be checked on your cutter and Studio version. No cutter commands are sent by this app.\n`;
 return files;
}

export function cuttingTemplate(sheet,settings,format='dxf'){
 if(!['svg','dxf'].includes(format))throw new Error('Choose SVG or DXF.');
 const geometry=printGeometry(settings,sheet);validatePrintJob({width:settings.width,height:settings.height,pages:[geometry]});
 const rects=geometry.cells.map(c=>({x:number(c.x+geometry.bleed),y:number(c.y+geometry.bleed),width:geometry.trimWidth,height:geometry.trimHeight}));
 return {text:format==='svg'?svg(settings.width,settings.height,rects):dxf(settings.width,settings.height,rects),type:format==='svg'?'image/svg+xml':'application/dxf',name:'the-proxy-plane-sheet-'+sheet.sheet+'-'+sheet.side+'-cut.'+format};
}
