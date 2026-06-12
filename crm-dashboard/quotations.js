/* ═══════════════════════════════════════════
   QUOTATIONS MODULE
   ═══════════════════════════════════════════ */

const QUOTE_STATUS_COLOR={negotiating:'p-amber',pending:'p-blue',won:'p-green',po_received:'p-green',rejected:'p-red'};
const QUOTE_STATUS_LABEL={negotiating:'On Negotiation',pending:'Pending',won:'Converted to SO',po_received:'Accepted by Customer',rejected:'Rejected by Customer'};

const PRODUCTS=[
  {name:'CRM Suite — Standard License',uom:'Each',price:50000},
  {name:'CRM Suite — Enterprise License',uom:'Each',price:150000},
  {name:'Mobile App Module',uom:'Each',price:25000},
  {name:'Site Management Add-on',uom:'Each',price:35000},
  {name:'Training Package (5 days)',uom:'Pkg',price:40000},
  {name:'Annual Support &amp; Maintenance',uom:'Year',price:60000},
  {name:'Data Migration Service',uom:'Job',price:30000},
  {name:'Custom Integration — API',uom:'Hour',price:2500},
];

function renderQuotesPage(){
  const el=document.getElementById('view-quotations');

  const allVersions=QUOTES.flatMap(q=>q.versions);
  const totalQuotes=QUOTES.length;
  const approved=QUOTES.filter(q=>q.versions[q.versions.length-1].status==='accepted'||q.status==='po_received').length;
  const negotiating=QUOTES.filter(q=>q.status==='negotiating').length;
  const accepted=QUOTES.filter(q=>q.status==='po_received'||q.status==='won').length;
  const converted=QUOTES.filter(q=>q.status==='won').length;
  const rejected=QUOTES.filter(q=>q.status==='rejected').length;

  el.innerHTML=`
  <div class="g6" style="margin-bottom:14px">
    <div class="kpi" onclick="quoteFilter('')"><div class="kpi-lbl">Total Quotations</div><div class="kpi-val" style="color:var(--bl)">${totalQuotes}</div><div class="kpi-d">${allVersions.length} versions</div><div style="position:absolute;bottom:0;left:0;right:0;height:3px;background:var(--bl)"></div></div>
    <div class="kpi" onclick="quoteFilter('approved')"><div class="kpi-lbl">Approved</div><div class="kpi-val" style="color:var(--gr)">${approved}</div><div class="kpi-d">Internal sign-off</div><div style="position:absolute;bottom:0;left:0;right:0;height:3px;background:var(--gr)"></div></div>
    <div class="kpi" onclick="quoteFilter('negotiating')"><div class="kpi-lbl">On Negotiation</div><div class="kpi-val" style="color:var(--am)">${negotiating}</div><div class="kpi-d">Active discussion</div><div style="position:absolute;bottom:0;left:0;right:0;height:3px;background:var(--am)"></div></div>
    <div class="kpi" onclick="quoteFilter('po_received')"><div class="kpi-lbl">Accepted by Customer</div><div class="kpi-val" style="color:var(--pu)">${accepted}</div><div class="kpi-d">PO confirmed</div><div style="position:absolute;bottom:0;left:0;right:0;height:3px;background:var(--pu)"></div></div>
    <div class="kpi" onclick="quoteFilter('won')"><div class="kpi-lbl">Converted to SO</div><div class="kpi-val" style="color:var(--cy)">${converted}</div><div class="kpi-d">Sales orders</div><div style="position:absolute;bottom:0;left:0;right:0;height:3px;background:var(--cy)"></div></div>
    <div class="kpi" onclick="quoteFilter('rejected')"><div class="kpi-lbl">Rejected</div><div class="kpi-val" style="color:var(--re)">${rejected}</div><div class="kpi-d">By customer</div><div style="position:absolute;bottom:0;left:0;right:0;height:3px;background:var(--re)"></div></div>
  </div>

  <div class="g32">
    <div class="card">
      <div class="card-h">
        <div>
          <div class="card-t">📑 Quotation List</div>
          <div class="card-s" id="quote-count">All quotations with version history</div>
        </div>
        <div style="display:flex;gap:8px">
          <input class="finput" id="quote-search" placeholder="🔍 Search company, quote#..." style="width:180px" oninput="renderQuotesTable()">
          <button class="btn btn-p btn-sm" onclick="openCreateQuoteModal()">+ Create Quote</button>
        </div>
      </div>
      <div class="filter-bar" style="margin:12px 14px 0">
        <span class="filter-lbl">Filters:</span>
        <select class="fselect" id="qf-company" onchange="renderQuotesTable()"><option value="">All Companies</option>${[...new Set(QUOTES.map(q=>q.company))].map(c=>`<option>${c}</option>`).join('')}</select>
        <input class="finput" type="date" id="qf-date" onchange="renderQuotesTable()">
        <select class="fselect" id="qf-status" onchange="renderQuotesTable()"><option value="">All Status</option>${Object.keys(QUOTE_STATUS_LABEL).map(k=>`<option value="${k}">${QUOTE_STATUS_LABEL[k]}</option>`).join('')}</select>
        <button class="btn btn-g btn-sm" onclick="document.querySelectorAll('#view-quotations .filter-bar select,#view-quotations .filter-bar input').forEach(s=>s.value='');document.getElementById('quote-search').value='';renderQuotesTable()">Clear</button>
      </div>
      <div class="sw" style="margin-top:10px">
        <table class="tbl">
          <thead><tr><th>Quote #</th><th>Company</th><th>Versions</th><th>Latest Value</th><th>Status</th><th>Updated</th><th>Action</th></tr></thead>
          <tbody id="quotes-tbody"></tbody>
        </table>
      </div>
    </div>
    <div class="card" id="quote-ver-panel">
      <div class="card-h"><div class="card-t">📋 Version History</div></div>
      <div class="card-b"><div class="empty-state"><div class="ic">👈</div><div class="t">Select a quotation</div><div class="s">Click any quote to see all versions, diffs, and download options</div></div></div>
    </div>
  </div>`;

  renderQuotesTable();
}

