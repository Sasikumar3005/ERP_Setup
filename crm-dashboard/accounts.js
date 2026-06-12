/* ═══════════════════════════════════════════
   CUSTOMER / CRM ACCOUNT MODULE
   ═══════════════════════════════════════════ */

function renderAccountsPage(){
  const el=document.getElementById('view-accounts');

  el.innerHTML=`
  <div class="g4" style="margin-bottom:14px">
    <div class="kpi"><div class="kpi-icon">🏢</div><div class="kpi-lbl">Total Accounts</div><div class="kpi-val" style="color:var(--bl)">${ACCOUNTS.length}</div><div class="kpi-d">${ACCOUNTS.filter(a=>a.type==='Customer').length} customers, ${ACCOUNTS.filter(a=>a.type==='CRM Account').length} CRM accounts</div><div style="position:absolute;bottom:0;left:0;right:0;height:3px;background:var(--bl)"></div></div>
    <div class="kpi"><div class="kpi-icon">✅</div><div class="kpi-lbl">Active</div><div class="kpi-val" style="color:var(--gr)">${ACCOUNTS.filter(a=>a.active).length}</div><div class="kpi-d">${ACCOUNTS.filter(a=>!a.active).length} inactive</div><div style="position:absolute;bottom:0;left:0;right:0;height:3px;background:var(--gr)"></div></div>
    <div class="kpi"><div class="kpi-icon">⏳</div><div class="kpi-lbl">Pending Approval</div><div class="kpi-val" style="color:var(--am)">${ACCOUNTS.filter(a=>a.approval==='Pending').length}</div><div class="kpi-d">Awaiting review</div><div style="position:absolute;bottom:0;left:0;right:0;height:3px;background:var(--am)"></div></div>
    <div class="kpi"><div class="kpi-icon">🔄</div><div class="kpi-lbl">Convertible</div><div class="kpi-val" style="color:var(--pu)">${ACCOUNTS.filter(a=>a.type==='CRM Account').length}</div><div class="kpi-d">CRM Accounts → Customer</div><div style="position:absolute;bottom:0;left:0;right:0;height:3px;background:var(--pu)"></div></div>
  </div>

  <div class="card">
    <div class="card-h">
      <div>
        <div class="card-t">🏢 Home Page — Accounts &amp; Customers</div>
        <div class="card-s" id="acc-count">Showing ${ACCOUNTS.length} of ${ACCOUNTS.length} entries</div>
      </div>
      <div style="display:flex;gap:8px;align-items:center">
        <input class="finput" id="acc-search" placeholder="Search accounts..." style="width:200px" oninput="renderAccountsTable()">
        <div style="position:relative">
          <button class="btn btn-p btn-sm" onclick="toggleCreateMenu()">+ Create</button>
          <div id="create-acc-menu" style="display:none;position:absolute;top:34px;right:0;background:var(--sur);border:1px solid var(--bor);border-radius:8px;box-shadow:var(--shadow-lg);z-index:100;min-width:160px;overflow:hidden">
            <div style="padding:9px 14px;font-size:12px;cursor:pointer" onmouseover="this.style.background='var(--sur2)'" onmouseout="this.style.background='transparent'" onclick="closeCreateMenu();openCreateAccountModal('CRM Account')">CRM Account</div>
            <div style="padding:9px 14px;font-size:12px;cursor:pointer" onmouseover="this.style.background='var(--sur2)'" onmouseout="this.style.background='transparent'" onclick="closeCreateMenu();openCreateAccountModal('Customer')">Customer</div>
          </div>
        </div>
      </div>
    </div>
    <div class="sw">
      <table class="tbl">
        <thead><tr><th>ID</th><th>Name</th><th>Type</th><th>Approval Status</th><th>Active</th><th>Workflow Status</th><th>Vertical</th><th>Actions</th></tr></thead>
        <tbody id="accounts-tbody"></tbody>
      </table>
    </div>
  </div>`;

  renderAccountsTable();
}

function toggleCreateMenu(){
  const m=document.getElementById('create-acc-menu');
  m.style.display=m.style.display==='none'?'block':'none';
  if(m.style.display==='block')setTimeout(()=>document.addEventListener('click',closeCreateMenu,{once:true}),0);
}
function closeCreateMenu(){
  const m=document.getElementById('create-acc-menu');
  if(m)m.style.display='none';
}

