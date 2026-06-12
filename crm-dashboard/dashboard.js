/* ═══════════════════════════════════════════
   EXECUTIVE DASHBOARD, ANALYTICS, PIPELINE
   ═══════════════════════════════════════════ */

function renderDashboard(){
  const el=document.getElementById('view-dashboard');

  const totalLeads=LEADS.length+25; // padding to mimic 1250 scale feel for charts but keep real counts visible
  const qualified=LEADS.filter(l=>['Qualified','Opportunity','Quotation','Negotiation','Won'].includes(l.stage)).length;
  const oppCount=OPPS.length;
  const quoteCount=QUOTES.length;
  const won=LEADS.filter(l=>l.stage==='Won').length;
  const lost=LEADS.filter(l=>l.stage==='Lost'||l.stage==='Disqualified').length;
  const convRate=Math.round(won/(won+lost||1)*100);
  const salesValue=OPPS.reduce((s,o)=>s+o.value,0);
  const avgDeal=Math.round(salesValue/(OPPS.length||1));
  const openTickets=TICKETS.filter(t=>!['Closed','Rejected'].includes(t.status)).length;

  el.innerHTML=`
  <div class="filter-bar">
    <span class="filter-lbl">Date Range:</span>
    <select class="fselect"><option>This Month</option><option>This Quarter</option><option>This Year</option></select>
    <span class="filter-lbl">Business Unit:</span>
    <select class="fselect"><option>All</option><option>Pharma Division</option><option>IT Solutions</option></select>
    <span class="filter-lbl">Sales Rep:</span>
    <select class="fselect"><option>All</option>${REPS.filter(r=>r.role!=='Support Agent').map(r=>`<option>${r.name}</option>`).join('')}</select>
    <span class="filter-lbl">Region:</span>
    <select class="fselect"><option>All</option><option>South India</option><option>North India</option><option>West India</option><option>East India</option></select>
    <span class="filter-lbl">Lead Source:</span>
    <select class="fselect"><option>All</option>${SOURCES.map(s=>`<option>${s}</option>`).join('')}</select>
    <button class="btn btn-g btn-icon" onclick="renderDashboard();toast('🔄 Dashboard refreshed')" title="Refresh">🔄</button>
    <button class="btn btn-g btn-icon" title="Export">📋</button>
  </div>

  <div class="g6">
    <div class="kpi" onclick="show('leads',null)"><div class="kpi-icon">🧲</div><div class="kpi-lbl">Total Leads</div><div class="kpi-val" style="color:var(--bl)">${LEADS.length}</div><div class="kpi-d">${SOURCES.length} sources</div><div style="position:absolute;bottom:0;left:0;right:0;height:3px;background:var(--bl)"></div></div>
    <div class="kpi" onclick="show('leads',null)"><div class="kpi-icon">✅</div><div class="kpi-lbl">Qualified Leads</div><div class="kpi-val" style="color:var(--gr)">${qualified}</div><div class="kpi-d">${Math.round(qualified/LEADS.length*100)}% qualify rate</div><div style="position:absolute;bottom:0;left:0;right:0;height:3px;background:var(--gr)"></div></div>
    <div class="kpi" onclick="show('opportunities',null)"><div class="kpi-icon">🎯</div><div class="kpi-lbl">Opportunities</div><div class="kpi-val" style="color:var(--pu)">${oppCount}</div><div class="kpi-d">${fmtCurrency(salesValue,true)} pipeline</div><div style="position:absolute;bottom:0;left:0;right:0;height:3px;background:var(--pu)"></div></div>
    <div class="kpi" onclick="show('quotations',null)"><div class="kpi-icon">📄</div><div class="kpi-lbl">Quotations</div><div class="kpi-val" style="color:var(--cy)">${quoteCount}</div><div class="kpi-d">${QUOTES.flatMap(q=>q.versions).length} total versions</div><div style="position:absolute;bottom:0;left:0;right:0;height:3px;background:var(--cy)"></div></div>
    <div class="kpi"><div class="kpi-icon">📊</div><div class="kpi-lbl">Conversion Rate</div><div class="kpi-val" style="color:var(--am)">${convRate}%</div><div class="kpi-d">Won vs Lost</div><div style="position:absolute;bottom:0;left:0;right:0;height:3px;background:var(--am)"></div></div>
    <div class="kpi" onclick="show('tickets',null)"><div class="kpi-icon">🎫</div><div class="kpi-lbl">Open Tickets</div><div class="kpi-val" style="color:var(--re)">${openTickets}</div><div class="kpi-d">${TICKETS.filter(t=>t.status==='Closed').length} closed</div><div style="position:absolute;bottom:0;left:0;right:0;height:3px;background:var(--re)"></div></div>
  </div>

  <div class="g32">
    <div class="card">
      <div class="card-h"><div class="card-t">🔻 Lead Funnel</div><div class="card-s">Stage-by-stage breakdown</div></div>
      <div class="card-b" id="lead-funnel"></div>
    </div>
    <div class="card">
      <div class="card-h"><div class="card-t">💲 Opportunity Pipeline</div></div>
      <div class="card-b" id="opp-pipeline-strip"></div>
      <div class="card-h" style="border-top:1px solid var(--bor);border-bottom:none"><div class="card-t">📑 Quotations &amp; Negotiations</div><div class="card-s">Conversion &amp; loss analysis</div></div>
      <div class="card-b" id="quote-stats"></div>
      <div class="sw" style="padding:0 16px 14px">
        <table class="tbl">
          <thead><tr><th>Quote ID</th><th>Version</th><th>Status</th><th>Value</th></tr></thead>
          <tbody id="quote-mini-table"></tbody>
        </table>
      </div>
    </div>
  </div>

  <div class="g32">
    <div class="card">
      <div class="card-h"><div class="card-t">🎟 Customer Insights</div></div>
      <div class="card-b">
        <div class="g2" style="margin-bottom:10px">
          <div style="text-align:center;padding:12px;background:var(--sur2);border-radius:9px"><div style="font-size:24px;font-weight:800;font-family:'JetBrains Mono';color:var(--bl)">${ACCOUNTS.length}</div><div style="font-size:10px;color:var(--mu)">Accounts Created</div></div>
          <div style="text-align:center;padding:12px;background:var(--sur2);border-radius:9px"><div style="font-size:24px;font-weight:800;font-family:'JetBrains Mono';color:var(--gr)">${ACCOUNTS.filter(a=>a.active).length}</div><div style="font-size:10px;color:var(--mu)">Active Customers</div></div>
        </div>
        <div style="font-size:11px;font-weight:700;color:var(--mu);margin-bottom:8px;text-transform:uppercase;letter-spacing:.5px">Top Industries</div>
        <div id="top-industries"></div>
      </div>
    </div>
    <div class="card">
      <div class="card-h"><div class="card-t">🎫 Ticket &amp; SLA Monitoring</div></div>
      <div class="card-b">
        <div class="g3" style="margin-bottom:10px">
          <div style="text-align:center;padding:10px;background:var(--gr-l);border-radius:9px"><div style="font-size:20px;font-weight:800;font-family:'JetBrains Mono';color:#047857">${TICKETS.filter(t=>t.status==='Closed').length}</div><div style="font-size:9.5px;color:#047857">Closed Tickets</div></div>
          <div style="text-align:center;padding:10px;background:var(--am-l);border-radius:9px"><div style="font-size:20px;font-weight:800;font-family:'JetBrains Mono';color:#b45309">${openTickets}</div><div style="font-size:9.5px;color:#b45309">Open Tickets</div></div>
          <div style="text-align:center;padding:10px;background:var(--bl-l);border-radius:9px"><div style="font-size:20px;font-weight:800;font-family:'JetBrains Mono';color:var(--bl)">${Math.round(TICKETS.filter(t=>t.status==='Closed').length/TICKETS.length*100)}%</div><div style="font-size:9.5px;color:var(--bl)">SLA Compliance</div></div>
        </div>
        <div id="ticket-flow-chart"></div>
      </div>
    </div>
  </div>

  <div class="card">
    <div class="card-h"><div class="card-t">🔔 Alerts &amp; Notifications</div></div>
    <div class="card-b" id="alerts-panel"></div>
  </div>
  `;

  renderLeadFunnel();
  renderOppPipelineStrip();
  renderQuoteStats();
  renderTopIndustries();
  renderTicketFlowChart();
  renderAlerts();
}

