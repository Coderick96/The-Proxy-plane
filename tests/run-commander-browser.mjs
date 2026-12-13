import {createServer} from 'vite';
import {chromium} from 'playwright';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const fixture=JSON.parse(await readFile(new URL('./fixtures/commander-cards.json',import.meta.url),'utf8')),cards=fixture.cards,card=name=>cards.find(c=>c.name===name);
const server=await createServer({root:new URL('../',import.meta.url).pathname,server:{port:0,host:'127.0.0.1'}});await server.listen();let browser;
try{
 browser=await chromium.launch({executablePath:process.env.PRINT_BROWSER_EXECUTABLE||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:390,height:844}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('https://api.scryfall.com/**',async route=>{
  const request=route.request(),url=new URL(request.url()),q=url.searchParams.get('q')||'';let data=cards;
  if(request.method()==='POST'){const body=request.postDataJSON();data=body.identifiers.flatMap(i=>cards.filter(c=>i.id?i.id===c.id:i.name===c.name));}
  else if(q.includes('is:commander')){const match=q.match(/name:"([^"]+)"/);data=cards.filter(c=>!match||c.name.toLowerCase().includes(match[1].toLowerCase()));}
  else if(q.includes('name:"Forest"'))data=[card('Forest')];
  else if(q.includes('t:basic'))data=cards.filter(c=>/Basic Land/.test(c.type_line));
  return route.fulfill({json:{object:'list',data,has_more:false}});
 });
 await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/`);
 async function nav(label){await page.getByRole('button',{name:'Open navigation menu'}).click();await page.locator('.main-nav button').filter({hasText:label}).click();}
 await nav('Card Library');assert.equal(await page.locator('.commander-strategies').count(),0);await page.getByRole('button',{name:'Open Commander Deck Builder',exact:true}).click();await page.getByRole('heading',{name:'Deck Builder',exact:true}).waitFor();
 async function choose(name){await page.getByLabel('Find your commander',{exact:true}).fill(name);await page.getByRole('button',{name:'Find commanders',exact:true}).click();await page.getByRole('button',{name:'Choose '+name,exact:true}).click();}
 await choose("Atraxa, Praetors' Voice");await page.getByRole('button',{name:/^Poison & proliferate/}).click();await page.waitForFunction(()=>!document.querySelector('main').textContent.includes('Loading recommendations'));
 assert.equal(await page.getByRole('button',{name:/^Poison & proliferate/}).getAttribute('aria-pressed'),'true');assert(await page.getByRole('button',{name:/^Planeswalkers/}).count());assert(await page.getByRole('button',{name:/^Energy/}).count());
 await page.getByLabel('Recommendation category').selectOption('synergy');const names=await page.locator('.commander-candidate h3').allTextContents();assert(names.includes('Glistener Elf'));assert(!names.includes('Hardened Scales'));
 await page.getByLabel('Find a card or basic land').fill('Forest');await page.getByRole('button',{name:'Find deck cards',exact:true}).click();await page.getByRole('button',{name:'Add Forest to deck',exact:true}).first().click();await page.getByRole('button',{name:'Your deck',exact:true}).click();const quantity=page.getByLabel('Quantity of Forest',{exact:true});await quantity.fill('36');await quantity.blur();assert.match(await page.locator('.commander-stats').innerText(),/37 \/ 100/);
 await page.getByRole('button',{name:'Analysis',exact:true}).click();await page.getByRole('heading',{name:'Deck analysis',exact:true}).waitFor();assert.match(await page.locator('.commander-analysis').innerText(),/37 slots remain|Complete the 100-card deck/);assert.equal(await page.locator('.commander-analysis tbody tr').count(),4);
 await page.getByLabel('Target for lands',{exact:true}).fill('39');await page.getByLabel('Target for lands',{exact:true}).blur();assert.match(await page.locator('.commander-role-grid').innerText(),/Lands: 36 \/ 39/);
 await page.getByRole('button',{name:'Refresh legality & prices',exact:true}).click();await page.waitForFunction(()=>document.querySelector('.commander-checks').textContent.includes('Full deck data refreshed'));
 await choose('Krenko, Mob Boss');assert.equal(await page.getByRole('button',{name:/^Poison & proliferate/}).count(),0);await page.getByRole('button',{name:/^Goblin kindred/}).click();assert.match(await page.locator('.commander-checks').innerText(),/Forest is outside/);assert.equal(await page.getByRole('button',{name:'Send deck to print',exact:true}).isDisabled(),true);
 await page.getByRole('button',{name:'Your deck',exact:true}).click();await page.getByRole('button',{name:'Remove all Forest',exact:true}).click();await page.getByText('Import / replace from a decklist',{exact:true}).click();await page.getByLabel('Decklist to import').fill('Commander\n1 Krenko, Mob Boss\nDeck\n1 Goblin Warchief\n10 Mountain');await page.getByRole('button',{name:'Replace draft from list',exact:true}).click();await page.getByLabel('Quantity of Mountain',{exact:true}).waitFor();assert.equal(await page.getByLabel('Quantity of Mountain',{exact:true}).inputValue(),'10');assert.match(await page.locator('.commander-stats').innerText(),/12 \/ 100/);
 const downloadEvent=page.waitForEvent('download');await page.getByRole('button',{name:'Download decklist',exact:true}).click();const download=await downloadEvent;assert.match(await readFile(await download.path(),'utf8'),/1 Goblin Warchief\n10 Mountain/);
 await page.getByRole('button',{name:'Undo last import / fill',exact:true}).click();assert.match(await page.locator('.commander-stats').innerText(),/1 \/ 100/);
 await page.getByRole('button',{name:'Recommendations',exact:true}).click();await page.waitForFunction(()=>!document.querySelector('main').textContent.includes('Loading recommendations'));assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 await mkdir('/tmp/commander-qa',{recursive:true});await page.screenshot({path:'/tmp/commander-qa/mobile.png',fullPage:true});await page.setViewportSize({width:1440,height:1000});await page.screenshot({path:'/tmp/commander-qa/desktop.png',fullPage:true});
 await page.reload();await nav('Deck Builder');assert.match(await page.locator('.commander-selected').innerText(),/Krenko, Mob Boss/);assert.equal(await page.getByRole('button',{name:/^Goblin kindred/}).getAttribute('aria-pressed'),'true');
 await page.getByRole('button',{name:'Send deck to print',exact:true}).click();await page.getByRole('heading',{name:'Print Studio',exact:true}).waitFor();assert.equal(await page.locator('.queue-item').count(),1);
 assert.deepEqual(errors,[]);console.log('PASS Commander browser: own navigation page, selected-commander strategies, strategy-filtered suggestions, editable quantities/targets, mana analysis, live-record refresh, color conflict blocking, atomic import/export/undo, reload persistence, desktop/mobile layout and print transfer.');
}finally{await browser?.close();await server.close();}
