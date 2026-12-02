const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined,headless:true,args:['--no-sandbox']});
 const context=await browser.newContext({viewport:{width:384,height:780},offline:true});
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 let old={km:190338,name:'Fox teste',owner:'legacy-owner',family:'legacy-family',records:[{cat:2,part:'Bico injetor',km:190000,date:'2026-11-28',cost:200,note:'Registro legado'}]};
 await page.addInitScript(s=>{localStorage.setItem('motorlife001',JSON.stringify(s))},old);
 await page.goto('file://'+path.resolve(__dirname,'../../android/app/src/main/assets/index.html'));
 assert.equal(await page.locator('#nav button').count(),6);
 assert.deepEqual(await page.evaluate(()=>[state.km,state.records[0].cost,state.records[0].action,state.family]),[190338,200,'unknown','legacy-family']);
 assert.equal(await page.evaluate(()=>state.backup.time),'06:00');
 assert.equal(await page.evaluate(()=>Math.abs(document.querySelector('#nav').getBoundingClientRect().bottom-innerHeight)<1),true);
 assert.equal(await page.evaluate(()=>document.querySelector('.hero').naturalWidth>0),true);
 for(let p=0;p<6;p++) {await page.evaluate(p=>go(p),p);assert.ok(await page.locator('#app').innerText());}
 assert.equal(await page.locator('#app').innerText().then(s=>s.includes('E-mail automático: não conectado')),true);
 await page.evaluate(()=>go(4));await page.locator('#guideQuery').fill('Correia dentada');assert.equal(await page.locator('#guideRows details').count(),1);
 await page.evaluate(()=>configureRule(GUIDE.findIndex(g=>g.part==='Óleo do motor')));
 await page.locator('[name=approved]').check();await page.locator('#ruleForm button.primary').click();
 assert.equal(await page.evaluate(()=>dueFor('Óleo do motor').level),'unknown');
 const domain=await page.evaluate(()=>{
  const s={km:200000,rules:{'Óleo do motor':{km:10000,months:6,action:'replace'}},records:[{part:'Óleo do motor',date:'2026-01-31',km:190000,action:'replace',provenance:'confirmed'}]};
  const d=dueFor('Óleo do motor',s,'2026-07-31');
  s.records.push({part:'Óleo do motor',date:'2026-07-30',km:199999,action:'replace',provenance:'estimated'},{part:'Óleo do motor',date:'2026-07-30',km:199999,action:'inspect',provenance:'confirmed'});
  const ignored=dueFor('Óleo do motor',s,'2026-07-31');
  const f=financials({km:200000,ownership:{date:'2020-01-01',km:100000,price:30000},records:[{cost:200,date:'2026-01-01'}],expenses:[{cost:800,date:'2025-01-01',provenance:'estimated'},{cost:99,date:'2019-01-01'}]});
  return {level:d.level,km:d.nextKm,date:d.nextDate,ignored:ignored.nextKm,month:addMonths('2024-01-31',1),f:[f.actual,f.estimated,f.total,f.distance,f.acquisition]};
 });
 assert.deepEqual(domain,{level:'due',km:200000,date:'2026-07-31',ignored:200000,month:'2024-02-29',f:[200,800,1000,100000,30000]});
 await page.evaluate(()=>record(2,2));await page.locator('#rf [name=cost]').fill('345.67');await page.locator('#rf [name=note]').fill('Teste de serviço');await page.locator('#rf button.primary').click();
 assert.equal(await page.evaluate(()=>state.records.at(-1).cost),345.67);
 await page.evaluate(()=>expenseForm('',{title:'Estimativa',cost:100,provenance:'estimated'}));await page.locator('#ef button.primary').click();
 await page.evaluate(()=>expenseForm(state.expenses[0].id));await page.locator('#ef [name=cost]').fill('90');await page.locator('#ef [name=provenance]').selectOption('confirmed');await page.locator('#ef button.primary').click();assert.deepEqual(await page.evaluate(()=>[state.expenses.length,state.expenses[0].cost]),[1,90]);
 const valid=await page.evaluate(()=>JSON.stringify(state));
 assert.equal(await page.evaluate(()=>{let s=JSON.parse(JSON.stringify(state));s.records.push(s.records[0]);try{validateState(s);return false}catch{return true}}),true);
 page.on('dialog',dialog=>dialog.accept());
 await page.evaluate(()=>go(5));
 for(let i=0;i<2;i++) {const restored=page.waitForEvent('dialog',{predicate:d=>d.message().startsWith('Dados restaurados')});await page.locator('input[accept=".carbook,.json,application/json,application/octet-stream"]').setInputFiles({name:'restore.json',mimeType:'application/json',buffer:Buffer.from(valid)});await restored;}
 assert.deepEqual(await page.evaluate(()=>[state.records.length,state.expenses.length,state.km]),[2,1,190338]);
 await page.evaluate(()=>go(0));await page.screenshot({path:process.env.SCREENSHOT||'/tmp/carbook-rev008.png'});
 assert.deepEqual(errors,[]);console.log('PASS: legacy migration, offline navigation, layout, alerts, calendar boundaries, costs, editing, duplicate validation and idempotent restore');
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
