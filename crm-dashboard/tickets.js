/* ═══════════════════════════════════════════
   TICKETS MODULE
   ═══════════════════════════════════════════ */

const TICKET_STATUS_TABS=['New','Assigned','In Progress','Rejected','Replacement','Rework','Closed'];
const TICKET_STATUS_COLOR={'New':'b-green','Assigned':'b-amber','In Progress':'b-blue','QA Verified':'b-purple','Closed':'b-gray','Rejected':'b-red','Replacement':'b-orange','Rework':'b-red'};

let ticketActiveTab='New';

function renderTicketsPage(){
  const el=document.getElementById('view-tickets');

  el.innerHTML=`
  <div class="card" style="margin-bottom:14px">
    <div class="card-h">
      <div>
        <div class="card-t">🎫 Support Tickets</div>
        <div class="card-s">Manage customer support tickets and resolutions</div>
      </div>
      <button class="btn btn-p btn-sm" onclick="openCreateTicketModal()">+ Create Ticket</button>
    </div>
    <div class="filter-bar">
      <span class="filter-lbl">Filters:</span>
      <select class="fselect" id="tf-customer" onchange="renderTicketsTable()"><option value="">Customer Name</option>${[...new Set(TICKETS.map(t=>t.custName))].map(c=>`<option>${c}</option>`).join('')}</select>
      <input class="finput" type="date" id="tf-date" onchange="renderTicketsTable()">
      <select class="fselect" id="tf-location" onchange="renderTicketsTable()"><option value="">Location</option><option>Chennai</option><option>Mumbai</option><option>Delhi</option><option>Bangalore</option></select>
      <select class="fselect" id="tf-mode" onchange="renderTicketsTable()"><option value="">Mode of Ticket</option><option>Email</option><option>Phone</option><option>Portal</option><option>Walk-in</option></select>
      <select class="fselect" id="tf-category" onchange="renderTicketsTable()"><option value="">Category</option>${[...new Set(TICKETS.map(t=>t.category))].map(c=>`<option>${c}</option>`).join('')}</select>
      <select class="fselect" id="tf-product" onchange="renderTicketsTable()"><option value="">Product</option>${PRODUCTS.slice(0,4).map(p=>`<option>${p.name}</option>`).join('')}</select>
      <select class="fselect" id="tf-priority" onchange="renderTicketsTable()"><option value="">Priority</option><option>High</option><option>Medium</option><option>Low</option></select>
      <button class="btn btn-p btn-sm" onclick="renderTicketsTable()">Apply Filter</button>
      <button class="btn btn-g btn-sm" onclick="document.querySelectorAll('#view-tickets .filter-bar select,#view-tickets .filter-bar input').forEach(s=>s.value='');renderTicketsTable()">Clear</button>
    </div>
  </div>

  <div class="g6" style="margin-bottom:14px">
    <div class="kpi" onclick="ticketTabFilter('')"><div class="kpi-lbl">Total Tickets</div><div class="kpi-val" style="color:var(--bl)">${TICKETS.length}</div><div style="position:absolute;bottom:0;left:0;right:0;height:3px;background:var(--bl)"></div></div>
    <div class="kpi" onclick="ticketTabFilter('Assigned')"><div class="kpi-lbl">Assigned</div><div class="kpi-val" style="color:var(--am)">${TICKETS.filter(t=>t.status==='Assigned').length}</div><div style="position:absolute;bottom:0;left:0;right:0;height:3px;background:var(--am)"></div></div>
    <div class="kpi" onclick="ticketTabFilter('In Progress')"><div class="kpi-lbl">Verified</div><div class="kpi-val" style="color:var(--gr)">${TICKETS.filter(t=>t.status==='In Progress'||t.status==='QA Verified').length}</div><div style="position:absolute;bottom:0;left:0;right:0;height:3px;background:var(--gr)"></div></div>
    <div class="kpi" onclick="ticketTabFilter('Closed')"><div class="kpi-lbl">Closed</div><div class="kpi-val" style="color:var(--mu)">${TICKETS.filter(t=>t.status==='Closed').length}</div><div style="position:absolute;bottom:0;left:0;right:0;height:3px;background:var(--mu)"></div></div>
    <div class="kpi" onclick="ticketTabFilter('QA Verified')"><div class="kpi-lbl">QA Verified</div><div class="kpi-val" style="color:var(--pu)">${TICKETS.filter(t=>t.status==='QA Verified').length}</div><div style="position:absolute;bottom:0;left:0;right:0;height:3px;background:var(--pu)"></div></div>
    <div class="kpi" onclick="ticketTabFilter('Rework')"><div class="kpi-lbl">Rework</div><div class="kpi-val" style="color:var(--re)">${TICKETS.filter(t=>t.status==='Rework').length}</div><div style="position:absolute;bottom:0;left:0;right:0;height:3px;background:var(--re)"></div></div>
  </div>

  <div class="card">
    <div class="card-h">
      <div class="card-t">📋 Tickets</div>
      <div class="tab-row" id="ticket-tabs"></div>
    </div>
    <div class="sw">
      <table class="tbl">
        <thead><tr><th>Ticket ID</th><th>Customer Name</th><th>Subject</th><th>Category</th><th>Priority</th><th>Assigned To</th><th>Status</th><th>Created</th><th>Due</th><th>Action</th></tr></thead>
        <tbody id="tickets-tbody"></tbody>
      </table>
    </div>
  </div>`;

  renderTicketTabs();
  renderTicketsTable();
}

