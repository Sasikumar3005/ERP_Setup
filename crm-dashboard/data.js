/* ═══════════════════════════════════════════
   CRM DATA MODEL
   ═══════════════════════════════════════════ */

const STAGE_FLOW = ['Lead','Assigned','Qualified','Nurturing','Opportunity','Quotation','Negotiation','Won','Lost'];

const STAGE_COLOR = {
  'Lead':'p-blue','Assigned':'p-cyan','Qualified':'p-green','Nurturing':'p-amber',
  'Opportunity':'p-purple','Quotation':'p-purple','Negotiation':'p-amber',
  'Won':'p-green','Lost':'p-red','Disqualified':'p-gray'
};

const SOURCES = ['Website','Referral','LinkedIn','Cold Call','Event','Trade Show','Campaign','Email'];
const VERTICALS = ['IT Infrastructure','Manufacturing','Construction','Healthcare','Retail','Pharma','Education','Logistics'];
const REPS = [
  {id:'U001',name:'Rajesh Kumar',role:'Sales Rep',territory:'South India',workload:12},
  {id:'U002',name:'Preethi S.',role:'Sales Manager',territory:'North India',workload:9},
  {id:'U003',name:'Venkat M.',role:'Sales Rep',territory:'West India',workload:14},
  {id:'U004',name:'Sarah Johnson',role:'Sales Rep',territory:'East India',workload:7},
  {id:'U005',name:'Anitha M.',role:'Support Agent',territory:'All India',workload:5},
];