function quoteFilter(status){
  const sel=document.getElementById('qf-status');
  if(sel){sel.value=status;renderQuotesTable();}
}

function renderQuotesTable(){
  const tb=document.getElementById('quotes-tbody');
  if(!tb)return;
  const search=(document.getElementById('quote-search')?.value||'').toLowerCase();
  const fCompany=document.getElementById('qf-company')?.value||'';
  const fStatus=document.getElementById('qf-status')?.value||'';

  let quotes=QUOTES.filter(q=>{
    if(fCompany&&q.company!==fCompany)return false;
    if(fStatus&&q.status!==fStatus)return false;
    if(search&&!q.company.toLowerCase().includes(search)&&!q.id.toLowerCase().includes(search))return false;
    return true;
  });

  document.getElementById('quote-count').textContent=`${quotes.length} of ${QUOTES.length} quotations`;

  if(quotes.length===0){
    tb.innerHTML=`<tr><td colspan="7"><div class="empty-state"><div class="ic">🔍</div><div class="t">No quotations found</div></div></td></tr>`;
    return;
  }

  tb.innerHTML=quotes.map(q=>{
    const lat=q.versions[q.versions.length-1];
    return `<tr class="clickable ${STATE.selectedQuote===q.id?'sel':''}" onclick="showQuoteVersions('${q.id}')" style="${STATE.selectedQuote===q.id?'background:var(--bl-l)':''}">
      <td><span style="font-family:'JetBrains Mono';font-size:11px;color:var(--pu);font-weight:600">${q.id}</span></td>
      <td><div style="font-weight:600">${q.company}</div><div style="font-size:10px;color:var(--mu)">${q.location}</div></td>
      <td><span class="bdg b-purple">${q.versions.length} version${q.versions.length>1?'s':''}</span></td>
      <td style="font-family:'JetBrains Mono';font-weight:700">${fmtCurrency(lat.value)}</td>
      <td><span class="pill ${QUOTE_STATUS_COLOR[q.status]}">${QUOTE_STATUS_LABEL[q.status]}</span></td>
      <td style="font-size:10.5px;color:var(--mu)">${lat.date}</td>
      <td onclick="event.stopPropagation()">
        <div style="display:flex;gap:4px">
          <button class="btn btn-g btn-xs" onclick="showQuoteVersions('${q.id}')">👁️ View</button>
          <button class="btn btn-bl btn-xs" onclick="openCreateQuoteModal(null,'${q.id}')">📝 Revise</button>
        </div>
      </td>
    </tr>`;
  }).join('');
}

