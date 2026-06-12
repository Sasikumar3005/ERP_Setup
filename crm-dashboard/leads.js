/* ═══════════════════════════════════════════
   LEAD MANAGEMENT MODULE
   ═══════════════════════════════════════════ */

function renderLeadsPage(){
  const el=document.getElementById('view-leads');
  const toBeAssigned=ASSIGN_QUEUE.length;
  const stageCounts={};
  STAGE_FLOW.forEach(s=>stageCounts[s]=LEADS.filter(l=>l.stage===s).length);

  el.innerHTML=`
  <div class="g3" style="margin-bottom:14px">
    <div class="card" style="border-left:3px solid var(--re)">
      <div class="card-b" style="display:flex;align-items:center;justify-content:space-between">
        <div>
          <div style="font-size:11px;font-weight:700;color:var(--re);text-transform:uppercase;letter-spacing:.5px;margin-bottom:4px">📥 To Be Assigned</div>
          <div style="font-size:30px;font-weight:800;font-family:'JetBrains Mono'">${toBeAssigned}</div>
          <div style="font-size:10.5px;color:var(--mu)">Pending leads · Visible to assigning users only</div>
        </div>
        <button class="btn btn-re btn-sm" onclick="openAssignQueue()">View &amp; Assign →</button>
      </div>
    </div>
    <div class="card">
      <div class="card-b">
        <div style="font-size:11px;font-weight:700;color:var(--mu);text-transform:uppercase;letter-spacing:.5px;margin-bottom:8px">📊 Lead Status Progress</div>
        <div style="display:flex;gap:6px;align-items:flex-end;height:48px">
          ${STAGE_FLOW.map(s=>{
            const c=stageCounts[s]||0;
            const max=Math.max(...Object.values(stageCounts),1);
            const h=Math.max(8,Math.round(c/max*40));
            return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:2px">
              <span style="font-size:9px;font-weight:700;font-family:'JetBrains Mono'">${c}</span>
              <div style="width:100%;height:${h}px;background:${c?'var(--bl)':'var(--bor)'};border-radius:3px 3px 0 0;opacity:${c?0.75:0.3}"></div>
            </div>`;
          }).join('')}
        </div>
        <div style="display:flex;gap:6px;margin-top:5px">
          ${STAGE_FLOW.map(s=>`<div style="flex:1;text-align:center;font-size:8px;color:var(--mu)">${s.slice(0,4)}</div>`).join('')}
        </div>
      </div>
    </div>
    <div class="card">
      <div class="card-b">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
          <div style="font-size:11px;font-weight:700;color:var(--mu);text-transform:uppercase;letter-spacing:.5px">🕐 Last Activity Log</div>
          <a style="font-size:10px;color:var(--bl);cursor:pointer" onclick="show('analytics',null)">View All →</a>
        </div>
        <div style="font-size:12px;font-weight:600">📞 Call · John Smith</div>
        <div style="font-size:10.5px;color:var(--mu);margin:2px 0 6px">24 Apr 2024, 02:30 PM</div>
        <span class="bdg b-green">✓ Completed</span>
      </div>
    </div>
  </div>

  <div class="filter-bar">
    <span class="filter-lbl">Filters:</span>
    <select class="fselect" id="f-status" onchange="applyLeadFilters()">
      <option value="">All Statuses</option>
      ${STAGE_FLOW.map(s=>`<option value="${s}">${s}</option>`).join('')}
    </select>
    <select class="fselect" id="f-workflow" onchange="applyLeadFilters()">
      <option value="">All Workflows</option>
      <option>Open</option><option>Approved</option><option>Rejected</option><option>In Progress</option>
    </select>
    <select class="fselect" id="f-source" onchange="applyLeadFilters()">
      <option value="">All Sources</option>
      ${SOURCES.map(s=>`<option>${s}</option>`).join('')}
    </select>
    <select class="fselect" id="f-value" onchange="applyLeadFilters()">
      <option value="">All Values</option>
      <option value="0-25000">Under ₹25K</option>
      <option value="25000-50000">₹25K - ₹50K</option>
      <option value="50000-999999999">Above ₹50K</option>
    </select>
    <button class="btn btn-g btn-sm" onclick="document.querySelectorAll('.filter-bar select').forEach(s=>s.value='');applyLeadFilters()">Clear</button>
    <button class="btn btn-p btn-sm" onclick="applyLeadFilters()">🔍 Apply Filters</button>
    <div style="margin-left:auto;display:flex;gap:8px">
      <button class="btn btn-bl btn-sm" onclick="exportLeads()">📤 Export</button>
      <button class="btn btn-p btn-sm" onclick="openCreateLeadModal()">+ Create Lead</button>
    </div>
  </div>

  <div class="card">
    <div class="card-h">
      <div>
        <div class="card-t">📋 Lead List <span style="color:var(--mu);font-weight:500">(${LEADS.length} Total)</span></div>
        <div class="card-s">Click any row to view full details, assign, and track activity</div>
      </div>
    </div>
    <div class="sw">
      <table class="tbl">
        <thead><tr>
          <th>Lead ID</th><th>Full Name</th><th>Company</th><th>Est. Deal Value</th><th>Lead Source</th>
          <th>Expected Close</th><th>Lead Status</th><th>Workflow</th><th>Qualification</th><th>Actions</th>
        </tr></thead>
        <tbody id="leads-tbody"></tbody>
      </table>
    </div>
  </div>`;

  renderLeadsTable();
}

function renderLeadsTable(){
  const tb=document.getElementById('leads-tbody');
  if(!tb)return;
  const fStatus=document.getElementById('f-status')?.value||'';
  const fWorkflow=document.getElementById('f-workflow')?.value||'';
  const fSource=document.getElementById('f-source')?.value||'';
  const fValue=document.getElementById('f-value')?.value||'';

  let leads=LEADS.filter(l=>{
    if(fStatus&&l.stage!==fStatus)return false;
    if(fWorkflow&&l.workflow!==fWorkflow)return false;
    if(fSource&&l.source!==fSource)return false;
    if(fValue){
      const [min,max]=fValue.split('-').map(Number);
      if(l.value<min||l.value>=max)return false;
    }
    return true;
  });

  if(leads.length===0){
    tb.innerHTML=`<tr><td colspan="10"><div class="empty-state"><div class="ic">🔍</div><div class="t">No leads found</div><div class="s">Try adjusting your filters</div></div></td></tr>`;
    return;
  }

  tb.innerHTML=leads.map(l=>{
    let qual='';
    if(l.score===null){
      qual='<span style="font-size:10px;color:var(--mu)">Not Scored</span>';
    } else {
      const color=l.score>=80?'var(--gr)':l.score>=60?'var(--am)':'var(--re)';
      const label=l.score>=80?(l.stage==='Lost'?'Below Threshold':'High Quality'):l.score>=60?'In Review':'Below Threshold';
      qual=`<div style="display:flex;align-items:center;gap:5px">
        <span class="stars">${'★'.repeat(Math.round(l.score/20))}</span>
        <div><div style="font-size:11px;font-weight:700;font-family:'JetBrains Mono';color:${color}">${l.score}/100</div>
        <div style="font-size:9px;color:${color}">${label}</div></div>
      </div>`;
    }
    return `<tr class="clickable" onclick="openLeadDetail('${l.id}')">
      <td><span style="font-family:'JetBrains Mono';font-size:11px;color:var(--bl);font-weight:600">${l.id}</span></td>
      <td>
        <div style="font-weight:600">${l.first} ${l.last}</div>
        <div style="font-size:10px;color:var(--mu)">${l.email}</div>
      </td>
      <td>${l.company}</td>
      <td style="font-family:'JetBrains Mono';font-weight:700">${fmtCurrency(l.value)}</td>
      <td><span class="bdg b-blue">${l.source}</span></td>
      <td style="font-size:11px">${formatDate(l.closeDate)}</td>
      <td><span class="pill ${STAGE_COLOR[l.stage]||'p-gray'}">${l.stage}</span></td>
      <td><span class="bdg ${l.workflow==='Approved'?'b-green':l.workflow==='Rejected'?'b-red':l.workflow==='In Progress'?'b-amber':'b-gray'}">${l.workflow}</span></td>
      <td>${qual}</td>
      <td onclick="event.stopPropagation()">
        <div style="position:relative;display:inline-block">
          <button class="btn btn-g btn-xs" onclick="toggleActionMenu(this,'${l.id}')">Actions ▾</button>
        </div>
      </td>
    </tr>`;
  }).join('');
}

function applyLeadFilters(){renderLeadsTable();}

function formatDate(d){
  const date=new Date(d);
  return date.toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'});
}

function exportLeads(){
  toast('📤 Exporting '+LEADS.length+' leads to CSV...','success');
}

/* ═══ ACTION DROPDOWN MENU ═══ */
function toggleActionMenu(btn,leadId){
  document.querySelectorAll('.action-dropdown').forEach(d=>d.remove());
  const menu=document.createElement('div');
  menu.className='action-dropdown';
  menu.style.cssText='position:absolute;top:28px;right:0;background:var(--sur);border:1px solid var(--bor);border-radius:8px;box-shadow:var(--shadow-lg);z-index:100;min-width:160px;overflow:hidden;';
  const lead=getLead(leadId);
  const items=[
    {ic:'👁',lbl:'View Details',fn:`openLeadDetail('${leadId}')`},
    {ic:'🔄',lbl:'Initiate Workflow',fn:`initiateWorkflow('${leadId}')`},
    {ic:'👤',lbl:'Initiate Assigning',fn:`openAssignModal('${leadId}')`},
    {ic:'✏️',lbl:'Edit',fn:`openCreateLeadModal('${leadId}')`},
    {ic:'🗑️',lbl:'Delete',fn:`deleteLead('${leadId}')`,danger:true},
  ];
  menu.innerHTML=items.map(i=>`<div style="padding:8px 12px;font-size:11px;cursor:pointer;display:flex;align-items:center;gap:8px;${i.danger?'color:var(--re)':''}" onmouseover="this.style.background='var(--sur2)'" onmouseout="this.style.background='transparent'" onclick="closeActionMenu();${i.fn}">
    <span>${i.ic}</span>${i.lbl}</div>`).join('');
  btn.parentElement.appendChild(menu);
  setTimeout(()=>document.addEventListener('click',closeActionMenu,{once:true}),0);
}
function closeActionMenu(){document.querySelectorAll('.action-dropdown').forEach(d=>d.remove());}
function deleteLead(id){
  if(confirm('Delete lead '+id+'? This cannot be undone.')){
    LEADS=LEADS.filter(l=>l.id!==id);
    renderLeadsTable();
    toast('🗑️ Lead '+id+' deleted','error');
  }
}
function initiateWorkflow(id){
  const lead=getLead(id);
  toast('🔄 Workflow initiated for '+id+' — moved to Qualification stage');
  if(lead.stage==='Assigned')lead.stage='Qualified';
  renderLeadsTable();
}

/* ═══ CREATE / EDIT LEAD MODAL ═══ */
function openCreateLeadModal(editId=null){
  const lead=editId?getLead(editId):null;
  const isEdit=!!lead;
  openModal(`
    <div class="modal-hdr">
      <div>
        <div class="modal-title">${isEdit?'✏️ Edit Lead':'➕ Create New Lead'}</div>
        <div class="modal-sub">${isEdit?lead.id:'Lead Information'}</div>
      </div>
      <div class="modal-close" onclick="closeModal()">✕</div>
    </div>
    <div class="modal-body">
      <div class="fgrid2">
        <div class="frow"><label class="flbl">First Name <span class="req">*</span></label><input class="finput" id="lf-first" value="${lead?.first||''}" placeholder="Enter first name"></div>
        <div class="frow"><label class="flbl">Last Name <span class="req">*</span></label><input class="finput" id="lf-last" value="${lead?.last||''}" placeholder="Enter last name"></div>
      </div>
      <div class="fgrid2">
        <div class="frow"><label class="flbl">Primary Email <span class="req">*</span></label><input class="finput" id="lf-email" value="${lead?.email||''}" placeholder="primary@mail.com"></div>
        <div class="frow"><label class="flbl">Secondary Email</label><input class="finput" id="lf-email2" placeholder="secondary@mail.com"></div>
      </div>
      <div class="fgrid2">
        <div class="frow"><label class="flbl">Primary Phone <span class="req">*</span></label><input class="finput" id="lf-phone" value="${lead?.phone||''}" placeholder="(555) 123-4567"></div>
        <div class="frow"><label class="flbl">Secondary Phone</label><input class="finput" id="lf-phone2" placeholder="(555) 987-6543"></div>
      </div>
      <div class="fgrid2">
        <div class="frow"><label class="flbl">Company Name <span class="req">*</span></label><input class="finput" id="lf-company" value="${lead?.company||''}" placeholder="Enter company name"></div>
        <div class="frow"><label class="flbl">Lead Source <span class="req">*</span></label>
          <select class="fselect" id="lf-source">
            <option value="">Select source</option>
            ${SOURCES.map(s=>`<option ${lead?.source===s?'selected':''}>${s}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="fgrid2">
        <div class="frow"><label class="flbl">Estimated Deal Value <span class="req">*</span></label><input class="finput" id="lf-value" type="number" value="${lead?.value||''}" placeholder="50000"></div>
        <div class="frow"><label class="flbl">Expected Close Date <span class="req">*</span></label><input class="finput" id="lf-close" type="date" value="${lead?.closeDate||''}"></div>
      </div>
      <div class="frow"><label class="flbl">Notes</label><textarea class="ftextarea" id="lf-notes" placeholder="Enter notes...">${lead?.notes||''}</textarea></div>
      <div class="finfo-box">ℹ️ Status: <b>${lead?.stage||'Lead'}</b> &nbsp;|&nbsp; Workflow: <b>${lead?.workflow||'Open'}</b></div>
    </div>
    <div class="modal-foot">
      <button class="btn btn-g" onclick="closeModal()">Cancel</button>
      <button class="btn btn-p" onclick="saveLead('${editId||''}')">💾 Save</button>
    </div>
  `,'wide');
}

