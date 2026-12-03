// REV011: acquisition outlay and historical fuel reconstruction, with explicit assumptions.
const migrate10=migrate;
migrate=function(s){migrate10(s);s.schemaVersion=11;s.fuelHistory??={enabled:false,litres:50,range:475,endKm:s.km,asOf:today()};return s;};
migrate(state);
if(!state.rev011PresetApplied){if(PERSONAL_PRESET.fuelHistory&&!state.fuelHistory.enabled)state.fuelHistory=JSON.parse(JSON.stringify(PERSONAL_PRESET.fuelHistory));state.rev011PresetApplied=true;}
function fuelRows11(s=state){
 const c=s.fuelHistory,o=s.ownership||{};
 if(!c?.enabled||!validDate(o.date)||!validDate(c.asOf)||c.asOf<o.date||!num(o.km)||c.endKm<=o.km||c.litres<=0||c.range<=0)return [];
 const start=new Date(o.date+'T00:00:00Z'),end=new Date((c.asOf<today()?c.asOf:today())+'T00:00:00Z');end.setUTCDate(end.getUTCDate()+1);
 const days=(end-start)/86400000;if(days<=0)return [];
 const distance=c.endKm-o.km,rows=[];
 for(let d=new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth(),1));d<end;d=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,1))){
  const month=d.toISOString().slice(0,7),next=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,1));
  const a=new Date(Math.max(d,start)),b=new Date(Math.min(next,end)),km=distance*((b-a)/86400000)/days;
  const observed=FUEL_HISTORY11.find(r=>r.month===month),reference=observed||FUEL_HISTORY11.filter(r=>r.month<month).at(-1);
  const existing=(s.expenses||[]).filter(e=>!e.excluded&&e.category==='Combustível'&&validDate(e.date)&&e.date>=o.date&&e.date<=today()&&e.date.slice(0,7)>=month&&(validDate(e.periodStart)?e.periodStart:e.date).slice(0,7)<=month);
  rows.push({id:'fuel-history-'+month,title:'Gasolina '+month,category:'Combustível',date:new Date(b-86400000).toISOString().slice(0,10),month,km,litres:km*c.litres/c.range,price:reference?.price??null,reference:reference?.month??null,extrapolated:!observed,cost:reference?roundMoney10(km*c.litres/c.range*reference.price):null,provenance:'estimated',virtualFuel:true,status:existing.length?'existing':reference?'included':'missing'});
 }
 return rows;
}
const financials10=financials;
financials=function(s=state){
 const f=financials10(s),rows=fuelRows11(s),add=rows.filter(r=>r.status==='included');
 f.fuelRows=rows;f.items.push(...add);f.allItems.push(...add);f.estimated=roundMoney10(f.estimated+add.reduce((a,r)=>a+r.cost,0));f.total=roundMoney10(f.actual+f.estimated);
 const o=s.ownership||{},c=o.financing;
 f.acquisitionPending=!!c&&!num(c.totalPaid);
 f.contractTotal=c?roundMoney10(c.down+c.count*c.payment):null;
 // A contractual scenario is never saved as an actual payment or early-settlement total.
 f.acquisitionBasis=f.acquisitionPending?f.contractTotal:num(c?.totalPaid)?c.totalPaid:num(o.price)?o.price:0;
 f.lifetimeTotal=roundMoney10(f.acquisitionBasis+f.total+(c?0:f.finance));
 return f;
};
lifetimePanel10=function(){
 const f=financials(),o=state.ownership;
 const cats=['Combustível','IPVA','Seguro'],other=roundMoney10(f.total-cats.reduce((n,c)=>n+annualTotal10(f,c),0));
 return `<section class="lifetime panel"><div class="row"><span class="badge">${f.acquisitionPending?'CENÁRIO PROVISÓRIO':'TOTAL DESDE A COMPRA'}</span><small>${esc(o.date?.slice(0,7)||'')} → hoje</small></div><h2>${f.acquisitionPending?'Compra financiada + gastos de uso':'Quanto gastei com o carro'}</h2><div class="lifetimeAmount">${money(f.lifetimeTotal)}</div><p class="lifetimeHint">${f.acquisitionPending?'Simulação com todas as parcelas do contrato original. O total realmente pago depende do valor da quitação antecipada.':'Inclui aquisição, financiamento informado e gastos de uso; valores estimados estão identificados.'}</p><div class="lifetimeRows"><div class="row"><span>${f.acquisitionPending?'Aquisição com juros · contrato previsto':'Aquisição com financiamento · total informado'}</span><strong>${money(f.acquisitionBasis)}</strong></div>${cats.map(c=>`<div class="row"><span>${c} · registrado + estimado</span><strong>${money(annualTotal10(f,c))}</strong></div>`).join('')}<div class="row"><span>Outros gastos de uso</span><strong>${money(other)}</strong></div></div><p class="sub">Preço do carro na compra: ${money(o.price)} — referência, já incluída na aquisição acima. Não é somado novamente. ${f.acquisitionPending?'Quitado'+(o.financing.settledYear?' em '+o.financing.settledYear:'')+'; desconto ou custo efetivo da antecipação ainda não informado.':''}</p><p class="sub">Uso acumulado: ${money(f.total)}. ${f.distance>0?'Total '+(f.acquisitionPending?'do cenário':'estimado')+' por km: '+money(f.lifetimeTotal/f.distance)+'.':''} Licenciamento e outros gastos antigos ainda podem estar incompletos.</p>${o.financing?'<button class="primary" onclick="settlementForm10()">Informar total realmente pago no carro</button>':''}<button class="mini" onclick="fuelConfig11()">Ajustar estimativa de gasolina</button><button class="mini" onclick="historyConfig10()">Ajustar IPVA e seguro</button></section>`;
};
function fuelPanel11(){
 const c=state.fuelHistory,rows=fuelRows11(),included=rows.filter(r=>r.status==='included'),years=[...new Set(rows.map(r=>r.month.slice(0,4)))];
 return `<details class="panel"><summary>Gasolina · cálculo e preços históricos</summary><p>${c.enabled?`${Math.max(0,c.endKm-(state.ownership.km||0)).toLocaleString('pt-BR')} km ÷ ${c.range} km por abastecimento × ${c.litres} litros.`:'Estimativa desativada.'}</p><p class="sub">Litros por abastecimento são uma aproximação ajustável, não a capacidade comprovada do tanque. Referência técnica VW Fox 1.6 (fev/2013): tanque nominal de 50 L. Um tanque cheio não significa que todos esses litros tenham sido consumidos antes do próximo abastecimento.</p><p class="sub">Rodagem distribuída igualmente por dia desde a compra até ${esc(c.asOf)}; não conhecemos a quilometragem de cada ano. Gasolina comum, preços médios mensais de revenda da ANP para São Paulo. Valores nominais, sem inflação. Mês de compra aproximado usa o primeiro dia.</p><p class="sub">${rows.filter(r=>r.extrapolated).length} mês(es) sem preço mensal: usamos o último preço anterior como aproximação, identificado abaixo. Agosto e outubro/2020 têm pesquisa parcial. Meses com lançamento de combustível substituem toda a estimativa daquele mês, mesmo se houver apenas um abastecimento; complete os demais para não subestimar.</p><div class="annualYear fuelYear11"><strong>Ano</strong><span>Preço médio utilizado / L</span><span>Gasto estimado</span></div>${years.map(y=>{const all=rows.filter(r=>r.month.startsWith(y)),part=all.filter(r=>r.status==='included'),km=all.reduce((n,r)=>n+r.km,0),p=km?all.reduce((n,r)=>n+r.km*(r.price||0),0)/km:0;return `<div class="annualYear fuelYear11"><strong>${y}${all.some(r=>r.extrapolated)?' *':''}</strong><span>${money(p)}</span><span>${money(part.reduce((n,r)=>n+r.cost,0))}${all.some(r=>r.status==='existing')?' · parcial':''}</span></div>`}).join('')}<p class="sub">* Preço anterior repetido: ${rows.filter(r=>r.extrapolated).map(r=>`${r.month} ← ${r.reference||'sem base'}`).join('; ')||'nenhum'}. ${rows.filter(r=>r.status==='missing').length} mês(es) sem base excluídos.</p><p class="sub">Total desta reconstrução: ${money(included.reduce((n,r)=>n+r.cost,0))}. Lançamentos reais são somados separadamente, sem repetir os meses cobertos.</p><button onclick="fuelConfig11()">Editar premissas</button><button class="mini" onclick="openUrl9(FUEL_SOURCE11.sources[1].url)">Dados mensais ANP ↗</button><button class="mini" onclick="openUrl9('https://vw-digital-cdn-br.itd.vw.com.br/assets/newsroom-cdn-br-ps/Fox%201.6l.PDF')">Ficha técnica VW ↗</button></details>`;
}
function fuelConfig11(){
 const c=state.fuelHistory;
 dlg.innerHTML=`<h2>Gasolina desde a compra</h2><form id="fuelConfig11"><label class="checkrow"><input name="enabled" type="checkbox" ${c.enabled?'checked':''}>Incluir estimativa no total</label><label>Litros aproximados por abastecimento</label><input name="litres" type="number" min="1" max="150" step=".1" required value="${c.litres}"><p class="sub">Referência nominal VW: 50 L. Use o volume que você acredita ter consumido entre abastecimentos.</p><label>Quilômetros por abastecimento</label><input name="range" type="number" min="1" max="3000" step=".1" required value="${c.range}"><label>Quilometragem final do período</label><input name="endKm" type="number" min="${state.ownership.km||0}" max="10000000" step="1" required value="${c.endKm}"><label>Data dessa quilometragem</label><input name="asOf" type="date" min="${esc(state.ownership.date||'1900-01-01')}" max="${today()}" required value="${c.asOf}"><p class="sub">Preços históricos mensais da ANP/SP. Rodagem uniforme no período; meses sem cotação usam o preço anterior e ficam identificados. Essa conta cria estimativas, não comprovantes de abastecimento.</p><button class="primary">Salvar e recalcular</button></form><button onclick="dlg.close()">Cancelar</button>`;
 dlg.querySelector('form').onsubmit=e=>{e.preventDefault();const d=new FormData(e.target);transact9(()=>state.fuelHistory={enabled:d.has('enabled'),litres:Number(d.get('litres')),range:Number(d.get('range')),endKm:Number(d.get('endKm')),asOf:d.get('asOf')})};dlg.showModal();
}
estimateFuel=fuelConfig11;
const expenseForm10=expenseForm;
expenseForm=function(id='',preset={}){if(id.startsWith('fuel-history-')){fuelConfig11();return;}expenseForm10(id,preset);};
const costsView10=costsView;
costsView=function(){return costsView10().replace('<details id="annualHistory10"',fuelPanel11()+'<details id="annualHistory10"');};
const financingView10=financingView;
financingView=function(){return financingView10().replace('O destaque usa o preço de compra como base, sem presumir o custo do financiamento. Quitação antecipada pode alterar o total previsto no contrato.','O destaque apresenta o cenário do contrato original, com juros. O total realmente pago após a quitação antecipada permanece a informar. Não somamos parcelas e preço do carro duas vezes.');};
const fipeViewBefore11=fipeView9;
fipeView9=function(){return fipeViewBefore11().replace('<h2>Referência FIPE</h2>',`<h2>Valor do carro: zero × usado</h2><p class="sub">A série abaixo corresponde ao usado ano-modelo 2012. Os ${money(FIPE_HISTORY9.find(r=>r.month==='2012-08')?.value||0)} de agosto/2012 não são a cotação de um zero-quilômetro.</p><p class="sub">Preço de lançamento do Rock in Rio 1.6 divulgado em agosto/2011: a partir de R$ 40.990, com ar-condicionado opcional. Não é uma cotação FIPE nem o preço comprovado de agosto/2012. A FIPE oficial de zero km daquele mês ainda não foi validada; não concluímos que houve sobrepreço na sua compra.</p><button class="mini" onclick="openUrl9('https://www.automotivebusiness.com.br/noticias/volkswagen-fox-rock-in-rio-chega-fazendo-barulho')">Preço de lançamento · fonte ↗</button><h2>Série de usados · referência</h2>`);};
const render10=render;
render=function(){render10();if(page===5)app.querySelector('h1').textContent='Ajustes • REV011';};
const validate10=validateState;
validateState=function(s){validate10(s);const c=s.fuelHistory;if(c!==undefined&&(!c||typeof c!=='object'||Array.isArray(c)||typeof c.enabled!=='boolean'||!num(c.litres)||c.litres<1||c.litres>150||!num(c.range)||c.range<1||c.range>3000||!num(c.endKm)||c.endKm>10000000||!validDate(c.asOf)))throw Error('Estimativa de combustível inválida');return s;};
save();