/* ═══ VERSION HISTORY PANEL with diff ═══ */
function showQuoteVersions(qId){
  STATE.selectedQuote=qId;
  renderQuotesTable();
  const q=getQuote(qId);
  if(!q)return;
  const panel=document.getElementById('quote-ver-panel');
  if(!panel){show('quotations',null);setTimeout(()=>showQuoteVersions(qId),100);return;}

  const opp=getOpp(q.oppId);

  let verRows=q.versions.map((v,i)=>{
    const isLast=i===q.versions.length-1;
    const dc=v.delta?(v.delta<0?'color:var(--gr)':'color:var(--re)'):'color:var(--mu)';
    const statusBdg=v.status==='accepted'?'<span class="bdg b-green">Accepted</span>':v.status==='current'?'<span class="bdg b-blue">Current</span>':'<span class="bdg b-gray">Sent</span>';
    return `<div style="padding:10px 12px;border:1px solid var(--bor);border-radius:9px;margin-bottom:8px;${isLast?'background:var(--bl-l);border-color:#c7d2fe':''}">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:5px;flex-wrap:wrap">
        <span style="font-family:'JetBrains Mono';font-size:13px;font-weight:800;color:var(--pu)">${v.v}</span>
        <span style="font-size:10.5px;color:var(--mu)">${v.date} · ${v.by}</span>
        <span style="font-family:'JetBrains Mono';font-size:13px;font-weight:700;margin-left:auto">${fmtCurrency(v.value)}</span>
        ${v.delta?`<span style="font-size:11px;font-weight:700;${dc}">${v.delta<0?'▼':'▲'} ${fmtCurrency(Math.abs(v.delta))}</span>`:''}
        ${statusBdg}
      </div>
      <div style="font-size:11.5px;color:var(--tx);margin-bottom:4px">${v.change}</div>
      <div style="display:flex;gap:14px;font-size:10px;color:var(--mu)">
        <span>Terms: <b style="color:var(--tx)">${v.terms}</b></span>
        <span>Validity: <b style="color:var(--tx)">${v.validity}</b></span>
      </div>
      <div style="display:flex;gap:6px;margin-top:8px">
        <button class="btn btn-bl btn-xs" onclick="downloadQuote('${q.id}','${v.v}')">⬇️ Download</button>
        <button class="btn btn-g btn-xs" onclick="viewQuotePdf('${q.id}','${v.v}')">👁️ View</button>
        ${i>0?`<button class="btn btn-g btn-xs" onclick="toggleDiff('${q.id}','${v.v}')">↔️ Diff vs ${q.versions[i-1].v}</button>`:''}
      </div>
      <div id="diff-${q.id}-${v.v}" style="display:none;margin-top:8px;padding-top:8px;border-top:1px dashed var(--bor)"></div>
    </div>`;
  }).join('');

  panel.innerHTML=`
    <div class="card-h">
      <div>
        <div class="card-t">📋 ${q.id} — ${q.company}</div>
        <div class="card-s">${q.versions.length} version(s) ${opp?'· '+opp.id:''}</div>
      </div>
      <span class="pill ${QUOTE_STATUS_COLOR[q.status]}">${QUOTE_STATUS_LABEL[q.status]}</span>
    </div>
    <div class="card-b sw" style="max-height:480px">
      ${verRows}
      <div style="display:flex;gap:8px;margin-top:10px">
        <button class="btn btn-p" style="flex:1" onclick="openCreateQuoteModal(null,'${q.id}')">📝 Create Revision</button>
        ${q.status==='negotiating'||q.status==='pending'?`<button class="btn btn-gr" style="flex:1" onclick="acceptQuote('${q.id}')">✅ Mark Accepted by Customer</button>`:''}
        ${q.status==='po_received'?`<button class="btn btn-gr" style="flex:1" onclick="convertQuoteToSO('${q.id}')">🚀 Convert to Sale Order</button>`:''}
      </div>
    </div>
  `;
}