function saveLead(editId){
  const first=document.getElementById('lf-first').value.trim();
  const last=document.getElementById('lf-last').value.trim();
  const email=document.getElementById('lf-email').value.trim();
  const phone=document.getElementById('lf-phone').value.trim();
  const company=document.getElementById('lf-company').value.trim();
  const source=document.getElementById('lf-source').value;
  const value=parseFloat(document.getElementById('lf-value').value)||0;
  const closeDate=document.getElementById('lf-close').value;
  const notes=document.getElementById('lf-notes').value.trim();

  if(!first||!last||!email||!phone||!company||!source||!value||!closeDate){
    toast('⚠️ Please fill all required fields','error');
    return;
  }

  if(editId){
    const lead=getLead(editId);
    Object.assign(lead,{first,last,email,phone,company,source,value,closeDate,notes});
    toast('✅ Lead '+editId+' updated successfully');
  }else{
    const newId='LD-2024-'+String(LEADS.length+1).padStart(3,'0');
    LEADS.unshift({
      id:newId,first,last,email,phone,company,source,value,closeDate,notes,
      stage:'Lead',workflow:'Open',score:null,bant:null,
      createdBy:'Sales Team User',createdDate:new Date().toLocaleString('en-GB',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}),
      assignedTo:'Unassigned',
      activities:[{time:new Date().toLocaleString('en-GB',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}),type:'Note',title:'Lead Created',sub:'Manually created via dashboard',status:'Pending'}]
    });
    ASSIGN_QUEUE.push(newId);
    toast('✅ Lead '+newId+' created — added to assignment queue');
  }
  closeModal();
  if(document.getElementById('view-leads')?.classList.contains('active'))renderLeadsTable();
  if(document.getElementById('view-pipeline')?.classList.contains('active'))renderPipeline();
  refreshSidebarBadges();
}