function ticketTabFilter(status){
  if(status===''){ticketActiveTab='__ALL__';}
  else ticketActiveTab=status;
  renderTicketTabs();
  renderTicketsTable();
}

function renderTicketTabs(){
  const el=document.getElementById('ticket-tabs');
  if(!el)return;
  const counts={};
  TICKET_STATUS_TABS.forEach(s=>counts[s]=TICKETS.filter(t=>t.status===s).length);
  el.innerHTML=TICKET_STATUS_TABS.map(s=>`<button class="ftab ${ticketActiveTab===s?'on':''}" onclick="ticketActiveTab='${s}';renderTicketTabs();renderTicketsTable()">${s} (${counts[s]})</button>`).join('')+
    `<button class="ftab ${ticketActiveTab==='__ALL__'?'on':''}" onclick="ticketActiveTab='__ALL__';renderTicketTabs();renderTicketsTable()">All (${TICKETS.length})</button>`;
}

function renderTicketsTable(){
  const tb=document.getElementById('tickets-tbody');
  if(!tb)return;

  const fCustomer=document.getElementById('tf-customer')?.value||'';
  const fLocation=document.getElementById('tf-location')?.value||'';
  const fCategory=document.getElementById('tf-category')?.value||'';
  const fPriority=document.getElementById('tf-priority')?.value||'';

  let tickets=TICKETS.filter(t=>{
    if(ticketActiveTab!=='__ALL__'&&t.status!==ticketActiveTab)return false;
    if(fCustomer&&t.custName!==fCustomer)return false;
    if(fCategory&&t.category!==fCategory)return false;
    if(fPriority&&t.priority!==fPriority)return false;
    return true;
  });

  if(tickets.length===0){
    tb.innerHTML=`<tr><td colspan="10"><div class="empty-state"><div class="ic">🎫</div><div class="t">No tickets found</div><div class="s">Try a different filter or status tab</div></div></td></tr>`;
    return;
  }

  const prioColor={'High':'b-red','Medium':'b-amber','Low':'b-green'};

  tb.innerHTML=tickets.map(t=>`
    <tr class="clickable" onclick="openTicketDetail('${t.id}')">
      <td><span style="font-family:'JetBrains Mono';font-size:11px;font-weight:700;color:var(--bl)">${t.id}</span></td>
      <td style="font-weight:600">${t.custName}</td>
      <td>${t.subject}</td>
      <td><span class="bdg b-blue">${t.category}</span></td>
      <td><span class="bdg ${prioColor[t.priority]}">${t.priority}</span></td>
      <td><div style="display:flex;align-items:center;gap:6px"><div class="avatar" style="width:22px;height:22px;font-size:8px;background:${avatarColor(t.assignedTo)}">${initials(t.assignedTo)}</div>${t.assignedTo}</div></td>
      <td><span class="bdg ${TICKET_STATUS_COLOR[t.status]}">${t.status}</span></td>
      <td style="font-size:10.5px">${formatDate(t.created)}</td>
      <td style="font-size:10.5px">${formatDate(t.due)}</td>
      <td onclick="event.stopPropagation()">
        <div style="display:flex;gap:4px">
          <button class="btn btn-g btn-xs" onclick="openTicketDetail('${t.id}')">View</button>
          <button class="btn btn-bl btn-xs" onclick="advanceTicketStatus('${t.id}')">Advance →</button>
        </div>
      </td>
    </tr>
  `).join('');
}