function toggleDiff(qId,ver){
  const q=getQuote(qId);
  const vi=q.versions.findIndex(v=>v.v===ver);
  const el=document.getElementById('diff-'+qId+'-'+ver);
  if(!el)return;
  if(el.style.display==='block'){el.style.display='none';return;}
  if(vi<=0)return;
  const curr=q.versions[vi],prev=q.versions[vi-1];
  el.innerHTML=`
    <div class="diff-row" style="display:flex;justify-content:space-between;padding:4px 0;font-size:11px"><span style="color:var(--mu)">Value</span><span><span style="color:var(--mu);text-decoration:line-through;font-family:'JetBrains Mono'">${fmtCurrency(prev.value)}</span> → <b style="color:var(--bl);font-family:'JetBrains Mono'">${fmtCurrency(curr.value)}</b></span></div>
    <div class="diff-row" style="display:flex;justify-content:space-between;padding:4px 0;font-size:11px"><span style="color:var(--mu)">Terms</span><span><span style="color:var(--mu);text-decoration:line-through">${prev.terms}</span> → <b style="color:var(--bl)">${curr.terms}</b></span></div>
    <div class="diff-row" style="display:flex;justify-content:space-between;padding:4px 0;font-size:11px"><span style="color:var(--mu)">Validity</span><span><span style="color:var(--mu);text-decoration:line-through">${prev.validity}</span> → <b style="color:var(--bl)">${curr.validity}</b></span></div>
    <div style="padding:4px 0;font-size:11px"><span style="color:var(--mu)">Change summary:</span> <b>${curr.change}</b></div>
  `;
  el.style.display='block';
}

function downloadQuote(qId,ver){toast('⬇️ Downloading '+qId+' '+ver+'.pdf...');}
function viewQuotePdf(qId,ver){
  openModal(`<div class="modal-hdr"><div class="modal-title">📄 ${qId} — ${ver}</div><div class="modal-close" onclick="closeModal()">✕</div></div>
  <div class="modal-body"><div class="empty-state"><div class="ic">📄</div><div class="t">Quote PDF Preview</div><div class="s">${qId} version ${ver} would render here</div></div></div>
  <div class="modal-foot"><button class="btn btn-g" onclick="closeModal()">Close</button><button class="btn btn-p" onclick="downloadQuote('${qId}','${ver}');closeModal()">⬇️ Download</button></div>`);
}

function acceptQuote(qId){
  const q=getQuote(qId);
  q.status='po_received';
  q.versions[q.versions.length-1].status='accepted';
  toast('✅ Quote '+qId+' marked as Accepted by Customer!');
  showQuoteVersions(qId);
  renderQuotesTable();
}

function convertQuoteToSO(qId){
  const q=getQuote(qId);
  q.status='won';
  const lead=getLead(q.leadId);
  if(lead){
    lead.stage='Won';
    lead.activities.unshift({time:new Date().toLocaleString('en-GB',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}),type:'Note',title:'Converted to Sales Order! 🎉',sub:'Quote '+qId+' → SO created in ERP',status:'Completed'});
  }
  toast('🚀 Quote '+qId+' converted to Sales Order — SO-00'+(48+QUOTES.indexOf(q))+' created!');
  showQuoteVersions(qId);
  renderQuotesTable();
  refreshSidebarBadges();
}

/* ═══ CREATE QUOTATION (matches slide 14) ═══ */
let quoteLineItems=[];

