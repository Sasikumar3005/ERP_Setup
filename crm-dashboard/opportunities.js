/* ═══════════════════════════════════════════
   OPPORTUNITIES MODULE
   ═══════════════════════════════════════════ */

const OPP_STATUS_COLOR={'New':'p-gray','Assigned':'p-cyan','In Progress':'p-blue','Quotation Sent':'p-purple','Closed - Won':'p-green','Closed - Lost':'p-red'};

function renderOppsPage(){
  const el=document.getElementById('view-opportunities');

  el.innerHTML=`
  <div class="g4" style="margin-bottom:14px">
    <div class="kpi" onclick="filterOppsByStatus('')"><div class="kpi-icon">🎯</div><div class="kpi-lbl">Total Opportunities</div><div class="kpi-val" style="color:var(--bl)">${OPPS.length}</div><div class="kpi-d">${fmtCurrency(OPPS.reduce((s,o)=>s+o.value,0),true)} pipeline</div><div style="position:absolute;bottom:0;left:0;right:0;height:3px;background:var(--bl)"></div></div>
    <div class="kpi" onclick="filterOppsByStatus('In Progress')"><div class="kpi-icon">⏳</div><div class="kpi-lbl">In Progress</div><div class="kpi-val" style="color:var(--am)">${OPPS.filter(o=>o.status==='In Progress'||o.status==='Assigned').length}</div><div class="kpi-d">Active deals</div><div style="position:absolute;bottom:0;left:0;right:0;height:3px;background:var(--am)"></div></div>
    <div class="kpi" onclick="filterOppsByStatus('Quotation Sent')"><div class="kpi-icon">📄</div><div class="kpi-lbl">Quotation Sent</div><div class="kpi-val" style="color:var(--pu)">${OPPS.filter(o=>o.status==='Quotation Sent').length}</div><div class="kpi-d">Awaiting response</div><div style="position:absolute;bottom:0;left:0;right:0;height:3px;background:var(--pu)"></div></div>
    <div class="kpi" onclick="filterOppsByStatus('Closed - Lost')"><div class="kpi-icon">📉</div><div class="kpi-lbl">Avg Probability</div><div class="kpi-val" style="color:var(--gr)">${Math.round(OPPS.reduce((s,o)=>s+o.probability,0)/OPPS.length)}%</div><div class="kpi-d">Win likelihood</div><div style="position:absolute;bottom:0;left:0;right:0;height:3px;background:var(--gr)"></div></div>
  </div>

  <div class="card">
    <div class="card-h">
      <div>
        <div class="card-t">💲 Opportunities</div>
        <div class="card-s" id="opp-count">Manage and track all opportunity records</div>
      </div>
      <div style="display:flex;gap:8px;align-items:center">
        <input class="finput" id="opp-search" placeholder="🔍 Search opportunities..." style="width:200px" oninput="renderOppsTable()">
        <button class="btn btn-p btn-sm" onclick="openCreateOppModal()">+ Create</button>
      </div>
    </div>
    <div class="filter-bar" style="margin:12px 14px 0">
      <span class="filter-lbl">Filters:</span>
      <select class="fselect" id="of-account" onchange="renderOppsTable()"><option value="">All Accounts</option>${[...new Set(OPPS.map(o=>o.accountName))].map(a=>`<option>${a}</option>`).join('')}</select>
      <select class="fselect" id="of-vertical" onchange="renderOppsTable()"><option value="">All Verticals</option>${VERTICALS.map(v=>`<option>${v}</option>`).join('')}</select>
      <select class="fselect" id="of-status" onchange="renderOppsTable()"><option value="">All Status</option>${Object.keys(OPP_STATUS_COLOR).map(s=>`<option>${s}</option>`).join('')}</select>
      <button class="btn btn-g btn-sm" onclick="document.querySelectorAll('#view-opportunities .filter-bar select').forEach(s=>s.value='');document.getElementById('opp-search').value='';renderOppsTable()">Clear</button>
    </div>
    <div class="sw" style="margin-top:10px">
      <table class="tbl">
        <thead><tr>
          <th>Opportunity ID</th><th>Account Name</th><th>Contact Details</th><th>Address</th><th>Vertical</th>
          <th>Lead ID</th><th>Est. Deal Value</th><th>Close Date</th><th>Probability</th><th>Activity</th><th>Status</th><th>Actions</th>
        </tr></thead>
        <tbody id="opps-tbody"></tbody>
      </table>
    </div>
  </div>`;

  renderOppsTable();
}