/* ═══ TO-BE-ASSIGNED QUEUE ═══ */
function openAssignQueue(){
  if(ASSIGN_QUEUE.length===0){
    openModal(`<div class="modal-hdr"><div class="modal-title">📥 To Be Assigned</div><div class="modal-close" onclick="closeModal()">✕</div></div>
    <div class="modal-body"><div class="empty-state"><div class="ic">✅</div><div class="t">All caught up!</div><div class="s">No leads pending assignment</div></div></div>`);
    return;
  }
  const leadId=ASSIGN_QUEUE[0];
  openAssignModal(leadId,true);
}

function openAssignModal(leadId,fromQueue=false){
  const lead=getLead(leadId);
  if(!lead)return;
  const queuePos=ASSIGN_QUEUE.indexOf(leadId);
  const queueInfo=fromQueue?`<div class="modal-sub">Queue: ${queuePos+1} of ${ASSIGN_QUEUE.length} pending · Only for assigning users</div>`:'';

  openModal(`
    <div class="modal-hdr">
      <div>
        <div class="modal-title">👤 To Be Assigned</div>
        ${queueInfo||'<div class="modal-sub">Assign lead to a sales representative</div>'}
      </div>
      <div class="modal-close" onclick="closeModal()">✕</div>
    </div>
    <div class="modal-body">
      <div class="fgrid2">
        <div>
          <div class="fsection-t">Lead (View Only)</div>
          <div class="field-list">
            ${fieldRow('Lead ID',lead.id)}
            ${fieldRow('First Name',lead.first)}
            ${fieldRow('Last Name',lead.last)}
            ${fieldRow('Primary Email',lead.email)}
            ${fieldRow('Primary Phone',lead.phone)}
            ${fieldRow('Company Name',lead.company)}
            ${fieldRow('Lead Source',lead.source)}
            ${fieldRow('Estimated Deal Value',fmtCurrency(lead.value))}
            ${fieldRow('Expected Close',formatDate(lead.closeDate))}
            ${fieldRow('Notes',lead.notes||'—')}
            ${fieldRow('Created By',lead.createdBy)}
            ${fieldRow('Created Date',lead.createdDate)}
          </div>
        </div>
        <div>
          <div class="fsection-t">Assign</div>
          <div class="frow">
            <label class="flbl">Assignee Name <span class="req">*</span></label>
            <select class="fselect" id="as-assignee">
              <option value="">Select Salesperson</option>
              ${REPS.filter(r=>r.role!=='Support Agent').map(r=>`<option value="${r.name}">${r.name} — ${r.territory} (${r.workload} active)</option>`).join('')}
            </select>
          </div>
          <div class="frow">
            <label class="flbl">Assign Date <span class="req">*</span></label>
            <input class="finput" id="as-date" type="date" value="${new Date().toISOString().slice(0,10)}">
          </div>
          <div class="frow">
            <label class="flbl">Assign Notes <span class="req">*</span></label>
            <textarea class="ftextarea" id="as-notes" placeholder="Enter notes for assigning this lead..." maxlength="500" oninput="document.getElementById('as-charcount').textContent=this.value.length"></textarea>
            <div style="text-align:right;font-size:9px;color:var(--mu);margin-top:2px"><span id="as-charcount">0</span>/500</div>
          </div>
          <div class="finfo-box" style="margin-bottom:10px">
            <div>
              <b>📋 Assignment Guidelines</b><br>
              1. Review lead details before assigning<br>
              2. Add notes to provide context to the assignee<br>
              3. Use <b>Return</b> to send back for more information<br>
              4. Use <b>Reject</b> if the lead should not be pursued
            </div>
          </div>
          <div style="font-size:10.5px;color:var(--mu)">Assigned By: <b style="color:var(--tx)">Sasikumar (You)</b></div>
          <div style="font-size:10.5px;color:var(--mu)">Assigned Date: <b style="color:var(--tx)">${new Date().toLocaleString('en-GB',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})}</b></div>
        </div>
      </div>
      <div class="finfo-box" style="margin-top:12px">ℹ️ You are assigning this lead. The assigned salesperson will be able to view, update, and manage the lead activity log and qualification.</div>
    </div>
    <div class="modal-foot">
      <button class="btn btn-g" onclick="returnLead('${leadId}')">← Return</button>
      <button class="btn btn-re" onclick="rejectLead('${leadId}')">✕ Reject</button>
      <button class="btn btn-p" onclick="confirmAssign('${leadId}',${fromQueue})">👤 Assign</button>
    </div>
  `,'wide');
}