function openCreateQuoteModal(oppId=null,reviseQuoteId=null){
  let opp=null,baseQuote=null,company='',leadId='',location='',quoteNo='';
  if(reviseQuoteId){
    baseQuote=getQuote(reviseQuoteId);
    opp=getOpp(baseQuote.oppId);
    company=baseQuote.company;leadId=baseQuote.leadId;location=baseQuote.location;quoteNo=baseQuote.id;
  }else if(oppId){
    opp=getOpp(oppId);
    company=opp.accountName;leadId=opp.leadId;location=opp.officeAddr.split(',')[0]||'';
    quoteNo='QT-'+String(125+QUOTES.length).padStart(5,'0');
  }else{
    quoteNo='QT-'+String(125+QUOTES.length).padStart(5,'0');
  }
  const lead=leadId?getLead(leadId):null;
  const nextVer=baseQuote?'V'+(baseQuote.versions.length+1):'V1';

  // Initialize line items
  if(reviseQuoteId&&baseQuote){
    quoteLineItems=[{name:PRODUCTS[0].name,uom:PRODUCTS[0].uom,qty:10,price:baseQuote.versions[baseQuote.versions.length-1].value/10,disc:0}];
  }else{
    quoteLineItems=[{name:PRODUCTS[0].name,uom:PRODUCTS[0].uom,qty:1,price:PRODUCTS[0].price,disc:0}];
  }

  openModal(`
    <div class="modal-hdr">
      <div>
        <div class="modal-title">📄 ${reviseQuoteId?'Create Revision — '+nextVer:'Create Quotation'}</div>
        <div class="modal-sub">${quoteNo} ${reviseQuoteId?'· revising '+baseQuote.versions[baseQuote.versions.length-1].v:''}</div>
      </div>
      <div class="modal-close" onclick="closeModal()">✕</div>
    </div>
    <div class="modal-body">
      <div class="fsection-t">Opportunity Details</div>
      <div class="fgrid2">
        <div class="frow"><label class="flbl">Location</label><input class="finput" id="q-location" value="${location}"></div>
        <div class="frow"><label class="flbl">Quote No.</label><input class="finput" id="q-no" value="${quoteNo}" readonly style="background:var(--sur2)"></div>
      </div>
      <div class="fgrid2">
        <div class="frow"><label class="flbl">Quote Date</label><input class="finput" type="date" id="q-date" value="${new Date().toISOString().slice(0,10)}"></div>
        <div class="frow"><label class="flbl">Quote Version</label><input class="finput" value="${nextVer}" readonly style="background:var(--sur2)"></div>
      </div>
      <div class="fgrid2">
        <div class="frow"><label class="flbl">Lead ID</label><input class="finput" id="q-leadid" value="${leadId}" readonly style="background:var(--sur2)"></div>
        <div class="frow"><label class="flbl">Opportunity ID</label><input class="finput" value="${opp?.id||''}" readonly style="background:var(--sur2)"></div>
      </div>
      <div class="frow"><label class="flbl">Opportunity Description <span class="req">*</span></label><input class="finput" id="q-oppdesc" value="${opp?.oppName||''}"></div>
      <div class="fgrid2">
        <div class="frow"><label class="flbl">Company Name <span class="req">*</span></label><input class="finput" id="q-company" value="${company}"></div>
        <div class="frow"><label class="flbl">Business Vertical</label><input class="finput" id="q-vertical" value="${opp?.vertical||''}"></div>
      </div>
      <div class="fgrid2">
        <div class="frow"><label class="flbl">Phone Number</label><input class="finput" id="q-phone" value="${opp?.phone||lead?.phone||''}"></div>
        <div class="frow"><label class="flbl">Email ID</label><input class="finput" id="q-email" value="${opp?.email||lead?.email||''}"></div>
      </div>
      <div class="frow"><label class="flbl">Prepared By</label><input class="finput" id="q-preparedby" value="Sasikumar - Sales Manager, ${new Date().toLocaleDateString('en-GB')}" readonly style="background:var(--sur2)"></div>

      <div class="fsection-t">Quotation Details</div>
      <div class="fgrid2">
        <div class="frow"><label class="flbl">Quote Valid Date</label><input class="finput" type="date" id="q-validdate"></div>
        <div class="frow"><label class="flbl">Quote Valid Days</label><input class="finput" type="number" id="q-validdays" value="${baseQuote?baseQuote.versions[baseQuote.versions.length-1].validity.split(' ')[0]:'30'}"></div>
      </div>
      <div class="fgrid2">
        <div class="frow"><label class="flbl">Payment Terms</label><input class="finput" id="q-paymentterms" value="${baseQuote?baseQuote.versions[baseQuote.versions.length-1].terms:'Net 30'}"></div>
        <div class="frow"><label class="flbl">Delivery Terms</label><input class="finput" id="q-deliveryterms" value="FOB Destination"></div>
      </div>

      <div class="fsection-t">Product Line Items</div>
      <div style="overflow-x:auto">
        <table class="tbl" style="min-width:560px">
          <thead><tr><th>Product</th><th>UOM</th><th>Order Qty</th><th>Unit Price</th><th>Amount</th><th>Disc %</th><th>Disc Amt</th><th>Total</th><th></th></tr></thead>
          <tbody id="quote-line-items"></tbody>
        </table>
      </div>
      <button class="btn btn-bl btn-sm" style="margin-top:8px" onclick="addLineItem()">+ Add Product</button>

      <div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--bor);display:flex;justify-content:flex-end">
        <div style="width:240px">
          <div style="display:flex;justify-content:space-between;font-size:11px;padding:4px 0"><span style="color:var(--mu)">Sub Total:</span><span style="font-family:'JetBrains Mono';font-weight:600" id="q-subtotal">₹0</span></div>
          <div style="display:flex;justify-content:space-between;font-size:11px;padding:4px 0"><span style="color:var(--mu)">GST (18%):</span><span style="font-family:'JetBrains Mono';font-weight:600" id="q-gst">₹0</span></div>
          <div style="display:flex;justify-content:space-between;font-size:11px;padding:4px 0"><span style="color:var(--mu)">Gross Amount:</span><span style="font-family:'JetBrains Mono';font-weight:600" id="q-gross">₹0</span></div>
          <div style="display:flex;justify-content:space-between;font-size:13px;padding:6px 0;border-top:1px solid var(--bor);margin-top:4px"><b>Net Amount:</b><b style="font-family:'JetBrains Mono';color:var(--bl)" id="q-net">₹0</b></div>
        </div>
      </div>
    </div>
    <div class="modal-foot">
      <button class="btn btn-g" onclick="closeModal()">← Back</button>
      <button class="btn btn-bl" onclick="saveQuote('${reviseQuoteId||''}','${opp?.id||''}',true)">💾 Save as Draft</button>
      <button class="btn btn-re" onclick="closeModal()">✕ Cancel</button>
      <button class="btn btn-p" onclick="saveQuote('${reviseQuoteId||''}','${opp?.id||''}',false)">✓ Submit</button>
    </div>
  `,'xwide');

  renderLineItems();
}