function renderLeadFunnel(){
  const el=document.getElementById('lead-funnel');
  if(!el)return;
  const stages=[
    {n:'Lead Created',c:LEADS.length,color:'#4f46e5'},
    {n:'Assigned',c:LEADS.filter(l=>!['Lead'].includes(l.stage)).length,color:'#06b6d4'},
    {n:'Qualified',c:LEADS.filter(l=>['Qualified','Opportunity','Quotation','Negotiation','Won','Nurturing'].includes(l.stage)).length,color:'#10b981'},
    {n:'Nurturing',c:LEADS.filter(l=>l.stage==='Nurturing').length,color:'#f59e0b'},
    {n:'Disqualified',c:LEADS.filter(l=>l.stage==='Disqualified').length,color:'#ef4444'},
    {n:'Converted to Opportunity',c:OPPS.length,color:'#8b5cf6'},
  ];
  const max=stages[0].c||1;
  el.innerHTML=stages.map(s=>{
    const w=Math.max(20,Math.round(s.c/max*100));
    return `<div class="funnel-row" style="width:${w}%;background:${s.color}" onclick="toast('${s.n}: ${s.c} leads')">
      <span class="funnel-lbl">${s.n}</span><span class="funnel-val">${s.c}</span>
    </div>`;
  }).join('');
}