function fieldRow(label,value){
  return `<div class="field-row"><span class="field-lbl">${label}</span><span class="field-val">${value}</span></div>`;
}

function confirmAssign(leadId,fromQueue){
  const assignee=document.getElementById('as-assignee').value;
  const notes=document.getElementById('as-notes').value.trim();
  if(!assignee){toast('⚠️ Please select an assignee','error');return;}
  if(!notes){toast('⚠️ Please add assignment notes','error');return;}

  const lead=getLead(leadId);
  lead.assignedTo=assignee;
  lead.stage='Assigned';
  lead.workflow='Approved';
  lead.activities.unshift({time:new Date().toLocaleString('en-GB',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}),type:'Assignment',title:'Lead Assigned',sub:'Assigned to '+assignee+' — '+notes,status:'Completed'});

  ASSIGN_QUEUE=ASSIGN_QUEUE.filter(id=>id!==leadId);
  closeModal();
  toast('✅ Lead '+leadId+' assigned to '+assignee);

  if(fromQueue&&ASSIGN_QUEUE.length>0){
    setTimeout(()=>openAssignModal(ASSIGN_QUEUE[0],true),400);
  }
  refreshAllViews();
}

function returnLead(leadId){
  closeModal();
  toast('↩️ Lead '+leadId+' returned for more information');
}
function rejectLead(leadId){
  const lead=getLead(leadId);
  lead.stage='Disqualified';
  lead.workflow='Rejected';
  ASSIGN_QUEUE=ASSIGN_QUEUE.filter(id=>id!==leadId);
  closeModal();
  toast('🚫 Lead '+leadId+' rejected — moved to Disqualified','error');
  refreshAllViews();
}

/* ═══ LEAD DETAIL VIEW (full page with tabs) ═══ */
function openLeadDetail(leadId){
  STATE.selectedLead=leadId;
  show('lead-detail',null);
  renderLeadDetail();
}