function advanceTicketStatus(id){
  const t=getTicket(id);
  const flow=['New','Assigned','In Progress','QA Verified','Closed'];
  const idx=flow.indexOf(t.status);
  if(idx===-1||idx===flow.length-1){toast('Ticket already at final status','error');return;}
  t.status=flow[idx+1];
  toast('Ticket '+id+' moved to '+t.status);
  renderTicketTabs();
  renderTicketsTable();
  refreshSidebarBadges();
}

/* ═══ TICKET DETAIL ═══ */
function openTicketDetail(id){
  const t=getTicket(id);
  const prioColor={'High':'b-red','Medium':'b-amber','Low':'b-green'};
  openModal(`
    <div class="modal-hdr">
      <div>
        <div class="modal-title">🎫 ${t.id} — ${t.subject}</div>
        <div class="modal-sub">${t.custName} · ${t.category} · Order ref: ${t.orderRef}</div>
      </div>
      <div class="modal-close" onclick="closeModal()">✕</div>
    </div>
    <div class="modal-body">
      <div style="display:flex;gap:8px;margin-bottom:12px">
        <span class="bdg ${TICKET_STATUS_COLOR[t.status]}">${t.status}</span>
        <span class="bdg ${prioColor[t.priority]}">${t.priority} priority</span>
        <span class="bdg b-gray">${t.sla}</span>
      </div>
      ${fieldRow('Description',t.description)}
      ${fieldRow('Assigned To',t.assignedTo)}
      ${fieldRow('Created',formatDate(t.created))}
      ${fieldRow('Due Date',formatDate(t.due))}
      <div class="fsection-t">Update Status</div>
      <div class="frow">
        <select class="fselect" id="ticket-status-select">
          ${TICKET_STATUS_TABS.concat(['QA Verified']).map(s=>`<option ${t.status===s?'selected':''}>${s}</option>`).join('')}
        </select>
      </div>
      <div class="frow"><label class="flbl">Resolution Notes</label><textarea class="ftextarea" id="ticket-notes" placeholder="Add resolution notes..."></textarea></div>
    </div>
    <div class="modal-foot">
      <button class="btn btn-g" onclick="closeModal()">Close</button>
      <button class="btn btn-p" onclick="updateTicketStatus('${t.id}')">💾 Update</button>
    </div>
  `,'wide');
}

function updateTicketStatus(id){
  const t=getTicket(id);
  const newStatus=document.getElementById('ticket-status-select').value;
  t.status=newStatus;
  closeModal();
  toast('✅ Ticket '+id+' updated to '+newStatus);
  renderTicketTabs();
  renderTicketsTable();
  refreshSidebarBadges();
}

/* ═══ CREATE SUPPORT TICKET (matches slide 17) ═══ */
let ticketLineItems=[];