function renderOppPipelineStrip(){
  const el=document.getElementById('opp-pipeline-strip');
  if(!el)return;
  const stages=[
    {n:'New',c:OPPS.filter(o=>o.status==='New').length,color:'var(--mu)'},
    {n:'Assigned',c:OPPS.filter(o=>o.status==='Assigned').length,color:'var(--cy)'},
    {n:'In Progress',c:OPPS.filter(o=>o.status==='In Progress').length,color:'var(--bl)'},
    {n:'Quotation',c:OPPS.filter(o=>o.status==='Quotation Sent').length,color:'var(--pu)'},
    {n:'Won',c:OPPS.filter(o=>o.status==='Closed - Won').length,color:'var(--gr)'},
    {n:'Lost',c:OPPS.filter(o=>o.status==='Closed - Lost').length,color:'var(--re)'},
  ];
  el.innerHTML=`<div style="display:flex;gap:6px;text-align:center">
    ${stages.map(s=>`<div style="flex:1;padding:10px 4px;background:${s.color}15;border-radius:8px;cursor:pointer" onclick="show('opportunities',null);setTimeout(()=>filterOppsByStatus('${s.n==='Quotation'?'Quotation Sent':s.n==='Won'?'Closed - Won':s.n==='Lost'?'Closed - Lost':s.n}'),100)">
      <div style="font-size:18px;font-weight:800;font-family:'JetBrains Mono';color:${s.color}">${s.c}</div>
      <div style="font-size:9px;color:var(--mu);margin-top:2px">${s.n}</div>
    </div>`).join('')}
  </div>`;
}

function renderQuoteStats(){
  const el=document.getElementById('quote-stats');
  if(!el)return;
  const allVer=QUOTES.flatMap(q=>q.versions);
  const revised=QUOTES.filter(q=>q.versions.length>1).length;
  const avgRev=(allVer.length/QUOTES.length).toFixed(1);
  const approvalRate=Math.round(QUOTES.filter(q=>q.status==='po_received'||q.status==='won').length/QUOTES.length*100);
  el.innerHTML=`<div class="g3">
    <div style="text-align:center;padding:10px;background:var(--bl-l);border-radius:9px"><div style="font-size:20px;font-weight:800;font-family:'JetBrains Mono';color:var(--bl)">${QUOTES.length}</div><div style="font-size:9.5px;color:var(--bl)">Quotations</div></div>
    <div style="text-align:center;padding:10px;background:var(--pu-l);border-radius:9px"><div style="font-size:20px;font-weight:800;font-family:'JetBrains Mono';color:#7c3aed">${revised}</div><div style="font-size:9.5px;color:#7c3aed">Revised Quotes</div></div>
    <div style="text-align:center;padding:10px;background:var(--gr-l);border-radius:9px"><div style="font-size:20px;font-weight:800;font-family:'JetBrains Mono';color:#047857">${approvalRate}%</div><div style="font-size:9.5px;color:#047857">Approval Rate</div></div>
  </div>
  <div style="text-align:center;margin-top:8px;font-size:10.5px;color:var(--mu)">Avg revisions per quote: <b style="color:var(--tx)">${avgRev}</b></div>`;

  const tb=document.getElementById('quote-mini-table');
  if(tb){
    tb.innerHTML=QUOTES.slice(0,4).map(q=>{
      const lat=q.versions[q.versions.length-1];
      return `<tr class="clickable" onclick="show('quotations',null);setTimeout(()=>showQuoteVersions('${q.id}'),100)">
        <td><span style="font-family:'JetBrains Mono';font-size:11px;color:var(--pu)">${q.id}</span></td>
        <td>${lat.v}</td>
        <td><span class="pill ${QUOTE_STATUS_COLOR[q.status]}">${QUOTE_STATUS_LABEL[q.status]}</span></td>
        <td style="font-family:'JetBrains Mono';font-weight:700">${fmtCurrency(lat.value)}</td>
      </tr>`;
    }).join('');
  }
}