function renderAccountsTable(){
  const tb=document.getElementById('accounts-tbody');
  if(!tb)return;
  const search=(document.getElementById('acc-search')?.value||'').toLowerCase();
  let accounts=ACCOUNTS.filter(a=>!search||a.name.toLowerCase().includes(search)||a.id.toLowerCase().includes(search));

  document.getElementById('acc-count').textContent='Showing '+accounts.length+' of '+ACCOUNTS.length+' entries';

  if(accounts.length===0){
    tb.innerHTML='<tr><td colspan="8"><div class="empty-state"><div class="ic">No results</div><div class="t">No accounts found</div></div></td></tr>';
    return;
  }

  tb.innerHTML=accounts.map(a=>`
    <tr class="clickable" onclick="openAccountDetail('${a.id}')">
      <td><span style="font-family:'JetBrains Mono';font-size:11px;font-weight:700;color:var(--bl)">${a.id}</span></td>
      <td style="font-weight:600">${a.name}</td>
      <td><span class="bdg ${a.type==='Customer'?'b-blue':'b-purple'}">${a.type}</span></td>
      <td><span class="bdg ${a.approval==='Approved'?'b-green':'b-amber'}">${a.approval}</span></td>
      <td><span class="bdg ${a.active?'b-green':'b-gray'}">${a.active?'Active':'Inactive'}</span></td>
      <td><span class="bdg ${a.workflow==='Completed'?'b-green':a.workflow==='In Progress'?'b-blue':a.workflow==='On Hold'?'b-amber':'b-gray'}">${a.workflow}</span></td>
      <td><span class="bdg b-gray">${a.vertical}</span></td>
      <td onclick="event.stopPropagation()">
        <div style="display:flex;gap:4px;flex-wrap:wrap">
          <button class="btn btn-g btn-xs" onclick="openAccountDetail('${a.id}')">View</button>
          <button class="btn btn-g btn-xs" onclick="openCreateAccountModal('${a.type}','${a.id}')">Edit</button>
          <button class="btn btn-re btn-xs" onclick="deleteAccount('${a.id}')">Delete</button>
          ${a.type==='CRM Account'?`<button class="btn btn-bl btn-xs" onclick="convertAccountToCustomer('${a.id}')">Convert to Customer</button>`:''}
          ${(a.workflow==='-'||a.workflow==='Open')?`<button class="btn btn-bl btn-xs" onclick="initiateAccountWorkflow('${a.id}')">Initiate Workflow</button>`:''}
        </div>
      </td>
    </tr>
  `).join('');
}

function deleteAccount(id){
  if(confirm('Delete account '+id+'?')){
    ACCOUNTS=ACCOUNTS.filter(a=>a.id!==id);
    renderAccountsTable();
    toast('Account '+id+' deleted','error');
  }
}

function convertAccountToCustomer(id){
  const acc=getAccount(id);
  acc.type='Customer';
  acc.id='CUST'+String(ACCOUNTS.filter(a=>a.type==='Customer').length+1).padStart(3,'0');
  acc.workflow='Completed';
  toast(acc.name+' converted to Customer ('+acc.id+')');
  renderAccountsTable();
}

function initiateAccountWorkflow(id){
  const acc=getAccount(id);
  acc.workflow='In Progress';
  toast('Workflow initiated for '+acc.name);
  renderAccountsTable();
}

/* ═══ CREATE CUSTOMER / CRM ACCOUNT (matches slide 9 - tabbed form) ═══ */
function openCreateAccountModal(type,editId){
  type=type||'Customer';
  editId=editId||null;
  STATE.editingAccount=editId;
  const acc=editId?getAccount(editId):null;

  openModal(`
    <div class="modal-hdr">
      <div class="modal-title">${editId?'Edit Account':'Create Account'}</div>
      <div class="modal-close" onclick="closeModal()">&times;</div>
    </div>
    <div class="modal-body">
      <div class="tab-row" style="margin-bottom:14px">
        <button class="ftab ${type==='Customer'?'on':''}" onclick="switchAccountTab('Customer',this)">Create Customer</button>
        <button class="ftab ${type==='CRM Account'?'on':''}" onclick="switchAccountTab('CRM Account',this)">Create CRM Account</button>
      </div>
      <div id="account-form-content"></div>
    </div>
    <div class="modal-foot">
      <button class="btn btn-g" onclick="closeModal()">Cancel</button>
      <button class="btn btn-p" onclick="saveAccount('${editId||''}')">Submit</button>
    </div>
  `,'xwide');
  switchAccountTab(type,null,acc);
}