/* ═══ LEADS ═══ */
let LEADS = [
  {id:'LD-2024-001',first:'John',last:'Smith',email:'john@techcorp.com',phone:'(555) 123-4567',company:'TechCorp Solutions',source:'Website',value:25000,closeDate:'2024-04-30',stage:'Assigned',workflow:'Approved',score:85,bant:{budget:24,authority:18,need:20,timeline:12},notes:'Interested in enterprise CRM rollout across 3 branches.',createdBy:'Sales Team User',createdDate:'2024-04-22 09:15 AM',assignedTo:'Rajesh Kumar',activities:[
    {time:'24 Apr 2024, 02:30 PM',type:'Call',title:'Phone Call',sub:'Discussed requirements and budget range',status:'Completed'},
    {time:'23 Apr 2024, 11:18 AM',type:'Email',title:'Email Sent',sub:'Sent product brochure and pricing sheet',status:'Opened'},
    {time:'22 Apr 2024, 03:09 PM',type:'Meeting',title:'Meeting',sub:'Initial discovery call scheduled',status:'Scheduled'},
    {time:'22 Apr 2024, 09:15 AM',type:'Note',title:'Lead Created',sub:'Lead captured from website contact form',status:'Pending'},
  ]},
  {id:'LD-2024-002',first:'Sarah',last:'Johnson',email:'sarah@retailmax.com',phone:'(555) 234-5678',company:'RetailMax Inc',source:'Referral',value:15000,closeDate:'2024-05-15',stage:'Qualified',workflow:'Approved',score:78,bant:{budget:22,authority:20,need:18,timeline:18},notes:'Referred by existing customer ABC Corp. Looking for retail POS integration.',createdBy:'Sales Team User',createdDate:'2024-04-18 10:00 AM',assignedTo:'Preethi S.',activities:[
    {time:'25 Apr 2024, 04:00 PM',type:'Call',title:'Follow-up Call',sub:'Confirmed budget approval from procurement',status:'Completed'},
    {time:'20 Apr 2024, 02:00 PM',type:'Meeting',title:'Demo Conducted',sub:'Product walkthrough with stakeholders',status:'Completed'},
    {time:'18 Apr 2024, 10:00 AM',type:'Note',title:'Lead Created',sub:'Referral from ABC Enterprises',status:'Completed'},
  ]},
  {id:'LD-2024-003',first:'Mike',last:'Chen',email:'mike@startupventures.com',phone:'(555) 345-6789',company:'StartUp Ventures',source:'LinkedIn',value:50000,closeDate:'2024-05-10',stage:'Lead',workflow:'Open',score:null,bant:null,notes:'Connected via LinkedIn outreach campaign for SMB segment.',createdBy:'Sales Team User',createdDate:'2024-04-15 02:00 PM',assignedTo:'Unassigned',activities:[
    {time:'15 Apr 2024, 02:00 PM',type:'Note',title:'Lead Created',sub:'Captured from LinkedIn campaign',status:'Pending'},
  ]},
  {id:'LD-2024-004',first:'Emma',last:'Wilson',email:'emma@globalind.com',phone:'(555) 456-7890',company:'Global Industries',source:'Event',value:35000,closeDate:'2024-04-25',stage:'Nurturing',workflow:'Approved',score:65,bant:{budget:18,authority:15,need:17,timeline:8},notes:'Met at manufacturing expo. Currently below qualification threshold — needs more touches.',createdBy:'Sales Team User',createdDate:'2024-04-10 11:00 AM',assignedTo:'Venkat M.',activities:[
    {time:'22 Apr 2024, 09:00 AM',type:'Email',title:'Newsletter Sent',sub:'Monthly product update newsletter',status:'Opened'},
    {time:'15 Apr 2024, 03:00 PM',type:'Call',title:'Follow-up Call',sub:'No clear timeline yet — revisit in 30 days',status:'Completed'},
    {time:'10 Apr 2024, 11:00 AM',type:'Note',title:'Lead Created',sub:'Captured at Manufacturing Expo 2024',status:'Completed'},
  ]},
  {id:'LD-2024-005',first:'Robert',last:'Brown',email:'robert@enterprise.com',phone:'(555) 567-8901',company:'Enterprise Ltd',source:'Cold Call',value:75000,closeDate:'2024-05-05',stage:'Opportunity',workflow:'Approved',score:92,bant:{budget:28,authority:24,need:23,timeline:17},notes:'High quality lead — decision maker engaged, budget confirmed, urgent timeline.',createdBy:'Sales Team User',createdDate:'2024-04-08 09:00 AM',assignedTo:'Rajesh Kumar',activities:[
    {time:'26 Apr 2024, 01:00 PM',type:'Meeting',title:'Stakeholder Meeting',sub:'Met with CTO and procurement head',status:'Completed'},
    {time:'20 Apr 2024, 10:00 AM',type:'Note',title:'Qualified',sub:'BANT score 92/100 — high priority',status:'Completed'},
    {time:'08 Apr 2024, 09:00 AM',type:'Call',title:'Cold Call',sub:'Initial outreach call',status:'Completed'},
  ]},
  {id:'LD-2024-006',first:'David',last:'Anderson',email:'david.anderson@novatech.com',phone:'(555) 222-7890',company:'NovaTech Solutions',source:'Website',value:40000,closeDate:'2024-06-28',stage:'Lead',workflow:'Open',score:null,bant:null,notes:'Interested in our enterprise CRM. Requested a demo for the sales team.',createdBy:'Sales Team User',createdDate:'2024-04-24 09:15 AM',assignedTo:'Unassigned',activities:[
    {time:'24 Apr 2024, 09:15 AM',type:'Note',title:'Lead Created',sub:'Captured from website demo request form',status:'Pending'},
  ]},
  {id:'LD-2024-007',first:'Linda',last:'Adams',email:'linda@globalinc.com',phone:'(555) 678-9012',company:'Global Inc.',source:'LinkedIn',value:100000,closeDate:'2024-05-25',stage:'Opportunity',workflow:'Approved',score:88,bant:{budget:26,authority:22,need:22,timeline:18},notes:'Large enterprise deal. Multiple stakeholders involved — phased rollout planned.',createdBy:'Sales Team User',createdDate:'2024-03-25 01:00 PM',assignedTo:'Preethi S.',activities:[
    {time:'24 Apr 2024, 11:00 AM',type:'Call',title:'Follow-up Call',sub:'Discussed phased implementation plan',status:'Completed'},
    {time:'10 Apr 2024, 02:00 PM',type:'Meeting',title:'Demo Conducted',sub:'Presented to 5 stakeholders',status:'Completed'},
    {time:'25 Mar 2024, 01:00 PM',type:'Note',title:'Lead Created',sub:'Referred via LinkedIn outreach',status:'Completed'},
  ]},
  {id:'LD-2024-008',first:'David',last:'Clark',email:'david@deltaservices.com',phone:'(555) 789-0123',company:'Delta Services',source:'Trade Show',value:20000,closeDate:'2024-04-05',stage:'Lost',workflow:'Rejected',score:42,bant:{budget:10,authority:8,need:12,timeline:12},notes:'Customer chose competitor due to lower pricing. No further intent expressed.',createdBy:'Sales Team User',createdDate:'2024-03-01 09:00 AM',assignedTo:'Venkat M.',lossReason:'Price too high — competitor offered 15% lower',activities:[
    {time:'05 Apr 2024, 03:00 PM',type:'Note',title:'Lead Lost',sub:'Reason: Price too high, competitor won',status:'Completed'},
    {time:'28 Mar 2024, 10:00 AM',type:'Call',title:'Final Negotiation',sub:'Customer requested 20% discount — declined',status:'Completed'},
    {time:'01 Mar 2024, 09:00 AM',type:'Note',title:'Lead Created',sub:'Captured at Healthcare Trade Show',status:'Completed'},
  ]},
  {id:'LD-2024-009',first:'Karthik',last:'T.',email:'karthik@aiims.org',phone:'(555) 890-1234',company:'AIIMS Delhi',source:'Referral',value:62000,closeDate:'2024-06-20',stage:'Negotiation',workflow:'Approved',score:80,bant:{budget:24,authority:18,need:20,timeline:18},notes:'Negotiating final pricing. Customer requested 8% discount on bulk order.',createdBy:'Sales Team User',createdDate:'2024-04-02 09:00 AM',assignedTo:'Rajesh Kumar',activities:[
    {time:'07 Jun 2024',type:'Note',title:'Quote v2 sent',sub:'Volume discount 3.7% applied',status:'Sent'},
    {time:'03 Jun 2024',type:'Note',title:'Quote v1 sent',sub:'Initial quotation — 12000 units',status:'Sent'},
  ]},
  {id:'LD-2024-010',first:'Vijay',last:'Nathan',email:'vijay@maxhospital.com',phone:'(555) 901-2345',company:'Max Hospital',source:'Website',value:38000,closeDate:'2024-05-24',stage:'Won',workflow:'Approved',score:95,bant:{budget:28,authority:24,need:24,timeline:19},notes:'Deal closed successfully. SO-0040 generated.',createdBy:'Sales Team User',createdDate:'2024-04-30 09:00 AM',assignedTo:'Preethi S.',activities:[
    {time:'24 May 2024',type:'Note',title:'Lead Won',sub:'Final accepted — 380k with free shipping',status:'Completed'},
    {time:'19 May 2024',type:'Note',title:'Quote v2 sent',sub:'Payment terms changed to 30 days',status:'Sent'},
    {time:'15 May 2024',type:'Note',title:'Quote v1 sent',sub:'Initial quote — 500 units @₹800',status:'Sent'},
  ]},
];