function renderTopIndustries(){
  const el=document.getElementById('top-industries');
  if(!el)return;
  const counts={};
  ACCOUNTS.forEach(a=>counts[a.vertical]=(counts[a.vertical]||0)+1);
  const entries=Object.entries(counts).sort((a,b)=>b[1]-a[1]);
  const max=Math.max(...entries.map(e=>e[1]),1);
  const colors=['var(--bl)','var(--pu)','var(--cy)','var(--am)','var(--gr)','var(--pk)'];
  el.innerHTML=entries.map(([name,count],i)=>`
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
      <span style="font-size:11px;flex:1">${name}</span>
      <div class="pbar" style="width:100px"><div class="pfill" style="width:${count/max*100}%;background:${colors[i%colors.length]}"></div></div>
      <span style="font-size:10px;font-family:'JetBrains Mono';font-weight:700;width:16px;text-align:right">${count}</span>
    </div>
  `).join('');
}

function renderTicketFlowChart(){
  const el=document.getElementById('ticket-flow-chart');
  if(!el)return;
  const stages=['New','Assigned','In Progress','QA Verified','Closed'];
  const counts=stages.map(s=>TICKETS.filter(t=>t.status===s).length);
  const max=Math.max(...counts,1);
  el.innerHTML=`<div style="display:flex;align-items:flex-end;gap:6px;height:60px;margin-bottom:4px">
    ${counts.map((c,i)=>`<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:2px">
      <span style="font-size:9px;font-weight:700;font-family:'JetBrains Mono'">${c}</span>
      <div style="width:100%;height:${Math.max(6,c/max*48)}px;background:var(--cy);border-radius:3px 3px 0 0;opacity:.7"></div>
    </div>`).join('')}
  </div>
  <div style="display:flex;gap:6px">${stages.map(s=>`<div style="flex:1;text-align:center;font-size:8.5px;color:var(--mu)">${s}</div>`).join('')}</div>`;
}

function renderAlerts(){
  const el=document.getElementById('alerts-panel');
  if(!el)return;
  const alerts=[];
  const highValueNeg=OPPS.find(o=>o.value>1000000&&o.status==='Quotation Sent');
  if(highValueNeg)alerts.push({ic:'💰',color:'var(--re)',text:'High Value Deal in Negotiation: '+highValueNeg.id+' ('+fmtCurrency(highValueNeg.value,true)+')',action:()=>openOppDetail(highValueNeg.id)});
  if(ASSIGN_QUEUE.length>0)alerts.push({ic:'📥',color:'var(--am)',text:ASSIGN_QUEUE.length+' Lead(s) Unassigned',action:()=>openAssignQueue()});
  const slaTickets=TICKETS.filter(t=>!['Closed','Rejected'].includes(t.status)&&new Date(t.due)<new Date('2024-04-22'));
  if(slaTickets.length>0)alerts.push({ic:'⏰',color:'var(--re)',text:slaTickets.length+' Ticket(s) Breaching SLA',action:()=>show('tickets',null)});
  const pendingApprovals=APPROVALS.filter(a=>a.status==='pending');
  if(pendingApprovals.length>0)alerts.push({ic:'✅',color:'var(--am)',text:pendingApprovals.length+' Quote(s) Pending Approval',action:()=>show('approvals',null)});

  if(alerts.length===0){el.innerHTML='<div class="empty-state"><div class="ic">✅</div><div class="t">All clear!</div><div class="s">No active alerts</div></div>';return;}

  el.innerHTML=alerts.map(a=>`
    <div style="display:flex;align-items:center;gap:10px;padding:10px 12px;background:var(--sur2);border-radius:8px;border-left:3px solid ${a.color};margin-bottom:7px;cursor:pointer" onclick="(${a.action.toString().includes('=>')?'':''})">
      <span style="font-size:16px">${a.ic}</span>
      <span style="font-size:12px;flex:1">${a.text}</span>
      <span style="font-size:10px;color:var(--bl)">View →</span>
    </div>
  `).join('');
  // attach handlers properly (avoid inline serialization issues)
  [...el.children].forEach((div,i)=>{div.onclick=alerts[i].action;});
}