function switchAccountTab(type,btn,acc){
  acc=acc||null;
  if(btn){
    const overlay=document.getElementById('modal-overlay');
    overlay.querySelectorAll('.ftab').forEach(b=>b.classList.remove('on'));
    btn.classList.add('on');
  }
  STATE.accountFormType=type;
  acc=acc||(STATE.editingAccount?getAccount(STATE.editingAccount):null);
  const content=document.getElementById('account-form-content');

  if(type==='Customer'){
    content.innerHTML=`
      <div class="fgrid2">
        <div>
          <div class="fsection-t">Customer Details</div>
          <div class="frow"><label class="flbl">Customer ID</label><input class="finput" id="acc-id" value="${acc?acc.id:'CUST'+String(ACCOUNTS.length+1).padStart(3,'0')}" readonly style="background:var(--sur2)"></div>
          <div class="frow"><label class="flbl">Company Name <span class="req">*</span></label><input class="finput" id="acc-name" value="${acc?acc.name:''}"></div>
          <div class="frow"><label class="flbl">Email ID</label><input class="finput" id="acc-email" value="${acc?acc.email:''}"></div>
          <div class="frow"><label class="flbl">Mobile Number</label><input class="finput" id="acc-phone" value="${acc?acc.phone:''}"></div>
          <div class="frow"><label class="flbl">Telephone Number</label><input class="finput" id="acc-tel"></div>
          <div class="frow"><label class="flbl">Customer Type</label>
            <select class="fselect" id="acc-custtype"><option>Import</option><option>Domestic</option><option>Export</option></select>
          </div>
          <div class="fsection-t">Bank Details</div>
          <div class="fgrid2">
            <div class="frow"><label class="flbl">Bank Name</label><input class="finput" id="acc-bankname" value="${acc&&acc.bank?acc.bank.name:''}"></div>
            <div class="frow"><label class="flbl">Branch Address</label><input class="finput" id="acc-branchaddr"></div>
          </div>
          <div class="fgrid2">
            <div class="frow"><label class="flbl">Branch Name</label><input class="finput" id="acc-branchname" value="${acc&&acc.bank?acc.bank.branch:''}"></div>
            <div class="frow"><label class="flbl">Beneficiary Name</label><input class="finput" id="acc-benefname" value="${acc?acc.name:''}"></div>
          </div>
          <div class="fgrid2">
            <div class="frow"><label class="flbl">MICR No.</label><input class="finput" id="acc-micr"></div>
            <div class="frow"><label class="flbl">IFSC Code</label><input class="finput" id="acc-ifsc" value="${acc&&acc.bank?acc.bank.ifsc:''}"></div>
          </div>
          <div class="frow"><label class="flbl">Account Number</label><input class="finput" id="acc-accno" value="${acc&&acc.bank?acc.bank.acc:''}"></div>
          <div class="fsection-t">Contact Details</div>
          <div class="fgrid2">
            <div class="frow"><label class="flbl">Contact Name</label><input class="finput" id="acc-contactname"></div>
            <div class="frow"><label class="flbl">Designation</label><input class="finput" id="acc-designation"></div>
          </div>
          <div class="fgrid2">
            <div class="frow"><label class="flbl">Contact Phone</label><input class="finput" id="acc-contactphone"></div>
            <div class="frow"><label class="flbl">Contact Email</label><input class="finput" id="acc-contactemail"></div>
          </div>
          <button class="btn btn-bl btn-sm" type="button">+ Add Contact</button>
        </div>
        <div>
          <div class="fsection-t">Business Details</div>
          <div class="frow"><label class="flbl">Business Vertical</label>
            <select class="fselect" id="acc-vertical">${VERTICALS.map(v=>'<option '+(acc&&acc.vertical===v?'selected':'')+'>'+v+'</option>').join('')}</select>
          </div>
          <div class="frow"><label class="flbl">Type of Company</label>
            <select class="fselect" id="acc-companytype"><option>Company</option><option>Partnership</option><option>Proprietorship</option><option>LLP</option></select>
          </div>
          <div class="fgrid2">
            <div class="frow"><label class="flbl">GST Number</label><input class="finput" id="acc-gst" value="${acc?acc.gst:''}"></div>
            <div class="frow"><label class="flbl">PAN Number</label><input class="finput" id="acc-pan"></div>
          </div>
          <div class="fgrid2">
            <div class="frow"><label class="flbl">TIN Number</label><input class="finput" id="acc-tin"></div>
            <div class="frow"><label class="flbl">ECC Number</label><input class="finput" id="acc-ecc"></div>
          </div>
          <div class="fsection-t">Address Details</div>
          <div class="frow"><label class="flbl">Address</label><input class="finput" id="acc-address" value="${acc?acc.address:''}"></div>
          <div class="fgrid2">
            <div class="frow"><label class="flbl">Country</label><select class="fselect" id="acc-country"><option>India</option><option>USA</option><option>UAE</option></select></div>
            <div class="frow"><label class="flbl">State</label><input class="finput" id="acc-state"></div>
          </div>
          <div class="frow"><label class="flbl">City</label><input class="finput" id="acc-city"></div>
        </div>
      </div>
    `;
  }else{
    content.innerHTML=`
      <div class="fgrid2">
        <div>
          <div class="fsection-t">CRM Account Details</div>
          <div class="fgrid2">
            <div class="frow"><label class="flbl">Lead ID</label>
              <select class="fselect" id="acc-leadid"><option value="">None</option>${LEADS.map(l=>'<option value="'+l.id+'">'+l.id+' - '+l.company+'</option>').join('')}</select>
            </div>
            <div class="frow"><label class="flbl">Mobile Number</label><input class="finput" id="acc-phone" value="${acc?acc.phone:''}"></div>
          </div>
          <div class="fgrid2">
            <div class="frow"><label class="flbl">CRM Account ID</label><input class="finput" id="acc-id" value="${acc?acc.id:'CRM'+(100+ACCOUNTS.length)}" readonly style="background:var(--sur2)"></div>
            <div class="frow"><label class="flbl">Business Vertical</label><select class="fselect" id="acc-vertical">${VERTICALS.map(v=>'<option '+(acc&&acc.vertical===v?'selected':'')+'>'+v+'</option>').join('')}</select></div>
          </div>
          <div class="fgrid2">
            <div class="frow"><label class="flbl">Company Name <span class="req">*</span></label><input class="finput" id="acc-name" value="${acc?acc.name:''}"></div>
            <div class="frow"><label class="flbl">GST / ARN Number</label><input class="finput" id="acc-gst" value="${acc?acc.gst:''}"></div>
          </div>
          <div class="fgrid2">
            <div class="frow"><label class="flbl">Email ID</label><input class="finput" id="acc-email" value="${acc?acc.email:''}"></div>
            <div class="frow"><label class="flbl">Contact Person</label><input class="finput" id="acc-contactperson"></div>
          </div>
          <div class="frow"><label class="flbl">Annual Revenue</label><input class="finput" id="acc-revenue" type="number" placeholder="Amount in INR"></div>

          <div class="fsection-t">Address Details</div>
          <div class="frow"><label class="flbl">Company Name</label><input class="finput" id="acc-addr-company" value="${acc?acc.name:''}"></div>
          <div class="frow"><label class="flbl">Address</label><input class="finput" id="acc-address" value="${acc?acc.address:''}"></div>
          <div class="fgrid2">
            <div class="frow"><label class="flbl">Country</label><select class="fselect" id="acc-country"><option>India</option><option>USA</option><option>UAE</option></select></div>
            <div class="frow"><label class="flbl">State</label><input class="finput" id="acc-state"></div>
          </div>
          <div class="frow"><label class="flbl">City</label><input class="finput" id="acc-city"></div>
        </div>
        <div>
          <div class="fsection-t">Address Details (Delivery)</div>
          <div class="frow"><label class="flbl">Company Name</label><input class="finput" id="acc-d-company" value="${acc?acc.name:''}"></div>
          <div class="frow"><label class="flbl">Address</label><input class="finput" id="acc-d-address"></div>
          <div class="fgrid2">
            <div class="frow"><label class="flbl">Country</label><select class="fselect" id="acc-d-country"><option>India</option><option>USA</option><option>UAE</option></select></div>
            <div class="frow"><label class="flbl">State</label><input class="finput" id="acc-d-state"></div>
          </div>
          <div class="fgrid2">
            <div class="frow"><label class="flbl">City</label><input class="finput" id="acc-d-city"></div>
            <div class="frow"><label class="flbl">Pin Code</label><input class="finput" id="acc-d-pincode"></div>
          </div>
          <div class="finfo-box" style="margin-top:30px">CRM Accounts start with <b>Pending</b> approval status and must complete workflow before converting to Customer.</div>
        </div>
      </div>
    `;
  }
}