/* ═══ TO-BE-ASSIGNED QUEUE ═══ */
let ASSIGN_QUEUE = ['LD-2024-003','LD-2024-006'];

/* ═══ ACCOUNTS / CUSTOMERS ═══ */
let ACCOUNTS = [
  {id:'CUST001',name:'ABC Enterprises',type:'Customer',approval:'Approved',active:true,workflow:'Completed',vertical:'Manufacturing',gst:'27AAACA1234F1Z5',email:'contact@abcent.com',phone:'+91 98765 43210',address:'Mumbai, Maharashtra',bank:{name:'HDFC Bank',branch:'Andheri East',ifsc:'HDFC0001234',acc:'50100123456789'}},
  {id:'CRM102',name:'XYZ Corp',type:'CRM Account',approval:'Pending',active:false,workflow:'In Progress',vertical:'IT Infrastructure',gst:'29AAACX5678F1Z3',email:'info@xyzcorp.com',phone:'+91 91234 56789',address:'Bangalore, Karnataka',bank:null},
  {id:'CUST003',name:'Global Solutions',type:'Customer',approval:'Approved',active:true,workflow:'On Hold',vertical:'Healthcare',gst:'33AAACG9012F1Z8',email:'sales@globalsol.com',phone:'+91 99876 54321',address:'Chennai, Tamil Nadu',bank:{name:'ICICI Bank',branch:'T Nagar',ifsc:'ICIC0001456',acc:'60200234567890'}},
  {id:'CRM204',name:'Temp Leads Inc.',type:'CRM Account',approval:'Approved',active:true,workflow:'-',vertical:'Retail',gst:'07AAACT3456F1Z1',email:'temp@leadsinc.com',phone:'+91 87654 32109',address:'Delhi, Delhi',bank:null},
  {id:'CUST005',name:'Bright Traders',type:'Customer',approval:'Approved',active:true,workflow:'Completed',vertical:'Retail',gst:'24AAACB7890F1Z6',email:'orders@brighttraders.com',phone:'+91 76543 21098',address:'Ahmedabad, Gujarat',bank:{name:'SBI',branch:'CG Road',ifsc:'SBIN0001789',acc:'30300345678901'}},
];

