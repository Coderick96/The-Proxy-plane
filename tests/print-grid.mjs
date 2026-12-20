import assert from 'node:assert/strict';
import {PAPERS,getPrintLayout} from '../src/printSettings.js';
import {DEFAULT_SILHOUETTE,silhouetteGeometry,registrationCollision} from '../src/printRegistration.js';
import {printGeometry,validatePrintJob,calibrationJob} from '../src/printOutput.js';
import {silhouetteCutFiles} from '../src/silhouetteCutFiles.js';
const compact={...DEFAULT_SILHOUETTE,inset:10,length:5};
for(const registration of ['silhouette','silhouette-alpha'])for(const rotation of [0,90])for(const paper of PAPERS.filter(p=>p.id!=='custom'))for(const bleed of [0,.0625,.125]){
 const layout=getPrintLayout(paper.width,paper.height,.25,bleed,0,registration,compact,{rotation,guidePad:.06});if(!layout.capacity)continue;
 const page=printGeometry({width:paper.width,height:paper.height,layout,bleed,guides:true,registration,silhouetteMarks:compact},{side:'front',sheet:1,cards:Array.from({length:layout.capacity},(_,slot)=>({slot,card:{id:String(slot)}}))});
 assert.equal(page.registration.rects.length,registration==='silhouette'?5:8);for(const cell of page.cells){assert(!registrationCollision(cell,page.registration,.06));assert(Math.abs(cell.width-2*bleed-(rotation?3.5:2.5))<1e-8);assert(Math.abs(cell.height-2*bleed-(rotation?2.5:3.5))<1e-8);}validatePrintJob({width:paper.width,height:paper.height,pages:[page]});
}
const layout=getPrintLayout(11,8.5,.25,0,0,'silhouette',compact,{cols:4,rows:2,guidePad:.06});assert.equal(layout.fits,true);assert.equal(layout.capacity,8);assert.equal(layout.gridWidth,10);assert.equal(layout.gridHeight,7);
const settings={width:11,height:8.5,layout,bleed:0,guides:true,registration:'silhouette',silhouetteMarks:compact};const pages=[{sheet:1,side:'front',cards:Array.from({length:8},(_,slot)=>({slot,card:{id:String(slot)}}))}];
const g=printGeometry(settings,pages[0]);validatePrintJob({width:11,height:8.5,pages:[g]});const files=silhouetteCutFiles(pages,settings,[0]);assert.equal((files['the-proxy-plane-page-1-front-cut.svg'].match(/<rect /g)||[]).length,8);assert(files['SILHOUETTE-SETUP.txt'].includes('arm length 5 mm'));
assert.equal(getPrintLayout(11,8.5,.25,0,0,'silhouette',DEFAULT_SILHOUETTE,{cols:4,rows:2}).fits,false);assert.equal(getPrintLayout(11,8.5,.25,0,0,false,null,{cols:5,rows:2}).fits,false);
const rotated=getPrintLayout(8.5,14,.25,0,0,'silhouette-alpha',DEFAULT_SILHOUETTE,{cols:2,rows:4,rotation:90,guidePad:.06});assert(rotated.fits);const cal=calibrationJob({...settings,width:8.5,height:14,layout:rotated,registration:'silhouette-alpha',silhouetteMarks:DEFAULT_SILHOUETTE});validatePrintJob(cal);
const alpha=silhouetteGeometry(11,8.5,compact,'silhouette-alpha');assert.equal(alpha.rects.length,8);assert(alpha.rects.every(r=>r.width===compact.thickness/25.4||r.height===compact.thickness/25.4));
console.log('PASS custom grids, both rotations/all papers/bleeds, corner clearances, four Alpha L marks, eight full-size Letter landscape cards, compact marks, oversize/collision rejection and cut files.');
const {planPrintLayout}=await import('../src/printSettings.js');
for(const registration of ['silhouette','silhouette-alpha']){
 for(const grid of [{guidePad:.06},{cols:4,rows:2,guidePad:.06}]){
  const fit=planPrintLayout(11,8.5,.25,0,0,registration,DEFAULT_SILHOUETTE,grid);assert.equal(fit.layout.capacity,8);assert.equal(fit.adjusted,true);assert.equal(fit.marks.inset,10);assert.equal(fit.marks.length,5);assert.equal(fit.layout.fits??true,true);
 }
 const fixed=planPrintLayout(11,8.5,.25,0,0,registration,DEFAULT_SILHOUETTE,{cols:4,rows:2,guidePad:.06},false);assert.equal(fixed.layout.fits,false);assert.equal(fixed.adjusted,false);assert.deepEqual(fixed.marks,DEFAULT_SILHOUETTE);
 const impossible=planPrintLayout(11,8.5,.25,0,0,registration,DEFAULT_SILHOUETTE,{cols:5,rows:3,guidePad:.06});assert.equal(impossible.layout.fits,false);
 const bleed=planPrintLayout(11,8.5,.25,.125,.1,registration,DEFAULT_SILHOUETTE,{cols:4,rows:2,guidePad:.06});assert.equal(bleed.layout.fits,false);assert.equal(bleed.layout.gap,.1);assert.equal(bleed.layout.stepWidth,2.75);
}
assert.deepEqual(DEFAULT_SILHOUETTE,{inset:15.875,length:20,thickness:.5,square:5});
console.log('PASS automatic registration fitting: full-size eight-card Letter landscape, automatic/manual grids, both optical patterns, unchanged source settings and fixed/oversize/bleed guards.');
