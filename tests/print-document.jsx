import assert from 'node:assert/strict';
import {safePrintSVG,preparePrintDocument} from '../src/PrintDocument.jsx';
global.DOMParser=window.DOMParser;
const sheet='<svg xmlns="http://www.w3.org/2000/svg" width="8.5in" height="11in" viewBox="0 0 8.5 11"><rect width="8.5" height="11" fill="white"/><image href="data:image/png;base64,YQ==" width="2.5" height="3.5"/><line x1="0" y1="0" x2="1" y2="1" stroke="#000"/></svg>';
assert.equal(safePrintSVG(sheet).width,8.5);
for(const unsafe of [sheet.replace('<rect','<script'),sheet.replace('fill="white"','fill="url(https://example.com/image)"'),sheet.replace('data:image/png;base64,YQ==','https://example.com/image.png'),sheet.replace('<rect','<rect onclick="alert(1)"'),sheet.replace('8.5in','80in'),sheet.replace('11in','11px')])assert.throws(()=>safePrintSVG(unsafe));
const job=preparePrintDocument({svgPages:[{svg:sheet}],pdfBlob:new Blob(['pdf'])});assert.equal(job.sheets.length,1);assert.equal(job.svgPages,undefined);assert.ok(job.pdfBlob);
assert.throws(()=>preparePrintDocument({svgPages:[]}));assert.throws(()=>preparePrintDocument({svgPages:[{svg:sheet},{svg:sheet.replace('11in','12in')}]}));
console.log('PASS print document: exact physical dimensions, safe embedded sheets, active/external content rejection and mixed-size prevention.');