function filterOppsByStatus(status){
  const sel=document.getElementById('of-status');
  if(sel){sel.value=status;renderOppsTable();}
}

function renderOppsTable(){
  const tb=document.getElementById('opps-tbody');
  if(!tb)return;
  const search=(document.getElementById('opp-search')?.value||'').toLowerCase();
  const fAccount=document.getElementById('of-account')?.value||'';
  const fVertical=document.getElementById('of-vertical')?.value||'';
  const fStatus=document.getElementById('of-status')?.value||'';

  let opps=OPPS.filter(o=>{
    if(fAccount&&o.accountName!==fAccount)return false;
    if(fVertical&&o.vertical!==fVertical)return false;
    if(fStatus&&o.status!==fStatus)return false;
    if(search&&!o.accountName.toLowerCase().includes(search)&&!o.id.toLowerCase().includes(search)&&!o.oppName.toLowerCase().includes(search))return false;
    return true;
  });

  document.getElementById('opp-count').textContent=`${opps.length} of ${OPPS.length} records`;

  if(opps.length===0){
    tb.innerHTML=`<tr><td colspan="12"><div class="empty-state"><div class="ic">🔍</div><div class="t">No opportunities found</div></div></td></tr>`;
    return;
  }

  tb.innerHTML=opps.map(o=>{
    const probColor=o.probability>=70?'var(--gr)':o.probability>=40?'var(--am)':'var(--re)';
    return `<tr class="clickable" onclick="openOppDetail('${o.id}')">
      <td><span style="font-family:'JetBrains Mono';font-size:11px;color:var(--bl);font-weight:600">${o.id}</span></td>
      <td><div style="font-weight:600">${o.accountName}</div><div style="font-size:10px;color:var(--mu)">${o.oppName}</div></td>
      <td style="font-size:10.5px"><div>📞 ${o.phone}</div><div>✉️ ${o.email}</div></td>
      <td style="font-size:10.5px"><div>Office: ${o.officeAddr}</div><div>Delivery: ${o.deliveryAddr}</div></td>
      <td><span class="bdg b-blue">${o.vertical}</span></td>
      <td><a style="color:var(--bl);font-family:'JetBrains Mono';font-size:11px;cursor:pointer" onclick="event.stopPropagation();openLeadDetail('${o.leadId}')">${o.leadId}</a></td>
      <td style="font-family:'JetBrains Mono';font-weight:700">${fmtCurrency(o.value)}</td>
      <td style="font-size:11px">${formatDate(o.closeDate)}</td>
      <td>
        <div class="inl-prog">
          <div class="inl-bar"><div class="inl-fill" style="width:${o.probability}%;background:${probColor}"></div></div>
          <span style="font-size:10px;font-family:'JetBrains Mono';font-weight:700;color:${probColor}">${o.probability}%</span>
        </div>
      </td>
      <td onclick="event.stopPropagation()"><button class="btn btn-g btn-xs" onclick="openActivityLogModal('opp','${o.id}')">📋 ${o.activityCount}</button></td>
      <td><span class="pill ${OPP_STATUS_COLOR[o.status]||'p-gray'}">${o.status}</span></td>
      <td onclick="event.stopPropagation()">
        <div style="display:flex;gap:4px">
          <button class="btn btn-g btn-xs" onclick="openCreateOppModal('${o.id}')" title="Edit">✏️</button>
          <button class="btn btn-re btn-xs" onclick="deleteOpp('${o.id}')" title="Delete">🗑️</button>
          <button class="btn btn-g btn-xs" onclick="openOppDetail('${o.id}')" title="View">👁️</button>
          <button class="btn btn-bl btn-xs" onclick="openOppAssignModal('${o.id}')" title="Assign">➕</button>
        </div>
      </td>
    </tr>`;
  }).join('');
}

