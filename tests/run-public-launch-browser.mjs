import {createServer} from 'vite';import {chromium} from 'playwright';import assert from 'node:assert/strict';
const server=await createServer({root:new URL('../',import.meta.url).pathname,server:{port:0,host:'127.0.0.1'}});await server.listen();let browser;
try{
 browser=await chromium.launch({executablePath:process.env.PRINT_BROWSER_EXECUTABLE||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});const page=await browser.newPage({viewport:{width:390,height:844}});const errors=[],beta=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(r.url().includes('/api/beta/status'))beta.push(r.url());});const base='http://127.0.0.1:'+server.httpServer.address().port;
 await page.goto(base);await page.getByRole('heading',{level:1}).waitFor();assert.equal(await page.locator('.beta-banner').count(),0);assert.equal(await page.getByRole('link',{name:'Privacy',exact:true}).count(),1);
 for(const [path,title] of [['privacy','Privacy policy'],['terms','Terms of use'],['support','Support & contact']]){
  await page.goto(base+'/'+path);await page.getByRole('heading',{level:1,name:title,exact:true}).waitFor();assert.equal(await page.locator('a[href^="mailto:manafiquetcg@yahoo.com"]').count()>0,true);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 }
 assert.deepEqual(beta,[]);assert.deepEqual(errors,[]);console.log('PASS public web routes: anonymous homepage without beta admission, direct privacy/terms/support URLs, support mail links and mobile layout.');
}finally{await browser?.close();await server.close();}