function renderLeadDetail(){
  const lead=getLead(STATE.selectedLead);
  if(!lead){show('leads',null);return;}
  const el=document.getElementById('view-lead-detail');

  const stageIdx=STAGE_FLOW.indexOf(lead.stage);

  el.innerHTML=`
  <div class="crumb"><a onclick="show('leads',null)">Leads</a> <span>›</span> <span>${lead.id}</span></div>

  <div class="card" style="margin-bottom:14px">
    <div class="card-b" style="display:flex;align-items:center;gap:14px;flex-wrap:wrap">
      <div class="avatar" style="width:46px;height:46px;font-size:15px;background:${avatarColor(lead.first+lead.last)}">${initials(lead.first+' '+lead.last)}</div>
      <div style="flex:1;min-width:200px">
        <div style="font-size:16px;font-weight:800">${lead.first} ${lead.last}</div>
        <div style="font-size:11px;color:var(--mu)">${lead.company} · ${lead.email} · ${lead.phone}</div>
      </div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
        <span class="pill ${STAGE_COLOR[lead.stage]||'p-gray'}" style="font-size:11px;padding:5px 12px">${lead.stage}</span>
        ${lead.score!==null?`<span class="bdg b-${lead.score>=80?'green':lead.score>=60?'amber':'red'}" style="font-size:11px">⭐ ${lead.score}/100</span>`:''}
        <button class="btn btn-bl btn-sm" onclick="openAssignModal('${lead.id}')">👤 Reassign</button>
        <button class="btn btn-p btn-sm" onclick="openCreateLeadModal('${lead.id}')">✏️ Edit</button>
      </div>
    </div>
    <div style="padding:0 16px 14px">
      <div class="stepper">
        ${STAGE_FLOW.filter(s=>!['Lost','Disqualified'].includes(s)).map((s,i,arr)=>{
          const idx=STAGE_FLOW.indexOf(s);
          const cls=idx<stageIdx?'done':idx===stageIdx?'active':'';
          return `<div class="step-item">
            <div class="step-circle ${cls}">${idx<stageIdx?'✓':i+1}</div>
            <div class="step-lbl ${cls}">${s}</div>
            ${i<arr.length-1?`<div class="step-line ${idx<stageIdx?'done':''}"></div>`:''}
          </div>`;
        }).join('')}
        ${lead.stage==='Lost'?`<div class="step-item"><div class="step-line done" style="background:var(--re)"></div><div class="step-circle" style="background:var(--re);border-color:var(--re);color:#fff">✕</div><div class="step-lbl" style="color:var(--re);font-weight:700">Lost</div></div>`:''}
      </div>
    </div>
  </div>

  <div class="g23">
    <div class="card">
      <div class="card-h">
        <div class="card-t">📇 Lead Details</div>
        <div class="tab-row">
          <button class="ftab on" onclick="switchLeadTab('info',this)">Lead Info</button>
          <button class="ftab" onclick="switchLeadTab('qual',this)">Qualification</button>
        </div>
      </div>
      <div class="card-b" id="lead-tab-content"></div>
    </div>

    <div class="card">
      <div class="card-h">
        <div>
          <div class="card-t">📜 Activity Log</div>
          <div class="card-s">${lead.activities.length} activities</div>
        </div>
        <button class="btn btn-p btn-sm" onclick="openAddActivityModal('${lead.id}')">+ Add Activity</button>
      </div>
      <div class="card-b sw" style="max-height:420px">
        <div class="tl" id="activity-timeline"></div>
      </div>
    </div>
  </div>

  <div class="g3" style="margin-top:14px">
    <div class="card">
      <div class="card-h"><div class="card-t">🎯 Quick Actions</div></div>
      <div class="card-b" style="display:flex;flex-direction:column;gap:8px">
        <button class="btn btn-g" style="justify-content:flex-start" onclick="quickQualify('${lead.id}')">✅ Run BANT Qualification</button>
        <button class="btn btn-g" style="justify-content:flex-start" onclick="convertToAccount('${lead.id}')" ${lead.stage==='Lead'||lead.stage==='Lost'?'disabled':''}>🏢 Create Account</button>
        <button class="btn btn-g" style="justify-content:flex-start" onclick="createOpportunityFromLead('${lead.id}')" ${!getAccount2(lead)&&!['Opportunity','Quotation','Negotiation','Won'].includes(lead.stage)?'disabled':''}>🎯 Create Opportunity</button>
        <button class="btn btn-g" style="justify-content:flex-start" onclick="markLeadOutcome('${lead.id}','Won')" ${lead.stage==='Won'?'disabled':''}>🏆 Mark as Won</button>
        <button class="btn btn-g" style="justify-content:flex-start;color:var(--re)" onclick="markLeadOutcome('${lead.id}','Lost')" ${lead.stage==='Lost'?'disabled':''}>❌ Mark as Lost</button>
      </div>
    </div>
    <div class="card">
      <div class="card-h"><div class="card-t">👤 Assignment</div></div>
      <div class="card-b">
        ${fieldRow('Assigned To',lead.assignedTo)}
        ${fieldRow('Workflow Status',`<span class="bdg ${lead.workflow==='Approved'?'b-green':lead.workflow==='Rejected'?'b-red':'b-gray'}">${lead.workflow}</span>`)}
        ${fieldRow('Created By',lead.createdBy)}
        ${fieldRow('Created Date',lead.createdDate)}
        ${lead.lossReason?fieldRow('Loss Reason',lead.lossReason):''}
      </div>
    </div>
    <div class="card">
      <div class="card-h"><div class="card-t">🔗 Related Records</div></div>
      <div class="card-b" id="related-records"></div>
    </div>
  </div>
  `;

  switchLeadTab('info');
  renderActivityTimeline(lead);
  renderRelatedRecords(lead);
}

function getAccount2(lead){
  return ACCOUNTS.find(a=>a.linkedLead===lead.id);
}