function deleteOpp(id){
  if(confirm('Delete opportunity '+id+'?')){
    OPPS=OPPS.filter(o=>o.id!==id);
    renderOppsTable();
    toast('🗑️ Opportunity '+id+' deleted','error');
  }
}

/* ═══ CREATE / EDIT OPPORTUNITY ═══ */
function openCreateOppModal(editIdOrLeadId=null){
  let opp=null,fromLead=null;
  if(editIdOrLeadId){
    opp=getOpp(editIdOrLeadId);
    if(!opp)fromLead=getLead(editIdOrLeadId);
  }
  const isEdit=!!opp;
  const lead=fromLead||(opp?getLead(opp.leadId):null);

  openModal(`
    <div class="modal-hdr">
      <div>
        <div class="modal-title">${isEdit?'✏️ Edit Opportunity':'🎯 New Opportunity'}</div>
        <div class="modal-sub">CRM &gt; Opportunity Management &gt; ${isEdit?opp.id:'New Opportunity'}</div>
      </div>
      <div class="modal-close" onclick="closeModal()">✕</div>
    </div>
    <div class="modal-body">
      <p style="font-size:11px;color:var(--mu);margin-bottom:12px">Fill in the details below to create a new sales opportunity.</p>
      <div class="frow"><label class="flbl">Account Name <span class="req">*</span></label>
        <select class="fselect" id="opp-account">
          <option value="">Select account</option>
          ${ACCOUNTS.map(a=>`<option value="${a.id}" ${opp&&opp.accountName===a.name?'selected':''}>${a.name}</option>`).join('')}
          ${lead&&!ACCOUNTS.find(a=>a.name===lead.company)?`<option value="lead-company" selected>${lead.company} (from lead)</option>`:''}
        </select>
      </div>
      <div class="fgrid2">
        <div class="frow"><label class="flbl">Business Vertical</label><input class="finput" id="opp-vertical" value="${opp?.vertical||VERTICALS[Math.floor(Math.random()*VERTICALS.length)]}"></div>
        <div class="frow"><label class="flbl">Lead Source</label><input class="finput" id="opp-source" value="${lead?.source||'Website'}" readonly style="background:var(--sur2)"></div>
      </div>
      <div class="fgrid2">
        <div class="frow"><label class="flbl">Phone (Primary)</label><input class="finput" id="opp-phone" value="${opp?.phone||lead?.phone||''}"></div>
        <div class="frow"><label class="flbl">Email (Primary)</label><input class="finput" id="opp-email" value="${opp?.email||lead?.email||''}"></div>
      </div>
      <div class="frow"><label class="flbl">Address (Office)</label><input class="finput" id="opp-officeaddr" value="${opp?.officeAddr||''}" placeholder="City, State"></div>

      <div class="fsection-t">Opportunity Information</div>
      <div class="frow"><label class="flbl">Lead <span class="req">*</span></label>
        <select class="fselect" id="opp-lead">
          <option value="">Select lead</option>
          ${LEADS.map(l=>`<option value="${l.id}" ${(opp?.leadId===l.id||lead?.id===l.id)?'selected':''}>${l.id} — ${l.first} ${l.last} (${l.company})</option>`).join('')}
        </select>
      </div>
      <div class="fgrid2">
        <div class="frow"><label class="flbl">Opportunity Name <span class="req">*</span></label><input class="finput" id="opp-name" value="${opp?.oppName||''}" placeholder="e.g. Acme CRM Expansion"></div>
        <div class="frow"><label class="flbl">Est. Deal Value <span class="req">*</span></label><input class="finput" id="opp-value" type="number" value="${opp?.value||lead?.value||''}" placeholder="₹"></div>
      </div>
      <div class="fgrid2">
        <div class="frow"><label class="flbl">Close Date <span class="req">*</span></label><input class="finput" type="date" id="opp-close" value="${opp?.closeDate||lead?.closeDate||''}"></div>
        <div class="frow"><label class="flbl">Probability (%) <span class="req">*</span></label><input class="finput" type="number" min="0" max="100" id="opp-prob" value="${opp?.probability||40}"></div>
      </div>
      <div class="frow"><label class="flbl">Notes</label><textarea class="ftextarea" id="opp-notes">${opp?.notes||''}</textarea></div>
    </div>
    <div class="modal-foot">
      <button class="btn btn-g" onclick="closeModal()">Cancel</button>
      <button class="btn btn-p" onclick="saveOpportunity('${isEdit?opp.id:''}','${lead?.id||''}')">✓ Submit</button>
    </div>
  `,'wide');
}