function renderLineItems(){
  const tb=document.getElementById('quote-line-items');
  if(!tb)return;
  tb.innerHTML=quoteLineItems.map((item,i)=>{
    const amount=item.qty*item.price;
    const discAmt=amount*item.disc/100;
    const total=amount-discAmt;
    return `<tr>
      <td>
        <select class="fselect" style="font-size:11px;padding:5px 7px" onchange="updateLineItem(${i},'name',this.value)">
          ${PRODUCTS.map(p=>`<option ${item.name===p.name?'selected':''}>${p.name}</option>`).join('')}
        </select>
      </td>
      <td><input class="finput" style="width:60px;font-size:11px;padding:5px 7px" value="${item.uom}" readonly></td>
      <td><input class="finput" type="number" style="width:65px;font-size:11px;padding:5px 7px" value="${item.qty}" oninput="updateLineItem(${i},'qty',this.value)"></td>
      <td><input class="finput" type="number" style="width:80px;font-size:11px;padding:5px 7px" value="${item.price}" oninput="updateLineItem(${i},'price',this.value)"></td>
      <td style="font-family:'JetBrains Mono';font-size:11px;font-weight:600">${fmtCurrency(amount)}</td>
      <td><input class="finput" type="number" style="width:55px;font-size:11px;padding:5px 7px" value="${item.disc}" oninput="updateLineItem(${i},'disc',this.value)"></td>
      <td style="font-family:'JetBrains Mono';font-size:11px">${fmtCurrency(discAmt)}</td>
      <td style="font-family:'JetBrains Mono';font-size:11px;font-weight:700">${fmtCurrency(total)}</td>
      <td><button class="btn btn-re btn-xs" onclick="removeLineItem(${i})">✕</button></td>
    </tr>`;
  }).join('');
  recalcTotals();
}