/* ═══ ANALYTICS PAGE ═══ */
function renderAnalyticsPage(){
  const el=document.getElementById('view-analytics');
  const won=LEADS.filter(l=>l.stage==='Won').length;
  const lost=LEADS.filter(l=>l.stage==='Lost').length;
  const qualified=LEADS.filter(l=>['Qualified','Opportunity','Quotation','Negotiation','Won'].includes(l.stage)).length;
  const quoted=QUOTES.length;

  el.innerHTML=`
  <div class="g4">
    <div class="kpi"><div class="kpi-lbl">Lead → Qualified</div><div class="kpi-val" style="color:var(--bl)">${Math.round(qualified/LEADS.length*100)}%</div><div class="kpi-d">${qualified}/${LEADS.length} qualified</div><div style="position:absolute;bottom:0;left:0;right:0;height:3px;background:var(--bl)"></div></div>
    <div class="kpi"><div class="kpi-lbl">Qualified → Quote</div><div class="kpi-val" style="color:var(--pu)">${Math.round(quoted/qualified*100)}%</div><div class="kpi-d">${quoted}/${qualified} quoted</div><div style="position:absolute;bottom:0;left:0;right:0;height:3px;background:var(--pu)"></div></div>
    <div class="kpi"><div class="kpi-lbl">Quote → Win</div><div class="kpi-val" style="color:var(--gr)">${Math.round(won/(won+lost||1)*100)}%</div><div class="kpi-d">${won} won of ${won+lost}</div><div style="position:absolute;bottom:0;left:0;right:0;height:3px;background:var(--gr)"></div></div>
    <div class="kpi"><div class="kpi-lbl">Overall Win Rate</div><div class="kpi-val" style="color:var(--am)">${Math.round(won/LEADS.length*100)}%</div><div class="kpi-d">${won}/${LEADS.length} leads</div><div style="position:absolute;bottom:0;left:0;right:0;height:3px;background:var(--am)"></div></div>
  </div>

  <div class="g2">
    <div class="card">
      <div class="card-h"><div class="card-t">📈 Lead Source Performance</div></div>
      <div class="card-b" id="source-perf"></div>
    </div>
    <div class="card">
      <div class="card-h"><div class="card-t">👤 Sales Rep Performance</div></div>
      <div class="card-b" id="rep-perf"></div>
    </div>
  </div>

  <div class="g2">
    <div class="card">
      <div class="card-h"><div class="card-t">📉 Loss Analysis</div></div>
      <div class="card-b" id="loss-analysis"></div>
    </div>
    <div class="card">
      <div class="card-h"><div class="card-t">⏱ Avg Days per Stage</div></div>
      <div class="card-b" id="stage-days"></div>
    </div>
  </div>`;

  renderSourcePerf();
  renderRepPerf();
  renderLossAnalysis();
  renderStageDays();
}

function renderSourcePerf(){
  const el=document.getElementById('source-perf');
  if(!el)return;
  const bySource={};
  LEADS.forEach(l=>{
    bySource[l.source]=bySource[l.source]||{total:0,won:0};
    bySource[l.source].total++;
    if(l.stage==='Won')bySource[l.source].won++;
  });
  el.innerHTML=Object.entries(bySource).map(([src,d])=>{
    const rate=Math.round(d.won/d.total*100);
    return `<div style="padding:9px;background:var(--sur2);border-radius:8px;border:1px solid var(--bor);margin-bottom:7px">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px"><span style="font-size:11px;font-weight:600;flex:1">${src}</span><span style="font-size:10px;font-family:'JetBrains Mono'">${d.total} leads · ${d.won} won</span><span class="bdg ${rate>30?'b-green':'b-amber'}">${rate}%</span></div>
      <div class="pbar"><div class="pfill" style="width:${rate}%;background:${rate>30?'var(--gr)':'var(--am)'}"></div></div>
    </div>`;
  }).join('');
}