function openCreateTicketModal(){
  ticketLineItems=[
    {productId:'AF00001',desc:'Product Promotion',uom:'PHJ',qty:50000,rate:16},
  ];

  openModal(`
    <div class="modal-hdr">
      <div>
        <div class="modal-title">🎫 Create Support Ticket</div>
        <div class="modal-sub">TCKT-${new Date().getFullYear()}${String(TICKETS.length+15).padStart(3,'0')}</div>
      </div>
      <div class="modal-close" onclick="closeModal()">✕</div>
    </div>
    <div class="modal-body">
      <div class="fgrid2">
        <div class="frow"><label class="flbl">Ticket ID</label><input class="finput" value="TCKT-${new Date().getFullYear()}${String(TICKETS.length+15).padStart(3,'0')}" readonly style="background:var(--sur2)"></div>
        <div class="frow"><label class="flbl">Ticket Date</label><input class="finput" type="date" value="${new Date().toISOString().slice(0,10)}"></div>
      </div>

      <div class="fsection-t">Service Details</div>
      <div class="filter-bar" style="margin-bottom:10px">
        <select class="fselect" id="tk-customer"><option value="">Customer</option>${[...new Set(TICKETS.map(t=>t.custName))].concat(ACCOUNTS.map(a=>a.name)).map(c=>`<option>${c}</option>`).join('')}</select>
        <select class="fselect" id="tk-saleorder"><option value="">Sale Order</option><option>SO-0041</option><option>SO-0038</option><option>SO-0035</option><option>SO-0030</option></select>
        <select class="fselect" id="tk-invoicing"><option value="">Invoicing</option><option>INV-2041</option><option>INV-2038</option></select>
        <select class="fselect" id="tk-product"><option value="">Select Products</option>${PRODUCTS.map(p=>`<option>${p.name}</option>`).join('')}</select>
      </div>

      <div style="overflow-x:auto">
        <table class="tbl" style="min-width:560px">
          <thead><tr><th>S.No</th><th>Product ID</th><th>Description</th><th>UOM</th><th>Invoice Qty</th><th>Rate</th><th>Total</th><th>Sub Total</th><th>Gross Total</th><th></th></tr></thead>
          <tbody id="ticket-line-items"></tbody>
        </table>
      </div>
      <button class="btn btn-bl btn-sm" style="margin-top:8px" onclick="addTicketLineItem()">+ Add Line</button>

      <div style="margin-top:12px;padding-top:10px;border-top:1px solid var(--bor);display:flex;justify-content:flex-end">
        <div style="width:220px">
          <div style="display:flex;justify-content:space-between;font-size:11px;padding:3px 0"><span style="color:var(--mu)">Sub Total:</span><span style="font-family:'JetBrains Mono';font-weight:600" id="tk-subtotal">₹0</span></div>
          <div style="display:flex;justify-content:space-between;font-size:11px;padding:3px 0"><span style="color:var(--mu)">GST Total (18%):</span><span style="font-family:'JetBrains Mono';font-weight:600" id="tk-gst">₹0</span></div>
          <div style="display:flex;justify-content:space-between;font-size:11px;padding:3px 0"><span style="color:var(--mu)">Discount (5%):</span><span style="font-family:'JetBrains Mono';font-weight:600" id="tk-discount">₹0</span></div>
          <div style="display:flex;justify-content:space-between;font-size:13px;padding:6px 0;border-top:1px solid var(--bor);margin-top:4px"><b>Net Amount:</b><b style="font-family:'JetBrains Mono';color:var(--bl)" id="tk-net">₹0</b></div>
        </div>
      </div>
      <button class="btn btn-bl btn-sm" style="margin-top:6px" onclick="toast('📄 Opening invoice preview...')">📄 View Invoice</button>

      <div class="fgrid2" style="margin-top:14px">
        <div class="frow"><label class="flbl">Category</label>
          <select class="fselect" id="tk-category">
            <option>Technical Issue</option><option>Billing</option><option>Quality</option><option>Service</option><option>Warranty</option>
          </select>
        </div>
        <div class="frow"><label class="flbl">Priority</label>
          <select class="fselect" id="tk-priority"><option>High</option><option>Medium</option><option>Low</option></select>
        </div>
      </div>
      <div class="frow"><label class="flbl">Ticket Description</label><textarea class="ftextarea" id="tk-description" placeholder="Describe the issue..."></textarea></div>
      <div class="frow"><label class="flbl">Warranty &amp; Guarantee Terms &amp; Conditions</label><textarea class="ftextarea" id="tk-warranty" placeholder="T&amp;C details..."></textarea></div>
      <div class="fgrid2">
        <div class="frow"><label class="flbl">Estimated Closure Days</label><input class="finput" type="number" id="tk-closuredays" value="5"></div>
        <div class="frow"><label class="flbl">Estimated Closure Date</label><input class="finput" type="date" id="tk-closuredate" value="${new Date(Date.now()+5*86400000).toISOString().slice(0,10)}"></div>
      </div>
      <div class="frow"><label class="flbl">Attachments</label><button class="btn btn-g btn-sm" onclick="toast('📎 File picker would open here')">📎 Upload Files</button></div>
      <div class="frow"><label class="flbl">Prepared By</label><input class="finput" value="Sasikumar" readonly style="background:var(--sur2)"></div>
    </div>
    <div class="modal-foot">
      <button class="btn btn-g" onclick="closeModal()">Cancel</button>
      <button class="btn btn-p" onclick="saveTicket()">✓ Submit</button>
    </div>
  `,'xwide');

  renderTicketLineItems();
}