/* ═══ OPPORTUNITIES ═══ */
let OPPS = [
  {id:'OPP-0001',accountName:'TechNova Solutions Pvt. Ltd.',leadId:'LD-2024-001',phone:'+91 98765 43210',email:'sales@technova.com',officeAddr:'Mumbai, Maharashtra',deliveryAddr:'Pune, Maharashtra',vertical:'IT Infrastructure',value:1500000,closeDate:'2024-04-25',probability:80,activityCount:3,status:'In Progress',oppName:'TechNova CRM Expansion',notes:'Looking to expand IT infrastructure with integrated CRM and ERP.'},
  {id:'OPP-0002',accountName:'GreenEdge Industries Ltd.',leadId:'LD-2024-004',phone:'+91 91234 56789',email:'procurement@greenedge.in',officeAddr:'Delhi, Delhi',deliveryAddr:'Gurgaon, Haryana',vertical:'Manufacturing',value:850000,closeDate:'2024-05-10',probability:60,activityCount:2,status:'Assigned',oppName:'GreenEdge Production Line Upgrade',notes:'Upgrading production line monitoring with new sensors and software.'},
  {id:'OPP-0003',accountName:'BuildRight Constructions',leadId:'LD-2024-007',phone:'+91 99876 54321',email:'projects@buildright.com',officeAddr:'Bangalore, Karnataka',deliveryAddr:'Bangalore, Karnataka',vertical:'Construction',value:2200000,closeDate:'2024-04-30',probability:90,activityCount:5,status:'Quotation Sent',oppName:'BuildRight Site Management Suite',notes:'Site management software for 12 active construction projects.'},
  {id:'OPP-0004',accountName:'HealthPlus Hospitals',leadId:'LD-2024-005',phone:'+91 87654 32109',email:'admin@healthplus.com',officeAddr:'Hyderabad, Telangana',deliveryAddr:'Hyderabad, Telangana',vertical:'Healthcare',value:1250000,closeDate:'2024-06-05',probability:40,activityCount:1,status:'New',oppName:'HealthPlus Patient Management System',notes:'New patient management and billing integration.'},
  {id:'OPP-0005',accountName:'RetailMart Chain Pvt. Ltd.',leadId:'LD-2024-002',phone:'+91 76543 21098',email:'buying@retailmart.in',officeAddr:'Chennai, Tamil Nadu',deliveryAddr:'Coimbatore, Tamil Nadu',vertical:'Retail',value:675000,closeDate:'2024-04-18',probability:20,activityCount:4,status:'Closed - Lost',oppName:'RetailMart POS Integration',notes:'Customer went with competitor solution due to budget constraints.'},
];

/* ═══ QUOTATIONS ═══ */
let QUOTES = [
  {id:'QT-00125',oppId:'OPP-0003',company:'BuildRight Constructions',leadId:'LD-2024-007',location:'Bangalore',versions:[
    {v:'V1',date:'28-Mar-2024',by:'Michael Brown',value:65000,delta:null,terms:'Net 30',validity:'15 days',change:'Initial quote — Site Mgmt Suite (12 sites)',status:'sent'},
    {v:'V2',date:'05-Apr-2024',by:'Michael Brown',value:70000,delta:5000,terms:'Net 30',validity:'15 days',change:'Added mobile app module + 2 extra sites',status:'sent'},
    {v:'V3',date:'12-Apr-2024',by:'Preethi S.',value:75000,delta:5000,terms:'Net 45',validity:'30 days',change:'Final scope: +training package, payment terms extended',status:'current'},
  ],status:'negotiating'},
  {id:'QT-00126',oppId:'OPP-0001',company:'TechNova Solutions',leadId:'LD-2024-001',location:'Mumbai',versions:[
    {v:'V1',date:'10-Apr-2024',by:'Rajesh Kumar',value:1450000,delta:null,terms:'Net 30',validity:'30 days',change:'Initial quote — full ERP+CRM suite, 50 user licenses',status:'current'},
  ],status:'pending'},
  {id:'QT-00127',oppId:'OPP-0002',company:'GreenEdge Industries',leadId:'LD-2024-004',location:'Delhi',versions:[
    {v:'V1',date:'15-Apr-2024',by:'Venkat M.',value:900000,delta:null,terms:'Net 45',validity:'20 days',change:'Initial quote — production monitoring suite',status:'sent'},
    {v:'V2',date:'22-Apr-2024',by:'Venkat M.',value:850000,delta:-50000,terms:'Net 45',validity:'20 days',change:'5.5% discount applied for bulk sensor order',status:'current'},
  ],status:'pending'},
];

