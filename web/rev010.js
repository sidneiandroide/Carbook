// REV010: derived annual estimates, never fake paid transactions or service history.
const migrate9 = migrate;
migrate = function(s) {
  migrate9(s);
  s.schemaVersion = 10;
  s.costHistory ??= {enabled:false,rate:4,insuranceAnnual:0,recentInsurance:0,recentYear:new Date().getFullYear(),endYear:new Date().getFullYear(),policyMonth:8,years:{}};
  return s;
};
migrate(state);
if (!state.rev010PresetApplied) {
  if (PERSONAL_PRESET.costHistory && !state.costHistory.enabled) state.costHistory = JSON.parse(JSON.stringify(PERSONAL_PRESET.costHistory));
  if (PERSONAL_PRESET.settlement && state.ownership.financing) {
    const f=state.ownership.financing;
    f.settled=PERSONAL_PRESET.settlement.settled;
    f.settledYear=PERSONAL_PRESET.settlement.settledYear;
    f.totalPaid ??= null;
  }
  state.rev010PresetApplied=true;
}
const roundMoney10 = x => Math.round((x + Number.EPSILON)*100)/100;
const IPVA_SOURCE10='https://legislacao.fazenda.sp.gov.br/Paginas/lei13296.aspx';
function sameAnnualExpense10(e,category,year) {
  if(e.excluded || e.category!==category || !validDate(e.date)) return false;
  const end=Number(e.date.slice(0,4));
  const start=validDate(e.periodStart)?Number(e.periodStart.slice(0,4)):end;
  return year>=start && year<=end;
}
function historyRows10(s=state, now=today()) {
  const cfg=s.costHistory, o=s.ownership||{};
  if(!cfg?.enabled || !validDate(o.date) || o.date>now) return [];
  const start=Number(o.date.slice(0,4)), end=Math.min(Number(now.slice(0,4)),cfg.endYear);
  const rows=[];
  for(let year=start;year<=end;year++) for(const category of ['IPVA','Seguro']) {
    const key=(category==='IPVA'?'ipva':'insurance')+'-'+year;
    const override=cfg.years?.[key];
    const existing=(s.expenses||[]).filter(e=>sameAnnualExpense10(e,category,year)&&e.date>=o.date&&e.date<=now);
    const date=year===start?o.date:category==='IPVA'?`${year}-01-01`:`${year}-${String(cfg.policyMonth).padStart(2,'0')}-01`;
    if(date>now) continue;
    let cost=null,base=null,note='',provenance='estimated';
    if(category==='IPVA') {
      if(year===start && o.condition==='Zero-quilômetro' && num(o.price)) {
        base=o.price;const months=13-Number(o.date.slice(5,7));
        cost=roundMoney10(base*cfg.rate/100*months/12);
        note=`${cfg.rate}% × ${money(base)} × ${months}/12. Primeiro ano de veículo novo; preço informado como aproximação da nota fiscal.`;
      } else if(year>start) {
        const ref=FIPE_HISTORY9.find(r=>r.month===`${year-1}-09`);
        if(ref){base=ref.value;cost=roundMoney10(base*cfg.rate/100);note=`${cfg.rate}% × referência ${money(base)} de setembro/${year-1}. FIPE/fipeX é aproximação, não a tabela oficial de valor venal SP.`;}
        else note='Sem base de setembro do ano anterior; informe o valor deste ano.';
      } else note='Primeiro ano de veículo usado: informe o IPVA efetivamente pago.';
      note+=' Sem descontos, multas ou juros.';
    } else {
      cost=year===cfg.recentYear?cfg.recentInsurance:cfg.insuranceAnnual;
      if(!cost)cost=null;
      note=year===cfg.recentYear?'Prêmio anual informado; pagamento integral estimado.':'Prêmio anual estimado, sem correção automática por inflação.';
      note+=' Uma apólice anual inteira por renovação, no mês configurado; primeiro ano também integral. Não é extrato de parcelas pagas.';
    }
    if(override){cost=override.cost;provenance=override.provenance;note=override.note||'Total anual ajustado por você.';}
    const row={id:'history-'+key,category,title:`${category} ${year}`,year,date,cost,base,note,provenance,virtualHistory:true,key,override:Boolean(override),status:'included'};
    if(existing.length){row.status='existing';row.existing=existing;}
    else if(override?.excluded)row.status='excluded';
    else if(cost===null)row.status='missing';
    rows.push(row);
  }
  return rows;
}
const financials9=financials;
financials=function(s=state){
  const f=financials9(s),rows=historyRows10(s);
  const additions=rows.filter(r=>r.status==='included');
  f.historyRows=rows;
  f.items.push(...additions);f.allItems.push(...additions);
  f.actual+=additions.filter(r=>r.provenance!=='estimated').reduce((a,r)=>a+r.cost,0);
  f.estimated+=additions.filter(r=>r.provenance==='estimated').reduce((a,r)=>a+r.cost,0);
  f.total=roundMoney10(f.actual+f.estimated);
  f.missingAnnual=rows.filter(r=>r.status==='missing').length;
  const financing=s.ownership?.financing||{};
  f.acquisitionBasis=num(financing.totalPaid)?financing.totalPaid:(num(s.ownership?.price)?s.ownership.price:0);
  f.usesSettlementTotal=num(financing.totalPaid);
  f.lifetimeTotal=roundMoney10(f.acquisitionBasis+f.total+(f.usesSettlementTotal?0:f.finance));
  return f;
};
function annualTotal10(f,category){return roundMoney10(f.items.filter(x=>x.category===category).reduce((n,x)=>n+x.cost,0));}
function lifetimePanel10(){
  const f=financials(),o=state.ownership,c=state.costHistory;
  const missing=[];
  if(!f.items.some(x=>x.category==='Combustível'))missing.push('combustível');
  if(!f.items.some(x=>x.category==='Licenciamento'))missing.push('licenciamento');
  if(o.financing&&!f.usesSettlementTotal)missing.push('custo efetivo do financiamento/quitação');
  const details=missing.length?`Ainda faltam ${missing.join(', ')} e outros gastos antigos não cadastrados.`:'O total considera somente os gastos e estimativas disponíveis.';
  return `<section class="lifetime panel"><div class="row"><span class="badge">HISTÓRICO RECONSTRUÍDO</span><small>${esc(o.date?.slice(0,7)||'Compra a cadastrar')} → hoje</small></div><h2>Total estimado desde a compra</h2><div class="lifetimeAmount">${money(f.lifetimeTotal)}</div><p class="lifetimeHint">Parcial · inclui estimativas; não é um extrato de pagamentos.</p><div class="lifetimeRows"><div class="row"><span>${f.usesSettlementTotal?'Aquisição + financiamento (total informado)':'Preço de compra (sem juros)'} </span><strong>${money(f.acquisitionBasis)}</strong></div><div class="row"><span>IPVA · registrado + estimado</span><strong>${money(annualTotal10(f,'IPVA'))}</strong></div><div class="row"><span>Seguro · registrado + estimado</span><strong>${money(annualTotal10(f,'Seguro'))}</strong></div><div class="row"><span>Demais custos de uso</span><strong>${money(roundMoney10(f.total-annualTotal10(f,'IPVA')-annualTotal10(f,'Seguro')))}</strong></div>${!f.usesSettlementTotal&&f.finance?`<div class="row"><span>Juros/taxas lançados</span><strong>${money(f.finance)}</strong></div>`:''}</div><p class="sub">${details}${f.missingAnnual?' Há '+f.missingAnnual+' ano(s)/categoria(s) sem base para estimar.':''}</p><button class="primary" onclick="historyConfig10()">Ajustar IPVA e seguro</button><button class="mini" onclick="document.querySelector('#annualHistory10').open=true;document.querySelector('#annualHistory10').scrollIntoView({block:'start'})">Ver e corrigir ano a ano ↓</button></section>`;
}
function historyTable10(){
  const rows=historyRows10(),cfg=state.costHistory;
  const years=[...new Set(rows.map(r=>r.year))].reverse();
  const value=r=>!r?'—':r.status==='existing'?money(r.existing.reduce((a,e)=>a+e.cost,0))+' · lançado':r.status==='excluded'?'Não incluir':r.cost===null?'Sem base':money(r.cost)+(r.provenance==='estimated'?' ≈':'');
  return `<details id="annualHistory10" class="panel annualHistory"><summary>IPVA e seguro · ano a ano</summary><p class="sub">≈ estimado. Um lançamento existente substitui a estimativa de toda a categoria naquele ano. Se ele for apenas uma parcela, complete os demais pagamentos; não somamos um saldo presumido.</p>${years.map(y=>{const tax=rows.find(r=>r.year===y&&r.category==='IPVA'),insurance=rows.find(r=>r.year===y&&r.category==='Seguro');return `<div class="annualYear"><strong>${y}</strong><button onclick="historyRowForm10('ipva-${y}')"><span>IPVA</span><b>${esc(value(tax))}</b></button><button onclick="historyRowForm10('insurance-${y}')"><span>Seguro</span><b>${esc(value(insurance))}</b></button></div>`}).join('')||'<p>Cadastre a compra e ative as estimativas.</p>'}<p class="sub">IPVA: alíquota configurada ${cfg.rate}%. Primeiro ano de zero km proporcional aos meses, incluindo a aquisição. Demais anos: referência de setembro anterior como aproximação; sem descontos, multas ou juros. A base oficial de São Paulo pode diferir.</p><p class="sub">Seguro: ${money(cfg.insuranceAnnual)}/ano no histórico e ${money(cfg.recentInsurance)} em ${cfg.recentYear}. Uma apólice inteira por ano de renovação, inclusive no primeiro ano. Não presumimos parcelas efetivamente pagas. Estimativas limitadas a ${cfg.endYear}.</p><div class="toolbar"><button onclick="openUrl9(IPVA_SOURCE10)">Regra do IPVA SP ↗</button><button onclick="openUrl9(FIPE_SOURCE9)">Fonte aproximada dos valores ↗</button></div></details>`;
}
function historyConfig10(){
  const c=state.costHistory;
  dlg.innerHTML=`<h2>Reconstruir gastos antigos</h2><form id="historyConfig"><label class="checkrow"><input type="checkbox" name="enabled" ${c.enabled?'checked':''}>Incluir reconstrução anual e ajustes no total</label><label>Alíquota IPVA (%)</label><input name="rate" type="number" min="0" max="10" step=".01" required value="${c.rate}"><label>Seguro histórico por ano (R$)</label><input name="insuranceAnnual" type="number" min="0" step=".01" required value="${c.insuranceAnnual}"><label>Seguro do ano informado (R$)</label><input name="recentInsurance" type="number" min="0" step=".01" required value="${c.recentInsurance}"><label>Ano desse seguro</label><input name="recentYear" type="number" min="1900" max="${new Date().getFullYear()}" required value="${c.recentYear}"><label>Mês estimado da renovação (1 a 12)</label><input name="policyMonth" type="number" min="1" max="12" required value="${c.policyMonth}"><label>Estimar até o ano</label><input name="endYear" type="number" min="1900" max="${new Date().getFullYear()}" required value="${c.endYear}"><p class="sub">Seguro: estimativa de uma apólice anual inteira, renovada no mês acima; não proporcional por calendário. Não altera serviços ou comprovantes existentes. Valores anuais corrigidos manualmente serão mantidos.</p><button class="primary">Salvar e recalcular</button></form><button onclick="dlg.close()">Cancelar</button>`;
  dlg.querySelector('form').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);transact9(()=>{state.costHistory={...c,enabled:f.has('enabled')};for(const key of ['rate','insuranceAnnual','recentInsurance','recentYear','policyMonth','endYear'])state.costHistory[key]=Number(f.get(key));})};dlg.showModal();
}
function historyRowForm10(key){
  if(!/^(ipva|insurance)-\d{4}$/.test(key))return;
  const row=historyRows10().find(r=>r.key===key);if(!row)return alert('Este ano ainda não possui uma estimativa disponível.');
  if(row.status==='existing') {
    dlg.innerHTML=`<h2>${esc(row.title)} · lançamentos existentes</h2><p class="sub">A estimativa está suspensa para evitar duplicação. Confira se estes lançamentos cobrem todo o ano.</p>${row.existing.map(e=>`<div class="panel"><strong>${esc(e.title)} · ${money(e.cost)}</strong><p class="sub">${esc(e.date)} · ${provenance(e.provenance)}</p><button onclick="dlg.close();expenseForm('${e.id}')">Editar lançamento</button></div>`).join('')}<button onclick="dlg.close()">Fechar</button>`;dlg.showModal();return;
  }
  const o=state.costHistory.years[key];
  dlg.innerHTML=`<h2>${esc(row.title)}</h2><p class="sub">${esc(row.note)}</p><form id="annualForm"><label>Valor total do ano / apólice (R$)</label><input name="cost" type="number" min="0" step=".01" required value="${row.cost??''}"><label>Origem</label><select name="provenance">${['estimated','informed','confirmed'].map(x=>`<option value="${x}" ${row.provenance===x?'selected':''}>${provenance(x)}</option>`).join('')}</select><label>Observação</label><textarea name="note">${esc(o?.note||'')}</textarea><label class="checkrow"><input name="excluded" type="checkbox" ${o?.excluded?'checked':''}>Não incluir este ano no total</label><button class="primary">Substituir estimativa deste ano</button></form><div class="toolbar"><button onclick="dlg.close()">Cancelar</button><button id="resetAnnual">Voltar ao cálculo automático</button></div>`;
  dlg.querySelector('form').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);transact9(()=>{state.costHistory.years[key]={cost:Number(f.get('cost')),provenance:f.get('provenance'),note:f.get('note'),excluded:f.has('excluded')};})};
  document.querySelector('#resetAnnual').onclick=()=>transact9(()=>delete state.costHistory.years[key]);dlg.showModal();
}
const expenseForm9=expenseForm;
expenseForm=function(id='',preset={}) {if(id.startsWith('history-')){historyRowForm10(id.slice(8));return;}expenseForm9(id,preset);};
const financingView9=financingView;
financingView=function(){
  const o=state.ownership,f=o.financing;
  if(!f)return '';
  return `<div class="panel"><h2>Aquisição e financiamento</h2><p>${esc(o.condition||'')} · ${esc(o.location||'')}</p><div class="row"><span>Preço do carro</span><strong>${money(o.price)}</strong></div><div class="row"><span>Contrato original</span><strong>${f.count} × ${money(f.payment)}</strong></div><div class="row"><span>Total originalmente previsto</span><strong>${money(f.down+f.count*f.payment)}</strong></div><p><span class="badge ${f.settled?'ok':''}">${f.settled?'Quitado'+(f.settledYear?' em '+f.settledYear:''):'Quitação a confirmar'}</span></p><div class="row"><span>Total efetivamente pago na aquisição</span><strong>${num(f.totalPaid)?money(f.totalPaid):'A informar'}</strong></div><p class="sub">${num(f.totalPaid)?'Este total substitui o preço de compra no destaque, incluindo financiamento. Não somamos o preço e as parcelas novamente.':'O destaque usa o preço de compra como base, sem presumir o custo do financiamento. Quitação antecipada pode alterar o total previsto no contrato.'}</p><button onclick="settlementForm10()">Informar total pago / quitação</button><button class="mini" onclick="financingForm()">Editar contrato original</button></div>`;
};
function settlementForm10(){
 const f=state.ownership.financing||{};
 dlg.innerHTML=`<h2>Quitação e valor efetivo</h2><form id="settlementForm"><label class="checkrow"><input name="settled" type="checkbox" ${f.settled?'checked':''}>Financiamento quitado</label><label>Ano da quitação</label><input name="year" type="number" min="1900" max="${new Date().getFullYear()}" value="${f.settledYear||''}"><label>Total pago: entrada + parcelas pagas + quitação (R$)</label><input name="total" type="number" min="0" step=".01" value="${f.totalPaid??''}"><label>Origem do valor</label><select name="provenance">${['informed','estimated','confirmed'].map(x=>`<option value="${x}" ${f.totalPaidProvenance===x?'selected':''}>${provenance(x)}</option>`).join('')}</select><p class="sub">Deixe vazio se não lembrar. Informe o total efetivo, não apenas o boleto de quitação. Ele substitui o preço do carro no total acumulado.</p><button class="primary">Salvar</button></form><button onclick="dlg.close()">Cancelar</button>`;
 dlg.querySelector('form').onsubmit=e=>{e.preventDefault();const d=new FormData(e.target);transact9(()=>{Object.assign(state.ownership.financing,{settled:d.has('settled'),settledYear:d.get('year')?Number(d.get('year')):null,totalPaid:d.get('total')===''?null:Number(d.get('total')),totalPaidProvenance:d.get('provenance')})})};dlg.showModal();
}
const financingForm9=financingForm;
financingForm=function(){const previous={...state.ownership.financing};financingForm9();const form=dlg.querySelector('form');form.onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);transact9(()=>state.ownership.financing={...previous,down:Number(f.get('down')),count:Number(f.get('count')),payment:Number(f.get('payment'))})};};
const costsView9=costsView;
costsView=function(){return costsView9().replace('<h1>Custos do meu Fox</h1>','<h1>Custos do meu Fox</h1>'+lifetimePanel10()+historyTable10());};
const render9=render;
render=function(){render9();if(page===5){app.querySelector('h1').textContent='Ajustes • REV010';const paragraphs=[...app.querySelectorAll('p')];for(const p of paragraphs)if(p.textContent.startsWith('REV009 ·'))p.textContent=p.textContent.replace('REV009','REV010');}};
const validate9=validateState;
validateState=function(s){
 validate9(s);
 const h=s.costHistory;
 if(h!==undefined){
  if(!h||typeof h!=='object'||Array.isArray(h)||typeof h.enabled!=='boolean'||!num(h.rate)||h.rate>10||!num(h.insuranceAnnual)||!num(h.recentInsurance)||!Number.isInteger(h.recentYear)||h.recentYear<1900||h.recentYear>2200||!Number.isInteger(h.endYear)||h.endYear<1900||h.endYear>2200||!Number.isInteger(h.policyMonth)||h.policyMonth<1||h.policyMonth>12||!h.years||typeof h.years!=='object'||Array.isArray(h.years)||Object.keys(h.years).length>1000)throw Error('Estimativas anuais inválidas');
  for(const [key,r] of Object.entries(h.years))if(!/^(ipva|insurance)-\d{4}$/.test(key)||!r||!num(r.cost)||!['estimated','informed','confirmed'].includes(r.provenance)||typeof r.excluded!=='boolean'||typeof r.note!=='string'||r.note.length>5000)throw Error('Ajuste anual inválido');
 }
 const f=s.ownership?.financing;
 if(f&&(f.totalPaid!=null&&!num(f.totalPaid)||f.settled!==undefined&&typeof f.settled!=='boolean'||f.settledYear!=null&&(!Number.isInteger(f.settledYear)||f.settledYear<1900||f.settledYear>2200)||f.totalPaidProvenance!==undefined&&!['estimated','informed','confirmed'].includes(f.totalPaidProvenance)))throw Error('Quitação inválida');
 return s;
};
save();