function saveOpportunity(editId,fromLeadId){
  const accountSel=document.getElementById('opp-account');
  const accountName=accountSel.options[accountSel.selectedIndex]?.text||'';
  const vertical=document.getElementById('opp-vertical').value;
  const phone=document.getElementById('opp-phone').value;
  const email=document.getElementById('opp-email').value;
  const officeAddr=document.getElementById('opp-officeaddr').value||'Not specified';
  const leadId=document.getElementById('opp-lead').value;
  const oppName=document.getElementById('opp-name').value.trim();
  const value=parseFloat(document.getElementById('opp-value').value)||0;
  const closeDate=document.getElementById('opp-close').value;
  const probability=parseInt(document.getElementById('opp-prob').value)||0;
  const notes=document.getElementById('opp-notes').value.trim();

  if(!accountSel.value||!leadId||!oppName||!value||!closeDate){
    toast('⚠️ Please fill all required fields','error');
    return;
  }

  if(editId){
    const opp=getOpp(editId);
    Object.assign(opp,{accountName,vertical,phone,email,officeAddr,leadId,oppName,value,closeDate,probability,notes});
    toast('✅ Opportunity '+editId+' updated');
  }else{
    const newId='OPP-'+String(OPPS.length+1).padStart(4,'0');
    OPPS.push({
      id:newId,accountName,leadId,phone,email,officeAddr,deliveryAddr:officeAddr,vertical,value,closeDate,
      probability,activityCount:0,status:'New',oppName,notes
    });
    const lead=getLead(leadId);
    if(lead&&['Qualified','Nurturing'].includes(lead.stage)){
      lead.stage='Opportunity';
      lead.activities.unshift({time:new Date().toLocaleString('en-GB',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}),type:'Note',title:'Opportunity Created',sub:newId+' — '+oppName,status:'Completed'});
    }
    toast('✅ Opportunity '+newId+' created');
  }
  closeModal();
  refreshAllViews();
  if(document.getElementById('view-opportunities')?.classList.contains('active'))renderOppsTable();
}

/* ═══ OPPORTUNITY ASSIGNMENT MODAL (matches slide 12) ═══ */
function openOppAssignModal(oppId){
  const opp=getOpp(oppId);
  const lead=getLead(opp.leadId);
  openModal(`
    <div class="modal-hdr">
      <div class="modal-title">📋 Opportunity Assignment</div>
      <div class="modal-close" onclick="closeModal()">✕</div>
    </div>
    <div class="modal-body">
      <div class="fsection-t">Opportunity Details</div>
      ${fieldRow('Lead ID',opp.leadId)}
      ${fieldRow('Opportunity ID',opp.id)}
      ${fieldRow('Opportunity Name',opp.oppName)}
      ${fieldRow('Business Vertical',opp.vertical)}
      ${fieldRow('Lead Source',lead?.source||'—')}
      ${fieldRow('Phone',opp.phone)}
      ${fieldRow('Email',opp.email)}
      ${fieldRow('Address',opp.officeAddr)}
      ${fieldRow('Estimated Deal Value',fmtCurrency(opp.value))}
      ${fieldRow('Close Date',formatDate(opp.closeDate))}
      ${fieldRow('Probability',opp.probability+'%')}
      ${fieldRow('Notes',opp.notes||'—')}

      <div class="fsection-t">Assign Opportunity</div>
      <div class="frow"><label class="flbl">Action</label>
        <select class="fselect" id="oppassign-action">
          <option>Assign</option><option>Reassign</option><option>Escalate</option>
        </select>
      </div>
      <div class="frow"><label class="flbl">Assignee Name <span class="req">*</span></label>
        <select class="fselect" id="oppassign-name">
          <option value="">Select Salesperson</option>
          ${REPS.filter(r=>r.role!=='Support Agent').map(r=>`<option>${r.name}</option>`).join('')}
        </select>
      </div>
      <div class="frow"><label class="flbl">Assign Date</label><input class="finput" type="date" id="oppassign-date" value="${new Date().toISOString().slice(0,10)}"></div>
      <div class="frow"><label class="flbl">Assign Notes</label><textarea class="ftextarea" id="oppassign-notes" placeholder="Enter notes..."></textarea></div>
      <div style="font-size:10.5px;color:var(--mu)">Assigned By: <b style="color:var(--tx)">Sasikumar</b> &nbsp;|&nbsp; Assigned Date: <b style="color:var(--tx)">${new Date().toLocaleDateString('en-GB')}</b></div>
    </div>
    <div class="modal-foot">
      <button class="btn btn-g" onclick="closeModal()">Cancel</button>
      <button class="btn btn-p" onclick="confirmOppAssign('${oppId}')">Assign</button>
    </div>
  `,'wide');
}

