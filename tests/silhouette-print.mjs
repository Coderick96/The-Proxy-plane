import assert from 'node:assert/strict';
import {getPrintLayout,getLayout,PAPERS} from '../src/printSettings.js';
import {printGeometry,validatePrintJob,printHTML,calibrationJob} from '../src/printOutput.js';
import {printSVGPages} from '../src/printSVG.js';
import {createPrintPDF} from '../src/printPDF.js';
import {DEFAULT_SILHOUETTE,registrationSafeMargin,registrationFits,registrationValue,silhouetteProfile,silhouetteFromProfile} from '../src/printRegistration.js';
import {silhouetteCutFiles} from '../src/silhouetteCutFiles.js';
const png='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVR4nGM8oRHAwMDAxMDAwMDAAAAPogFEuLMs/wAAAABJRU5ErkJggg==';
for(const paper of PAPERS.filter(p=>p.id!=='custom'))for(const landscape of [false,true])for(const bleed of [0,.0625,.125]){
 const width=landscape?paper.height:paper.width,height=landscape?paper.width:paper.height,layout=getPrintLayout(width,height,.25,bleed,0,'silhouette');if(!layout.capacity)continue;
 const settings={width,height,layout,bleed,registration:'silhouette',silhouetteMarks:DEFAULT_SILHOUETTE,guides:true,guideColor:'#ff00ff'},sheet={sheet:1,side:'front',cards:Array.from({length:layout.capacity},(_,slot)=>({slot,card:{id:String(slot)}}))},g=printGeometry(settings,sheet),safe=registrationSafeMargin('silhouette');
 assert.equal(g.registration.rects.length,5);assert.equal(g.circles.length,0);assert.equal(g.registration.rects[0].width,5/25.4);assert(Math.abs(g.registration.rects[1].width-20/25.4)<1e-10);
 for(const r of g.registration.rects){assert(r.x>=0&&r.y>=0&&r.x+r.width<=width+1e-9&&r.y+r.height<=height+1e-9);}
 for(const c of g.cells){assert(c.x>=safe-1e-9&&c.y>=safe-1e-9&&c.x+c.width<=width-safe+1e-9&&c.y+c.height<=height-safe+1e-9);assert(Math.abs(c.width-2*bleed-2.5)<1e-9);assert(Math.abs(c.height-2*bleed-3.5)<1e-9);}
 assert.doesNotThrow(()=>validatePrintJob({width,height,pages:[g]}));
}
const layout=getPrintLayout(8.5,11,.25,.125,0,'silhouette');assert.equal(layout.capacity,4);assert.equal(getLayout(8.5,11,.25).capacity,9);assert.equal(getPrintLayout(3.5,5,.25,0,0,'silhouette').capacity,0);
const settings={width:8.5,height:11,layout,bleed:.125,guides:true,registration:'silhouette',silhouetteMarks:DEFAULT_SILHOUETTE,guideColor:'#ff00ff'},pages=[{sheet:1,side:'front',cards:[{slot:0,card:{id:'one'}}]},{sheet:1,side:'back',cards:[{slot:1,card:{id:'one'}}]}];
const geometry=printGeometry(settings,pages[0]),job={width:8.5,height:11,pages:[{...geometry,cells:geometry.cells.map(c=>({...c,image:png}))}]};
const svg=printSVGPages(job)[0].svg;assert.equal((svg.match(/fill="#000000" stroke="none"/g)||[]).length,5);assert(svg.includes('stroke="#ff00ff"'),'Guide color remains independent');assert.equal((printHTML(job).match(/fill="#000000" stroke="none"/g)||[]).length,5);
const pdf=createPrintPDF(job);assert.equal(pdf.getNumberOfPages(),1);assert.match(pdf.output(),/0\. g/);assert(createPrintPDF(calibrationJob(settings)).output().startsWith('%PDF-'));
assert(!registrationFits(8.5,11,layout,'silhouette',DEFAULT_SILHOUETTE,{frontX:.2}));const collision=printGeometry({...settings,frontX:-.2},pages[0]);assert.throws(()=>validatePrintJob({width:8.5,height:11,pages:[collision]}),/scanning border/);
const files=silhouetteCutFiles(pages,settings,[0,1]);assert.deepEqual(Object.keys(files),['the-proxy-plane-page-1-front-cut.svg','the-proxy-plane-page-1-front-cut.dxf','SILHOUETTE-SETUP.txt']);const cutSVG=files['the-proxy-plane-page-1-front-cut.svg'];assert(cutSVG.includes('width="2.5" height="3.5"'));assert(!cutSVG.includes('<image'));assert(!cutSVG.includes('fill="#000000"'));const dxf=files['the-proxy-plane-page-1-front-cut.dxf'];assert(dxf.includes('$INSUNITS\r\n70\r\n1'));assert.equal((dxf.match(/\r\nVERTEX\r\n/g)||[]).length,4);assert(dxf.includes('CARD_TRIM'));assert(files['SILHOUETTE-SETUP.txt'].includes('top-left X'));assert(files['SILHOUETTE-SETUP.txt'].includes('not hardware-certified'));assert(silhouetteCutFiles(pages,settings,[1])['the-proxy-plane-page-2-back-cut.dxf']);
assert.deepEqual(silhouetteCutFiles(pages,{...settings,registration:false},[0]),{});assert.equal(registrationValue(true),true);assert.equal(registrationValue(false),false);assert.equal(registrationValue('silhouette'),'silhouette');assert.equal(registrationValue('invalid'),false);assert.deepEqual(silhouetteFromProfile({}),DEFAULT_SILHOUETTE);assert.deepEqual(silhouetteFromProfile({silhouetteLength:-100}),DEFAULT_SILHOUETTE);assert.deepEqual(silhouetteFromProfile(silhouetteProfile({...DEFAULT_SILHOUETTE,length:18})),{...DEFAULT_SILHOUETTE,length:18});
console.log('PASS Silhouette: physical three-point shapes, reserved scan area across papers/orientations/bleeds, unchanged card trim, offset guard, black PDF/SVG/HTML marks, calibration, trim-only DXF/SVG, duplex single-cut output and legacy profiles.');