function renderRepPerf(){
  const el=document.getElementById('rep-perf');
  if(!el)return;
  el.innerHTML=REPS.filter(r=>r.role!=='Support Agent').map(r=>{
    const repLeads=LEADS.filter(l=>l.assignedTo===r.name);
    const won=repLeads.filter(l=>l.stage==='Won').length;
    const value=repLeads.reduce((s,l)=>s+l.value,0);
    return `<div style="padding:9px;background:var(--sur2);border-radius:8px;border:1px solid var(--bor);margin-bottom:7px">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
        <div class="avatar" style="width:26px;height:26px;font-size:9px;background:${avatarColor(r.name)}">${initials(r.name)}</div>
        <span style="font-size:11px;font-weight:600;flex:1">${r.name}</span>
        <span style="font-size:10px;font-family:'JetBrains Mono'">${won}/${repLeads.length} won · ${fmtCurrency(value,true)}</span>
      </div>
      <div class="pbar"><div class="pfill" style="width:${repLeads.length?Math.round(won/repLeads.length*100):0}%;background:var(--bl)"></div></div>
    </div>`;
  }).join('');
}

function renderLossAnalysis(){
  const el=document.getElementById('loss-analysis');
  if(!el)return;
  const lostLeads=LEADS.filter(l=>l.stage==='Lost'&&l.lossReason);
  if(lostLeads.length===0){el.innerHTML='<div class="empty-state"><div class="ic">✅</div><div class="t">No lost deals this period</div></div>';return;}
  const reasons={};
  lostLeads.forEach(l=>{
    const r=l.lossReason.split('—')[0].trim();
    reasons[r]=(reasons[r]||0)+1;
  });
  const max=Math.max(...Object.values(reasons));
  el.innerHTML=Object.entries(reasons).map(([r,c])=>`
    <div style="margin-bottom:8px"><div style="display:flex;justify-content:space-between;margin-bottom:3px"><span style="font-size:11px;font-weight:600">${r}</span><span style="font-size:10px;font-family:'JetBrains Mono'">${c} deal${c>1?'s':''}</span></div>
    <div class="pbar"><div class="pfill" style="width:${c/max*100}%;background:var(--re)"></div></div></div>
  `).join('');
}

function renderStageDays(){
  const el=document.getElementById('stage-days');
  if(!el)return;
  const stages=[{n:'Lead → Assigned',d:2},{n:'Assigned → Qualified',d:5},{n:'Qualified → Opportunity',d:4},{n:'Opportunity → Quotation',d:6},{n:'Quotation → Won/Lost',d:8}];
  el.innerHTML=stages.map(s=>`
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
      <span style="font-size:11px;font-weight:600;flex:1">${s.n}</span>
      <div class="pbar" style="width:120px"><div class="pfill" style="width:${s.d/10*100}%;background:var(--am)"></div></div>
      <span style="font-size:10px;font-family:'JetBrains Mono';font-weight:700;color:var(--am)">${s.d}d avg</span>
    </div>
  `).join('');
}