function updateLineItem(i,field,val){
  if(field==='name'){
    quoteLineItems[i].name=val;
    const prod=PRODUCTS.find(p=>p.name===val);
    if(prod){quoteLineItems[i].uom=prod.uom;quoteLineItems[i].price=prod.price;}
  }else if(field==='qty'||field==='price'||field==='disc'){
    quoteLineItems[i][field]=parseFloat(val)||0;
  }
  renderLineItems();
}
function addLineItem(){
  quoteLineItems.push({name:PRODUCTS[0].name,uom:PRODUCTS[0].uom,qty:1,price:PRODUCTS[0].price,disc:0});
  renderLineItems();
}
function removeLineItem(i){
  if(quoteLineItems.length===1){toast('⚠️ At least one line item required','error');return;}
  quoteLineItems.splice(i,1);
  renderLineItems();
}

function recalcTotals(){
  let subtotal=0,totalDisc=0;
  quoteLineItems.forEach(item=>{
    const amount=item.qty*item.price;
    subtotal+=amount;
    totalDisc+=amount*item.disc/100;
  });
  const afterDisc=subtotal-totalDisc;
  const gst=afterDisc*0.18;
  const gross=afterDisc;
  const net=afterDisc+gst;
  document.getElementById('q-subtotal').textContent=fmtCurrency(Math.round(subtotal));
  document.getElementById('q-gst').textContent=fmtCurrency(Math.round(gst));
  document.getElementById('q-gross').textContent=fmtCurrency(Math.round(gross));
  document.getElementById('q-net').textContent=fmtCurrency(Math.round(net));
}

function saveQuote(reviseQuoteId,oppId,asDraft){
  const company=document.getElementById('q-company').value.trim();
  const oppdesc=document.getElementById('q-oppdesc').value.trim();
  if(!company||!oppdesc){toast('⚠️ Please fill required fields','error');return;}

  const netAmt=quoteLineItems.reduce((s,item)=>{
    const amount=item.qty*item.price;
    const discAmt=amount*item.disc/100;
    return s+(amount-discAmt);
  },0)*1.18;

  const validDays=document.getElementById('q-validdays').value;
  const terms=document.getElementById('q-paymentterms').value;
  const today=new Date().toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}).replace(/ /g,'-');

  if(reviseQuoteId){
    const q=getQuote(reviseQuoteId);
    const lastVal=q.versions[q.versions.length-1].value;
    const newVer='V'+(q.versions.length+1);
    q.versions.push({
      v:newVer,date:today,by:'Sasikumar',value:Math.round(netAmt),delta:Math.round(netAmt-lastVal),
      terms,validity:validDays+' days',change:asDraft?'Draft revision — '+oppdesc:'Revised quote — '+oppdesc,
      status:asDraft?'sent':'current'
    });
    q.versions[q.versions.length-2].status='sent';
    q.status='negotiating';
    closeModal();
    toast(`✅ Quote ${q.id} revised to ${newVer} (${asDraft?'draft':'sent'})`);
    showQuoteVersions(q.id);
  }else{
    const newId=document.getElementById('q-no').value;
    QUOTES.push({
      id:newId,oppId:oppId||null,company,leadId:document.getElementById('q-leadid').value||'',
      location:document.getElementById('q-location').value||'',
      versions:[{v:'V1',date:today,by:'Sasikumar',value:Math.round(netAmt),delta:null,terms,validity:validDays+' days',change:'Initial quote — '+oppdesc,status:asDraft?'sent':'current'}],
      status:'pending'
    });
    if(oppId){
      const opp=getOpp(oppId);
      opp.status='Quotation Sent';
    }
    closeModal();
    toast(`✅ Quotation ${newId} created (${asDraft?'draft':'submitted'})`);
  }
  renderQuotesTable();
  refreshAllViews();
}