function switchLeadTab(tab,btn){
  document.querySelectorAll('#view-lead-detail .ftab').forEach(b=>b.classList.remove('on'));
  if(btn)btn.classList.add('on');
  else document.querySelector('#view-lead-detail .ftab').classList.add('on');

  const lead=getLead(STATE.selectedLead);
  const content=document.getElementById('lead-tab-content');

  if(tab==='info'){
    content.innerHTML=`
      ${fieldRow('Lead ID',lead.id)}
      ${fieldRow('Full Name',lead.first+' '+lead.last)}
      ${fieldRow('Email',lead.email)}
      ${fieldRow('Phone',lead.phone)}
      ${fieldRow('Company',lead.company)}
      ${fieldRow('Lead Source',`<span class="bdg b-blue">${lead.source}</span>`)}
      ${fieldRow('Est. Deal Value',fmtCurrency(lead.value))}
      ${fieldRow('Expected Close',formatDate(lead.closeDate))}
      ${fieldRow('Notes',lead.notes||'—')}
    `;
  }else if(tab==='qual'){
    if(!lead.bant){
      content.innerHTML=`<div class="empty-state"><div class="ic">📊</div><div class="t">Not yet qualified</div><div class="s">Run BANT qualification to score this lead</div>
      <button class="btn btn-p" style="margin-top:12px" onclick="quickQualify('${lead.id}')">Run Qualification</button></div>`;
    }else{
      const total=lead.bant.budget+lead.bant.authority+lead.bant.need+lead.bant.timeline;
      content.innerHTML=`
        <div style="display:flex;align-items:center;gap:18px;margin-bottom:14px">
          <svg width="100" height="100" viewBox="0 0 100 100" style="transform:rotate(-90deg);flex-shrink:0">
            ${donutSegments(lead.bant)}
          </svg>
          <div style="flex:1">
            <div class="leg-item"><div class="leg-dot" style="background:var(--bl)"></div><span class="leg-txt">Budget</span><span class="leg-val">${lead.bant.budget}/30</span></div>
            <div class="leg-item"><div class="leg-dot" style="background:var(--re)"></div><span class="leg-txt">Authority</span><span class="leg-val">${lead.bant.authority}/25</span></div>
            <div class="leg-item"><div class="leg-dot" style="background:var(--gr)"></div><span class="leg-txt">Need</span><span class="leg-val">${lead.bant.need}/25</span></div>
            <div class="leg-item"><div class="leg-dot" style="background:var(--am)"></div><span class="leg-txt">Timeline</span><span class="leg-val">${lead.bant.timeline}/20</span></div>
          </div>
        </div>
        <div style="text-align:center;padding:10px;background:var(--sur2);border-radius:8px;margin-bottom:12px">
          <div style="font-size:24px;font-weight:800;font-family:'JetBrains Mono'">${total}/100</div>
          <div style="font-size:10px;color:var(--mu)">Total BANT Score</div>
        </div>
        <div style="display:flex;gap:6px;justify-content:center">
          <span class="bdg ${total>=80?'b-green':'b-gray'}">${total>=80?'✓ ':''}Qualified</span>
          <span class="bdg ${total<50?'b-red':'b-gray'}">${total<50?'✓ ':''}Disqualified</span>
          <span class="bdg ${total>=50&&total<80?'b-amber':'b-gray'}">${total>=50&&total<80?'✓ ':''}Nurturing</span>
        </div>
      `;
    }
  }
}

function donutSegments(bant){
  const total=bant.budget+bant.authority+bant.need+bant.timeline;
  const segs=[
    {val:bant.budget,max:30,color:'#4f46e5'},
    {val:bant.authority,max:25,color:'#ef4444'},
    {val:bant.need,max:25,color:'#10b981'},
    {val:bant.timeline,max:20,color:'#f59e0b'},
  ];
  const r=40,circ=2*Math.PI*r;
  let offset=0;
  return segs.map(s=>{
    const frac=s.val/total;
    const dash=frac*circ;
    const el=`<circle cx="50" cy="50" r="${r}" fill="none" stroke="${s.color}" stroke-width="14" stroke-dasharray="${dash} ${circ}" stroke-dashoffset="${-offset}"/>`;
    offset+=dash;
    return el;
  }).join('');
}

function renderActivityTimeline(lead){
  const tl=document.getElementById('activity-timeline');
  if(!tl)return;
  const icons={Call:'📞',Email:'✉️',Meeting:'📅',Note:'📝',Assignment:'👤'};
  const statusColor={Completed:'#d1fae5',Opened:'#e0e7ff',Scheduled:'#fef3c7',Pending:'#f1f5f9',Sent:'#e0e7ff'};
  tl.innerHTML=lead.activities.map((a,i)=>`
    <div class="tl-item">
      <div class="tl-left">
        <div class="tl-icon" style="background:${statusColor[a.status]||'#f1f5f9'}">${icons[a.type]||'📌'}</div>
        ${i<lead.activities.length-1?'<div class="tl-line"></div>':''}
      </div>
      <div class="tl-body">
        <div class="tl-title">${a.title}<span class="tl-time">${a.time}</span></div>
        <div class="tl-sub">${a.sub}</div>
        <span class="bdg ${a.status==='Completed'?'b-green':a.status==='Pending'?'b-gray':'b-blue'}" style="margin-top:4px;display:inline-block">${a.status}</span>
      </div>
    </div>
  `).join('');
}

function renderRelatedRecords(lead){
  const el=document.getElementById('related-records');
  if(!el)return;
  const opp=OPPS.find(o=>o.leadId===lead.id);
  const quote=opp?QUOTES.find(q=>q.oppId===opp.id):null;
  let html='';
  if(opp){
    html+=`<div style="padding:8px;background:var(--sur2);border-radius:7px;border:1px solid var(--bor);margin-bottom:7px;cursor:pointer" onclick="openOppDetail('${opp.id}')">
      <div style="font-size:10px;color:var(--mu);font-weight:700;text-transform:uppercase">Opportunity</div>
      <div style="font-size:12px;font-weight:600;color:var(--bl)">${opp.id}</div>
      <div style="font-size:10.5px;color:var(--mu)">${fmtCurrency(opp.value)} · ${opp.status}</div>
    </div>`;
  }
  if(quote){
    html+=`<div style="padding:8px;background:var(--sur2);border-radius:7px;border:1px solid var(--bor);margin-bottom:7px;cursor:pointer" onclick="show('quotations',null);setTimeout(()=>showQuoteVersions('${quote.id}'),100)">
      <div style="font-size:10px;color:var(--mu);font-weight:700;text-transform:uppercase">Quotation</div>
      <div style="font-size:12px;font-weight:600;color:var(--pu)">${quote.id} <span style="font-size:10px;color:var(--mu)">(${quote.versions.length} versions)</span></div>
      <div style="font-size:10.5px;color:var(--mu)">${fmtCurrency(quote.versions[quote.versions.length-1].value)}</div>
    </div>`;
  }
  if(!opp&&!quote){
    html='<div class="empty-state" style="padding:16px"><div class="ic" style="font-size:24px">🔗</div><div class="s">No related records yet</div></div>';
  }
  el.innerHTML=html;
}