function renderTicketLineItems(){
  const tb=document.getElementById('ticket-line-items');
  if(!tb)return;
  tb.innerHTML=ticketLineItems.map((item,i)=>{
    const total=item.qty*item.rate;
    return `<tr>
      <td>${i+1}</td>
      <td><input class="finput" style="width:80px;font-size:11px;padding:5px 7px" value="${item.productId}" oninput="ticketLineItems[${i}].productId=this.value"></td>
      <td><input class="finput" style="width:120px;font-size:11px;padding:5px 7px" value="${item.desc}" oninput="ticketLineItems[${i}].desc=this.value"></td>
      <td><input class="finput" style="width:55px;font-size:11px;padding:5px 7px" value="${item.uom}" oninput="ticketLineItems[${i}].uom=this.value"></td>
      <td><input class="finput" type="number" style="width:75px;font-size:11px;padding:5px 7px" value="${item.qty}" oninput="ticketLineItems[${i}].qty=parseFloat(this.value)||0;renderTicketLineItems()"></td>
      <td><input class="finput" type="number" style="width:60px;font-size:11px;padding:5px 7px" value="${item.rate}" oninput="ticketLineItems[${i}].rate=parseFloat(this.value)||0;renderTicketLineItems()"></td>
      <td style="font-family:'JetBrains Mono';font-size:11px;font-weight:600">${fmtCurrency(total)}</td>
      <td style="font-family:'JetBrains Mono';font-size:11px">${fmtCurrency(total)}</td>
      <td style="font-family:'JetBrains Mono';font-size:11px;font-weight:700">${fmtCurrency(total)}</td>
      <td><button class="btn btn-re btn-xs" onclick="removeTicketLineItem(${i})">✕</button></td>
    </tr>`;
  }).join('');
  recalcTicketTotals();
}

function addTicketLineItem(){
  ticketLineItems.push({productId:'AF'+String(Date.now()).slice(-5),desc:'Product Promo',uom:'UOM',qty:1000,rate:16});
  renderTicketLineItems();
}
function removeTicketLineItem(i){
  if(ticketLineItems.length===1){toast('At least one line required','error');return;}
  ticketLineItems.splice(i,1);
  renderTicketLineItems();
}

function recalcTicketTotals(){
  const subtotal=ticketLineItems.reduce((s,item)=>s+item.qty*item.rate,0);
  const gst=subtotal*0.18;
  const discount=subtotal*0.05;
  const net=subtotal+gst-discount;
  document.getElementById('tk-subtotal').textContent=fmtCurrency(Math.round(subtotal));
  document.getElementById('tk-gst').textContent=fmtCurrency(Math.round(gst));
  document.getElementById('tk-discount').textContent='-'+fmtCurrency(Math.round(discount));
  document.getElementById('tk-net').textContent=fmtCurrency(Math.round(net));
}

function saveTicket(){
  const customer=document.getElementById('tk-customer').value;
  const description=document.getElementById('tk-description').value.trim();
  const category=document.getElementById('tk-category').value;
  const priority=document.getElementById('tk-priority').value;
  const closureDate=document.getElementById('tk-closuredate').value;
  const saleOrder=document.getElementById('tk-saleorder').value;

  if(!customer||!description){toast('⚠️ Please fill customer and description','error');return;}

  const newId='TK'+String(TICKETS.length+1).padStart(3,'0');
  TICKETS.unshift({
    id:newId,custName:customer,subject:description.slice(0,40)+(description.length>40?'...':''),
    category,priority,assignedTo:'Unassigned',status:'New',
    created:new Date().toISOString().slice(0,10),due:closureDate,
    description,sla:priority==='High'?'4hr response':priority==='Medium'?'8hr response':'24hr response',
    orderRef:saleOrder||'—'
  });
  closeModal();
  toast('✅ Ticket '+newId+' created successfully');
  if(document.getElementById('view-tickets')?.classList.contains('active')){renderTicketTabs();renderTicketsTable();}
  refreshSidebarBadges();
}