function saveAccount(editId){
  const type=STATE.accountFormType;
  const name=document.getElementById('acc-name').value.trim();
  if(!name){toast('Company name is required','error');return;}

  if(editId){
    const acc=getAccount(editId);
    acc.name=name;
    const emailEl=document.getElementById('acc-email');
    const phoneEl=document.getElementById('acc-phone');
    const gstEl=document.getElementById('acc-gst');
    const vertEl=document.getElementById('acc-vertical');
    if(emailEl)acc.email=emailEl.value;
    if(phoneEl)acc.phone=phoneEl.value;
    if(gstEl)acc.gst=gstEl.value;
    if(vertEl)acc.vertical=vertEl.value;
    toast('Account '+editId+' updated');
  }else{
    const newId=type==='Customer'?'CUST'+String(ACCOUNTS.filter(a=>a.type==='Customer').length+1).padStart(3,'0'):'CRM'+(100+ACCOUNTS.length);
    const vertEl=document.getElementById('acc-vertical');
    const gstEl=document.getElementById('acc-gst');
    const emailEl=document.getElementById('acc-email');
    const phoneEl=document.getElementById('acc-phone');
    const addrEl=document.getElementById('acc-address');
    ACCOUNTS.push({
      id:newId,name:name,type:type,
      approval:type==='CRM Account'?'Pending':'Approved',
      active:true,
      workflow:type==='CRM Account'?'In Progress':'Completed',
      vertical:vertEl?vertEl.value:VERTICALS[0],
      gst:gstEl?gstEl.value:'',
      email:emailEl?emailEl.value:'',
      phone:phoneEl?phoneEl.value:'',
      address:addrEl?addrEl.value:'',
      bank:type==='Customer'?{
        name:(document.getElementById('acc-bankname')||{}).value||'',
        branch:(document.getElementById('acc-branchname')||{}).value||'',
        ifsc:(document.getElementById('acc-ifsc')||{}).value||'',
        acc:(document.getElementById('acc-accno')||{}).value||''
      }:null
    });
    toast(type+' '+newId+' created successfully');
  }
  closeModal();
  renderAccountsTable();
}