function confirmOppAssign(oppId){
  const name=document.getElementById('oppassign-name').value;
  if(!name){toast('⚠️ Please select an assignee','error');return;}
  const opp=getOpp(oppId);
  if(opp.status==='New')opp.status='Assigned';
  opp.activityCount++;
  closeModal();
  // Show success banner like slide 12
  const wrap=document.createElement('div');
  wrap.style.cssText='position:fixed;top:70px;left:50%;transform:translateX(-50%);z-index:2000;background:#065f46;color:#fff;padding:12px 28px;border-radius:9px;font-size:13px;font-weight:600;box-shadow:0 6px 20px rgba(0,0,0,.25);display:flex;align-items:center;gap:8px;animation:toastIn .25s cubic-bezier(.16,1,.3,1)';
  wrap.innerHTML='✅ Assigned Successfully!';
  document.body.appendChild(wrap);
  setTimeout(()=>{wrap.style.animation='toastOut .3s ease forwards';setTimeout(()=>wrap.remove(),300);},2000);
  toast('Opportunity '+oppId+' assigned to '+name);
  if(document.getElementById('view-opportunities')?.classList.contains('active'))renderOppsTable();
}

/* ═══ ACTIVITY LOG MODAL ═══ */
function openActivityLogModal(type,id){
  const item=type==='opp'?getOpp(id):getLead(id);
  openModal(`
    <div class="modal-hdr"><div class="modal-title">📋 Activity Log — ${id}</div><div class="modal-close" onclick="closeModal()">✕</div></div>
    <div class="modal-body">
      <div class="tl">
        <div class="tl-item"><div class="tl-left"><div class="tl-icon" style="background:#e0e7ff">📞</div><div class="tl-line"></div></div><div class="tl-body"><div class="tl-title">Discovery call<span class="tl-time">2 days ago</span></div><div class="tl-sub">Discussed requirements with stakeholders</div></div></div>
        <div class="tl-item"><div class="tl-left"><div class="tl-icon" style="background:#fef3c7">📧</div><div class="tl-line"></div></div><div class="tl-body"><div class="tl-title">Proposal sent<span class="tl-time">5 days ago</span></div><div class="tl-sub">Initial proposal document shared</div></div></div>
        <div class="tl-item"><div class="tl-left"><div class="tl-icon" style="background:#d1fae5">✅</div></div><div class="tl-body"><div class="tl-title">Opportunity created<span class="tl-time">1 week ago</span></div><div class="tl-sub">Converted from qualified lead</div></div></div>
      </div>
    </div>
    <div class="modal-foot"><button class="btn btn-g" onclick="closeModal()">Close</button></div>
  `);
}

/* ═══ OPPORTUNITY DETAIL VIEW ═══ */
function openOppDetail(oppId){
  STATE.selectedOpp=oppId;
  show('opp-detail',null);
  renderOppDetail();
}