/* ═══ ADD ACTIVITY MODAL ═══ */
function openAddActivityModal(leadId){
  openModal(`
    <div class="modal-hdr"><div class="modal-title">+ Add Activity</div><div class="modal-close" onclick="closeModal()">✕</div></div>
    <div class="modal-body">
      <div class="frow"><label class="flbl">Activity Type <span class="req">*</span></label>
        <select class="fselect" id="act-type">
          <option>Call</option><option>Email</option><option>Meeting</option><option>Note</option>
        </select>
      </div>
      <div class="frow"><label class="flbl">Status</label>
        <select class="fselect" id="act-status">
          <option>Completed</option><option>Scheduled</option><option>Pending</option><option>Sent</option><option>Opened</option>
        </select>
      </div>
      <div class="frow"><label class="flbl">Title <span class="req">*</span></label><input class="finput" id="act-title" placeholder="e.g. Follow-up Call"></div>
      <div class="frow"><label class="flbl">Notes</label><textarea class="ftextarea" id="act-notes" placeholder="Activity details..."></textarea></div>
      <div class="frow"><label class="flbl">Next Follow-up Date</label><input class="finput" type="date" id="act-followup"></div>
      <label style="display:flex;align-items:center;gap:7px;font-size:11px;cursor:pointer"><input type="checkbox" id="act-important"> Mark as Important</label>
    </div>
    <div class="modal-foot">
      <button class="btn btn-g" onclick="closeModal()">Cancel</button>
      <button class="btn btn-p" onclick="saveActivity('${leadId}')">+ Add Activity</button>
    </div>
  `);
}

function saveActivity(leadId){
  const type=document.getElementById('act-type').value;
  const status=document.getElementById('act-status').value;
  const title=document.getElementById('act-title').value.trim();
  const notes=document.getElementById('act-notes').value.trim();
  if(!title){toast('⚠️ Please enter a title','error');return;}

  const lead=getLead(leadId);
  lead.activities.unshift({
    time:new Date().toLocaleString('en-GB',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}),
    type,title,sub:notes||'No additional notes',status
  });
  closeModal();
  toast('✅ Activity added to '+leadId);
  renderActivityTimeline(lead);
}

/* ═══ QUALIFICATION ═══ */
function quickQualify(leadId){
  const lead=getLead(leadId);
  openModal(`
    <div class="modal-hdr">
      <div>
        <div class="modal-title">🎯 Lead Qualification — BANT</div>
        <div class="modal-sub">${lead.id} · ${lead.first} ${lead.last} · ${lead.email}</div>
      </div>
      <div class="modal-close" onclick="closeModal()">✕</div>
    </div>
    <div class="modal-body">
      <p style="font-size:11px;color:var(--mu);margin-bottom:14px">Score each criterion based on discovery call notes. Total ≥80 = Qualified, 50-79 = Nurturing, &lt;50 = Disqualified.</p>
      ${bantSlider('budget','💰 Budget Score',30,lead.bant?.budget||15)}
      ${bantSlider('authority','👔 Authority Score',25,lead.bant?.authority||12)}
      ${bantSlider('need','🎯 Need Score',25,lead.bant?.need||12)}
      ${bantSlider('timeline','⏱ Timeline Score',20,lead.bant?.timeline||10)}
      <div style="text-align:center;padding:12px;background:var(--sur2);border-radius:8px;margin-top:6px">
        <div style="font-size:26px;font-weight:800;font-family:'JetBrains Mono'" id="bant-total">--</div>
        <div style="font-size:10px;color:var(--mu)">Total BANT Score</div>
        <div id="bant-verdict" style="margin-top:6px"></div>
      </div>
      <div class="frow" style="margin-top:12px"><label class="flbl">Notes</label><textarea class="ftextarea" id="bant-notes" placeholder="Qualification notes...">${lead.notes||''}</textarea></div>
    </div>
    <div class="modal-foot">
      <button class="btn btn-g" onclick="closeModal()">Cancel</button>
      <button class="btn btn-p" onclick="saveQualification('${leadId}')">💾 Save &amp; Initiate Workflow</button>
    </div>
  `,'wide');
  updateBantTotal();
}

function bantSlider(key,label,max,val){
  return `<div class="frow">
    <label class="flbl">${label} <span style="float:right;font-family:'JetBrains Mono'"><span id="bant-${key}-val">${val}</span>/${max}</span></label>
    <input type="range" min="0" max="${max}" value="${val}" id="bant-${key}" style="width:100%;accent-color:var(--bl)" oninput="document.getElementById('bant-${key}-val').textContent=this.value;updateBantTotal()">
  </div>`;
}