/* ═══ ACCOUNT DETAIL VIEW ═══ */
function openAccountDetail(id){
  const acc=getAccount(id);
  openModal(`
    <div class="modal-hdr">
      <div>
        <div class="modal-title">${acc.name}</div>
        <div class="modal-sub">${acc.id} - ${acc.type}</div>
      </div>
      <div class="modal-close" onclick="closeModal()">&times;</div>
    </div>
    <div class="modal-body">
      ${fieldRow('Account ID',acc.id)}
      ${fieldRow('Type','<span class="bdg '+(acc.type==='Customer'?'b-blue':'b-purple')+'">'+acc.type+'</span>')}
      ${fieldRow('Approval Status','<span class="bdg '+(acc.approval==='Approved'?'b-green':'b-amber')+'">'+acc.approval+'</span>')}
      ${fieldRow('Active',acc.active?'Yes':'No')}
      ${fieldRow('Workflow',acc.workflow)}
      ${fieldRow('Business Vertical',acc.vertical)}
      ${fieldRow('GST Number',acc.gst||'-')}
      ${fieldRow('Email',acc.email||'-')}
      ${fieldRow('Phone',acc.phone||'-')}
      ${fieldRow('Address',acc.address||'-')}
      ${acc.bank?fieldRow('Bank',acc.bank.name+' - '+acc.bank.branch+' - '+acc.bank.ifsc):''}
      ${acc.linkedLead?fieldRow('Linked Lead','<a style="color:var(--bl);cursor:pointer" onclick="closeModal();openLeadDetail(&quot;'+acc.linkedLead+'&quot;)">'+acc.linkedLead+'</a>'):''}
    </div>
    <div class="modal-foot">
      <button class="btn btn-g" onclick="closeModal()">Close</button>
      <button class="btn btn-p" onclick="closeModal();openCreateAccountModal('${acc.type}','${acc.id}')">Edit</button>
    </div>
  `,'wide');
}