function renderOppDetail(){
  const opp=getOpp(STATE.selectedOpp);
  if(!opp){show('opportunities',null);return;}
  const el=document.getElementById('view-opp-detail');
  const lead=getLead(opp.leadId);
  const quote=QUOTES.find(q=>q.oppId===opp.id);

  el.innerHTML=`
  <div class="crumb"><a onclick="show('opportunities',null)">Opportunities</a> <span>›</span> <span>${opp.id}</span></div>
  <div class="card" style="margin-bottom:14px">
    <div class="card-b" style="display:flex;align-items:center;gap:14px;flex-wrap:wrap">
      <div class="avatar" style="width:46px;height:46px;font-size:15px;background:${avatarColor(opp.accountName)}">${initials(opp.accountName)}</div>
      <div style="flex:1;min-width:200px">
        <div style="font-size:16px;font-weight:800">${opp.oppName}</div>
        <div style="font-size:11px;color:var(--mu)">${opp.accountName} · ${opp.vertical}</div>
      </div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
        <span class="pill ${OPP_STATUS_COLOR[opp.status]}" style="font-size:11px;padding:5px 12px">${opp.status}</span>
        <button class="btn btn-bl btn-sm" onclick="openOppAssignModal('${opp.id}')">👤 Assign</button>
        <button class="btn btn-p btn-sm" onclick="openCreateOppModal('${opp.id}')">✏️ Edit</button>
      </div>
    </div>
  </div>

  <div class="g23">
    <div class="card">
      <div class="card-h"><div class="card-t">📇 Opportunity Details</div></div>
      <div class="card-b">
        ${fieldRow('Opportunity ID',opp.id)}
        ${fieldRow('Lead',`<a style="color:var(--bl);cursor:pointer" onclick="openLeadDetail('${opp.leadId}')">${opp.leadId}</a>`)}
        ${fieldRow('Phone',opp.phone)}
        ${fieldRow('Email',opp.email)}
        ${fieldRow('Office Address',opp.officeAddr)}
        ${fieldRow('Delivery Address',opp.deliveryAddr)}
        ${fieldRow('Est. Deal Value',fmtCurrency(opp.value))}
        ${fieldRow('Close Date',formatDate(opp.closeDate))}
        ${fieldRow('Probability',`<div class="inl-prog"><div class="inl-bar"><div class="inl-fill" style="width:${opp.probability}%;background:var(--bl)"></div></div>${opp.probability}%</div>`)}
        ${fieldRow('Notes',opp.notes||'—')}
      </div>
    </div>
    <div class="card">
      <div class="card-h"><div class="card-t">🎯 Quick Actions</div></div>
      <div class="card-b" style="display:flex;flex-direction:column;gap:8px">
        <button class="btn btn-g" style="justify-content:flex-start" onclick="${quote?`show('quotations',null);setTimeout(()=>showQuoteVersions('${quote.id}'),100)`:`openCreateQuoteModal('${opp.id}')`}">${quote?'📄 View Quotation '+quote.id:'📄 Create Quotation'}</button>
        <button class="btn btn-g" style="justify-content:flex-start" onclick="updateOppProbability('${opp.id}')">📊 Update Probability</button>
        <button class="btn btn-g" style="justify-content:flex-start" onclick="setOppStatus('${opp.id}','Closed - Won')">🏆 Mark Closed-Won</button>
        <button class="btn btn-g" style="justify-content:flex-start;color:var(--re)" onclick="setOppStatus('${opp.id}','Closed - Lost')">❌ Mark Closed-Lost</button>
      </div>
    </div>
  </div>`;
}

function updateOppProbability(oppId){
  const opp=getOpp(oppId);
  const newVal=prompt('Update probability % (0-100):',opp.probability);
  if(newVal!==null&&!isNaN(newVal)){
    opp.probability=Math.max(0,Math.min(100,parseInt(newVal)));
    toast('✅ Probability updated to '+opp.probability+'%');
    renderOppDetail();
  }
}

function setOppStatus(oppId,status){
  const opp=getOpp(oppId);
  opp.status=status;
  if(status==='Closed - Won')opp.probability=100;
  if(status==='Closed - Lost')opp.probability=0;
  toast(status==='Closed - Won'?'🏆 Opportunity marked as Won!':'Opportunity marked as Lost','error'.includes(status)?'':'');
  renderOppDetail();
  if(document.getElementById('view-opportunities')?.classList.contains('active'))renderOppsTable();
}
