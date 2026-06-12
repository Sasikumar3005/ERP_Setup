/* ═══════════════════════════════════════════
   APP ROUTER
   ═══════════════════════════════════════════ */

const VIEW_TITLES={
  'dashboard':'Sales Dashboard','pipeline':'Sales Pipeline','analytics':'Analytics',
  'leads':'Lead Management','lead-detail':'Lead Details',
  'opportunities':'Opportunities','opp-detail':'Opportunity Details',
  'quotations':'Quotations','approvals':'Approval Workflow',
  'accounts':'Customers / CRM Accounts','tickets':'Support Tickets'
};

const RENDER_FN={
  'dashboard':renderDashboard,
  'pipeline':renderPipeline,
  'analytics':renderAnalyticsPage,
  'leads':renderLeadsPage,
  'opportunities':renderOppsPage,
  'quotations':renderQuotesPage,
  'approvals':renderApprovalsPage,
  'accounts':renderAccountsPage,
  'tickets':renderTicketsPage,
};

function show(viewId,navElement){
  document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'));
  document.querySelectorAll('.sb-item').forEach(i=>i.classList.remove('active'));

  const view=document.getElementById('view-'+viewId);
  if(view)view.classList.add('active');

  if(navElement){
    navElement.classList.add('active');
  }else{
    // try to find matching sidebar item by viewId mapping
    const navMap={dashboard:0,pipeline:1,analytics:2,leads:3,opportunities:5,quotations:6,approvals:7,accounts:8,tickets:9};
    const items=document.querySelectorAll('.sb-item');
    if(navMap[viewId]!==undefined&&items[navMap[viewId]])items[navMap[viewId]].classList.add('active');
  }

  document.getElementById('tb-title').textContent=VIEW_TITLES[viewId]||viewId;

  if(RENDER_FN[viewId])RENDER_FN[viewId]();

  document.querySelector('.content').scrollTop=0;
  closeActionMenu();
}

/* ═══ INITIAL RENDER ═══ */
document.addEventListener('DOMContentLoaded',function(){
  show('dashboard',document.querySelector('.sb-item'));
});