function updateBantTotal(){
  const b=parseInt(document.getElementById('bant-budget')?.value||0);
  const a=parseInt(document.getElementById('bant-authority')?.value||0);
  const n=parseInt(document.getElementById('bant-need')?.value||0);
  const t=parseInt(document.getElementById('bant-timeline')?.value||0);
  const total=b+a+n+t;
  const totalEl=document.getElementById('bant-total');
  if(totalEl)totalEl.textContent=total+'/100';
  const verdict=document.getElementById('bant-verdict');
  if(verdict){
    if(total>=80)verdict.innerHTML='<span class="bdg b-green">✓ Qualified</span>';
    else if(total>=50)verdict.innerHTML='<span class="bdg b-amber">↻ Nurturing</span>';
    else verdict.innerHTML='<span class="bdg b-red">✕ Disqualified</span>';
  }
}

function saveQualification(leadId){
  const lead=getLead(leadId);
  const b=parseInt(document.getElementById('bant-budget').value);
  const a=parseInt(document.getElementById('bant-authority').value);
  const n=parseInt(document.getElementById('bant-need').value);
  const t=parseInt(document.getElementById('bant-timeline').value);
  const notes=document.getElementById('bant-notes').value.trim();
  const total=b+a+n+t;

  lead.bant={budget:b,authority:a,need:n,timeline:t};
  lead.score=total;
  lead.notes=notes;

  if(total>=80){lead.stage='Qualified';lead.workflow='Approved';}
  else if(total>=50){lead.stage='Nurturing';lead.workflow='In Progress';}
  else{lead.stage='Disqualified';lead.workflow='Rejected';}

  lead.activities.unshift({
    time:new Date().toLocaleString('en-GB',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}),
    type:'Note',title:'BANT Qualification Completed',sub:`Score: ${total}/100 — ${lead.stage}`,status:'Completed'
  });

  closeModal();
  toast(`✅ Lead scored ${total}/100 — moved to ${lead.stage}`);
  refreshAllViews();
}

/* ═══ LEAD ACTION HANDLERS ═══ */
function convertToAccount(leadId){
  const lead=getLead(leadId);
  const newId='CUST'+String(ACCOUNTS.length+1).padStart(3,'0');
  ACCOUNTS.push({
    id:newId,name:lead.company,type:'Customer',approval:'Approved',active:true,workflow:'Completed',
    vertical:VERTICALS[Math.floor(Math.random()*VERTICALS.length)],gst:'',email:lead.email,phone:lead.phone,
    address:'',bank:null,linkedLead:lead.id
  });
  if(lead.stage==='Qualified')lead.stage='Opportunity';
  lead.activities.unshift({time:new Date().toLocaleString('en-GB',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}),type:'Note',title:'Account Created',sub:'Customer account '+newId+' created and linked',status:'Completed'});
  toast('🏢 Account '+newId+' created from lead '+leadId);
  renderLeadDetail();
  refreshSidebarBadges();
}

function createOpportunityFromLead(leadId){
  const lead=getLead(leadId);
  openCreateOppModal(leadId);
}

function markLeadOutcome(leadId,outcome){
  const lead=getLead(leadId);
  if(outcome==='Lost'){
    openModal(`
      <div class="modal-hdr"><div class="modal-title">❌ Mark Lead as Lost</div><div class="modal-close" onclick="closeModal()">✕</div></div>
      <div class="modal-body">
        <div class="frow"><label class="flbl">Reason Code <span class="req">*</span></label>
          <select class="fselect" id="lost-reason">
            <option>Price too high</option><option>Competitor won</option><option>Budget cut</option><option>No response / went cold</option><option>Wrong ICP / not a fit</option>
          </select>
        </div>
        <div class="frow"><label class="flbl">Additional Notes</label><textarea class="ftextarea" id="lost-notes" placeholder="Optional details..."></textarea></div>
      </div>
      <div class="modal-foot">
        <button class="btn btn-g" onclick="closeModal()">Cancel</button>
        <button class="btn btn-re" onclick="confirmMarkLost('${leadId}')">Confirm — Mark Lost</button>
      </div>
    `);
  }else{
    lead.stage='Won';
    lead.workflow='Approved';
    lead.activities.unshift({time:new Date().toLocaleString('en-GB',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}),type:'Note',title:'Lead Won! 🎉',sub:'Opportunity marked as Won — ready for Sales Order',status:'Completed'});
    toast('🏆 Congratulations! Lead '+leadId+' marked as Won');
    renderLeadDetail();
    refreshAllViews();
  }
}

function confirmMarkLost(leadId){
  const reason=document.getElementById('lost-reason').value;
  const notes=document.getElementById('lost-notes').value.trim();
  const lead=getLead(leadId);
  lead.stage='Lost';
  lead.workflow='Rejected';
  lead.lossReason=reason+(notes?' — '+notes:'');
  lead.activities.unshift({time:new Date().toLocaleString('en-GB',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}),type:'Note',title:'Lead Lost',sub:'Reason: '+reason,status:'Completed'});
  closeModal();
  toast('Lead '+leadId+' marked as Lost','error');
  renderLeadDetail();
  refreshAllViews();
}

/* ═══ REFRESH HELPERS ═══ */
function refreshAllViews(){
  if(document.getElementById('view-leads')?.classList.contains('active'))renderLeadsTable();
  if(document.getElementById('view-pipeline')?.classList.contains('active'))renderPipeline();
  if(document.getElementById('view-dashboard')?.classList.contains('active'))renderDashboard();
  if(document.getElementById('view-lead-detail')?.classList.contains('active'))renderLeadDetail();
  refreshSidebarBadges();
}

function refreshSidebarBadges(){
  const elQueue=document.getElementById('badge-assign-queue');
  if(elQueue)elQueue.textContent=ASSIGN_QUEUE.length;
  const elApprovals=document.getElementById('badge-approvals');
  if(elApprovals)elApprovals.textContent=APPROVALS.filter(a=>a.status==='pending').length;
  const elTickets=document.getElementById('badge-tickets');
  if(elTickets)elTickets.textContent=TICKETS.filter(t=>!['Closed','Rejected'].includes(t.status)).length;
}