/* ═══ TICKETS ═══ */
let TICKETS = [
  {id:'TK001',custName:'ABC Corp',subject:'Installation Issue',category:'Technical',priority:'High',assignedTo:'John Doe',status:'New',created:'2024-04-20',due:'2024-04-25',description:'Customer reports installation wizard crashes at step 4 of 6.',sla:'4hr response',orderRef:'SO-0041'},
  {id:'TK002',custName:'XYZ Ltd',subject:'Billing Problem',category:'Billing',priority:'Medium',assignedTo:'Jane Smith',status:'Assigned',created:'2024-04-18',due:'2024-04-23',description:'Discrepancy between quoted amount and invoice generated.',sla:'8hr response',orderRef:'SO-0038'},
  {id:'TK003',custName:'Global Industries',subject:'Product Defect',category:'Quality',priority:'High',assignedTo:'Mike Johnson',status:'In Progress',created:'2024-04-17',due:'2024-04-22',description:'Wrong dosage label printed on Batch B-221 — needs replacement batch.',sla:'4hr response',orderRef:'SO-0041'},
  {id:'TK004',custName:'Retail Solutions',subject:'Service Request',category:'Service',priority:'Low',assignedTo:'Emily Clark',status:'QA Verified',created:'2024-04-15',due:'2024-04-20',description:'Routine maintenance request for POS terminal calibration.',sla:'24hr response',orderRef:'SO-0035'},
  {id:'TK005',custName:'Tech Innovations',subject:'Replacement Needed',category:'Warranty',priority:'High',assignedTo:'David Lee',status:'Closed',created:'2024-04-12',due:'2024-04-18',description:'Defective unit replacement under warranty — completed and confirmed.',sla:'4hr response',orderRef:'SO-0030'},
];

/* ═══ APPROVALS ═══ */
let APPROVALS = [
  {id:'QT-00125',v:'V3',company:'BuildRight Constructions',disc:7.7,val:75000,by:'Preethi S.',rule:'Manager approval (5–10%)',age:'2d',status:'pending'},
  {id:'QT-00128',v:'V2',company:'Global Medicals',disc:12.5,val:620000,by:'Venkat M.',rule:'Director approval (>10%)',age:'1d',status:'pending'},
  {id:'QT-00129',v:'V1',company:'Sun Pharma Dist.',disc:8.2,val:280000,by:'Rajesh Kumar',rule:'Manager approval (5–10%)',age:'4h',status:'pending'},
];

/* ═══ STATE ═══ */
let STATE = {
  selectedLead:null,
  selectedOpp:null,
  selectedQuote:null,
  selectedAccount:null,
  selectedTicket:null,
  leadFilter:'all',
};

/* ═══ HELPERS ═══ */
function fmtCurrency(n,short=false){
  if(short){
    if(n>=10000000)return '₹'+(n/10000000).toFixed(2)+'Cr';
    if(n>=100000)return '₹'+(n/100000).toFixed(1)+'L';
    if(n>=1000)return '₹'+(n/1000).toFixed(0)+'K';
  }
  return '₹'+n.toLocaleString('en-IN');
}
function getLead(id){return LEADS.find(l=>l.id===id);}
function getOpp(id){return OPPS.find(o=>o.id===id);}
function getQuote(id){return QUOTES.find(q=>q.id===id);}
function getAccount(id){return ACCOUNTS.find(a=>a.id===id);}
function getTicket(id){return TICKETS.find(t=>t.id===id);}
function getRep(name){return REPS.find(r=>r.name===name);}
function initials(name){return name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();}
function avatarColor(name){
  const colors=['var(--bl)','var(--pu)','var(--cy)','var(--am)','var(--gr)','var(--pk)','var(--or)'];
  let h=0;for(let i=0;i<name.length;i++)h=name.charCodeAt(i)+((h<<5)-h);
  return colors[Math.abs(h)%colors.length];
}

/* ═══ TOAST ═══ */
function toast(msg,type=''){
  let wrap=document.getElementById('toast-wrap');
  if(!wrap){
    wrap=document.createElement('div');
    wrap.id='toast-wrap';
    wrap.className='toast-wrap';
    document.body.appendChild(wrap);
  }
  const t=document.createElement('div');
  t.className='toast '+type;
  t.textContent=msg;
  wrap.appendChild(t);
  setTimeout(()=>{t.classList.add('out');setTimeout(()=>t.remove(),250);},2600);
}

/* ═══ MODAL ═══ */
function openModal(html,size=''){
  let overlay=document.getElementById('modal-overlay');
  if(!overlay){
    overlay=document.createElement('div');
    overlay.id='modal-overlay';
    overlay.className='modal-overlay';
    overlay.onclick=(e)=>{if(e.target===overlay)closeModal();};
    document.body.appendChild(overlay);
  }
  overlay.innerHTML='<div class="modal-box '+size+'">'+html+'</div>';
  overlay.classList.add('show');
}
function closeModal(){
  const overlay=document.getElementById('modal-overlay');
  if(overlay)overlay.classList.remove('show');
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();});
