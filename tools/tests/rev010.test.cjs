const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined,headless:true,args:['--no-sandbox']});
 const context=await browser.newContext({viewport:{width:384,height:780},offline:true});
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 const fixture={schemaVersion:9,rev009PresetApplied:true,km:90000,name:'Migration fixture',records:[{id:'legacy-service',cat:0,part:'Óleo do motor',date:'2026-01-10',km:80000,cost:300,provenance:'informed',action:'replace',note:'Retained'}],expenses:[],rules:{},purchases:[],services:[],ownership:{date:'2020-08-12',condition:'Zero-quilômetro',price:50000,km:0,financing:{down:0,count:48,payment:1500,settled:true,settledYear:2022,totalPaid:null}},backup:{time:'06:00',recipient:''},photo:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aHo8AAAAASUVORK5CYII=',rev010PresetApplied:true,rev011PresetApplied:true,costHistory:{enabled:true,rate:4,insuranceAnnual:1000,recentInsurance:900,recentYear:2026,endYear:2026,policyMonth:8,years:{}}};
 await page.addInitScript(s=>{if(!localStorage.getItem('motorlife001'))localStorage.setItem('motorlife001',JSON.stringify(s))},fixture);
 await page.goto('file://'+path.resolve(__dirname,'../../android/app/src/main/assets/index.html'));
 assert.deepEqual(await page.evaluate(()=>[state.schemaVersion,state.records[0].id,state.photo.startsWith('data:image/png'),state.ownership.financing.settledYear]),[11,'legacy-service',true,2022]);
 const domain=await page.evaluate(()=>{
  const s=JSON.parse(JSON.stringify(state)),rows=historyRows10(s,'2026-12-03');
  const taxes=rows.filter(r=>r.category==='IPVA'),ins=rows.filter(r=>r.category==='Seguro');
  const first=taxes[0],second=taxes[1],base=FIPE_HISTORY9.find(x=>x.month==='2020-09').value;
  const f=financials(s);s.ownership.financing.totalPaid=56000;const settled=financials(s);
  s.expenses=[{id:'manual-tax',category:'IPVA',date:'2021-02-01',cost:777,title:'Tax paid',provenance:'confirmed'}];
  const replaced=financials(s),row=historyRows10(s,'2026-12-03').find(r=>r.key==='ipva-2021');
  s.expenses.push({id:'multi-year',category:'Seguro',date:'2024-12-01',periodStart:'2022-01-01',cost:2000,title:'Three years',provenance:'estimated'});
  return {first:first.cost,second:second.cost,expectedSecond:roundMoney10(base*.04),insurance:ins.reduce((a,r)=>a+r.cost,0),delta:settled.lifetimeTotal-f.lifetimeTotal,replacement:roundMoney10(replaced.total-settled.total),expectedReplacement:roundMoney10(777-second.cost),row:row.status,overlap:historyRows10(s,'2026-12-03').filter(r=>r.category==='Seguro'&&r.status==='existing').map(r=>r.year),early:historyRows10(s,'2020-07-01').length,future:historyRows10(s,'2026-03-01').some(r=>r.key==='insurance-2026')};
 });
 assert.equal(domain.first,833.33);assert.equal(domain.second,domain.expectedSecond);assert.equal(domain.insurance,6900);assert.equal(domain.delta,-16000);assert.equal(domain.replacement,domain.expectedReplacement);assert.equal(domain.row,'existing');assert.deepEqual(domain.overlap,[2022,2023,2024]);assert.equal(domain.early,0);assert.equal(domain.future,false);
 await page.evaluate(()=>go(3));assert.ok((await page.locator('.lifetime').innerText()).includes('Compra financiada + gastos de uso'));
 await page.evaluate(()=>historyRowForm10('ipva-2021'));await page.locator('#annualForm [name=cost]').fill('777');await page.locator('#annualForm [name=provenance]').selectOption('confirmed');await page.locator('#annualForm button.primary').click();
 const before=await page.evaluate(()=>financials().total);await page.evaluate(()=>historyRowForm10('ipva-2021'));await page.locator('#annualForm [name=cost]').fill('888');await page.locator('#annualForm button.primary').click();assert.equal(await page.evaluate(()=>roundMoney10(financials().total)),Math.round((before+111)*100)/100);assert.equal(await page.evaluate(()=>state.expenses.length),0);
 await page.evaluate(()=>expenseForm('',{title:'Real tax',category:'IPVA',date:'2021-02-01',cost:600,provenance:'confirmed'}));await page.locator('#ef button.primary').click();assert.equal(await page.evaluate(()=>historyRows10().find(r=>r.key==='ipva-2021').status),'existing');
 await page.evaluate(()=>financingForm());await page.locator('#dlg form button.primary').click();assert.equal(await page.evaluate(()=>state.ownership.financing.settledYear),2022);
 await page.evaluate(()=>settlementForm10());await page.locator('#settlementForm [name=total]').fill('56000');await page.locator('#settlementForm button.primary').click();assert.equal(await page.evaluate(()=>financials().acquisitionBasis),56000);
 const snapshot=await page.evaluate(()=>JSON.stringify(state));await page.reload();assert.equal(await page.evaluate(()=>JSON.stringify(state)),snapshot);
 await page.evaluate(()=>go(5));for(let i=0;i<2;i++){const done=page.waitForEvent('dialog',{predicate:d=>d.message().startsWith('Dados restaurados')});await page.locator('input[accept=".carbook,.json,application/json,application/octet-stream"]').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(snapshot)});await done;}
 assert.deepEqual(await page.evaluate(()=>[state.expenses.length,state.records.length,state.ownership.financing.totalPaid,state.costHistory.years['ipva-2021'].cost]),[1,1,56000,888]);
 assert.equal(await page.evaluate(()=>{const x=JSON.parse(JSON.stringify(state));x.costHistory.years['ipva-2020']={cost:-1};try{validateState(x);return false}catch{return true}}),true);
 for(const width of [360,384,412]){await page.setViewportSize({width,height:780});await page.evaluate(()=>go(3));assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);}
 await page.screenshot({path:process.env.SCREENSHOT10||'/tmp/carbook-rev010-test.png'});assert.deepEqual(errors,[]);
 console.log('PASS REV010: migration/photo, annual proration, September base, insurance renewals, no future charges, settlement, dedup by year/range, override edits, idempotent restore and phone layout');await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