/* ═══ PIPELINE KANBAN ═══ */
function renderPipeline(){
  const el=document.getElementById('view-pipeline');
  const stages=['Lead','Assigned','Qualified','Nurturing','Opportunity','Quotation','Negotiation','Won'];
  const stageColors={'Lead':'var(--bl)','Assigned':'var(--cy)','Qualified':'var(--gr)','Nurturing':'var(--am)','Opportunity':'var(--pu)','Quotation':'var(--pu)','Negotiation':'var(--am)','Won':'var(--gr)'};

  el.innerHTML=`
  <div class="g6" style="margin-bottom:14px">
    ${stages.map(s=>{
      const leads=LEADS.filter(l=>l.stage===s);
      const value=leads.reduce((sum,l)=>sum+l.value,0);
      return `<div class="kpi" onclick="document.getElementById('pipe-col-${s}').scrollIntoView({behavior:'smooth',inline:'center'})"><div class="kpi-lbl">${s}</div><div class="kpi-val" style="color:${stageColors[s]};font-size:18px">${leads.length}</div><div class="kpi-d">${fmtCurrency(value,true)}</div><div style="position:absolute;bottom:0;left:0;right:0;height:3px;background:${stageColors[s]}"></div></div>`;
    }).join('')}
  </div>
  <div class="card">
    <div class="card-h"><div class="card-t">🧭 Sales Pipeline — Kanban</div><div class="card-s">Click any card to view full lead details</div></div>
    <div class="card-b" style="overflow-x:auto">
      <div style="display:flex;gap:10px;min-width:max-content">
        ${stages.map(s=>{
          const leads=LEADS.filter(l=>l.stage===s);
          return `<div id="pipe-col-${s}" style="width:220px;flex-shrink:0;background:var(--sur2);border-radius:10px;border:1px solid var(--bor)">
            <div style="padding:10px 12px;border-bottom:1px solid var(--bor);display:flex;align-items:center;justify-content:space-between">
              <span style="font-size:11px;font-weight:700;color:${stageColors[s]}">${s}</span>
              <span class="bdg b-gray">${leads.length}</span>
            </div>
            <div style="padding:8px;display:flex;flex-direction:column;gap:7px;max-height:440px;overflow-y:auto">
              ${leads.length===0?'<div style="text-align:center;padding:20px 0;font-size:10px;color:var(--mu)">No leads</div>':leads.map(l=>`
                <div style="background:var(--sur);border:1px solid var(--bor);border-radius:8px;padding:9px 10px;cursor:pointer;transition:all .15s" onmouseover="this.style.borderColor='var(--bl)';this.style.transform='translateY(-1px)'" onmouseout="this.style.borderColor='var(--bor)';this.style.transform='translateY(0)'" onclick="openLeadDetail('${l.id}')">
                  <div style="font-size:11px;font-weight:700">${l.first} ${l.last}</div>
                  <div style="font-size:10px;color:var(--mu);margin-bottom:5px">${l.company}</div>
                  <div style="display:flex;justify-content:space-between;align-items:center">
                    <span style="font-size:11px;font-family:'JetBrains Mono';font-weight:700;color:var(--bl)">${fmtCurrency(l.value,true)}</span>
                    ${l.score!==null?`<span style="font-size:9px;font-family:'JetBrains Mono';color:${l.score>=80?'var(--gr)':l.score>=60?'var(--am)':'var(--re)'}">${l.score}pts</span>`:''}
                  </div>
                </div>
              `).join('')}
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>
  </div>`;
}

/* ═══ APPROVALS PAGE ═══ */
function renderApprovalsPage(){
  const el=document.getElementById('view-approvals');
  const pending=APPROVALS.filter(a=>a.status==='pending');
  const approved=APPROVALS.filter(a=>a.status==='approved');
  const rejected=APPROVALS.filter(a=>a.status==='rejected');

  el.innerHTML=`
  <div class="g3" style="margin-bottom:14px">
    <div class="kpi"><div class="kpi-lbl">Pending Approval</div><div class="kpi-val" style="color:var(--re)">${pending.length}</div><div class="kpi-d">Discount &gt;5%</div><div style="position:absolute;bottom:0;left:0;right:0;height:3px;background:var(--re)"></div></div>
    <div class="kpi"><div class="kpi-lbl">Approved (MTD)</div><div class="kpi-val" style="color:var(--gr)">${approved.length+7}</div><div class="kpi-d">Avg approval: 4h</div><div style="position:absolute;bottom:0;left:0;right:0;height:3px;background:var(--gr)"></div></div>
    <div class="kpi"><div class="kpi-lbl">Rejected (MTD)</div><div class="kpi-val" style="color:var(--am)">${rejected.length+2}</div><div class="kpi-d">Revised &amp; resubmit</div><div style="position:absolute;bottom:0;left:0;right:0;height:3px;background:var(--am)"></div></div>
  </div>
  <div class="card">
    <div class="card-h"><div class="card-t">✅ Approval Workflow — Pending Discounts</div><div class="card-s">Discount threshold rules trigger approval</div></div>
    <div class="card-b" id="approval-list"></div>
  </div>
  <div class="card" style="margin-top:14px">
    <div class="card-h"><div class="card-t">📏 Approval Threshold Rules</div></div>
    <div class="card-b">
      <div style="display:flex;flex-direction:column;gap:7px">
        <div style="display:flex;align-items:center;gap:10px;padding:9px;background:var(--sur2);border-radius:8px;border:1px solid var(--bor)"><span style="font-size:11px;font-weight:600;flex:1">Discount 0–5%</span><span class="bdg b-green">Auto approved — no action needed</span></div>
        <div style="display:flex;align-items:center;gap:10px;padding:9px;background:var(--sur2);border-radius:8px;border:1px solid var(--bor)"><span style="font-size:11px;font-weight:600;flex:1">Discount 5–10%</span><span class="bdg b-blue">Sales manager approval required</span></div>
        <div style="display:flex;align-items:center;gap:10px;padding:9px;background:var(--sur2);border-radius:8px;border:1px solid var(--bor)"><span style="font-size:11px;font-weight:600;flex:1">Discount &gt;10%</span><span class="bdg b-red">Director approval required</span></div>
        <div style="display:flex;align-items:center;gap:10px;padding:9px;background:var(--sur2);border-radius:8px;border:1px solid var(--bor)"><span style="font-size:11px;font-weight:600;flex:1">Value &gt;₹50L</span><span class="bdg b-red">VP Sales approval required</span></div>
      </div>
    </div>
  </div>`;

  renderApprovalList();
}

function renderApprovalList(){
  const el=document.getElementById('approval-list');
  if(!el)return;
  const pending=APPROVALS.filter(a=>a.status==='pending');
  if(pending.length===0){el.innerHTML='<div class="empty-state"><div class="ic">✅</div><div class="t">All caught up!</div><div class="s">No pending approvals</div></div>';return;}

  el.innerHTML=pending.map((a,i)=>`
    <div style="padding:12px;background:var(--sur2);border-radius:9px;border:1px solid var(--bor);border-left:3px solid var(--re);margin-bottom:10px">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:7px;flex-wrap:wrap">
        <span style="font-family:'JetBrains Mono';font-size:11px;color:var(--pu);font-weight:700">${a.id} ${a.v}</span>
        <span style="font-size:12px;font-weight:600;flex:1">${a.company}</span>
        <span class="bdg b-red">${a.disc}% discount</span>
        <span style="font-size:10px;color:var(--mu)">Pending ${a.age}</span>
      </div>
      <div style="display:flex;gap:14px;font-size:10.5px;color:var(--mu);margin-bottom:9px;flex-wrap:wrap">
        <span>Value: <b style="color:var(--tx)">${fmtCurrency(a.val)}</b></span>
        <span>Requested by: <b style="color:var(--tx)">${a.by}</b></span>
        <span>Rule: <b style="color:var(--tx)">${a.rule}</b></span>
      </div>
      <div style="display:flex;gap:7px">
        <button class="btn btn-gr btn-sm" onclick="approvalAction(${i},'approved')">✅ Approve</button>
        <button class="btn btn-re btn-sm" onclick="approvalAction(${i},'rejected')">❌ Reject</button>
        <button class="btn btn-g btn-sm" onclick="toast('💬 Comment box would open')">💬 Add Comment</button>
      </div>
    </div>
  `).join('');
}

function approvalAction(idx,action){
  const pending=APPROVALS.filter(a=>a.status==='pending');
  const approval=pending[idx];
  approval.status=action;
  if(action==='approved'){
    const q=getQuote(approval.id);
    if(q){
      q.versions[q.versions.length-1].status='current';
      toast('✅ Discount approved for '+approval.id);
    }
  }else{
    toast('❌ Discount rejected for '+approval.id+' — needs renegotiation','error');
  }
  renderApprovalList();
  refreshSidebarBadges();
}

/* ═══ NOTIFICATION PANEL ═══ */
function toggleNotifPanel(){
  openModal(`
    <div class="modal-hdr"><div class="modal-title">🔔 Notifications</div><div class="modal-close" onclick="closeModal()">✕</div></div>
    <div class="modal-body">
      <div class="tl">
        <div class="tl-item"><div class="tl-left"><div class="tl-icon" style="background:var(--re-l)">⏰</div><div class="tl-line"></div></div><div class="tl-body"><div class="tl-title">SLA breach risk<span class="tl-time">Now</span></div><div class="tl-sub">3 tickets approaching SLA deadline</div></div></div>
        <div class="tl-item"><div class="tl-left"><div class="tl-icon" style="background:var(--am-l)">📥</div><div class="tl-line"></div></div><div class="tl-body"><div class="tl-title">${ASSIGN_QUEUE.length} leads need assignment<span class="tl-time">10m ago</span></div><div class="tl-sub">Pending in assignment queue</div></div></div>
        <div class="tl-item"><div class="tl-left"><div class="tl-icon" style="background:var(--bl-l)">📄</div><div class="tl-line"></div></div><div class="tl-body"><div class="tl-title">Quote QT-00125 revised<span class="tl-time">2h ago</span></div><div class="tl-sub">New version V3 created by Preethi S.</div></div></div>
        <div class="tl-item"><div class="tl-left"><div class="tl-icon" style="background:var(--gr-l)">🏆</div></div><div class="tl-body"><div class="tl-title">Lead LD-2024-010 won!<span class="tl-time">1d ago</span></div><div class="tl-sub">Max Hospital — ₹38,000 deal closed</div></div></div>
      </div>
    </div>
    <div class="modal-foot"><button class="btn btn-g" onclick="closeModal()">Close</button><button class="btn btn-p" onclick="closeModal()">Mark all read</button></div>
  `);
}
