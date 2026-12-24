/* ============================================================================
   E-Procurement — Core Application Controller (Figma Redesign)
   Excludes BIN section. ALL timestamps use 12-hour AM/PM format.
   ============================================================================ */

(function () {
  'use strict';

  const DATA = window.EPROC_DATA;
  const VIEWS = window.EPROC_VIEWS;

  const state = {
    route: 'dashboard',
    userRole: 'md', // 'md' | 'buyer'
    entityId: 'northwind',
    periodId: 'this_month',
    activeBarIndex: 4,
    legendMode: 'current',
    selectedDayKey: '9',
    categoryFilter: null,
    reqTab: 'Open',
    reqPg: 'All',
    reqQuery: '',
    activePrUid: '10004512-10',
    apTab: 'All',
    apQuery: '',
    apSort: 'oldest',
    rfqTab: 'All',
    rfqStep: 1,
    rfqMatrixView: 'spec',
    wizDraft: { title: 'Sugar and food-grade CO2' },
    commTab: 'comparison',
    commDec: 2,
    awardTab: 'ready',
    vendorTab: 'all',
    ordersTab: 'pos',
    specTab: 'params',
    setupErpTab: 'sync',
    lastSyncTime: '8:34 AM',

    // Live mutable collections
    attentionItems: JSON.parse(JSON.stringify(DATA.attentionItems)),
    requisitions: JSON.parse(JSON.stringify(DATA.requisitions)),
    approvals: JSON.parse(JSON.stringify(DATA.approvals)),
    rfqs: JSON.parse(JSON.stringify(DATA.rfqs)),
    techEvaluations: JSON.parse(JSON.stringify(DATA.techEvaluations)),
    commEvaluations: JSON.parse(JSON.stringify(DATA.commEvaluations)),
    awards: JSON.parse(JSON.stringify(DATA.awards)),
    vendorRequests: JSON.parse(JSON.stringify(DATA.vendorRequests)),
    orders: JSON.parse(JSON.stringify(DATA.orders)),
    complaints: JSON.parse(JSON.stringify(DATA.complaints)),
    samples: JSON.parse(JSON.stringify(DATA.samples)),
    schedule: JSON.parse(JSON.stringify(DATA.schedule)),
    notifications: JSON.parse(JSON.stringify(DATA.notifications))
  };

  const ICONS = {
    doc: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/></svg>`,
    pulse: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>`,
    eval: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h8M8 15h4"/></svg>`,
    award: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/></svg>`
  };

  const ROUTE_META = {
    dashboard: { crumb: ['Overview', 'Dashboard'], pill: 'ERP Connected • ', pillTone: 'green', cta: true },
    approvals: { crumb: ['Northwind Foods & Beverages', 'My approvals'], pill: 'Core ERP • 17 Dec 2026', pillTone: 'green' },
    requisitions: { crumb: ['Sourcing', 'Requisitions'], pill: 'Core ERP Synced • 8:30 AM', pillTone: 'green' },
    'pr-details': { crumb: ['Sourcing', 'Requisitions', 'PR Details'], pill: 'Core ERP Synced • 8:30 AM', pillTone: 'green' },
    rfqs: { crumb: ['Northwind Foods & Beverages', 'RFQs', 'All RFQs'], pill: 'Core ERP • 10 Dec 2026', pillTone: 'green' },
    'rfqs-live': { crumb: ['RFQs', 'Live auction'], pill: 'Live Bidding Active', pillTone: 'green' },
    'rfqs-ready': { crumb: ['RFQs', 'Ready to open'], pill: '3 Ready to Open', pillTone: 'amber' },
    'rfq-builder': { crumb: ['RFQs', 'New RFQ Builder'], pill: 'Draft Autosaved', pillTone: 'green' },
    'eval-tech': { crumb: ['Evaluations', 'Technical'], pill: 'Core ERP • 17 Dec 2026', pillTone: 'amber' },
    'eval-tech-sheet': { crumb: ['Evaluations', 'Technical', 'Comparison sheet'], pill: 'Core ERP • 17 Dec 2026', pillTone: 'green' },
    'eval-comm': { crumb: ['Evaluations', 'Commercial'], pill: 'Core ERP • 17 Dec 2026', pillTone: 'amber' },
    'eval-comm-sheet': { crumb: ['Evaluations', 'Commercial', 'Comparison'], pill: 'SAP S/4HANA • 17 Dec 2026', pillTone: 'amber' },
    awards: { crumb: ['Northwind Foods & Beverages', 'Award to ERP'], pill: 'Core ERP • 2:01 PM', pillTone: 'green' },
    vendors: { crumb: ['Northwind Foods & Beverages', 'Vendors'], pill: 'Core ERP • 2:01 PM', pillTone: 'green' },
    orders: { crumb: ['Orders', 'POs and invoices'], pill: 'Core ERP • 2:01 PM', pillTone: 'green' },
    complaints: { crumb: ['Orders', 'Complaints'], pill: 'Core ERP • 2:01 PM', pillTone: 'green' },
    samples: { crumb: ['Orders', 'Samples'], pill: 'Core ERP • 2:01 PM', pillTone: 'green' },
    'specs-tech': { crumb: ['Specifications', 'Technical'], pill: 'Core ERP • 17 Dec 2026', pillTone: 'green' },
    'specs-comm': { crumb: ['Specifications', 'Commercial'], pill: 'Core ERP • 17 Dec 2026', pillTone: 'green' },
    'specs-cost': { crumb: ['Specifications', 'Cost breakdown'], pill: 'Core ERP • 17 Dec 2026', pillTone: 'green' },
    'setup-erp': { crumb: ['Setup', 'ERP master data'], pill: 'Core ERP • 17 Dec 2026', pillTone: 'green' },
    'setup-checklist': { crumb: ['Setup', 'Checklist'], pill: 'Core ERP • 17 Dec 2026', pillTone: 'green' },
    'setup-templates': { crumb: ['Setup', 'RFQ templates'], pill: 'Core ERP • 17 Dec 2026', pillTone: 'green' },
    'setup-approvals': { crumb: ['Setup', 'Approvals'], pill: 'Core ERP • 17 Dec 2026', pillTone: 'green' },
    'setup-rules': { crumb: ['Setup', 'RFQ rules'], pill: 'Core ERP • 17 Dec 2026', pillTone: 'green' },
    'setup-enlistment': { crumb: ['Setup', 'Enlistment checklist'], pill: 'Core ERP • 17 Dec 2026', pillTone: 'green' },
    'setup-notifications': { crumb: ['Setup', 'Notifications'], pill: 'Core ERP • 17 Dec 2026', pillTone: 'green' },
    settings: { crumb: ['Admin', 'Settings'], pill: 'Core ERP • 17 Dec 2026', pillTone: 'green' }
  };

  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  function getNow12Hour() {
    const d = new Date();
    const h24 = d.getHours();
    const period = h24 >= 12 ? 'PM' : 'AM';
    const h12 = h24 % 12 || 12;
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${h12}:${mm} ${period}`;
  }

  function formatBdtValue(lakh) {
    return lakh >= 100 ? `${(lakh / 100).toFixed(2)} crore` : `${lakh.toFixed(1)} lakh`;
  }

  function getPeriod() {
    return DATA.periods.find(p => p.id === state.periodId) || DATA.periods[0];
  }

  function showToast(msg, type = 'success') {
    const t = document.createElement('div');
    t.className = `toast ${type}`;
    t.innerHTML = `<span class="toast-dot"></span><span>${esc(msg)}</span>`;
    $('toastContainer').appendChild(t);
    setTimeout(() => { t.style.opacity = '0'; setTimeout(() => t.remove(), 220); }, 3200);
  }

  function exportCsv(filename, rows) {
    const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    showToast(`Downloaded ${filename}`, 'info');
  }

  function openModal({ title, subtitle = '', bodyHtml = '', footerHtml = '' }) {
    $('modalTitle').textContent = title;
    $('modalSubtitle').textContent = subtitle;
    $('modalBody').innerHTML = bodyHtml;
    $('modalFooter').innerHTML = footerHtml;
    $('modalBackdrop').classList.remove('hidden');
  }

  function closeModal() {
    $('modalBackdrop').classList.add('hidden');
  }

  function updateBadges() {
    const apCount = state.approvals.length;
    $('navApprovalBadge').textContent = apCount;
    $('navApprovalBadge').classList.toggle('hidden', apCount === 0);
    $('navRfqBadge').textContent = state.rfqs.length;
    $('subRfqAll').textContent = state.rfqs.length;
    $('navAwardBadge').textContent = state.awards.filter(a => a.state === 'ready').length;
    $('subPoCount').textContent = state.orders.length;
    $('subComplaintCount').textContent = state.complaints.length;
    $('subSampleCount').textContent = state.samples.length;
    const unread = state.notifications.filter(n => n.unread).length;
    $('notifCountBadge').textContent = unread;
    $('notifCountBadge').classList.toggle('hidden', unread === 0);
  }

  /* -------------------------------------------------------------------------
     Routing & Shell Management
     ------------------------------------------------------------------------- */
  function navigate(route) {
    if (route === 'landing' || route === 'login') {
      state.route = route;
      if (location.hash !== '#' + route) history.replaceState(null, '', '#' + route);
      $('appShell').classList.add('hidden');
      $('fullscreenView').classList.remove('hidden');
      VIEWS[route](ctxFor($('fullscreenView')));
      window.scrollTo(0, 0);
      return;
    }

    $('fullscreenView').classList.add('hidden');
    $('appShell').classList.remove('hidden', 'mobile-sidebar-open');
    const isDash = route === 'dashboard';
    $('appShell').classList.toggle('subpage-mode', !isDash);
    $('globalSearch').placeholder = 'Search RFQ, requisition, or vendor...';
    $('searchKbd').classList.remove('hidden');
    $('notifBtn').classList.remove('notif-counter-mode');
    $('topbarDivider').classList.toggle('hidden', !isDash);
    $('notifCountBadge').classList.toggle('hidden', state.notifications.filter(n => n.unread).length === 0);
    state.route = route;
    if (location.hash !== '#' + route) history.replaceState(null, '', '#' + route);

    // Highlight sidebar items & auto-expand parent group
    document.querySelectorAll('.nav-item, .nav-subitem').forEach(b => b.classList.remove('active'));
    const matchSub = document.querySelector(`.nav-subitem[data-route="${route}"]`);
    if (matchSub) {
      matchSub.classList.add('active');
      const grp = matchSub.closest('.nav-expandable');
      if (grp) grp.classList.add('open');
    } else {
      const targetBtn = document.querySelector(`.nav-item[data-route="${route}"]`);
      if (targetBtn) targetBtn.classList.add('active');
    }
    if (route === 'pr-details') document.querySelector('.nav-item[data-route="requisitions"]')?.classList.add('active');
    if (route === 'eval-tech-sheet') {
      document.querySelector('.nav-expandable[data-group="evaluations"]')?.classList.add('open');
      document.querySelector('.nav-subitem[data-route="eval-tech"]')?.classList.add('active');
    }
    if (route === 'eval-comm-sheet') {
      document.querySelector('.nav-expandable[data-group="evaluations"]')?.classList.add('open');
      document.querySelector('.nav-subitem[data-route="eval-comm"]')?.classList.add('active');
    }

    // Update topbar breadcrumb & status pill
    const meta = ROUTE_META[route] || ROUTE_META.dashboard;
    $('breadcrumb').innerHTML = meta.crumb.map((c, i) =>
      i === meta.crumb.length - 1
        ? `<span class="breadcrumb-current">${esc(c)}</span>`
        : `<span class="breadcrumb-parent">${esc(c)}</span><span class="breadcrumb-sep">/</span>`
    ).join('');
    $('erpStatusPill').classList.toggle('amber', meta.pillTone === 'amber');
    $('erpStatusText').textContent = route === 'dashboard' ? `ERP Connected • ${state.lastSyncTime}` : meta.pill;
    $('createRfqBtn').classList.toggle('hidden', route !== 'dashboard');

    if (route === 'dashboard') {
      $('dashboardView').classList.remove('hidden');
      $('routeView').classList.add('hidden');
      renderDashboard();
    } else {
      $('dashboardView').classList.add('hidden');
      $('routeView').classList.remove('hidden');
      const fn = VIEWS[route];
      if (fn) fn(ctxFor($('routeView')));
    }
    window.scrollTo(0, 0);
  }

  function ctxFor(el) {
    return { state, el, navigate, openModal, closeModal, showToast, exportCsv, updateBadges, runSync, getNow12Hour };
  }

  /* -------------------------------------------------------------------------
     Dashboard (Exact Figma Redesign 349:10431)
     ------------------------------------------------------------------------- */
  function buildSparkline(vals, tone, idx) {
    const palette = {
      blue: ['#2563EB', '#3B82F6'], cyan: ['#0284C7', '#38BDF8'],
      purple: ['#6366F1', '#818CF8'], green: ['#16A34A', '#4ADE80']
    };
    const [stroke, fill] = palette[tone] || palette.blue;
    const w = 112, h = 48, pad = 4, max = Math.max(...vals), min = Math.min(...vals), span = Math.max(max - min, 1);
    const pts = vals.map((v, i) => [pad + (i / (vals.length - 1)) * (w - pad * 2), h - pad - ((v - min) / span) * (h - pad * 2)]);
    const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
    return `<svg class="kpi-spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><defs><linearGradient id="sg-${idx}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${fill}" stop-opacity=".22"/><stop offset="100%" stop-color="${fill}" stop-opacity="0"/></linearGradient></defs><path d="${d} L${pts[pts.length - 1][0]},${h} L${pts[0][0]},${h} Z" fill="url(#sg-${idx})"/><path d="${d}" fill="none" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }

  function renderDashboard() {
    const period = getPeriod();
    const user = DATA.users[state.userRole];
    $('greetingTitle').textContent = `Good morning, ${user.first}`;

    // KPIs
    $('kpiGrid').innerHTML = period.kpis.map((k, i) => `
      <article class="kpi-card" data-go-route="${k.route}">
        <div class="kpi-top"><span class="kpi-icon ${k.tone}">${ICONS[k.icon]}</span><span class="kpi-label">${esc(k.label)}</span></div>
        <div class="kpi-body">
          <div class="kpi-metrics">
            <div class="kpi-value-row"><span class="kpi-value">${esc(k.value)}</span><span class="kpi-pill ${k.pillTone}">${esc(k.pill)}</span></div>
            <span class="kpi-foot">${esc(k.foot)}</span>
          </div>
          ${buildSparkline(k.spark, k.tone, i)}
        </div>
      </article>
    `).join('');
    $('kpiGrid').querySelectorAll('[data-go-route]').forEach(c => c.onclick = () => navigate(c.dataset.goRoute));

    // Needs Your Attention
    $('attentionCountPill').textContent = `${state.attentionItems.length} ${state.attentionItems.length === 1 ? 'Item' : 'Items'}`;
    $('pendingApprovalCount').textContent = state.attentionItems.filter(i => i.type !== 'sync_skipped').length;
    $('attentionList').innerHTML = state.attentionItems.length ? state.attentionItems.map(item => {
      if (item.type === 'sync_skipped') {
        return `<div class="attention-item highlight-amber"><div class="attention-item-title">${esc(item.title)}</div><p class="attention-item-sub">${esc(item.subtitle)}</p><button class="attention-action-link" data-att="${item.id}">${esc(item.actionLabel)}</button></div>`;
      }
      const btnCls = item.actionStyle === 'primary' ? 'btn btn-primary btn-xs' : item.actionStyle === 'outline-green' ? 'btn btn-outline-green btn-xs' : 'btn btn-outline-blue btn-xs';
      return `
        <div class="attention-item ${item.highlight === 'blue' ? 'highlight-blue' : ''}">
          <div class="attention-item-top"><span class="tag-pill tag-${item.tagTone}">${esc(item.tag)}</span><span class="${item.metaTone === 'red' ? 'meta-red' : 'meta-muted'}">${esc(item.meta)}</span></div>
          <div class="attention-item-body">
            <div><div class="attention-item-title">${esc(item.title)}</div><p class="attention-item-sub">${esc(item.subtitle)}</p></div>
            <button class="${btnCls}" data-att="${item.id}">${esc(item.actionLabel)}</button>
          </div>
        </div>
      `;
    }).join('') : `<div class="attention-empty">All caught up! No pending actions.</div>`;

    $('attentionList').querySelectorAll('[data-att]').forEach(b => b.onclick = () => handleAttention(b.dataset.att));

    // Trend Chart
    renderTrendChart();

    // Schedule
    $('calendarStrip').innerHTML = DATA.weekDays.map(d => `
      <button class="cal-day ${d.key === state.selectedDayKey ? 'active' : ''}" data-day="${d.key}">
        <span class="cal-dow">${d.dow}</span><span class="cal-num">${d.num}</span><span class="cal-dot ${d.hasDot ? 'visible' : ''}"></span>
      </button>
    `).join('');
    $('calendarStrip').querySelectorAll('.cal-day').forEach(b => b.onclick = () => { state.selectedDayKey = b.dataset.day; renderDashboard(); });
    $('scheduleList').innerHTML = state.schedule.map(ev => `
      <div class="schedule-row ${state.selectedDayKey !== '9' && ev.dayKey !== state.selectedDayKey ? 'dimmed' : ''}" data-sched="${esc(ev.code)}">
        <div><div class="schedule-title">${esc(ev.title)}</div><div class="schedule-code">${esc(ev.code)}</div></div>
        <div class="schedule-right">${ev.noteType === 'draft' ? `<span class="draft-pill">Draft</span>` : `<div class="schedule-date">${esc(ev.date)}</div><div class="schedule-note ${ev.noteType}">${esc(ev.note)}</div>`}</div>
      </div>
    `).join('');
    $('scheduleList').querySelectorAll('[data-sched]').forEach(r => r.onclick = () => navigate('rfqs'));

    // Open Requisitions Categories
    const maxLakh = Math.max(...period.categories.map(c => c.valueLakh));
    $('categorySubtitle').textContent = `Breakdown by material category (Total: ${period.totalLabel})`;
    $('allReqsCount').textContent = period.totalReqs;
    $('categoryList').innerHTML = period.categories.map(c => `
      <div class="category-item" data-cat="${esc(c.name)}">
        <div class="category-top"><span class="category-name">${esc(c.name)}</span><span class="category-val">${formatBdtValue(c.valueLakh)}</span></div>
        <div class="progress-track"><div class="progress-fill" style="width:${Math.max(4, Math.round((c.valueLakh / maxLakh) * 100))}%"></div></div>
      </div>
    `).join('');
    $('categoryList').querySelectorAll('[data-cat]').forEach(c => c.onclick = () => {
      state.categoryFilter = c.dataset.cat;
      state.reqTab = 'Open';
      navigate('requisitions');
    });
  }

  function renderTrendChart() {
    const period = getPeriod();
    const maxVal = Math.max(...period.trend.map(d => state.legendMode === 'previous' ? d.prev : d.value));
    const avgVal = period.trend.reduce((s, d) => s + (state.legendMode === 'previous' ? d.prev : d.value), 0) / period.trend.length;
    $('chartThreshold').style.bottom = `${24 + Math.min(Math.max((avgVal / maxVal) * 100, 20), 82)}px`;
    $('barsRow').innerHTML = period.trend.map((d, i) => {
      const val = state.legendMode === 'previous' ? d.prev : d.value;
      return `<div class="bar-col ${i === state.activeBarIndex ? 'active' : ''}" data-bi="${i}"><div class="bar-track"><div class="bar-fill" style="height:${Math.max(24, Math.round((val / maxVal) * 124))}px"></div></div><span class="bar-label">${d.month}</span></div>`;
    }).join('');
    const updateTip = idx => {
      const d = period.trend[idx];
      const val = state.legendMode === 'previous' ? d.prev : d.value;
      $('tooltipLabel').textContent = `${d.full} • ${state.legendMode === 'previous' ? 'Previous' : (d.peak ? 'Peak Volume' : 'Approved')}`;
      $('tooltipValue').textContent = `BDT ${val.toFixed(2)} Crore`;
      $('tooltipSub').textContent = `${d.reqs} active requisitions`;
      $('chartTooltip').style.left = `${Math.min(Math.max(((idx + 0.5) / 6) * 100, 21), 79)}%`;
    };
    updateTip(state.activeBarIndex);
    $('barsRow').querySelectorAll('.bar-col').forEach(c => {
      const go = () => { state.activeBarIndex = Number(c.dataset.bi); $('barsRow').querySelectorAll('.bar-col').forEach((x, i) => x.classList.toggle('active', i === state.activeBarIndex)); updateTip(state.activeBarIndex); };
      c.onmouseenter = go; c.onclick = go;
    });
  }

  function handleAttention(id) {
    const item = state.attentionItems.find(x => x.id === id);
    if (!item) return;
    if (item.route) { navigate(item.route); return; }
    if (item.type === 'bid_opening') {
      openModal({
        title: `Unlock Sealed Bids — ${item.rfqCode}`,
        subtitle: `${item.title} • ${item.quotes.length} vendor submissions`,
        bodyHtml: `<div class="info-strip">Dual-custody audit log will record ${DATA.users[state.userRole].name} opening sealed bids at ${getNow12Hour()}.</div>${item.quotes.map(q => `<div class="quote-row ${q.winner ? 'winner' : ''}"><div><div class="cell-primary">${esc(q.vendor)}</div><div class="cell-sub">${esc(q.leadTime)} · Rating ${q.rating} ★</div></div><strong>${esc(q.amount)}</strong></div>`).join('')}`,
        footerHtml: `<button class="btn btn-outline btn-sm" id="mCancel">Cancel</button><button class="btn btn-primary btn-sm" id="mUnlock">Confirm &amp; Move to Evaluation</button>`
      });
      $('mCancel').onclick = closeModal;
      $('mUnlock').onclick = () => {
        state.attentionItems = state.attentionItems.filter(x => x.id !== id);
        closeModal(); renderDashboard(); showToast(`Sealed bids unlocked for ${item.rfqCode} at ${getNow12Hour()}.`);
      };
    }
  }

  function runSync() {
    $('runSyncBtn').classList.add('spinning');
    $('syncDot').classList.add('syncing');
    $('syncTitle').textContent = 'Sync Service: Running...';
    setTimeout(() => {
      state.lastSyncTime = getNow12Hour();
      $('runSyncBtn').classList.remove('spinning');
      $('syncDot').classList.remove('syncing');
      $('syncTitle').textContent = 'Sync Service: Healthy';
      $('syncSubtitle').textContent = `Last run at ${state.lastSyncTime} • Materials, Plants, Vendors & POs synced`;
      if (state.route === 'dashboard') $('erpStatusText').textContent = `ERP Connected • ${state.lastSyncTime}`;
      showToast(`Core ERP synced at ${state.lastSyncTime} (7/7 modules healthy).`);
    }, 900);
  }

  /* -------------------------------------------------------------------------
     Wire Events & Initialize
     ------------------------------------------------------------------------- */
  function init() {
    document.querySelectorAll('[data-route]').forEach(el => {
      el.addEventListener('click', e => {
        if (el.tagName === 'A') e.preventDefault();
        if (el.dataset.toggleGroup) {
          el.closest('.nav-expandable')?.classList.toggle('open');
        }
        navigate(el.dataset.route);
      });
    });

    $('sidebarToggle').onclick = () => $('appShell').classList.toggle('sidebar-collapsed');
    $('mobileMenuBtn').onclick = () => $('appShell').classList.add('mobile-sidebar-open');
    $('sidebarBackdrop').onclick = () => $('appShell').classList.remove('mobile-sidebar-open');

    $('createRfqBtn').onclick = () => { state.rfqWiz = null; state.rfqStep = 1; navigate('rfq-builder'); };
    $('startRfqInlineBtn').onclick = () => { state.rfqWiz = null; state.rfqStep = 1; navigate('rfq-builder'); };
    $('viewAllApprovalsBtn').onclick = () => navigate('approvals');
    $('viewAllReqsBtn').onclick = () => { state.categoryFilter = null; state.reqTab = 'Open'; navigate('requisitions'); };
    $('runSyncBtn').onclick = runSync;
    $('erpStatusPill').onclick = () => navigate('setup-erp');
    $('trendDetailsBtn').onclick = () => {
      const p = getPeriod();
      openModal({
        title: `Monthly Requisition Trend — ${p.label}`,
        subtitle: 'Approved value comparison across plants (BDT Crore)',
        bodyHtml: `<table class="data-table" style="min-width:100%"><thead><tr><th>Month</th><th>Current</th><th>Previous</th><th>Reqs</th></tr></thead><tbody>${p.trend.map(d => `<tr><td class="cell-primary">${d.full}</td><td><strong>BDT ${d.value.toFixed(2)} Cr</strong></td><td>BDT ${d.prev.toFixed(2)} Cr</td><td>${d.reqs}</td></tr>`).join('')}</tbody></table>`,
        footerHtml: `<button class="btn btn-primary btn-sm" id="tdClose">Done</button>`
      });
      $('tdClose').onclick = closeModal;
    };
    $('scheduleRangeBtn').onclick = () => { state.selectedDayKey = '9'; renderDashboard(); };
    $('legendPrev').onclick = () => { state.legendMode = 'previous'; $('legendPrev').classList.add('active'); $('legendCurr').classList.remove('active'); renderTrendChart(); };
    $('legendCurr').onclick = () => { state.legendMode = 'current'; $('legendCurr').classList.add('active'); $('legendPrev').classList.remove('active'); renderTrendChart(); };

    // Entity & Period & User Logout & Notif Dropdowns
    const closeMenus = () => {
      document.querySelectorAll('.dropdown-menu.open, .logout-popover.open').forEach(m => m.classList.remove('open'));
      if ($('userLogoutBtn')) $('userLogoutBtn').setAttribute('aria-expanded', 'false');
      $('searchResults').classList.remove('open');
    };

    $('entitySwitcherBtn').onclick = e => {
      e.stopPropagation();
      const open = !$('entityMenu').classList.contains('open'); closeMenus();
      if (open) {
        $('entityMenu').innerHTML = DATA.entities.map(ent => `<button class="dropdown-option ${ent.id === state.entityId ? 'selected' : ''}" data-e="${ent.id}">${esc(ent.fullName)}</button>`).join('');
        $('entityMenu').querySelectorAll('[data-e]').forEach(b => b.onclick = () => {
          const ent = DATA.entities.find(x => x.id === b.dataset.e);
          state.entityId = ent.id;
          $('entityAvatar').textContent = ent.initials;
          $('entityName').textContent = ent.name;
          $('entitySlug').textContent = ent.slug;
          closeMenus(); showToast(`Switched to ${ent.fullName}`, 'info');
        });
        $('entityMenu').classList.add('open');
      }
    };

    $('periodBtn').onclick = e => {
      e.stopPropagation();
      const open = !$('periodMenu').classList.contains('open'); closeMenus();
      if (open) {
        $('periodMenu').innerHTML = DATA.periods.map(p => `<button class="dropdown-option ${p.id === state.periodId ? 'selected' : ''}" data-p="${p.id}">${esc(p.label)}</button>`).join('');
        $('periodMenu').querySelectorAll('[data-p]').forEach(b => b.onclick = () => {
          state.periodId = b.dataset.p;
          $('periodLabel').textContent = getPeriod().label;
          closeMenus(); renderDashboard();
        });
        $('periodMenu').classList.add('open');
      }
    };

    if ($('userLogoutBtn')) $('userLogoutBtn').onclick = e => {
      e.stopPropagation();
      const open = !$('userLogoutMenu').classList.contains('open');
      closeMenus();
      if (open) {
        $('userLogoutMenu').classList.add('open');
        $('userLogoutBtn').setAttribute('aria-expanded', 'true');
      }
    };
    if ($('logoutBtn')) $('logoutBtn').onclick = () => {
      closeMenus();
      try { localStorage.removeItem('eproc_auth'); } catch (_) {}
      showToast('Logged out successfully.', 'info');
      navigate('landing');
    };

    $('notifBtn').onclick = e => {
      e.stopPropagation();
      const open = !$('notifMenu').classList.contains('open'); closeMenus();
      if (open) {
        $('notifMenu').innerHTML = `<div class="notif-menu-header"><span class="notif-menu-title">Notifications</span><button class="text-link" id="readAllN" style="font-size:11px">Mark all read</button></div>${state.notifications.map(n => `<div class="notif-item"><span class="notif-item-dot ${n.unread ? '' : 'read'}"></span><div><div class="notif-item-title">${esc(n.title)}</div><div class="notif-item-meta">${esc(n.meta)}</div></div></div>`).join('')}`;
        $('readAllN').onclick = () => { state.notifications.forEach(n => n.unread = false); updateBadges(); closeMenus(); };
        $('notifMenu').classList.add('open');
      }
    };

    // Global Search
    $('globalSearch').oninput = e => {
      const q = e.target.value.trim().toLowerCase();
      if (!q) { $('searchResults').classList.remove('open'); return; }
      const hits = [];
      state.rfqs.forEach(r => { if (`${r.code} ${r.title}`.toLowerCase().includes(q)) hits.push({ t: `${r.code} · ${r.title}`, s: `RFQ · ${r.status}`, r: 'rfqs' }); });
      state.requisitions.forEach(r => { if (`${r.prNo} ${r.title} ${r.category}`.toLowerCase().includes(q)) hits.push({ t: `PR ${r.prNo} · ${r.title}`, s: `${r.category} · ${r.total}`, r: 'pr-details', uid: r.uid }); });
      state.vendorRequests.forEach(v => { if (`${v.id} ${v.name}`.toLowerCase().includes(q)) hits.push({ t: `${v.id} · ${v.name}`, s: `Vendor · ${v.status}`, r: 'vendors' }); });
      $('searchResults').innerHTML = hits.length ? hits.slice(0, 8).map((h, i) => `<button class="search-result-item" data-hi="${i}"><div><div class="search-result-title">${esc(h.t)}</div><div class="search-result-sub">${esc(h.s)}</div></div><span>›</span></button>`).join('') : `<div class="search-empty">No matches for "${esc(e.target.value)}"</div>`;
      $('searchResults').querySelectorAll('[data-hi]').forEach(b => b.onclick = () => {
        const h = hits[Number(b.dataset.hi)];
        if (h.uid) state.activePrUid = h.uid;
        $('globalSearch').value = ''; closeMenus(); navigate(h.r);
      });
      $('searchResults').classList.add('open');
    };

    $('modalCloseBtn').onclick = closeModal;
    $('modalBackdrop').onclick = e => { if (e.target === $('modalBackdrop')) closeModal(); };
    document.addEventListener('click', e => {
      if (!e.target.closest('.entity-switcher-wrap,.period-wrap,.user-menu-wrap,.notif-wrap,.search-wrap')) closeMenus();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') { closeModal(); closeMenus(); }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); $('globalSearch').focus(); }
    });

    window.addEventListener('hashchange', () => {
      const h = location.hash.replace(/^#/, '');
      if (h && VIEWS[h] && h !== state.route) {
        navigate(h);
      } else if (h === 'dashboard' && state.route !== 'dashboard') {
        navigate('dashboard');
      }
    });

    updateBadges();
    const initHash = location.hash.replace(/^#/, '');
    let isAuthed = false;
    try { isAuthed = localStorage.getItem('eproc_auth') === '1'; } catch (_) {}
    if (initHash && (initHash === 'dashboard' || VIEWS[initHash])) {
      navigate(initHash);
    } else {
      navigate(isAuthed ? 'dashboard' : 'landing');
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
