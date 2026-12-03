const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined,headless:true,args:['--no-sandbox']});
 const context=await browser.newContext({viewport:{width:384,height:780},offline:true});
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 const fixture={schemaVersion:10,rev009PresetApplied:true,rev010PresetApplied:true,rev011PresetApplied:true,km:190000,name:'Fuel migration fixture',records:[],expenses:[],rules:{},purchases:[],services:[],ownership:{date:'2012-08-01',condition:'Zero-quilômetro',price:40000,km:0,financing:{down:0,count:60,payment:1000,settled:true,settledYear:2014,totalPaid:null}},backup:{time:'06:00',recipient:''},photo:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aHo8AAAAASUVORK5CYII=',fuelHistory:{enabled:true,litres:55,range:475,endKm:190000,asOf:'2026-12-03'},costHistory:{enabled:false,rate:4,insuranceAnnual:0,recentInsurance:0,recentYear:2026,endYear:2026,policyMonth:8,years:{}}};
 await page.addInitScript(s=>{if(!localStorage.getItem('motorlife001'))localStorage.setItem('motorlife001',JSON.stringify(s))},fixture);
 await page.goto('file://'+path.resolve(__dirname,'../../android/app/src/main/assets/index.html'));
 assert.deepEqual(await page.evaluate(()=>[state.schemaVersion,state.photo,state.records.length,state.ownership.financing.totalPaid]),[11,fixture.photo,0,null]);
 const calc=await page.evaluate(()=>{
  const s=JSON.parse(JSON.stringify(state)),f=financials(s),rows=fuelRows11(s),distance=rows.reduce((n,r)=>n+r.km,0);
  s.ownership.date='2012-08-01';s.fuelHistory.asOf='2012-08-31';s.fuelHistory.endKm=475;
  const one=financials(s),p=FUEL_HISTORY11.find(r=>r.month==='2012-08').price;
  s.expenses=[{id:'real',category:'Combustível',date:'2012-08-20',cost:123,provenance:'confirmed'}];const overlap=financials(s);
  s.expenses=[];s.ownership.financing.totalPaid=45000;const paid=financials(s);
  s.expenses=[{id:'interest',category:'Juros / taxas de financiamento',date:'2012-08-20',cost:5000,provenance:'confirmed'}];const interest=financials(s);
  return {distance,sum:f.total,expected:roundMoney10(rows.reduce((n,r)=>n+r.cost,0)),basis:f.acquisitionBasis,pending:f.acquisitionPending,one:one.total,expectedOne:roundMoney10(55*p),overlap:overlap.total,paid:paid.lifetimeTotal,expectedPaid:45000+one.total,interest:interest.lifetimeTotal,gaps:rows.filter(r=>r.extrapolated).map(r=>r.month),negative:money(-0.000001)};
 });
 assert.ok(Math.abs(calc.distance-190000)<1e-6);assert.equal(calc.sum,calc.expected);assert.equal(calc.basis,60000);assert.equal(calc.pending,true);assert.equal(calc.one,calc.expectedOne);assert.equal(calc.overlap,123);assert.equal(calc.paid,calc.expectedPaid);assert.equal(calc.interest,calc.paid);assert.deepEqual(calc.gaps,['2020-09','2026-11','2026-12']);assert.ok(!calc.negative.includes('-'));
 await page.evaluate(()=>go(3));assert.ok((await page.locator('.lifetime').innerText()).includes('CENÁRIO PROVISÓRIO'));
 await page.evaluate(()=>fuelConfig11());await page.locator('#fuelConfig11 [name=litres]').fill('50');await page.locator('#fuelConfig11 button.primary').click();assert.equal(await page.evaluate(()=>state.fuelHistory.litres),50);
 const before=await page.evaluate(()=>JSON.stringify(state));await page.reload();assert.equal(await page.evaluate(()=>JSON.stringify(state)),before);
 await page.evaluate(()=>settlementForm10());await page.locator('#settlementForm [name=total]').fill('45000');await page.locator('#settlementForm button.primary').click();await page.evaluate(()=>go(3));assert.ok((await page.locator('.lifetime').innerText()).includes('Quanto gastei'));
 const validation=await page.evaluate(()=>{const s=JSON.parse(JSON.stringify(state));s.fuelHistory.range=0;try{validateState(s);return false}catch{return true}});assert.equal(validation,true);
 for(const width of [360,384,412]){await page.setViewportSize({width,height:780});await page.evaluate(()=>go(3));assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)}
 await page.screenshot({path:process.env.SCREENSHOT11||'/tmp/carbook-rev011-test.png'});assert.deepEqual(errors,[]);
 console.log('PASS REV011: migration/photo, fuel arithmetic, historical prices and gaps, no duplicate fuel/interest, actual settlement replacement, persistence, form validation, narrow phone layout');await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
