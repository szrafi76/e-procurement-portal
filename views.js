/* ============================================================================
   E-Procurement — All Figma Redesign Page Views (Excludes BIN section)
   ALL timestamps use 12-hour AM/PM format.
   ============================================================================ */

window.EPROC_VIEWS = (function () {
  'use strict';

  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const fmtMoney = (n, dec = 2) => Number(n).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });

  function badgeClass(status) {
    const s = String(status).toLowerCase();
    if (s.includes('cancel') || s.includes('fail') || s.includes('non-complied') || s.includes('reject')) return 'status-red';
    if (s.includes('open') || s.includes('approved') || s.includes('complied') || s.includes('ok') || s.includes('gr posted') || s.includes('processed') || s.includes('posted') || s.includes('ready for payment') || s.includes('commercial')) return 'status-green';
    if (s.includes('approval') || s.includes('partly') || s.includes('under eval') || s.includes('foreclose')) return 'status-amber';
    if (s.includes('prep') || s.includes('queued')) return 'status-purple';
    if (s.includes('draft') || s.includes('invited') || s.includes('locked')) return 'status-slate';
    return 'status-blue';
  }

  function renderFooter(countText) {
    return `
      <div class="table-footer">
        <span>${esc(countText)}</span>
        <div class="pagination">
          <select class="filter-select" style="height:28px;font-size:11px"><option>20</option><option>50</option></select>
          <button class="page-btn" aria-label="Previous">‹</button>
          <button class="page-btn active">1</button>
          <button class="page-btn" aria-label="Next">›</button>
        </div>
      </div>
    `;
  }

  function searchBarHtml(placeholder, value = '', id = 'viewSearchInput') {
    return `
      <div class="inline-search-wrap">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
        <input class="inline-search" id="${id}" placeholder="${esc(placeholder)}" value="${esc(value)}" />
      </div>
    `;
  }

  /* -------------------------------------------------------------------------
     1. Requisitions v3 (768:1572)
     ------------------------------------------------------------------------- */
  function renderRequisitions(ctx) {
    const { state, el, navigate, openModal, closeModal, showToast, exportCsv } = ctx;
    const all = state.requisitions;
    const counts = {
      Open: all.filter(r => r.status === 'Open').length,
      'In-Progress': all.filter(r => r.status === 'In-Progress').length,
      Processed: all.filter(r => r.status === 'Processed').length,
      Cancelled: all.filter(r => r.status === 'Cancelled').length,
      All: all.length
    };
    const filtered = all.filter(r => {
      const mTab = state.reqTab === 'All' || r.status === state.reqTab;
      const mCat = !state.categoryFilter || r.category === state.categoryFilter;
      const mPg = state.reqPg === 'All' || r.pg === state.reqPg;
      const q = (state.reqQuery || '').toLowerCase();
      const mQ = !q || `${r.prNo} ${r.title} ${r.code} ${r.category}`.toLowerCase().includes(q);
      return mTab && mCat && mPg && mQ;
    });
    const selected = all.filter(r => r.selected);
    const selSum = selected.reduce((s, r) => s + r.totalNum, 0);

    el.innerHTML = `
      <div class="page-header">
        <div>
          <div class="page-title-row">
            <h1 class="page-title">Requisitions</h1>
            <div class="tab-row" style="margin:0">
              ${Object.entries({ Open: 13, 'In-Progress': 7, Processed: 1, Cancelled: 1, All: 22 }).map(([k, disp]) => `
                <button class="tab-pill ${state.reqTab === k ? 'active' : ''}" data-req-tab="${k}">
                  ${k} <span class="tab-count">${k === 'Open' ? counts.Open : disp}</span>
                </button>
              `).join('')}
            </div>
          </div>
          ${state.categoryFilter ? `<p class="page-subtitle">Filtered by category: <strong>${esc(state.categoryFilter)}</strong></p>` : ''}
        </div>
        <div class="header-actions">
          ${state.categoryFilter ? `<button class="btn btn-outline btn-sm" id="clearCatBtn">Clear Category</button>` : ''}
          <span class="kpi-chip">ERP Synced</span>
          <button class="btn btn-primary btn-sm" id="createRfqHeaderBtn">
            + Create RFQ ${selected.length ? `<span class="tab-count" style="background:rgba(255,255,255,.22);color:#fff">${selected.length} PRs</span>` : ''}
          </button>
        </div>
      </div>

      <div class="table-card full-height">
        <div class="req-toolbar">
          <div class="req-tb-left">
            <div class="req-tb-search">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
              <input id="reqSearch" placeholder="Search PR, item, IO..." value="${esc(state.reqQuery)}" autocomplete="off" />
            </div>
            <div class="req-tb-select-wrap">
              <select class="req-tb-select" id="reqPgFilter" aria-label="Purchase group">
                <option value="All" ${state.reqPg === 'All' ? 'selected' : ''}>All purchase groups</option>
                <option value="RM" ${state.reqPg === 'RM' ? 'selected' : ''}>RM · Raw Material</option>
                <option value="BNDM" ${state.reqPg === 'BNDM' ? 'selected' : ''}>BNDM · Service &amp; Indirect</option>
                <option value="SNIM" ${state.reqPg === 'SNIM' ? 'selected' : ''}>SNIM · Safety &amp; Indirect</option>
              </select>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>
            </div>
            <div class="req-tb-select-wrap">
              <select class="req-tb-select" id="reqCatFilter" aria-label="Item group">
                <option value="">All item groups</option>
                ${[...new Set(all.map(r => r.category))].map(c => `<option value="${esc(c)}" ${state.categoryFilter === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
              </select>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>
            </div>
            <button type="button" class="req-tb-btn" id="reqFiltersReset" title="Reset filters">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="7" x2="20" y2="7"/><circle cx="9" cy="7" r="2" fill="#fff"/><line x1="4" y1="17" x2="20" y2="17"/><circle cx="15" cy="17" r="2" fill="#fff"/></svg>
              <span>Filters</span>
            </button>
          </div>
          <div class="req-tb-divider"></div>
          <div class="req-tb-right">
            <button type="button" class="req-tb-btn" id="reqGroupBtn">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>
              <span>Group</span>
              <svg class="req-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>
            </button>
            <button type="button" class="req-tb-btn" id="reqSortBtn">
              <span class="req-muted">Sort:</span>
              <span>Need by ↑</span>
              <svg class="req-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>
            </button>
            <button type="button" class="req-tb-btn" id="reqColsBtn">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="12" y1="3" x2="12" y2="21"/></svg>
              <span>Columns</span>
            </button>
            <button type="button" class="req-tb-btn" id="reqViewsBtn">
              <span>Views</span>
              <svg class="req-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>
            </button>
            <button type="button" class="req-tb-export" id="reqExportBtn">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><polyline points="7 10 12 15 17 10"/><path d="M5 21h14"/></svg>
              <span>Export</span>
            </button>
          </div>
        </div>
        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th style="width:44px">
                  ${selected.length && !filtered.every(r => r.selected)
                    ? `<button type="button" class="indet-check" id="reqCheckAllBtn" title="Select all visible">−</button>`
                    : `<input type="checkbox" class="approvals-checkbox" id="reqCheckAll" ${filtered.length && filtered.every(r => r.selected) ? 'checked' : ''} />`}
                </th>
                <th>PR No.</th>
                <th>Item</th>
                <th>Total</th>
                <th>Exp. Delivery ↑</th>
                <th>Req. Time</th>
                <th>Waiting</th>
                <th>Purchase Group</th>
                <th>Status</th>
                <th>RFQ</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.map(r => `
                <tr class="${r.selected ? 'selected' : ''}">
                  <td>${r.rfq.startsWith('draft')
                    ? `<span class="lock-box" title="Locked in ${esc(r.rfq)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg></span>`
                    : `<input type="checkbox" class="approvals-checkbox req-check" data-uid="${esc(r.uid)}" ${r.selected ? 'checked' : ''} />`}</td>
                  <td>
                    <span class="${r.selected ? 'cell-link' : 'cell-primary'}" data-open-pr="${esc(r.uid)}" style="cursor:pointer">${esc(r.prNo)}</span>
                    <div class="cell-sub">${esc(r.itemNo)}</div>
                  </td>
                  <td>
                    <div class="cell-primary">${esc(r.title)}</div>
                    <div class="cell-sub">${esc(r.code)} · ${esc(r.category)}</div>
                  </td>
                  <td>
                    <div class="cell-primary" style="font-variant-numeric:tabular-nums">${esc(r.total)}</div>
                    <div class="cell-sub">${esc(r.qty)}</div>
                  </td>
                  <td>
                    <div class="cell-primary">${esc(r.expDelivery)}</div>
                    <div class="${r.dueNote.includes('6') ? 'cell-amber' : 'cell-sub'}">${esc(r.dueNote)}</div>
                  </td>
                  <td>
                    <div class="cell-primary">${esc(r.reqTime)}</div>
                    <div class="cell-sub">${esc(r.reqDate)}</div>
                  </td>
                  <td><span class="num-pill ${r.waitTone === 'red' ? 'red' : r.waitTone === 'amber' ? 'amber' : ''}">${esc(r.waiting)}</span></td>
                  <td>
                    <div class="cell-primary">${esc(r.pg)}</div>
                    <div class="cell-sub">${esc(r.pgDesc)}</div>
                  </td>
                  <td><span class="status-badge ${badgeClass(r.status)}"><span class="status-dot"></span>${esc(r.status)}</span></td>
                  <td>${r.rfq !== '—' ? `<span class="cell-blue" style="cursor:pointer" data-go="rfqs">${esc(r.rfq)}</span>` : '—'}</td>
                  <td>
                    <button class="ap-action-btn ${r.uid === '10004512-10' && r.selected ? 'ap-btn-approve' : 'ap-btn-review'}" data-open-pr="${esc(r.uid)}">Details ›</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        ${selected.length ? `
          <div class="selection-bar-wrap">
            <div class="selection-bar">
              <span class="sel-count">${selected.length}</span>
              <div>
                <div class="cell-primary">PR items selected</div>
                <div class="cell-sub">Total Value: BDT ${selSum.toLocaleString('en-IN')}</div>
              </div>
              <button class="btn btn-primary btn-sm" id="combineRfqBtn">+ Create Combined RFQ</button>
              <button class="btn btn-outline btn-sm" id="selExportBtn">Export CSV</button>
              <button class="btn btn-outline btn-xs" id="clearSelBtn" title="Clear selection">✕</button>
            </div>
          </div>
        ` : ''}
        ${renderFooter(`1–${filtered.length} of ${filtered.length}`)}
      </div>
    `;

    el.querySelectorAll('[data-req-tab]').forEach(b => b.onclick = () => { state.reqTab = b.dataset.reqTab; renderRequisitions(ctx); });
    if (el.querySelector('#clearCatBtn')) el.querySelector('#clearCatBtn').onclick = () => { state.categoryFilter = null; renderRequisitions(ctx); };
    el.querySelector('#reqSearch').oninput = e => { state.reqQuery = e.target.value; renderRequisitions(ctx); };
    el.querySelector('#reqPgFilter').onchange = e => { state.reqPg = e.target.value; renderRequisitions(ctx); };
    el.querySelector('#reqCatFilter').onchange = e => { state.categoryFilter = e.target.value || null; renderRequisitions(ctx); };
    el.querySelector('#reqFiltersReset').onclick = () => { state.reqQuery = ''; state.reqPg = 'All'; state.categoryFilter = null; state.reqTab = 'Open'; renderRequisitions(ctx); };
    el.querySelector('#reqGroupBtn').onclick = () => showToast('Grouped by Purchase Group (RM / BNDM).', 'info');
    el.querySelector('#reqColsBtn').onclick = () => showToast('All 11 columns visible.', 'info');
    el.querySelector('#reqViewsBtn').onclick = () => showToast('Saved view: Default Open PRs.', 'info');
    if (el.querySelector('#reqCheckAll')) {
      el.querySelector('#reqCheckAll').onchange = e => { filtered.filter(r => !r.rfq.startsWith('draft')).forEach(r => r.selected = e.target.checked); renderRequisitions(ctx); };
    }
    if (el.querySelector('#reqCheckAllBtn')) {
      el.querySelector('#reqCheckAllBtn').onclick = () => { all.forEach(r => r.selected = false); renderRequisitions(ctx); };
    }
    el.querySelectorAll('.req-check').forEach(cb => cb.onchange = e => {
      const row = all.find(r => r.uid === cb.dataset.uid);
      if (row) row.selected = e.target.checked;
      renderRequisitions(ctx);
    });
    el.querySelectorAll('[data-open-pr]').forEach(b => b.onclick = () => { state.activePrUid = b.dataset.openPr; navigate('pr-details'); });
    el.querySelectorAll('[data-go="rfqs"]').forEach(b => b.onclick = () => navigate('rfqs'));
    el.querySelector('#createRfqHeaderBtn').onclick = () => { state.rfqWiz = null; state.rfqStep = 1; navigate('rfq-builder'); };
    if (el.querySelector('#combineRfqBtn')) el.querySelector('#combineRfqBtn').onclick = () => {
      state.rfqStep = 1;
      state.rfqWiz = {
        code: 'RFQ-1048',
        title: selected.map(s => s.title).slice(0, 1).join('') + (selected.length > 1 ? ` and ${selected.length - 1} more` : ''),
        category: 'Raw Material',
        pg: 'RM · Raw Material',
        sourceMode: 'pr',
        template: 'TP-01',
        optTrend: true,
        optCost: true,
        items: selected.map(r => ({
          uid: r.uid, pr: r.prNo, itemNo: r.itemNo, name: r.title, code: `${r.code} · ${r.category}`,
          qty: r.qty, plant: 'P100', totalLakh: +(r.totalNum / 100000).toFixed(2), delivery: r.expDelivery,
          specTpl: 'TS-01 · Refined sugar (5 criteria · 100 pts)', priceTpl: 'Local supply, standard', costTpl: 'Ingredient breakdown'
        })),
        spotItems: [{ code: '100231 · Refined sugar, ICUMSA 45', qty: 500, uom: 'KG', plant: 'P100 · Dhaka beverage plant', needBy: '2026-12-22', estLakh: 5.15 }],
        vendors: [
          { id: 'v1', name: 'Delta Agro Foods', erp: '210045', enlisted: true, groups: 'Flour and grains, Oils and fats', contact: 'Rashed Karim', email: 'sales@deltaagro.example', rating: '4.5', invited: true, excludeReason: '' },
          { id: 'v2', name: 'Meghna Oil Refinery', erp: '210089', enlisted: true, groups: 'Oils and fats', contact: 'Nadia Islam', email: 'nadia@meghnaoil.example', rating: '4.3', invited: true, excludeReason: '' },
          { id: 'v3', name: 'Rupsha Trading', erp: '210177', enlisted: true, groups: 'Oils and fats, Cocoa', contact: 'Arif Chowdhury', email: 'arif@rupsha.example', rating: 'Paused', invited: false, excludeReason: 'Capacity hold (Q1)' },
          { id: 'v4', name: 'Padma Edible Oils', erp: '210312', enlisted: true, groups: 'Oils and fats, Flour and grains', contact: 'Jahid Hossain', email: 'jahid@padmaoils.example', rating: '4.1', invited: true, excludeReason: '' },
          { id: 'v5', name: 'Bengal Cocoa & Ingredients', erp: '', enlisted: false, groups: 'Cocoa', contact: 'Tanvir Ahmed', email: 'tanvir@bengalcocoa.example · +880 1711-009922', rating: 'Pending KYC', invited: true, excludeReason: '' }
        ],
        method: 'Sealed Quote', incoterms: 'DDP', payment: 'Net 30 days from GRN', validity: '30d validity',
        evalMode: 'Open Rank • Technical First', minStep: '0.5% min step', autoExtend: '+3m auto-extend',
        preset: 'standard', publishAt: '10 Dec 2026 · 9:00 AM', closeAt: '16 Dec 2026 · 5:00 PM', auctionWindow: '23 Dec 2026 · 11:00 AM (45 mins)'
      };
      navigate('rfq-builder');
    };
    if (el.querySelector('#clearSelBtn')) el.querySelector('#clearSelBtn').onclick = () => { all.forEach(r => r.selected = false); renderRequisitions(ctx); };
    const doExport = () => exportCsv('requisitions.csv', [['PR No','Item','Title','Category','Total','Delivery','Req Time','Status'], ...filtered.map(r => [r.prNo, r.itemNo, r.title, r.category, r.total, r.expDelivery, r.reqTime, r.status])]);
    el.querySelector('#reqExportBtn').onclick = doExport;
    if (el.querySelector('#selExportBtn')) el.querySelector('#selExportBtn').onclick = doExport;
  }

  /* -------------------------------------------------------------------------
     2. PR Details (100% Unified Figma Layout — 768:1900)
     ------------------------------------------------------------------------- */
  function renderPrDetails(ctx) {
    const { state, el, navigate, showToast } = ctx;
    const pr = state.requisitions.find(r => r.uid === state.activePrUid) || state.requisitions[1];
    el.innerHTML = `
      <div class="pr-header">
        <div class="pr-header-left">
          <button type="button" class="pr-back-btn" id="backReqsBtn">← Back to Requisitions</button>
          <div>
            <div class="pr-title-row">
              <h1 class="pr-title">PR ${esc(pr.prNo)} · ${esc(pr.title)}</h1>
              <span class="status-badge status-green"><span class="status-dot"></span>${esc(pr.status)}</span>
            </div>
            <p class="pr-sub">Item 10 &amp; 20 · Material ${esc(pr.code)} · Purchase Group ${esc(pr.pg)} (${esc(pr.pgDesc)}) · Synced from SAP S/4HANA</p>
          </div>
        </div>
        <div class="header-actions">
          <button type="button" class="btn btn-outline btn-sm" id="exportPrPdfBtn">Export PR PDF</button>
          <button type="button" class="btn btn-primary btn-sm" id="proceedRfqBtn">+ Create Combined RFQ</button>
        </div>
      </div>

      <div class="pr-kpi-grid">
        <div class="pr-kpi-card">
          <div class="pr-kpi-label">Requester</div>
          <div class="pr-kpi-val">${esc(pr.requester || 'Asif Mahmud')}</div>
          <div class="pr-kpi-sub">Supply Chain Planning · Emp #SC-408</div>
        </div>
        <div class="pr-kpi-card">
          <div class="pr-kpi-label">Factory / Plant</div>
          <div class="pr-kpi-val">${esc(pr.plant || 'Gazipur Refinery Plant (P100)')}</div>
          <div class="pr-kpi-sub">Dhaka Division · Storage Loc: RM01</div>
        </div>
        <div class="pr-kpi-card">
          <div class="pr-kpi-label">Requisition Time</div>
          <div class="pr-kpi-val">${esc(pr.reqDate)} · ${esc(pr.reqTime)}</div>
          <div class="pr-kpi-sub red">Waiting ${esc(pr.waiting)} · Need by ${esc(pr.expDelivery)}</div>
        </div>
        <div class="pr-kpi-card">
          <div class="pr-kpi-label">Total Estimated Value</div>
          <div class="pr-kpi-val blue">BDT 43,14,000</div>
          <div class="pr-kpi-sub">2 Line Items · Not yet allocated to RFQ</div>
        </div>
      </div>

      <div class="pr-main-grid">
        <div class="pr-unified-card">
          <h2 class="pr-sec-title">Requisition line items</h2>
          <p class="pr-sec-sub">Approved PR lines synced from Core ERP with factory delivery &amp; accounting references.</p>
          <div class="pr-inner-table-wrap">
            <div class="table-scroll">
              <table class="data-table" style="min-width:600px">
                <thead>
                  <tr><th>Item</th><th>Qty</th><th>Est. Rate</th><th>Line Total</th><th>Cost Center</th><th>RFQ</th></tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      <div class="cell-primary">Item 10 · Refined sugar, ICUMSA 45</div>
                      <div class="cell-sub">100231 · Plant P100 · Need by 18 Dec 2026</div>
                    </td>
                    <td><strong style="color:#0F172A">24,000 KG</strong></td>
                    <td>BDT 126</td>
                    <td><strong style="color:#0F172A">BDT 30,24,000</strong></td>
                    <td>CC-RM-104</td>
                    <td>Unassigned</td>
                  </tr>
                  <tr>
                    <td>
                      <div class="cell-primary">Item 20 · Food-grade CO2</div>
                      <div class="cell-sub">100503 · Plant P100 · Need by 18 Dec 2026</div>
                    </td>
                    <td><strong style="color:#0F172A">60,000 KG</strong></td>
                    <td>BDT 21.5</td>
                    <td><strong style="color:#0F172A">BDT 12,90,000</strong></td>
                    <td>CC-RM-104</td>
                    <td>Unassigned</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <h2 class="pr-sec-title" style="margin-bottom:12px">Factory &amp; ERP reference</h2>
          <div class="pr-erp-panel">
            <div class="pr-erp-row"><span class="pr-erp-k">Company Code</span><span class="pr-erp-v">NFB1 (Northwind Foods BD)</span></div>
            <div class="pr-erp-row"><span class="pr-erp-k">GL Account</span><span class="pr-erp-v">510100 · Raw Material Consumption</span></div>
            <div class="pr-erp-row"><span class="pr-erp-k">Delivery Gate</span><span class="pr-erp-v">Gate B · Bulk Raw Material Bay</span></div>
            <div class="pr-erp-row"><span class="pr-erp-k">SAP PR Doc Ref</span><span class="pr-erp-v">EBAN-10004512 (Release 02)</span></div>
            <div class="pr-erp-row"><span class="pr-erp-k">Quality Cert Req.</span><span class="pr-erp-v">COA + Halal Batch Certificate</span></div>
            <div class="pr-erp-row"><span class="pr-erp-k">Last ERP Sync</span><span class="pr-erp-v green">22 Dec 2026 · 8:30 AM</span></div>
          </div>

          <h2 class="pr-sec-title" style="margin-bottom:12px">Requester note &amp; attachments</h2>
          <div class="pr-note-box">
            <p class="pr-note-text">"Line 1 sugar batch is needed for Q1 beverage bottling run. Food-grade CO2 tanker unloading requires pressure gauge log on arrival."</p>
            <div class="pr-note-files">
              <button type="button" class="pr-file-link" data-pr-file="Sugar_ICUMSA45_Spec_Sheet.pdf">📎 Sugar_ICUMSA45_Spec_Sheet.pdf</button>
              <button type="button" class="pr-file-link" data-pr-file="Gazipur_Plant_Safety_SOP.pdf">📎 Gazipur_Plant_Safety_SOP.pdf</button>
            </div>
          </div>
        </div>

        <aside class="pr-timeline-card">
          <h2 class="pr-sec-title">Timeline &amp; approvals</h2>
          <p class="pr-sec-sub">End-to-end requisition timestamps &amp; sign-offs.</p>
          <div class="pr-tl-list">
            <div class="pr-tl-item">
              <span class="pr-tl-dot blue"></span>
              <div class="pr-tl-title">Requisition created &amp; submitted</div>
              <div class="pr-tl-meta">By Asif Mahmud · Gazipur Plant (P100)</div>
              <div class="pr-tl-time">07 Dec 2026 · 10:40 AM</div>
            </div>
            <div class="pr-tl-item">
              <span class="pr-tl-dot green"></span>
              <div class="pr-tl-title">Plant Head technical check</div>
              <div class="pr-tl-meta">Approved by Tariqul Islam · GM Operations</div>
              <div class="pr-tl-time">07 Dec 2026 · 3:15 PM</div>
            </div>
            <div class="pr-tl-item">
              <span class="pr-tl-dot green"></span>
              <div class="pr-tl-title">Budget &amp; cost center verified</div>
              <div class="pr-tl-meta">Finance ERP Release 02 · CC-RM-104</div>
              <div class="pr-tl-time">08 Dec 2026 · 11:05 AM</div>
            </div>
            <div class="pr-tl-item">
              <span class="pr-tl-dot amber"></span>
              <div class="pr-tl-title">Awaiting buyer RFQ sourcing</div>
              <div class="pr-tl-meta">Assigned to Rafi Zaman · Elapsed 11d</div>
              <div class="pr-tl-urgent">Target Need-by: 18 Dec 2026</div>
            </div>
          </div>

          <div class="pr-contact-card">
            <div class="pr-kpi-label">Requester Contact</div>
            <div class="pr-kpi-val" style="font-size:13.5px;margin-bottom:3px">Asif Mahmud</div>
            <div class="pr-kpi-sub" style="margin-top:0">asif.mahmud@avl.com · +880 1711-000408<br/>Shift: Day A · Plant Admin Desk Ext. 412</div>
          </div>

          <button type="button" class="pr-proceed-btn" id="proceedRfqSideBtn">Proceed to RFQ Scope &amp; Items ›</button>
        </aside>
      </div>
    `;
    el.querySelector('#backReqsBtn').onclick = () => navigate('requisitions');
    el.querySelector('#exportPrPdfBtn').onclick = () => showToast(`Exported PR-${pr.prNo}.pdf`, 'info');
    el.querySelector('#proceedRfqBtn').onclick = () => navigate('rfq-builder');
    el.querySelector('#proceedRfqSideBtn').onclick = () => navigate('rfq-builder');
    el.querySelectorAll('[data-pr-file]').forEach(b => b.onclick = () => showToast(`Opening ${b.dataset.prFile}`, 'info'));
  }

  /* -------------------------------------------------------------------------
     3. My Approvals v2 (681:1928)
     ------------------------------------------------------------------------- */
  function renderApprovals(ctx) {
    const { state, el, navigate, showToast, updateBadges } = ctx;
    const all = state.approvals;
    const tabTypes = ['All', 'Enlistment', 'Foreclose', 'Prep', 'Commercial', 'Technical'];
    const apTab = state.apTab || 'All';
    const q = (state.apQuery || '').trim().toLowerCase();

    const filtered = all.filter(a => {
      const mTab = apTab === 'All' || a.type === apTab;
      const mQ = !q || `${a.type} ${a.title} ${a.ref} ${a.initiatedBy} ${a.email || ''} ${a.role} ${a.remarkTitle} ${a.remarkSub}`.toLowerCase().includes(q);
      return mTab && mQ;
    });

    if (state.apSort === 'newest') {
      filtered.sort((a, b) => new Date(b.since.replace(',', '')) - new Date(a.since.replace(',', '')));
    } else {
      filtered.sort((a, b) => new Date(a.since.replace(',', '')) - new Date(b.since.replace(',', '')));
    }

    const selected = all.filter(a => a.selected);
    const selTypes = [...new Set(selected.map(a => a.type))].join(', ');
    const countFor = t => t === 'All' ? all.length : all.filter(a => a.type === t).length;
    const pillTone = t => t === 'Foreclose' ? 'amber' : t === 'Commercial' ? 'green' : t === 'Prep' ? 'purple' : '';

    el.innerHTML = `
      <div class="page-header">
        <div>
          <div class="page-title-row">
            <h1 class="page-title">My approvals</h1>
          </div>
        </div>
      </div>

      <div class="tab-row" id="apTabsRow">
        ${tabTypes.map(t => `
          <button class="tab-pill ${apTab === t ? 'active' : ''}" data-ap-tab="${t}">
            ${t} <span class="tab-count ${apTab === t ? '' : pillTone(t)}">${countFor(t)}</span>
          </button>
        `).join('')}
      </div>

      <div class="table-card full-height">
        <div class="table-toolbar">
          <div class="toolbar-left" style="flex:1">
            <div class="smart-search-wrap" id="apSearchWrap">
              <svg class="smart-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
              <input
                type="text"
                class="smart-search-input"
                id="apSearch"
                value="${esc(state.apQuery || '')}"
                placeholder="Search by RFQ, vendor, initiator, or remark..."
                autocomplete="off"
              />
              <div class="smart-search-right">
                ${state.apQuery
                  ? `<span class="smart-search-count">${filtered.length} ${filtered.length === 1 ? 'match' : 'matches'}</span><button type="button" class="smart-search-clear" id="apSearchClear" title="Clear search">✕</button>`
                  : `<span class="smart-search-kbd">Ctrl K</span>`}
              </div>
              <div class="smart-search-hints">
                <div class="hints-label">Quick search suggestions</div>
                <div class="hints-chips">
                  ${['RFQ-1040','RFQ-1042','RFQ-1037','EN-32','Rafi Zaman','Rehana Akter','90-day'].map(chip => `<button type="button" class="hint-chip" data-ap-chip="${esc(chip)}">${esc(chip)}</button>`).join('')}
                </div>
              </div>
            </div>
          </div>
          <div class="toolbar-right">
            <select class="filter-select" id="apSortSelect">
              <option value="oldest" ${state.apSort === 'oldest' ? 'selected' : ''}>Sort: Oldest First</option>
              <option value="newest" ${state.apSort === 'newest' ? 'selected' : ''}>Sort: Newest First</option>
            </select>
          </div>
        </div>
        <div class="table-scroll">
          <table class="data-table approvals-table">
            <thead>
              <tr>
                <th style="width:46px"><input type="checkbox" class="approvals-checkbox" id="apCheckAll" aria-label="Select all approvals" ${filtered.length && filtered.every(a => a.selected) ? 'checked' : ''} /></th>
                <th style="width:136px">Type</th>
                <th>Reference</th>
                <th>Initiated By</th>
                <th>Remarks</th>
                <th>Since</th>
                <th style="text-align:right;width:210px">Action</th>
              </tr>
            </thead>
            <tbody id="apTbody">
              ${(() => {
                const hl = text => {
                  const safe = esc(text);
                  if (!q) return safe;
                  const rx = new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
                  return safe.replace(rx, '<mark class="search-hl">$1</mark>');
                };
                return filtered.length ? filtered.map(a => `
                  <tr class="row-accent-${a.accent} ${a.selected ? 'selected' : ''}">
                    <td><input type="checkbox" class="approvals-checkbox ap-check" data-ap-id="${esc(a.id)}" ${a.selected ? 'checked' : ''} aria-label="Select ${esc(a.title)}" /></td>
                    <td><span class="ap-type-pill ${badgeClass(a.type)}">${hl(a.type)}</span></td>
                    <td><div class="ap-title">${hl(a.title)}</div><div class="ap-sub">${hl(a.ref)}</div></td>
                    <td><div class="ap-initiator">${hl(a.initiatedBy)}</div><div class="ap-sub">${hl(a.email || a.role)}</div></td>
                    <td>
                      <div class="${a.mode === 'decide' ? 'ap-remark-bold' : 'ap-remark-calm'}">${hl(a.remarkTitle)}</div>
                      <div class="${a.remarkTone === 'amber' ? 'cell-amber' : a.remarkTone === 'purple' ? 'cell-blue' : 'ap-sub'}">${hl(a.remarkSub)}</div>
                    </td>
                    <td class="ap-since">${esc(a.since)}</td>
                    <td style="text-align:right;white-space:nowrap">
                      ${a.mode === 'decide'
                        ? `<button class="ap-action-btn ap-btn-reject" data-ap-reject="${a.id}" style="margin-right:8px">Reject</button><button class="ap-action-btn ap-btn-approve" data-ap-approve="${a.id}">Approve</button>`
                        : `<button class="ap-action-btn ap-btn-review" data-ap-review="${a.id}">Review ›</button>`}
                    </td>
                  </tr>
                `).join('') : `<tr><td colspan="7" style="text-align:center;padding:48px;color:#64748B;font-size:13.5px">${all.length ? 'No approvals match this filter.' : 'All approvals completed!'}</td></tr>`;
              })()}
            </tbody>
          </table>
        </div>
        ${selected.length ? `
          <div class="selection-bar-wrap">
            <div class="selection-bar">
              <span class="sel-count">${selected.length}</span>
              <div>
                <div class="cell-primary">${selected.length} ${selected.length === 1 ? 'approval' : 'approvals'} selected</div>
                <div class="cell-sub">Types: ${esc(selTypes)}</div>
              </div>
              <button class="btn btn-primary btn-sm" id="apBulkApproveBtn">Approve Selected</button>
              <button class="btn btn-danger-soft btn-sm" id="apBulkRejectBtn">Reject Selected</button>
              <button class="btn btn-outline btn-xs" id="apClearSelBtn" title="Clear selection">✕</button>
            </div>
          </div>
        ` : ''}
        ${renderFooter(filtered.length ? `1–${filtered.length} of ${filtered.length}` : '0 of 0')}
      </div>
    `;

    // Tabs, sort & creative smart search
    el.querySelectorAll('[data-ap-tab]').forEach(b => b.onclick = () => {
      state.apTab = b.dataset.apTab;
      renderApprovals(ctx);
    });
    el.querySelector('#apSortSelect').onchange = e => {
      state.apSort = e.target.value;
      renderApprovals(ctx);
    };
    const apSearchWrap = el.querySelector('#apSearchWrap');
    const apSearchInput = el.querySelector('#apSearch');
    apSearchInput.onfocus = () => { if (!apSearchInput.value) apSearchWrap.classList.add('show-hints'); };
    apSearchInput.onblur = () => setTimeout(() => apSearchWrap.classList.remove('show-hints'), 150);
    apSearchInput.oninput = e => {
      state.apQuery = e.target.value;
      const pos = e.target.selectionStart;
      renderApprovals(ctx);
      const inp = el.querySelector('#apSearch');
      if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
    };
    if (el.querySelector('#apSearchClear')) {
      el.querySelector('#apSearchClear').onclick = () => {
        state.apQuery = '';
        renderApprovals(ctx);
        el.querySelector('#apSearch')?.focus();
      };
    }
    el.querySelectorAll('[data-ap-chip]').forEach(ch => {
      ch.onmousedown = e => {
        e.preventDefault();
        state.apQuery = ch.dataset.apChip;
        renderApprovals(ctx);
        el.querySelector('#apSearch')?.focus();
      };
    });

    // Bulk checkboxes
    el.querySelector('#apCheckAll').onchange = e => {
      filtered.forEach(a => { a.selected = e.target.checked; });
      renderApprovals(ctx);
    };
    el.querySelectorAll('.ap-check').forEach(cb => cb.onchange = e => {
      const row = all.find(a => a.id === cb.dataset.apId);
      if (row) row.selected = e.target.checked;
      renderApprovals(ctx);
    });

    // Right-side Review / Decision Drawer (Single or Bulk)
    function openApprovalDrawer(items, preferredDecision = 'approve') {
      const backdrop = document.getElementById('approvalDrawerBackdrop');
      const titleEl = document.getElementById('drawerTitle');
      const bodyEl = document.getElementById('drawerBody');
      const closeBtn = document.getElementById('drawerCloseBtn');
      if (!backdrop || !items.length) return;

      const isBulk = items.length > 1;
      const first = items[0];
      titleEl.textContent = isBulk ? `Review ${items.length} Selected Requests` : `Review ${first.type} Request`;

      const summaryHtml = isBulk ? `
        <div class="drawer-summary-card">
          <div class="drawer-summary-top">
            <span class="status-badge status-blue">${items.length} Selected</span>
            <span class="drawer-summary-ref">${esc([...new Set(items.map(i => i.type))].join(', '))}</span>
          </div>
          <div class="drawer-summary-line">
            ${items.map(i => `<div><strong>${esc(i.ref.split('•')[0].trim())}</strong> · ${esc(i.title)}</div>`).join('')}
          </div>
        </div>
      ` : `
        <div class="drawer-summary-card">
          <div class="drawer-summary-top">
            <span class="status-badge ${badgeClass(first.type)}">${esc(first.type)}</span>
            <span class="drawer-summary-ref">${esc(first.ref.split('•')[0].trim())} · ${esc(first.title)}</span>
          </div>
          <div class="drawer-summary-line">Initiated by: <strong>${esc(first.initiatedBy)}</strong> (${esc(first.role)})</div>
          <div class="drawer-summary-line">Initiator remarks: ${esc(first.remarkTitle)}. ${esc(first.remarkSub)}.</div>
        </div>
      `;

      const isRejectMode = preferredDecision === 'reject';

      bodyEl.innerHTML = `
        ${summaryHtml}
        <div>
          <label class="drawer-field-label" for="drawerRemarks" id="drawerRemarksLabel">
            Approver remarks
            <span class="drawer-req-star ${isRejectMode ? '' : 'hidden'}" id="drawerReqStar" title="Required for rejection">*</span>
            <span class="drawer-opt-tag" id="drawerOptTag">${isRejectMode ? '(required for rejection)' : '(optional)'}</span>
          </label>
          <textarea
            id="drawerRemarks"
            class="drawer-textarea"
            placeholder="${isRejectMode ? 'Add mandatory reason for rejection...' : 'Add optional remarks for approval...'}"
          ></textarea>
          <p class="drawer-error-msg hidden" id="drawerErrorMsg">Comment is required when rejecting a request.</p>
        </div>
        <div class="drawer-decision-label">Decision</div>
        <div class="drawer-decision-row">
          <button type="button" class="drawer-btn-reject ${isRejectMode ? 'active' : ''}" id="drawerRejectBtn">Reject</button>
          <button type="button" class="drawer-btn-approve ${!isRejectMode ? 'active' : ''}" id="drawerApproveBtn">Approve</button>
        </div>
      `;

      const closeDrawer = () => {
        backdrop.classList.add('hidden');
        backdrop.setAttribute('aria-hidden', 'true');
        document.removeEventListener('keydown', onEsc);
      };
      const onEsc = e => { if (e.key === 'Escape') closeDrawer(); };

      backdrop.classList.remove('hidden');
      backdrop.setAttribute('aria-hidden', 'false');
      closeBtn.onclick = closeDrawer;
      backdrop.onclick = e => { if (e.target === backdrop) closeDrawer(); };
      document.addEventListener('keydown', onEsc);

      const remarksEl = document.getElementById('drawerRemarks');
      const errEl = document.getElementById('drawerErrorMsg');
      const starEl = document.getElementById('drawerReqStar');
      const optEl = document.getElementById('drawerOptTag');
      remarksEl.oninput = () => {
        remarksEl.classList.remove('error');
        errEl.classList.add('hidden');
      };
      setTimeout(() => remarksEl.focus(), 60);

      const removeIds = new Set(items.map(i => i.id));

      document.getElementById('drawerRejectBtn').onclick = () => {
        const comment = remarksEl.value.trim();
        starEl.classList.remove('hidden');
        optEl.textContent = '(required for rejection)';
        remarksEl.placeholder = 'Add mandatory reason for rejection...';
        if (!comment) {
          remarksEl.classList.add('error');
          errEl.classList.remove('hidden');
          remarksEl.focus();
          return;
        }
        state.approvals = state.approvals.filter(a => !removeIds.has(a.id));
        closeDrawer();
        updateBadges();
        showToast(isBulk ? `Rejected ${items.length} requests with remarks.` : `Rejected: ${first.title}`, 'warn');
        renderApprovals(ctx);
      };

      document.getElementById('drawerApproveBtn').onclick = () => {
        const comment = remarksEl.value.trim();
        state.approvals = state.approvals.filter(a => !removeIds.has(a.id));
        closeDrawer();
        updateBadges();
        const suffix = comment ? ' (with remarks)' : '';
        showToast(isBulk ? `Approved ${items.length} requests${suffix}.` : `Approved: ${first.title}${suffix}`);
        renderApprovals(ctx);
      };
    }

    // Bulk actions → open right-side drawer
    if (el.querySelector('#apBulkApproveBtn')) {
      el.querySelector('#apBulkApproveBtn').onclick = () => openApprovalDrawer(selected, 'approve');
    }
    if (el.querySelector('#apBulkRejectBtn')) {
      el.querySelector('#apBulkRejectBtn').onclick = () => openApprovalDrawer(selected, 'reject');
    }
    if (el.querySelector('#apClearSelBtn')) {
      el.querySelector('#apClearSelBtn').onclick = () => {
        all.forEach(a => { a.selected = false; });
        renderApprovals(ctx);
      };
    }

    // Rich Details Review Drawer (when clicking "Review ›")
    function openDetailedReviewDrawer(item) {
      const backdrop = document.getElementById('approvalDrawerBackdrop');
      const drawerEl = document.getElementById('approvalDrawer');
      const titleEl = document.getElementById('drawerTitle');
      const bodyEl = document.getElementById('drawerBody');
      const closeBtn = document.getElementById('drawerCloseBtn');
      if (!backdrop || !item) return;

      drawerEl.classList.add('wide');
      const refCode = item.ref.split('•')[0].trim();
      titleEl.textContent = `${refCode} · ${item.title}`;

      const isEnlist = item.type === 'Enlistment';
      const detailRows = isEnlist ? [
        ['Contact', `Nusrat Jahan`],
        ['Email', `<a href="mailto:enlist@padmaflavour.example">enlist@padmaflavour.example</a>`],
        ['Phone', `+880 1700-000195`],
        ['Group', `Flavours`],
        ['Approvers', `<span class="clean-approver-cur">Tanvir Ahmed</span> <span style="color:#94A3B8;margin:0 4px">→</span> Rehana Akter`],
        ['ERP code', `<span style="color:#94A3B8">—</span>`]
      ] : [
        ['Initiated by', `${esc(item.initiatedBy)} <span style="color:#64748B">(${esc(item.role)})</span>`],
        ['Split', `70% Eastern Sugar · 30% Delta Agro`],
        ['Total', `<strong>BDT 1.08 Cr</strong> <span style="color:#15803D;font-size:12px;margin-left:4px">-2.0% vs PR</span>`],
        ['Approvers', `<span class="clean-approver-cur">Rehana Akter</span> <span style="color:#94A3B8;margin:0 4px">→</span> Nasreen Haque`]
      ];

      const docs = isEnlist ? [
        ['Trade licence', 'trade-licence.pdf'],
        ['TIN certificate', 'tin-certificate.pdf'],
        ['BIN / VAT registration', 'bin-vat-registration.pdf'],
        ['Bank certificate', 'bank-certificate.pdf'],
        ['Company profile', 'company-profile.pdf']
      ] : [
        ['Commercial comparison', 'cs-rfq-1037.pdf'],
        ['Budget verification', 'budget-q1-2027.pdf']
      ];

      const logs = isEnlist ? [
        { time: '8 Dec 2026, 4:00 PM', actor: 'Farhana Rahman', desc: 'Sent for approval' },
        { time: '7 Dec 2026, 3:45 PM', actor: 'Padma Flavour House', desc: 'Uploaded 5 documents' },
        { time: '4 Dec 2026, 10:30 AM', actor: 'Farhana Rahman', desc: 'Enlistment request raised' }
      ] : [
        { time: '7 Dec 2026, 9:30 AM', actor: 'Rehana Akter', desc: 'Submitted 70/30 split for approval' },
        { time: '6 Dec 2026, 4:15 PM', actor: 'Mizanur Rahman', desc: 'Technical check completed (5/5)' },
        { time: '2 Dec 2026, 11:20 AM', actor: 'Rafi Zaman', desc: 'Sealed bids opened' }
      ];

      bodyEl.className = 'drawer-body-clean';
      bodyEl.innerHTML = `
        <div class="drawer-status-inline ${isEnlist ? 'amber' : 'green'}">
          <span class="dot"></span>
          ${isEnlist ? 'In approval · Level 1 of 2' : 'Commercial approval · Stage 1 of 2'}
        </div>

        <div class="clean-section">
          <div class="clean-kv">
            ${detailRows.map(([k, v]) => `
              <div class="clean-kv-row">
                <span class="clean-kv-k">${esc(k)}</span>
                <span class="clean-kv-v">${v}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="clean-section">
          <div class="clean-section-title">Documents (${docs.length})</div>
          <div class="clean-doc-list">
            ${docs.map(([n, f]) => `
              <button type="button" class="clean-doc-row" data-preview-doc="${esc(f)}">
                <span class="clean-doc-title">${esc(n)}</span>
                <span class="clean-doc-meta">${esc(f)} ↗</span>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="clean-section">
          <label class="clean-section-title" for="revComment" style="display:block;margin-bottom:8px">
            Comment <span id="revReqHint" style="text-transform:none;letter-spacing:0;font-weight:500;color:#94A3B8">(optional)</span>
          </label>
          <textarea id="revComment" class="clean-comment" placeholder="Write a comment..."></textarea>
          <p class="drawer-error-msg hidden" id="revErrorMsg">Please add a comment before rejecting.</p>
          <div class="clean-actions">
            <button type="button" class="clean-btn-approve" id="revApproveBtn">Approve</button>
            <button type="button" class="clean-btn-reject" id="revRejectBtn">Reject</button>
            ${item.route && !isEnlist ? `<button type="button" class="clean-link-right" id="revOpenFullSheet">Full sheet ›</button>` : ''}
          </div>
        </div>

        <div class="clean-section">
          <div class="clean-section-title">Activity</div>
          <div class="clean-log">
            ${logs.map(l => `
              <div class="clean-log-item">
                <span class="clean-log-dot"></span>
                <div class="clean-log-main"><strong>${esc(l.actor)}</strong> — ${esc(l.desc)}</div>
                <div class="clean-log-time">${esc(l.time)}</div>
              </div>
            `).join('')}
          </div>
        </div>
      `;

      const closeDrawer = () => {
        backdrop.classList.add('hidden');
        drawerEl.classList.remove('wide');
        bodyEl.className = 'drawer-body';
        backdrop.setAttribute('aria-hidden', 'true');
        document.removeEventListener('keydown', onEsc);
      };
      const onEsc = e => { if (e.key === 'Escape') closeDrawer(); };

      backdrop.classList.remove('hidden');
      backdrop.setAttribute('aria-hidden', 'false');
      closeBtn.onclick = closeDrawer;
      backdrop.onclick = e => { if (e.target === backdrop) closeDrawer(); };
      document.addEventListener('keydown', onEsc);

      bodyEl.querySelectorAll('[data-preview-doc]').forEach(btn => {
        btn.onclick = () => showToast(`Opening ${btn.dataset.previewDoc}`, 'info');
      });
      if (document.getElementById('revOpenFullSheet')) {
        document.getElementById('revOpenFullSheet').onclick = () => { closeDrawer(); navigate(item.route); };
      }

      const commentEl = document.getElementById('revComment');
      const errEl = document.getElementById('revErrorMsg');
      const reqHint = document.getElementById('revReqHint');
      commentEl.oninput = () => { commentEl.classList.remove('error'); errEl.classList.add('hidden'); };

      document.getElementById('revApproveBtn').onclick = () => {
        const txt = commentEl.value.trim();
        state.approvals = state.approvals.filter(a => a.id !== item.id);
        closeDrawer();
        updateBadges();
        showToast(`Approved: ${item.title}${txt ? ' (with comment)' : ''}`);
        renderApprovals(ctx);
      };

      document.getElementById('revRejectBtn').onclick = () => {
        const txt = commentEl.value.trim();
        reqHint.textContent = '* required';
        reqHint.style.color = '#DC2626';
        if (!txt) {
          commentEl.classList.add('error');
          errEl.classList.remove('hidden');
          commentEl.focus();
          return;
        }
        state.approvals = state.approvals.filter(a => a.id !== item.id);
        closeDrawer();
        updateBadges();
        showToast(`Rejected: ${item.title}`, 'warn');
        renderApprovals(ctx);
      };
    }

    // Single-row actions → open right-side drawer
    el.querySelectorAll('[data-ap-approve]').forEach(b => b.onclick = () => {
      const item = state.approvals.find(x => x.id === b.dataset.apApprove);
      if (item) openApprovalDrawer([item], 'approve');
    });
    el.querySelectorAll('[data-ap-reject]').forEach(b => b.onclick = () => {
      const item = state.approvals.find(x => x.id === b.dataset.apReject);
      if (item) openApprovalDrawer([item], 'reject');
    });
    el.querySelectorAll('[data-ap-review]').forEach(b => b.onclick = () => {
      const item = state.approvals.find(x => x.id === b.dataset.apReview);
      if (item) openDetailedReviewDrawer(item);
    });
  }

  /* -------------------------------------------------------------------------
     4. All RFQs (444:398) + Live Auction + Ready to Open
     ------------------------------------------------------------------------- */
  function renderRfqs(ctx, mode = 'all') {
    const { state, el, navigate } = ctx;
    let list = state.rfqs;
    let heading = 'RFQs';
    if (mode === 'live') { list = state.rfqs.filter(r => r.status === 'Bidding'); heading = 'Live Auctions'; }
    else if (mode === 'ready') { list = state.rfqs.filter(r => ['In Progress', 'Bidding'].includes(r.status)); heading = 'Ready to Open'; }
    else if (state.rfqTab !== 'All') list = state.rfqs.filter(r => r.status === state.rfqTab);

    el.innerHTML = `
      <div class="page-header">
        <div class="page-title-row">
          <h1 class="page-title">${heading}</h1>
          ${mode === 'all' ? `
            <div class="tab-row" style="margin:0">
              ${[['All',11],['Draft',4],['In Progress',3],['Open',3],['Canceled',1]].map(([t,n]) => `
                <button class="tab-pill ${state.rfqTab === t ? 'active' : ''}" data-rfq-tab="${t}">${t} <span class="tab-count">${t === 'All' ? state.rfqs.length : n}</span></button>
              `).join('')}
            </div>
          ` : ''}
        </div>
        <button class="btn btn-primary btn-sm" id="newRfqBtn">+ New RFQ</button>
      </div>
      <div class="table-card full-height">
        <div class="table-toolbar">
          <div class="toolbar-left">${searchBarHtml('Search RFQ, name, item, PR no.', '', 'rfqSearch')}<button class="btn btn-outline btn-sm">Filters</button></div>
        </div>
        <div class="table-scroll">
          <table class="data-table">
            <thead><tr><th>RFQ ↓</th><th>Purchase Group</th><th>Floating</th><th>Deadline</th><th>Opened</th><th>From PR</th><th>Status</th><th>Line Item Status</th><th>Lines</th><th>Actions</th></tr></thead>
            <tbody>
              ${list.map(r => `
                <tr>
                  <td><div class="cell-primary">${esc(r.title)}</div><div class="cell-sub">${esc(r.code)}</div></td>
                  <td><div class="cell-primary">${esc(r.pg)}</div><div class="cell-sub">${esc(r.pgDesc)}</div></td>
                  <td>${esc(r.floating)}</td>
                  <td><div class="cell-primary">${esc(r.deadline)}</div>${r.deadlineNote ? `<div class="cell-red">${esc(r.deadlineNote)}</div>` : ''}</td>
                  <td>${esc(r.opened)}</td>
                  <td>${esc(r.fromPr)}</td>
                  <td><span class="status-badge ${badgeClass(r.status)}"><span class="status-dot"></span>${esc(r.status)}</span></td>
                  <td style="font-size:11px;max-width:210px">${r.lineStatus === 'Processed' ? `<span style="color:var(--green-text);font-weight:600">${esc(r.lineStatus)}</span>` : esc(r.lineStatus)}</td>
                  <td><span class="cell-link" data-open-rfq="${esc(r.code)}">${esc(r.lines)}</span></td>
                  <td><button class="btn btn-outline btn-xs" data-open-rfq="${esc(r.code)}">Open ›</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        ${renderFooter(`1–${list.length} of ${list.length}`)}
      </div>
    `;
    el.querySelector('#newRfqBtn').onclick = () => { state.rfqWiz = null; state.rfqStep = 1; navigate('rfq-builder'); };
    el.querySelectorAll('[data-rfq-tab]').forEach(b => b.onclick = () => { state.rfqTab = b.dataset.rfqTab; renderRfqs(ctx, mode); });
    el.querySelectorAll('[data-open-rfq]').forEach(b => b.onclick = () => {
      if (b.dataset.openRfq === 'RFQ-1039') navigate('eval-tech-sheet');
      else if (b.dataset.openRfq === 'RFQ-1037') navigate('eval-comm-sheet');
      else navigate('rfq-builder');
    });
  }

  /* -------------------------------------------------------------------------
     5. Complete 5-Step RFQ Builder Process (Figma 457:3295 — All 17 Frames)
     ------------------------------------------------------------------------- */
  function renderRfqBuilder(ctx) {
    const { state, el, navigate, openModal, closeModal, showToast, updateBadges } = ctx;
    // Start fresh in exact Figma Empty State (457:1967)
    if (!state.rfqWiz) {
      state.rfqWiz = {
        code: 'RFQ-1052',
        title: '',
        category: 'Raw Material',
        pg: 'RM · Raw Material',
        sourceMode: 'pr', // 'pr' | 'spot'
        template: 'TP-01', // 'TP-01' | 'TP-03'
        optTrend: false,
        optCost: false,
        items: [],
        spotItems: [
          { code: '100245', name: 'Full cream milk powder 26%', group: 'Dairy', qty: 1000, uom: 'KG', rate: 515.00, plantCode: 'P100', plantName: 'Dhaka beverage plant', needBy: '16 Dec 2026', estLakh: 5.15 }
        ],
        vendors: [
          { id: 'v1', name: 'Delta Agro Foods', erp: '210045', enlisted: true, groups: 'Flour and grains, Oils and fats', contact: 'Rashed Karim', email: 'sales@deltaagro.example', rating: '4.5', invited: true, excludeReason: '' },
          { id: 'v2', name: 'Meghna Oil Refinery', erp: '210089', enlisted: true, groups: 'Oils and fats', contact: 'Nadia Islam', email: 'nadia@meghnaoil.example', rating: '4.3', invited: true, excludeReason: '' },
          { id: 'v3', name: 'Rupsha Trading', erp: '210177', enlisted: true, groups: 'Oils and fats, Cocoa', contact: 'Arif Chowdhury', email: 'arif@rupsha.example', rating: 'Paused', invited: false, excludeReason: 'Capacity hold (Q1)' },
          { id: 'v4', name: 'Padma Edible Oils', erp: '210312', enlisted: true, groups: 'Oils and fats, Flour and grains', contact: 'Jahid Hossain', email: 'jahid@padmaoils.example', rating: '4.1', invited: true, excludeReason: '' },
          { id: 'v5', name: 'Bengal Cocoa & Ingredients', erp: '', enlisted: false, groups: 'Cocoa', contact: 'Tanvir Ahmed', email: 'tanvir@bengalcocoa.example · +880 1711-009922', rating: 'Pending KYC', invited: true, excludeReason: '' }
        ],
        method: 'Live Reverse Auction',
        incoterms: 'DDP',
        payment: 'Net 30 days from GRN',
        validity: '30d validity',
        evalMode: 'Open Rank • Technical First',
        minStep: '0.5% min step',
        autoExtend: '+3m auto-extend',
        preset: 'standard',
        publishAt: '10 Dec 2026 · 9:00 AM',
        closeAt: '16 Dec 2026 · 5:00 PM',
        auctionWindow: '23 Dec 2026 · 11:00 AM (45 mins)'
      };
    }

    const w = state.rfqWiz;
    const step = state.rfqStep || 1;
    const matView = state.rfqMatrixView || (w.template === 'TP-03' ? 'price' : 'spec');
    const isSpot = w.sourceMode === 'spot';
    const activeItems = isSpot ? w.spotItems : w.items;
    const estLakh = isSpot
      ? w.spotItems.reduce((s, i) => s + Number(i.estLakh || 0), 0)
      : w.items.reduce((s, i) => s + Number(i.totalLakh || 0), 0);
    const invitedVendors = w.vendors.filter(v => v.invited);
    const excludedWithReason = w.vendors.filter(v => !v.invited && v.excludeReason);
    const steps = ['Scope & Items', 'Evaluation Matrix', 'Vendors', 'Terms & Method', 'Schedule & Publish'];

    const openVendorPreview = () => {
      const existing = document.getElementById('vendorPortalOverlay');
      if (existing) existing.remove();

      const overlay = document.createElement('div');
      overlay.id = 'vendorPortalOverlay';
      overlay.className = 'vp-page-overlay';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-label', 'Supplier Bidding Portal Preview');
      document.body.appendChild(overlay);
      const prevBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      const svgCheck = `<svg class="ic-check" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.4L6.6 11.5L12.5 4.8"/></svg>`;
      const svgChev = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>`;
      const svgBack = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="width:14px;height:14px"><path d="M19 12H5M11 18l-6-6 6-6"/></svg>`;
      const svgLock = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:13px;height:13px;flex-shrink:0"><rect x="4" y="11" width="16" height="9" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`;

      const rfqCode = w.code || 'RFQ-1050';
      const displayEstLakh = estLakh > 0 ? estLakh.toFixed(1) : '77.7';
      const preset = w.preset || 'standard';
      const subDateStr = preset === 'urgent' ? '18 Dec 2026' : preset === 'extended' ? '25 Dec 2026' : '21 Dec 2026';
      const aucDateStr = preset === 'urgent' ? '20 Dec 2026' : preset === 'extended' ? '28 Dec 2026' : '23 Dec 2026';
      const closesLabel = preset === 'urgent' ? '1d 6h left' : preset === 'extended' ? '8d 6h left' : '4d 6h left';
      const partialAllowed = w.allowPartial !== false;
      const invitedList = invitedVendors.length
        ? invitedVendors.map(v => ({
            id: v.name,
            label: v.erp && !String(v.erp).includes('One-time') ? `${v.name} (${v.erp})` : `${v.name} (Pending KYC)`,
            unreg: !!v.unreg
          }))
        : [
            { id: 'Delta Agro Foods', label: 'Delta Agro Foods (ERP 210045)', unreg: false },
            { id: 'Meghna Oil Refinery', label: 'Meghna Oil Refinery (ERP 210089)', unreg: false },
            { id: 'Padma Edible Oils', label: 'Padma Edible Oils (ERP 210312)', unreg: false },
            { id: 'Bengal Cocoa & Ingredients', label: 'Bengal Cocoa & Ingredients (Pending KYC)', unreg: true }
          ];

      const fmtMoney = (n, decimals = 2) => Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
      const fmtInt = n => Math.round(Number(n || 0)).toLocaleString('en-US');

      const vpState = {
        vendorId: invitedList[0].id,
        complianceUploaded: false,
        complianceFile: 'DeltaAgro_Compliance_Bundle_2026.pdf',
        termsAccepted: false,
        items: [
          {
            id: 1, name: 'Wheat flour, biscuit grade', shortName: '1. Wheat flour', plant: 'Dhaka Plant (P100)',
            qty: 50000, unit: 'KG', quoted: true, unitPrice: 52.00, vat: 0, ait: 0, disc: 0, lead: 7,
            remarks: 'Fresh milled batch, 25kg food-grade woven PP bags, local origin.',
            activeTab: 'cost', // 'cost' | 'sched' | 'remarks' | null
            costHeads: [
              { label: 'Base raw material', val: 42.00 },
              { label: 'Processing & milling', val: 4.50 },
              { label: 'Food-grade packaging', val: 2.50 },
              { label: 'Transport & unloading', val: 2.00 },
              { label: 'Quality lab & COA', val: 1.00 }
            ],
            schedule: [
              { label: 'Jan 2027', target: 20000, val: 20000 },
              { label: 'Feb 2027', target: 15000, val: 15000 },
              { label: 'Mar 2027', target: 15000, val: 15000 }
            ],
            questions: [
              { q: 'Q1. Confirm moisture content (≤ 13.5%) & ash level (≤ 0.55%) per batch COA *', type: 'select', val: 'Yes, compliant', options: ['Select Yes / No', 'Yes, compliant', 'No, deviation noted'] },
              { q: 'Q2. Remaining shelf life on arrival (Months) *', type: 'text', val: '6 Months', hint: 'Min. 80% total shelf life required' }
            ]
          },
          {
            id: 2, name: 'Refined palm olein', shortName: '2. Palm olein', plant: 'Gazipur Plant (P200)',
            qty: 25000, unit: 'L', quoted: true, unitPrice: 142.00, vat: 0, ait: 0, disc: 0, lead: 10,
            remarks: '', activeTab: null,
            costHeads: [
              { label: 'Base refined oil', val: 0 },
              { label: 'Refining overhead', val: 0 },
              { label: 'Bulk / drum packing', val: 0 },
              { label: 'Transport & unloading', val: 0 },
              { label: 'Quality lab & COA', val: 0 }
            ],
            schedule: [
              { label: 'Jan 2027', target: 10000, val: 10000 },
              { label: 'Feb 2027', target: 8000, val: 8000 },
              { label: 'Mar 2027', target: 7000, val: 7000 }
            ],
            questions: [
              { q: 'Q1. Confirm Free Fatty Acid (FFA ≤ 0.1%) & Peroxide Value per batch COA *', type: 'select', val: '', options: ['Select Yes / No', 'Yes, compliant', 'No, deviation noted'] }
            ]
          },
          {
            id: 3, name: 'Cocoa powder, alkalized', shortName: '3. Cocoa powder', plant: 'Dhaka Plant (P100)',
            qty: 3000, unit: 'KG', quoted: false, unitPrice: 640.00, vat: 0, ait: 0, disc: 0, lead: 14,
            remarks: '', activeTab: null,
            costHeads: [
              { label: 'Base cocoa powder', val: 0 },
              { label: 'Alkalizing overhead', val: 0 },
              { label: 'Foil kraft packaging', val: 0 },
              { label: 'Transport & unloading', val: 0 },
              { label: 'Quality lab & COA', val: 0 }
            ],
            schedule: [
              { label: 'Jan 2027', target: 1000, val: 1000 },
              { label: 'Feb 2027', target: 1000, val: 1000 },
              { label: 'Mar 2027', target: 1000, val: 1000 }
            ],
            questions: [
              { q: 'Q1. Confirm fat content (10–12%) & pH (6.8–7.4) per batch COA *', type: 'select', val: '', options: ['Select Yes / No', 'Yes, compliant', 'No, deviation noted'] }
            ]
          }
        ]
      };

      const termsClauses = [
        'All food-grade raw materials must arrive with an original Batch Certificate of Analysis (COA).',
        'Minimum 80% shelf life remaining at the time of unloading at Dhaka / Gazipur plants.',
        'Quoted prices remain firm for the 30-day validity period; VAT & AIT deducted per NBR rules.',
        'Supplier bears transit insurance and unloading labor charges up to the designated plant bay.'
      ];

      const getCostSum = it => it.costHeads.reduce((s, c) => s + (parseFloat(c.val) || 0), 0);
      const isCostComplete = it => { const s = getCostSum(it); return s > 0 && Math.abs(s - (parseFloat(it.unitPrice) || 0)) < 0.01; };
      const getSchedSum = it => it.schedule.reduce((s, m) => s + (parseFloat(m.val) || 0), 0);
      const isSchedComplete = it => Math.abs(getSchedSum(it) - it.qty) < 0.5;
      const getLineBase = it => it.quoted ? (parseFloat(it.unitPrice) || 0) * it.qty : 0;
      const getLineStats = it => {
        const base = getLineBase(it);
        const discAmt = base * ((parseFloat(it.disc) || 0) / 100);
        const net = Math.max(0, base - discAmt);
        return { base, discAmt, vatAmt: net * ((parseFloat(it.vat) || 0) / 100), aitAmt: net * ((parseFloat(it.ait) || 0) / 100) };
      };
      const getQAnsweredCount = it => it.questions.filter(q => q.val && q.val !== 'Select Yes / No').length;

      const computeTotals = () => {
        const quotedItems = vpState.items.filter(i => i.quoted);
        let subtotal = 0, totalVat = 0, totalAit = 0, totalDisc = 0;
        quotedItems.forEach(it => {
          const st = getLineStats(it);
          subtotal += st.base; totalDisc += st.discAmt; totalVat += st.vatAmt; totalAit += st.aitAmt;
        });
        const grand = Math.max(0, subtotal - totalDisc) + totalVat + totalAit;
        const missingCost = quotedItems.filter(i => !isCostComplete(i));
        const pendingQItems = quotedItems.filter(i => getQAnsweredCount(i) < i.questions.length);
        const issues = [];
        if (!quotedItems.length) issues.push({ type: 'none', text: 'Select at least 1 item to quote', itemId: 1 });
        if (missingCost.length) issues.push({ type: 'cost', text: `Complete Item ${missingCost.map(x => x.id).join(', ')} cost sheet →`, itemId: missingCost[0].id });
        if (pendingQItems.length) issues.push({ type: 'q', text: `Answer Item ${pendingQItems.map(x => x.id).join(', ')} spec question →`, itemId: pendingQItems[0].id });
        if (!vpState.termsAccepted) issues.push({ type: 'terms', text: 'Accept commercial terms to submit →', itemId: null });
        return { quotedItems, subtotal, totalVat, totalAit, totalDisc, grand, issues };
      };

      const closeVpPage = () => {
        document.removeEventListener('keydown', onEsc);
        document.body.style.overflow = prevBodyOverflow;
        overlay.remove();
      };
      const onEsc = e => { if (e.key === 'Escape') closeVpPage(); };
      document.addEventListener('keydown', onEsc);

      const scrollToItem = (id, openCostTab) => {
        if (openCostTab) {
          const it = vpState.items.find(x => x.id === id);
          if (it) { it.activeTab = 'cost'; renderVpPage(); }
        }
        setTimeout(() => {
          const t = overlay.querySelector(`[data-vp-itemcard="${id}"]`);
          if (t) { t.scrollIntoView({ behavior: 'smooth', block: 'center' }); t.classList.add('vp-flash'); setTimeout(() => t.classList.remove('vp-flash'), 900); }
        }, 40);
      };

      const updateLiveMetrics = () => {
        const t = computeTotals();
        vpState.items.forEach(it => {
          const lineEl = overlay.querySelector(`[data-vp-linetotal="${it.id}"]`);
          if (lineEl) lineEl.textContent = `${fmtInt(getLineBase(it))} BDT`;

          const costSum = getCostSum(it);
          const costOk = isCostComplete(it);
          const costTotalEl = overlay.querySelector(`[data-vp-costsum="${it.id}"]`);
          if (costTotalEl) {
            costTotalEl.className = costOk ? 'vp2-status-ok' : 'vp2-status-warn';
            costTotalEl.innerHTML = costOk ? `${fmtMoney(costSum)} BDT / ${esc(it.unit)} ${svgCheck}` : `${fmtMoney(costSum)} / ${fmtMoney(it.unitPrice)} BDT`;
          }
          const pillEl = overlay.querySelector(`[data-vp-itempill="${it.id}"]`);
          if (pillEl && it.quoted) {
            pillEl.className = `vp-pill ${costOk ? 'green' : 'amber'}`;
            pillEl.textContent = costOk ? 'Ready' : 'Cost sheet missing';
          }
          const cardEl = overlay.querySelector(`[data-vp-itemcard="${it.id}"]`);
          if (cardEl && it.quoted) cardEl.classList.toggle('warn-accent', !costOk);

          const tabCost = overlay.querySelector(`[data-vp-tabcost="${it.id}"]`);
          if (tabCost) tabCost.innerHTML = `Cost sheet ${costOk ? `<span class="vp2-tab-ok"><svg class="ic-check sm" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.4L6.6 11.5L12.5 4.8"/></svg></span>` : `<span class="vp2-tab-warn">•</span>`}`;

          const schedSum = getSchedSum(it);
          const schedOk = isSchedComplete(it);
          const schedEl = overlay.querySelector(`[data-vp-schedsum="${it.id}"]`);
          if (schedEl) {
            schedEl.className = schedOk ? 'vp2-status-ok' : 'vp2-status-warn';
            schedEl.innerHTML = `${fmtInt(schedSum)} / ${fmtInt(it.qty)} ${esc(it.unit)} ${schedOk ? svgCheck : '!'}`;
          }
          const matchBtn = overlay.querySelector(`[data-vp-matchunit="${it.id}"]`);
          if (matchBtn) matchBtn.style.display = (!costOk && costSum > 0) ? 'inline-block' : 'none';

          const qBadge = overlay.querySelector(`[data-vp-qbadge="${it.id}"]`);
          if (qBadge && it.quoted) {
            const ans = getQAnsweredCount(it);
            const allAns = ans === it.questions.length;
            qBadge.className = `vp-comp-status ${allAns ? 'green' : 'amber'}`;
            qBadge.innerHTML = allAns ? `${ans}/${it.questions.length} answered ${svgCheck}` : 'Pending answer';
          }
        });

        const subEl = overlay.querySelector('#vpSumSub');
        const fillEl = overlay.querySelector('#vpProgFill');
        const listEl = overlay.querySelector('#vpBreakList');
        const readyEl = overlay.querySelector('#vpReadyPill');
        const submitEl = overlay.querySelector('#vpSubmitBtn');

        if (subEl) subEl.textContent = `${t.quotedItems.length} of ${vpState.items.length} items quoted`;
        if (fillEl) fillEl.style.width = `${Math.round((t.quotedItems.length / vpState.items.length) * 100)}%`;
        if (listEl) {
          listEl.innerHTML = vpState.items.map(it => {
            if (!it.quoted) return `<div class="vp-break-row" data-vp-jump="${it.id}"><span class="vp-break-name skipped">${esc(it.shortName)}</span><span class="vp-break-amt skipped">Skipped</span></div>`;
            const ok = isCostComplete(it);
            return `<div class="vp-break-row" data-vp-jump="${it.id}"><span class="vp-break-name">${esc(it.shortName)}</span><span class="vp-break-amt ${ok ? 'ok' : 'warn'}">${fmtInt(getLineBase(it))} ${ok ? svgCheck : '!'}</span></div>`;
          }).join('');
          listEl.querySelectorAll('[data-vp-jump]').forEach(r => r.onclick = () => scrollToItem(Number(r.dataset.vpJump), false));
        }
        overlay.querySelector('#vpFinSub').textContent = `${fmtMoney(t.subtotal)} BDT`;
        overlay.querySelector('#vpFinVat').textContent = `${fmtMoney(t.totalVat)} BDT`;
        overlay.querySelector('#vpFinAit').textContent = `${fmtMoney(t.totalAit)} BDT`;
        overlay.querySelector('#vpFinDisc').textContent = `- ${fmtMoney(t.totalDisc)} BDT`;
        overlay.querySelector('#vpFinGrand').textContent = `${fmtMoney(t.grand)} BDT`;

        const ready = t.issues.length === 0;
        if (readyEl) {
          if (ready) {
            readyEl.className = 'vp2-ready ok';
            readyEl.innerHTML = `All checks complete — ready to submit ${svgCheck}`;
            readyEl.onclick = null;
          } else {
            const top = t.issues[0];
            readyEl.className = 'vp2-ready warn';
            readyEl.textContent = top.text;
            readyEl.onclick = () => {
              if (top.type === 'cost') scrollToItem(top.itemId, true);
              else if (top.type === 'q') {
                const s = overlay.querySelector(`[data-vp-speccard="${top.itemId}"]`);
                if (s) { s.scrollIntoView({ behavior: 'smooth', block: 'center' }); s.classList.add('vp-flash'); setTimeout(() => s.classList.remove('vp-flash'), 900); }
              } else if (top.type === 'terms') {
                overlay.querySelector('#vpDeclareBox')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
              } else scrollToItem(1, false);
            };
          }
        }
        if (submitEl) { submitEl.className = `vp-submit-btn ${ready ? 'ready' : 'disabled'}`; submitEl.disabled = !ready; }
      };

      const renderItemTray = it => {
        if (!it.activeTab) return '';
        if (it.activeTab === 'cost') {
          const costSum = getCostSum(it);
          const costOk = isCostComplete(it);
          return `
            <div class="vp2-tray">
              <div class="vp2-cost-grid">
                ${it.costHeads.map((c, idx) => `
                  <div class="vp2-cost-cell">
                    <span class="vp2-cost-lbl">${idx + 1}. ${esc(c.label)}</span>
                    <div class="vp-suffix-wrap" style="width:128px;flex-shrink:0">
                      <input type="number" step="0.01" min="0" value="${Number(c.val || 0).toFixed(2)}" data-vp-cost="${it.id}:${idx}" aria-label="${esc(c.label)}" />
                      <span class="vp-suffix-unit">BDT</span>
                    </div>
                  </div>
                `).join('')}
              </div>
              <div class="vp2-tray-foot">
                <div class="vp2-foot-links">
                  ${!costOk ? `<button type="button" class="vp-text-link" data-vp-autofill="${it.id}">Auto-fill 5 heads</button>` : `<span class="vp2-muted">Matches unit price</span>`}
                  <button type="button" class="vp-text-link" data-vp-matchunit="${it.id}" style="display:${!costOk && costSum > 0 ? 'inline-block' : 'none'}">Sync to Unit Price</button>
                </div>
                <div class="vp2-total-inline">
                  <span class="vp2-muted">Total:</span>
                  <span class="${costOk ? 'vp2-status-ok' : 'vp2-status-warn'}" data-vp-costsum="${it.id}">${costOk ? `${fmtMoney(costSum)} BDT / ${it.unit} ${svgCheck}` : `${fmtMoney(costSum)} / ${fmtMoney(it.unitPrice)} BDT`}</span>
                </div>
              </div>
            </div>
          `;
        }
        if (it.activeTab === 'sched') {
          const schedSum = getSchedSum(it);
          const schedOk = isSchedComplete(it);
          return `
            <div class="vp2-tray">
              <div class="vp-month-grid">
                ${it.schedule.map((m, idx) => `
                  <div class="vp-month-field">
                    <label>${esc(m.label)} <span class="vp2-target">Target ${fmtInt(m.target)}</span></label>
                    <div class="vp-suffix-wrap">
                      <input type="number" step="100" min="0" value="${Math.round(m.val || 0)}" data-vp-sched="${it.id}:${idx}" aria-label="${esc(m.label)}" />
                      <span class="vp-suffix-unit">${it.unit}</span>
                    </div>
                  </div>
                `).join('')}
              </div>
              <div class="vp2-tray-foot">
                <span class="vp2-muted">Required total: ${fmtInt(it.qty)} ${it.unit}</span>
                <span class="${schedOk ? 'vp2-status-ok' : 'vp2-status-warn'}" data-vp-schedsum="${it.id}">${fmtInt(schedSum)} / ${fmtInt(it.qty)} ${it.unit} ${schedOk ? svgCheck : '!'}</span>
              </div>
            </div>
          `;
        }
        return `
          <div class="vp2-tray">
            <input type="text" class="vp2-remarks" data-vp-remarks="${it.id}" value="${esc(it.remarks)}" placeholder="Add batch, packaging, or origin remarks..." />
          </div>
        `;
      };

      const renderVpPage = () => {
        const activeVendorObj = invitedList.find(v => v.id === vpState.vendorId) || invitedList[0];
        const t = computeTotals();
        const prevScroll = overlay.querySelector('#vpScrollArea')?.scrollTop || 0;

        overlay.innerHTML = `
          <header class="vp2-header">
            <div class="vp2-header-inner">
              <div class="vp2-h-left">
                <button type="button" class="vp2-back-btn" id="vpBackBtn" title="Back to RFQ Builder">${svgBack}<span>Back</span></button>
                <span class="vp2-h-div"></span>
                <div class="vp-logo" style="width:34px;height:34px;font-size:12px">NF</div>
                <div style="min-width:0">
                  <div class="vp2-brand-row">
                    <span class="vp2-brand-name">Northwind Foods &amp; Beverages</span>
                    <span class="vp2-mode-pill">Preview Mode</span>
                    ${activeVendorObj.unreg ? `<span class="vp-pill amber no-dot">Pending KYC</span>` : ''}
                  </div>
                  <div class="vp2-brand-sub">${esc(rfqCode)} • ${vpState.items.length} items • BDT • Budget hidden from suppliers</div>
                </div>
              </div>

              <div class="vp2-h-nav">
                <button type="button" class="vp2-jump" data-vp-sec="vpSec1">1 Items</button>
                <button type="button" class="vp2-jump" data-vp-sec="vpSec2">2 Compliance</button>
                <button type="button" class="vp2-jump" data-vp-sec="vpSec3">3 Terms</button>
              </div>

              <div class="vp-vendor-switch">
                <span class="vp-vendor-label">Vendor</span>
                <div class="vp-vendor-select-wrap">
                  <select class="vp-vendor-select" id="vpVendorSel" style="min-width:215px;height:34px;font-size:12px" aria-label="Previewing for vendor">
                    ${invitedList.map(v => `<option value="${esc(v.id)}" ${v.id === vpState.vendorId ? 'selected' : ''}>${esc(v.label)}</option>`).join('')}
                  </select>${svgChev}
                </div>
              </div>
            </div>
          </header>

          <main class="vp-scroll-area" id="vpScrollArea">
            <div class="vp2-container">
              <div class="vp2-grid">
                <div class="vp2-main">

                  <section class="vp-card" id="vpSec1">
                    <div class="vp2-card-head">
                      <div class="vp-card-head-left">
                        <span class="vp-step-num">1</span>
                        <h2 class="vp-card-title">Line items &amp; pricing</h2>
                      </div>
                      <span class="${partialAllowed ? 'vp-card-meta-green' : 'vp-card-meta-muted'}">${partialAllowed ? 'Partial quoting allowed' : 'All items mandatory'}</span>
                    </div>

                    <div class="vp2-col-head">
                      <span></span><span>Item &amp; Plant</span><span>Qty</span><span>Unit Price *</span>
                      <span>VAT %</span><span>AIT %</span><span>Disc.</span><span>Lead</span><span class="right">Total</span>
                    </div>

                    ${vpState.items.map(it => {
                      if (!it.quoted) {
                        return `
                          <div class="vp2-item skipped" data-vp-itemcard="${it.id}">
                            <div class="vp2-item-row skipped-row">
                              <input type="checkbox" class="vp-chk" data-vp-toggleitem="${it.id}" ${!partialAllowed ? 'disabled' : ''} aria-label="Quote ${esc(it.name)}" />
                              <div class="vp-item-meta" style="margin:0;gap:10px">
                                <span class="vp-item-name" style="color:#64748B;font-weight:600">${it.id}. ${esc(it.name)}</span>
                                <span class="vp-pill gray no-dot">Skipped</span>
                                <span>${esc(it.plant)} • ${fmtInt(it.qty)} ${it.unit}</span>
                              </div>
                              <span class="vp-skip-note">Check to quote</span>
                            </div>
                          </div>
                        `;
                      }
                      const costOk = isCostComplete(it);
                      const schedOk = isSchedComplete(it);
                      return `
                        <div class="vp2-item ${costOk ? '' : 'warn-accent'}" data-vp-itemcard="${it.id}">
                          <div class="vp2-item-row">
                            <input type="checkbox" class="vp-chk" data-vp-toggleitem="${it.id}" checked ${!partialAllowed ? 'disabled' : ''} aria-label="Quote ${esc(it.name)}" />
                            <div>
                              <div class="vp-item-name">${it.id}. ${esc(it.name)}</div>
                              <div class="vp-item-meta"><span>${esc(it.plant)}</span><span class="vp-pill ${costOk ? 'green' : 'amber'}" data-vp-itempill="${it.id}">${costOk ? 'Ready' : 'Cost sheet missing'}</span></div>
                            </div>
                            <span class="vp-qty-val">${fmtInt(it.qty)} ${it.unit}</span>
                            <input type="number" step="0.01" min="0" class="vp-cell-input" data-vp-field="${it.id}:unitPrice" value="${Number(it.unitPrice || 0).toFixed(2)}" aria-label="Unit price" />
                            <input type="number" step="0.5" min="0" max="100" class="vp-cell-input" data-vp-field="${it.id}:vat" value="${it.vat}" aria-label="VAT %" />
                            <input type="number" step="0.5" min="0" max="100" class="vp-cell-input" data-vp-field="${it.id}:ait" value="${it.ait}" aria-label="AIT %" />
                            <input type="number" step="0.5" min="0" max="100" class="vp-cell-input" data-vp-field="${it.id}:disc" value="${it.disc}" aria-label="Disc %" />
                            <input type="number" step="1" min="1" class="vp-cell-input" data-vp-field="${it.id}:lead" value="${it.lead}" aria-label="Lead days" />
                            <span class="vp-line-total" data-vp-linetotal="${it.id}">${fmtInt(getLineBase(it))} BDT</span>
                          </div>

                          <div class="vp2-subtabs">
                            <button type="button" class="vp2-subtab ${it.activeTab === 'cost' ? 'active' : ''}" data-vp-subtab="${it.id}:cost" data-vp-tabcost="${it.id}">
                              Cost sheet ${costOk ? `<span class="vp2-tab-ok"><svg class="ic-check sm" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.4L6.6 11.5L12.5 4.8"/></svg></span>` : `<span class="vp2-tab-warn">•</span>`}
                            </button>
                            <button type="button" class="vp2-subtab ${it.activeTab === 'sched' ? 'active' : ''}" data-vp-subtab="${it.id}:sched">
                              Delivery schedule ${schedOk ? `<span class="vp2-tab-ok"><svg class="ic-check sm" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.4L6.6 11.5L12.5 4.8"/></svg></span>` : `<span class="vp2-tab-warn">•</span>`}
                            </button>
                            <button type="button" class="vp2-subtab ${it.activeTab === 'remarks' ? 'active' : ''}" data-vp-subtab="${it.id}:remarks">
                              Remarks ${it.remarks ? `<span class="vp2-tab-dot"></span>` : ''}
                            </button>
                          </div>

                          ${renderItemTray(it)}
                        </div>
                      `;
                    }).join('')}
                  </section>

                  <section class="vp-card" id="vpSec2">
                    <div class="vp2-card-head">
                      <div class="vp-card-head-left">
                        <span class="vp-step-num">2</span>
                        <h2 class="vp-card-title">Technical compliance</h2>
                      </div>
                      <span class="vp-card-meta-muted">Scoring weights hidden</span>
                    </div>

                    <div class="vp2-comp-row">
                      <div class="vp2-comp-inline">
                        <div>
                          <div class="vp-comp-kicker" style="margin-bottom:2px">Company-level</div>
                          <div class="vp-comp-title" style="font-size:12.5px">Trade License, Halal &amp; BSTI Certificate *</div>
                        </div>
                        <button type="button" class="vp2-upload-btn ${vpState.complianceUploaded ? 'uploaded' : ''}" id="vpUploadBundleBtn">
                          ${vpState.complianceUploaded ? `${svgCheck} ${esc(vpState.complianceFile)} · Remove` : `+ Upload bundle (PDF / JPG)`}
                        </button>
                      </div>
                    </div>

                    ${vpState.items.map(it => {
                      if (!it.quoted) {
                        return `<div class="vp2-comp-row skipped" data-vp-speccard="${it.id}"><div class="vp-comp-head"><span class="vp-comp-title">${it.id}. ${esc(it.name)}</span><span class="vp-comp-status muted">Skipped</span></div></div>`;
                      }
                      const ans = getQAnsweredCount(it);
                      const allAns = ans === it.questions.length;
                      return `
                        <div class="vp2-comp-row" data-vp-speccard="${it.id}">
                          <div class="vp-comp-head" style="margin-bottom:10px">
                            <span class="vp-comp-title">${it.id}. ${esc(it.name)}</span>
                            <span class="vp-comp-status ${allAns ? 'green' : 'amber'}" data-vp-qbadge="${it.id}">${allAns ? `${ans}/${it.questions.length} answered ${svgCheck}` : 'Pending answer'}</span>
                          </div>
                          <div class="vp-q-grid">
                            ${it.questions.map((q, qi) => `
                              <div class="vp-q-block ${it.questions.length === 1 ? 'full' : ''}">
                                <label class="vp-q-label">${esc(q.q)}</label>
                                ${q.type === 'select'
                                  ? `<select class="vp-q-select" data-vp-q="${it.id}:${qi}">${q.options.map(opt => `<option value="${esc(opt === 'Select Yes / No' ? '' : opt)}" ${(q.val || '') === (opt === 'Select Yes / No' ? '' : opt) ? 'selected' : ''}>${esc(opt)}</option>`).join('')}</select>`
                                  : `<input type="text" class="vp-q-input" data-vp-q="${it.id}:${qi}" value="${esc(q.val)}" />`}
                                ${q.hint ? `<span class="vp-q-hint">${esc(q.hint)}</span>` : ''}
                              </div>
                            `).join('')}
                          </div>
                        </div>
                      `;
                    }).join('')}
                  </section>

                  <section class="vp-card" id="vpSec3">
                    <div class="vp2-card-head">
                      <div class="vp-card-head-left">
                        <span class="vp-step-num">3</span>
                        <h2 class="vp-card-title">Commercial terms &amp; declaration</h2>
                      </div>
                    </div>
                    <div class="vp2-card-body">
                      <ol class="vp-terms-list" style="margin-bottom:14px">${termsClauses.map(l => `<li>${esc(l)}</li>`).join('')}</ol>
                      <div class="vp-doc-row" style="margin-bottom:12px">
                        <div class="vp-doc-left"><span class="vp-pdf-badge">PDF</span><span class="vp-doc-name">Northwind_Standard_PO_Terms_2026.pdf</span></div>
                        <button type="button" class="vp-text-link" id="vpDownloadPdfBtn">Download ↗</button>
                      </div>
                      <label class="vp-declare-row ${vpState.termsAccepted ? 'accepted' : ''}" id="vpDeclareBox">
                        <input type="checkbox" class="vp-chk" id="vpTermsChk" ${vpState.termsAccepted ? 'checked' : ''} style="margin-top:2px" />
                        <span class="vp-declare-text">I agree to Northwind Foods &amp; Beverages' commercial terms, COA rules, and 30-day quote validity. *</span>
                      </label>
                    </div>
                  </section>

                </div>

                <aside class="vp2-sidebar">
                  <div class="vp2-side-card">
                    <div class="vp2-dl-top">
                      <span class="vp-dl-label" style="margin:0">Key Dates</span>
                      <span class="vp2-countdown">${closesLabel}</span>
                    </div>
                    <div class="vp2-dl-grid">
                      <div>
                        <div class="vp2-dl-k">Deadline</div>
                        <div class="vp2-dl-v red">${subDateStr}</div>
                        <div class="vp2-dl-t">3:00 PM</div>
                      </div>
                      <div>
                        <div class="vp2-dl-k">Live Auction</div>
                        <div class="vp2-dl-v blue">${aucDateStr}</div>
                        <div class="vp2-dl-t">11:00 AM · 45m</div>
                      </div>
                    </div>
                  </div>

                  <div class="vp2-side-card">
                    <div class="vp2-sum-head">
                      <h3 class="vp-sum-title" style="font-size:14px">Quote summary</h3>
                      <span class="vp-sum-sub" id="vpSumSub" style="margin:0">${t.quotedItems.length}/${vpState.items.length} quoted</span>
                    </div>
                    <div class="vp-prog-track" style="margin:8px 0 12px"><div class="vp-prog-fill" id="vpProgFill" style="width:${Math.round((t.quotedItems.length / vpState.items.length) * 100)}%"></div></div>
                    <div class="vp-break-list" id="vpBreakList" style="padding-bottom:10px;margin-bottom:10px"></div>
                    <div class="vp-fin-row"><span>Subtotal</span><strong id="vpFinSub">${fmtMoney(t.subtotal)} BDT</strong></div>
                    <div class="vp-fin-row"><span>VAT / AIT</span><span><strong id="vpFinVat">${fmtMoney(t.totalVat)}</strong> / <strong id="vpFinAit">${fmtMoney(t.totalAit)}</strong></span></div>
                    <div class="vp-fin-row"><span>Discount</span><span class="green" id="vpFinDisc">- ${fmtMoney(t.totalDisc)} BDT</span></div>
                    <div class="vp-grand-row" style="margin:8px 0 10px;padding-top:9px">
                      <span class="vp-grand-label">Grand Total</span>
                      <span class="vp-grand-val" id="vpFinGrand" style="font-size:15px">${fmtMoney(t.grand)} BDT</span>
                    </div>
                    <button type="button" class="vp2-ready warn" id="vpReadyPill"></button>
                    <button type="button" class="vp-submit-btn disabled" id="vpSubmitBtn" disabled style="height:38px;margin-bottom:7px">Submit Quotation</button>
                    <button type="button" class="vp-draft-btn" id="vpSaveDraftBtn" style="height:34px">Save Draft</button>
                  </div>

                  <div class="vp2-conf">
                    <div class="vp2-conf-head">${svgLock}<span>Hidden from vendors</span></div>
                    <div class="vp2-conf-text">Budget (BDT ${displayEstLakh}L), scoring weights &amp; competing bidders remain confidential.</div>
                  </div>
                </aside>
              </div>
            </div>
          </main>

          <footer class="vp2-footer">
            <div class="vp2-footer-inner">
              <span class="vp-footer-note">Buyer preview simulation • Verify fields before clicking <strong>Publish &amp; Notify ${invitedList.length} Vendors</strong> in Step 5.</span>
              <button type="button" class="vp-close-dark" id="vpCloseDark" style="height:34px;padding:0 18px">Close Preview</button>
            </div>
          </footer>
        `;

        const scrollArea = overlay.querySelector('#vpScrollArea');
        if (scrollArea && prevScroll > 0) scrollArea.scrollTop = prevScroll;

        overlay.querySelector('#vpBackBtn').onclick = closeVpPage;
        overlay.querySelector('#vpCloseDark').onclick = closeVpPage;
        overlay.querySelectorAll('[data-vp-sec]').forEach(btn => {
          btn.onclick = () => overlay.querySelector(`#${btn.dataset.vpSec}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        overlay.querySelector('#vpVendorSel').onchange = e => {
          vpState.vendorId = e.target.value;
          showToast(`Preview switched to ${vpState.vendorId}`, 'info');
          renderVpPage();
        };
        overlay.querySelectorAll('[data-vp-toggleitem]').forEach(chk => {
          chk.onchange = () => {
            const it = vpState.items.find(x => x.id === Number(chk.dataset.vpToggleitem));
            if (it) { it.quoted = chk.checked; renderVpPage(); }
          };
        });
        overlay.querySelectorAll('[data-vp-subtab]').forEach(btn => {
          btn.onclick = () => {
            const [idStr, key] = btn.dataset.vpSubtab.split(':');
            const it = vpState.items.find(x => x.id === Number(idStr));
            if (it) { it.activeTab = it.activeTab === key ? null : key; renderVpPage(); }
          };
        });
        overlay.querySelectorAll('[data-vp-field]').forEach(inp => {
          inp.oninput = () => {
            const [idStr, key] = inp.dataset.vpField.split(':');
            const it = vpState.items.find(x => x.id === Number(idStr));
            if (it) { it[key] = parseFloat(inp.value) || 0; updateLiveMetrics(); }
          };
        });
        overlay.querySelectorAll('[data-vp-remarks]').forEach(inp => {
          inp.oninput = () => {
            const it = vpState.items.find(x => x.id === Number(inp.dataset.vpRemarks));
            if (it) it.remarks = inp.value;
          };
        });
        overlay.querySelectorAll('[data-vp-cost]').forEach(inp => {
          inp.oninput = () => {
            const [idStr, idxStr] = inp.dataset.vpCost.split(':');
            const it = vpState.items.find(x => x.id === Number(idStr));
            if (it) { it.costHeads[Number(idxStr)].val = parseFloat(inp.value) || 0; updateLiveMetrics(); }
          };
        });
        overlay.querySelectorAll('[data-vp-autofill]').forEach(btn => {
          btn.onclick = () => {
            const it = vpState.items.find(x => x.id === Number(btn.dataset.vpAutofill));
            if (!it) return;
            const total = parseFloat(it.unitPrice) || 100;
            const ratios = [0.80, 0.08, 0.05, 0.04, 0.03];
            let used = 0;
            it.costHeads.forEach((c, idx) => {
              if (idx < 4) { c.val = Math.round(total * ratios[idx] * 100) / 100; used += c.val; }
              else c.val = Math.round((total - used) * 100) / 100;
            });
            renderVpPage();
            showToast(`Cost sheet auto-filled to ${fmtMoney(total)} BDT/${it.unit}`);
          };
        });
        overlay.querySelectorAll('[data-vp-matchunit]').forEach(btn => {
          btn.onclick = () => {
            const it = vpState.items.find(x => x.id === Number(btn.dataset.vpMatchunit));
            if (!it) return;
            it.unitPrice = Math.round(getCostSum(it) * 100) / 100;
            renderVpPage();
            showToast(`Unit price synced to ${fmtMoney(it.unitPrice)} BDT`, 'info');
          };
        });
        overlay.querySelectorAll('[data-vp-sched]').forEach(inp => {
          inp.oninput = () => {
            const [idStr, idxStr] = inp.dataset.vpSched.split(':');
            const it = vpState.items.find(x => x.id === Number(idStr));
            if (it) { it.schedule[Number(idxStr)].val = parseFloat(inp.value) || 0; updateLiveMetrics(); }
          };
        });
        overlay.querySelector('#vpUploadBundleBtn').onclick = () => {
          vpState.complianceUploaded = !vpState.complianceUploaded;
          showToast(vpState.complianceUploaded ? `Uploaded ${vpState.complianceFile}` : 'Compliance bundle removed', 'info');
          renderVpPage();
        };
        overlay.querySelectorAll('[data-vp-q]').forEach(ctrl => {
          const ev = ctrl.tagName === 'SELECT' ? 'onchange' : 'oninput';
          ctrl[ev] = () => {
            const [idStr, qiStr] = ctrl.dataset.vpQ.split(':');
            const it = vpState.items.find(x => x.id === Number(idStr));
            if (it) { it.questions[Number(qiStr)].val = ctrl.value; updateLiveMetrics(); }
          };
        });
        overlay.querySelector('#vpDownloadPdfBtn').onclick = () => showToast('Downloading Northwind_Standard_PO_Terms_2026.pdf (preview)', 'info');
        overlay.querySelector('#vpTermsChk').onchange = e => {
          vpState.termsAccepted = e.target.checked;
          overlay.querySelector('#vpDeclareBox')?.classList.toggle('accepted', vpState.termsAccepted);
          updateLiveMetrics();
        };
        overlay.querySelector('#vpSaveDraftBtn').onclick = () => showToast(`Draft saved for ${activeVendorObj.id}`, 'info');
        overlay.querySelector('#vpSubmitBtn').onclick = () => showToast(`Simulated submit succeeded for ${activeVendorObj.id}!`, 'success');

        updateLiveMetrics();
      };

      renderVpPage();
    };



    const openAddPrModal = () => {
      const backdrop = document.getElementById('approvalDrawerBackdrop');
      const drawerEl = document.getElementById('approvalDrawer');
      if (!backdrop || !drawerEl) return;

      const openPrs = state.requisitions.filter(r => r.status === 'Open');
      const groups = [...new Set(openPrs.map(r => r.category))];
      const plantCode = p => {
        const m = String(p || '').match(/\((P\d+)\)/);
        return m ? m[1] : (String(p).includes('Gazipur') ? 'P100' : String(p).includes('Chattogram') || String(p).includes('Sirajganj') ? 'P200' : 'P100');
      };
      const plants = [...new Set(openPrs.map(r => plantCode(r.plant)))].sort();

      // Local picker state
      let pQuery = '';
      let pGroup = '';
      let pPlant = '';
      const picked = new Set();

      // Remember original drawer markup to restore on close
      const origClass = drawerEl.className;
      const origHtml = drawerEl.innerHTML;
      drawerEl.className = 'pr-picker-drawer';

      const closePicker = () => {
        backdrop.classList.add('hidden');
        backdrop.setAttribute('aria-hidden', 'true');
        drawerEl.className = origClass;
        drawerEl.innerHTML = origHtml;
        document.removeEventListener('keydown', onEsc);
      };
      const onEsc = e => { if (e.key === 'Escape') closePicker(); };
      document.addEventListener('keydown', onEsc);
      backdrop.onclick = e => { if (e.target === backdrop) closePicker(); };
      backdrop.classList.remove('hidden');
      backdrop.setAttribute('aria-hidden', 'false');

      const renderPicker = () => {
        const filtered = openPrs.filter(r => {
          const mQ = !pQuery || `${r.prNo} ${r.title} ${r.code} ${r.category}`.toLowerCase().includes(pQuery.toLowerCase());
          const mG = !pGroup || r.category === pGroup;
          const mP = !pPlant || plantCode(r.plant) === pPlant;
          return mQ && mG && mP;
        });

        const addLakh = [...picked].reduce((sum, uid) => {
          const row = openPrs.find(x => x.uid === uid);
          return sum + (row ? row.totalNum / 100000 : 0);
        }, 0);
        const newTotalLakh = estLakh + addLakh;
        const selectableVisible = filtered.filter(r => !w.items.some(i => i.uid === r.uid));
        const allChecked = selectableVisible.length > 0 && selectableVisible.every(r => picked.has(r.uid));

        drawerEl.innerHTML = `
          <div class="pr-picker-header">
            <div>
              <h3 class="pr-picker-title">Select PR items</h3>
              <p class="pr-picker-sub">Showing all approved open requisitions — filter, search, and select directly.</p>
            </div>
            <button type="button" class="pr-picker-close" id="prPickClose" aria-label="Close">✕</button>
          </div>

          <div class="pr-picker-toolbar">
            <input type="text" class="pr-picker-search" id="prPickSearch" value="${esc(pQuery)}" placeholder="Search PR no., item code, or keyword..." autocomplete="off" />
            <div class="req-tb-select-wrap">
              <select class="req-tb-select" id="prPickGroup" aria-label="Item group">
                <option value="">All Item Groups</option>
                ${groups.map(g => `<option value="${esc(g)}" ${pGroup === g ? 'selected' : ''}>${esc(g)}</option>`).join('')}
              </select>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>
            </div>
            <div class="req-tb-select-wrap">
              <select class="req-tb-select" id="prPickPlant" aria-label="Plant">
                <option value="">All Plants</option>
                ${plants.map(p => `<option value="${esc(p)}" ${pPlant === p ? 'selected' : ''}>${esc(p)}</option>`).join('')}
              </select>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>
            </div>
            <button type="button" class="pr-picker-reset" id="prPickReset">Reset filters</button>
          </div>

          <div class="pr-picker-body">
            <table class="pr-picker-table">
              <thead>
                <tr>
                  <th style="width:42px"><input type="checkbox" class="approvals-checkbox" id="prPickAll" ${allChecked ? 'checked' : ''} /></th>
                  <th>PR No.</th>
                  <th>Item</th>
                  <th class="pr-picker-num">Qty</th>
                  <th class="pr-picker-num">Total (BDT)</th>
                  <th>Plant</th>
                  <th class="pr-picker-num">Status / Delivery</th>
                </tr>
              </thead>
              <tbody>
                ${filtered.length ? filtered.map(r => {
                  const inRfq = w.items.some(i => i.uid === r.uid);
                  const isPicked = picked.has(r.uid);
                  const numOnly = r.total.replace(/^BDT\s*/, '');
                  const pCode = plantCode(r.plant);
                  return `
                    <tr class="${inRfq ? 'locked' : isPicked ? 'picked' : ''}">
                      <td>
                        ${inRfq
                          ? `<span class="lock-box" title="Already in RFQ"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg></span>`
                          : `<input type="checkbox" class="approvals-checkbox pr-pick-cb" data-uid="${esc(r.uid)}" ${isPicked ? 'checked' : ''} />`}
                      </td>
                      <td>
                        <div class="pr-pick-no" style="font-weight:600;color:${isPicked ? '#2563EB' : inRfq ? '#64748B' : '#0F172A'}">${esc(r.prNo)}</div>
                        <div class="cell-sub">${esc(r.itemNo)}</div>
                      </td>
                      <td>
                        <div class="cell-primary" style="color:${inRfq ? '#475569' : '#0F172A'}">${esc(r.title)}</div>
                        <div class="cell-sub">${esc(r.code)} · ${esc(r.category)}</div>
                      </td>
                      <td class="pr-picker-num">${isPicked ? `<strong>${esc(r.qty)}</strong>` : esc(r.qty)}</td>
                      <td class="pr-picker-num"><strong>${esc(numOnly)}</strong></td>
                      <td>${isPicked ? `<strong>${esc(pCode)}</strong>` : esc(pCode)}</td>
                      <td class="pr-picker-num">
                        ${inRfq ? `<span class="pr-already-pill">Already in RFQ</span>` : (isPicked ? `<strong>${esc(r.expDelivery)}</strong>` : esc(r.expDelivery))}
                      </td>
                    </tr>
                  `;
                }).join('') : `<tr><td colspan="7" style="text-align:center;padding:40px;color:#64748B">No open PR items match these filters.</td></tr>`}
              </tbody>
            </table>
          </div>

          <div class="pr-picker-footer">
            <div>
              <div class="pr-picker-sum-top">
                ${picked.size
                  ? `<strong>${picked.size} new ${picked.size === 1 ? 'item' : 'items'} selected</strong> · Adds BDT ${addLakh.toFixed(1)} lakh (New Total: BDT ${newTotalLakh.toFixed(1)}L${newTotalLakh >= 50 ? ' — Unlocks Bidding' : ''})`
                  : 'Select one or more open PR items above to include in this RFQ.'}
              </div>
              ${picked.size && newTotalLakh >= 50
                ? `<div class="pr-picker-sum-alert">Exceeds BDT 50.0 lakh threshold for Live Reverse Auction</div>`
                : ''}
            </div>
            <div class="pr-picker-actions">
              <button type="button" class="btn btn-outline btn-sm" id="prPickCancel">Cancel</button>
              <button type="button" class="${picked.size ? 'btn btn-primary btn-sm' : 'rfq-btn-disabled'}" id="prPickAdd" ${picked.size ? '' : 'disabled'}>
                + Add ${picked.size || 0} ${picked.size === 1 ? 'Item' : 'Items'}
              </button>
            </div>
          </div>
        `;

        drawerEl.querySelector('#prPickClose').onclick = closePicker;
        drawerEl.querySelector('#prPickCancel').onclick = closePicker;
        const sInp = drawerEl.querySelector('#prPickSearch');
        sInp.oninput = e => {
          pQuery = e.target.value;
          const pos = e.target.selectionStart;
          renderPicker();
          const nInp = drawerEl.querySelector('#prPickSearch');
          if (nInp) { nInp.focus(); nInp.setSelectionRange(pos, pos); }
        };
        drawerEl.querySelector('#prPickGroup').onchange = e => { pGroup = e.target.value; renderPicker(); };
        drawerEl.querySelector('#prPickPlant').onchange = e => { pPlant = e.target.value; renderPicker(); };
        drawerEl.querySelector('#prPickReset').onclick = () => { pQuery = ''; pGroup = ''; pPlant = ''; renderPicker(); };
        drawerEl.querySelector('#prPickAll').onchange = e => {
          selectableVisible.forEach(r => e.target.checked ? picked.add(r.uid) : picked.delete(r.uid));
          renderPicker();
        };
        drawerEl.querySelectorAll('.pr-pick-cb').forEach(cb => cb.onchange = e => {
          if (e.target.checked) picked.add(cb.dataset.uid);
          else picked.delete(cb.dataset.uid);
          renderPicker();
        });
        drawerEl.querySelector('#prPickAdd').onclick = () => {
          if (!picked.size) return;
          picked.forEach(uid => {
            const r = openPrs.find(x => x.uid === uid);
            if (r && !w.items.some(i => i.uid === uid)) {
              w.items.push({
                uid: r.uid, pr: r.prNo, itemNo: r.itemNo, name: r.title, code: `${r.code} · ${r.category}`,
                qty: r.qty, plant: plantCode(r.plant), totalLakh: +(r.totalNum / 100000).toFixed(2), delivery: r.expDelivery,
                specTpl: 'TS-01 · Refined sugar (5 criteria · 100 pts)', priceTpl: 'Local supply, standard', costTpl: 'Ingredient breakdown'
              });
            }
          });
          if (!w.title && w.items.length) {
            w.title = w.items[0].name + (w.items.length > 1 ? ` and ${w.items.length - 1} more` : '');
          }
          const addedCount = picked.size;
          closePicker();
          showToast(`Added ${addedCount} PR ${addedCount === 1 ? 'item' : 'items'} to ${w.code}.`);
          renderRfqBuilder(ctx);
        };
      };

      renderPicker();
    };

    const openExclusionModal = vendor => {
      const reasons = [
        'Capacity hold (Q1)',
        'Quality / compliance issue',
        'Pending KYC / documentation',
        'Delivery / lead-time constraint',
        'Commercial / rate dispute',
        'Other — add audit note...'
      ];
      openModal({
        title: `Audit Exclusion Reason — ${vendor.name}`,
        subtitle: `ERP ${vendor.erp} • Logged permanently in RFQ audit trail`,
        bodyHtml: `
          <div style="display:flex;flex-direction:column;gap:8px">
            ${reasons.map((rs, i) => `
              <label class="quote-row" style="cursor:pointer;margin:0">
                <span style="display:flex;align-items:center;gap:9px;font-size:13px"><input type="radio" name="exclReason" value="${esc(rs)}" ${i === 0 ? 'checked' : ''} /> ${esc(rs)}</span>
              </label>
            `).join('')}
          </div>
          <div class="form-field" style="margin-top:12px">
            <label class="form-label">Audit Note (optional)</label>
            <textarea class="form-textarea" rows="2" id="exclNote" placeholder="Additional context for procurement audit..."></textarea>
          </div>
        `,
        footerHtml: `<button type="button" class="btn btn-outline btn-sm" id="exCancel">Keep Invited</button><button type="button" class="btn btn-danger-soft btn-sm" id="exConfirm">Exclude &amp; Log Reason</button>`
      });
      document.getElementById('exCancel').onclick = () => { vendor.invited = true; closeModal(); renderRfqBuilder(ctx); };
      document.getElementById('exConfirm').onclick = () => {
        const picked = document.querySelector('input[name="exclReason"]:checked')?.value || 'Capacity hold (Q1)';
        vendor.invited = false;
        vendor.excludeReason = picked;
        closeModal();
        showToast(`${vendor.name} excluded (${picked})`, 'warn');
        renderRfqBuilder(ctx);
      };
    };

    const hasItems = activeItems.length > 0;

    el.innerHTML = `<div class="rfq-page-shell">
      <div class="rfq-builder-top">
        <div>
          <h1 class="rfq-builder-title">${esc(w.title || (isSpot ? 'Spot Dairy & Ingredients Procurement' : 'New RFQ'))}</h1>
          <p class="rfq-builder-sub"><strong>${esc(isSpot && w.code === 'RFQ-1052' ? 'RFQ-1049' : w.code)}</strong> • <span style="color:#D97706;font-weight:700">Draft</span> • ${isSpot ? `<span style="color:#2563EB;font-weight:600">Direct Spot RFQ (No PR)</span>` : `${esc(w.category)} (${esc(w.pg.split('·')[0].trim())})`}</p>
        </div>
              </div>

      <div class="rfq-stepper-bar" role="navigation" aria-label="RFQ creation steps">
        ${steps.map((s, i) => `
          <button type="button" class="rfq-step-tab ${step === i + 1 ? 'active' : step > i + 1 ? 'done' : ''}" data-step="${i + 1}">
            <span class="rfq-step-num">${step > i + 1 ? `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.4L6.6 11.5L12.5 4.8"/></svg>` : i + 1}</span>
            <span>${s}</span>
          </button>${i < steps.length - 1 ? `<span class="rfq-step-line ${step > i + 1 ? 'done' : ''}" aria-hidden="true"></span>` : ''}
        `).join('')}
      </div>

      <div class="rfq-grow">
      ${step === 1 ? `
        <div class="rfq-step1-grid">
          <div class="rfq-card-box">
            <div class="rfq-sec-label">RFQ Scope &amp; Classification</div>
            <input class="form-input" id="wizTitle" value="${esc(w.title)}" placeholder="Enter RFQ title (or leave blank to auto-name from items)..." />
            <div class="rfq-scope-3col">
              <div class="form-field">
                <label class="form-label">Service category</label>
                <select class="form-select" id="wizCat"><option ${w.category === 'Raw Material' ? 'selected' : ''}>Raw Material</option><option ${w.category === 'Service' ? 'selected' : ''}>Service</option><option ${w.category === 'Packaging' ? 'selected' : ''}>Packaging</option></select>
              </div>
              <div class="form-field">
                <label class="form-label">Purchase group</label>
                <select class="form-select" id="wizPg"><option ${w.pg.startsWith('RM') ? 'selected' : ''}>RM · Raw Material</option><option ${w.pg.startsWith('BNDM') ? 'selected' : ''}>BNDM · Service &amp; Indirect</option><option ${w.pg.startsWith('SNIM') ? 'selected' : ''}>SNIM · Safety &amp; Indirect</option></select>
              </div>
              <div class="form-field">
                <label class="form-label">Create from PR?</label>
                <div class="rfq-toggle-track">
                  <button type="button" class="rfq-toggle-btn ${!isSpot ? 'active' : ''}" data-src="pr">Yes · PR</button>
                  <button type="button" class="rfq-toggle-btn ${isSpot ? 'active' : ''}" data-src="spot">No · Spot</button>
                </div>
              </div>
            </div>
            <div class="rfq-stats-foot">
              <div class="rfq-stats-left">
                <span>Items <strong>${activeItems.length}</strong></span>
                <span>Plants <strong>${hasItems ? '1 (P100)' : '0'}</strong></span>
                <span>Estimated <strong style="color:${isSpot ? '#2563EB' : '#0F172A'}">${hasItems ? `BDT ${estLakh.toFixed(2)} lakh` : 'BDT 0'}</strong></span>
              </div>
              <span>${hasItems ? (estLakh < 50 ? 'Sealed Quote (< 50L threshold)' : 'Reverse Auction Eligible') : 'Add items below to calculate value'}</span>
            </div>
          </div>

          <div class="rfq-card-box">
            <div class="rfq-sec-label">Evaluation Template</div>
            <div class="rfq-tpl-grid" style="margin-bottom:0">
              <button type="button" class="rfq-radio-card ${w.template === 'TP-01' ? 'active' : ''}" data-tpl="TP-01">
                <span class="rfq-radio-dot"></span>
                <div>
                  <div class="rfq-tpl-title">Full evaluation</div>
                  <div class="rfq-tpl-code">TP-01 • Technical + Commercial</div>
                  <div class="rfq-tpl-desc">Includes technical scoring, price lines, and optional cost &amp; trend sheets.</div>
                </div>
              </button>
              <button type="button" class="rfq-radio-card ${w.template === 'TP-03' ? 'active' : ''}" data-tpl="TP-03">
                <span class="rfq-radio-dot"></span>
                <div>
                  <div class="rfq-tpl-title">Commercial only</div>
                  <div class="rfq-tpl-code">TP-03 • ${isSpot ? 'Fast Spot Purchase' : 'Price lines only'}</div>
                  <div class="rfq-tpl-desc">${isSpot ? 'Skips technical questionnaire; ideal for quick repeat catalog buys.' : 'Skips technical questionnaire; ideal for standard catalog items.'}</div>
                </div>
              </button>
            </div>
            ${w.template === 'TP-01' ? `
              <div class="rfq-opt-chips">
                <span>Optional sections:</span>
                <label class="rfq-opt-pill"><input type="checkbox" id="optTrendCb" ${w.optTrend ? 'checked' : ''} /> Monthly trend value</label>
                <label class="rfq-opt-pill"><input type="checkbox" id="optCostCb" ${w.optCost ? 'checked' : ''} /> Cost breakdown sheet</label>
              </div>
            ` : ''}
          </div>
        </div>

        <div class="rfq-panel">
          ${!isSpot ? `
            <div class="card-header" style="align-items:center">
              <div style="display:flex;align-items:center;gap:8px">
                <h2 class="card-title">PR items</h2>
                <span class="tab-count">${w.items.length}</span>
              </div>
              ${w.items.length ? `<button type="button" class="btn btn-outline-blue btn-sm" id="addPrItemsBtn">+ Add PR items</button>` : ''}
            </div>
            ${w.items.length ? `
              <div class="pr-inner-table-wrap" style="margin-bottom:0">
                <table class="data-table" style="min-width:640px">
                  <thead><tr><th>PR No.</th><th>Item</th><th>Qty</th><th>Plant</th><th>Est. Value</th><th>Delivery</th><th style="text-align:right">Remove</th></tr></thead>
                  <tbody>
                    ${w.items.map((it, idx) => `
                      <tr>
                        <td><span class="cell-link">${esc(it.pr)}</span><div class="cell-sub">${esc(it.itemNo)}</div></td>
                        <td><div class="cell-primary">${esc(it.name)}</div><div class="cell-sub">${esc(it.code)}</div></td>
                        <td><strong>${esc(it.qty)}</strong></td>
                        <td>${esc(it.plant)}</td>
                        <td><strong>BDT ${it.totalLakh.toFixed(2)} L</strong></td>
                        <td>${esc(it.delivery)}</td>
                        <td style="text-align:right"><button type="button" class="btn btn-outline btn-xs" data-rm-pr="${idx}">✕</button></td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            ` : `
              <div class="rfq-empty-canvas">
                <div class="rfq-empty-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
                </div>
                <div class="cell-primary" style="font-size:14.5px;margin-bottom:4px">No PR items added yet</div>
                <div class="cell-sub" style="margin-bottom:16px">Search approved purchase requisitions for ${esc(w.category)} (${esc(w.pg.split('·')[0].trim())}) or switch to Spot mode above.</div>
                <button type="button" class="btn btn-primary btn-sm" id="addPrEmptyBtn">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
                  <span>Search PR items</span>
                </button>
              </div>
            `}
          ` : `
            <div class="card-header" style="align-items:center">
              <div style="display:flex;align-items:center;gap:8px">
                <h2 class="card-title">Manual RFQ items</h2>
                <span class="pill-count">${w.spotItems.length}</span>
              </div>
              <div class="header-actions">
                <button type="button" class="btn btn-outline btn-sm" id="dlExcelTpl">Excel template</button>
                <button type="button" class="btn btn-soft-blue btn-sm" id="bulkUploadBtn">↑ Bulk upload</button>
              </div>
            </div>

            <div class="spot-add-strip">
              <div class="form-field">
                <label class="form-label">Catalog Item</label>
                <div class="req-tb-select-wrap">
                  <select class="req-tb-select" id="spotCatSelect" style="width:100%">
                    <option value="100231|Refined sugar, ICUMSA 45|Sweeteners|KG|126">100231 · Refined sugar, ICUMSA 45</option>
                    <option value="100245|Full cream milk powder 26%|Dairy|KG|515">100245 · Full cream milk powder 26%</option>
                    <option value="100403|Palm olein, RBD|Oils and fats|L|175">100403 · Palm olein, RBD</option>
                    <option value="100503|Food-grade CO2|Gases|KG|21.5">100503 · Food-grade CO2</option>
                    <option value="100312|Wheat flour, biscuit grade|Flour and grains|KG|57">100312 · Wheat flour, biscuit grade</option>
                  </select>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>
                </div>
              </div>
              <div class="form-field">
                <label class="form-label">Quantity</label>
                <div class="spot-qty-wrap">
                  <input type="number" class="form-input" id="spotQtyInput" value="500" min="1" />
                  <span class="spot-qty-unit" id="spotQtyUnit">KG</span>
                </div>
              </div>
              <div class="form-field">
                <label class="form-label">Delivery Plant</label>
                <div class="req-tb-select-wrap">
                  <select class="req-tb-select" id="spotPlantSelect" style="width:100%">
                    <option value="P100|Dhaka beverage plant">P100 · Dhaka beverage plant</option>
                    <option value="P110|Sirajganj dairy plant">P110 · Sirajganj dairy plant</option>
                    <option value="P200|Chattogram food plant">P200 · Chattogram food plant</option>
                  </select>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>
                </div>
              </div>
              <div class="form-field">
                <label class="form-label">Needed by</label>
                <input type="date" class="form-input" id="spotDateInput" value="2026-12-22" style="height:38px" />
              </div>
              <button type="button" class="btn btn-primary" id="spotAddLineBtn" style="height:38px;padding:0 18px">+ Add Line</button>
            </div>

            <div class="pr-inner-table-wrap" style="margin-bottom:0">
              <table class="data-table" style="min-width:680px">
                <thead>
                  <tr>
                    <th style="width:40px">#</th>
                    <th>Item</th>
                    <th class="pr-picker-num">Qty</th>
                    <th class="pr-picker-num">Est. Rate</th>
                    <th class="pr-picker-num">Est. Total (BDT)</th>
                    <th>Plant</th>
                    <th>Needed By</th>
                    <th style="width:44px"></th>
                  </tr>
                </thead>
                <tbody>
                  ${w.spotItems.map((si, idx) => {
                    const totalVal = Math.round((Number(si.qty) || 0) * (Number(si.rate) || 0));
                    return `
                      <tr>
                        <td>${idx + 1}</td>
                        <td><div class="cell-primary">${esc(si.name)}</div><div class="cell-sub">${esc(si.code)} · ${esc(si.group)}</div></td>
                        <td class="pr-picker-num"><strong>${Number(si.qty).toLocaleString('en-US')} ${esc(si.uom)}</strong></td>
                        <td class="pr-picker-num">${Number(si.rate).toFixed(2)}</td>
                        <td class="pr-picker-num"><strong>${totalVal.toLocaleString('en-IN')}</strong></td>
                        <td><div class="cell-primary">${esc(si.plantCode)}</div><div class="cell-sub">${esc(si.plantName)}</div></td>
                        <td>${esc(si.needBy)}</td>
                        <td style="text-align:right"><button type="button" class="btn btn-outline btn-xs" data-rm-spot="${idx}" title="Remove line">✕</button></td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          `}
        </div>
      ` : step === 2 ? `
        ${(() => {
          const matrixItems = w.items.length
            ? w.items
            : w.spotItems.length && isSpot
              ? w.spotItems.map(s => ({ name: s.name, code: `${s.code} · ${s.qty} ${s.uom}`, specTpl: 'Refined sugar · TS-01', priceTpl: 'Local supply, standard', costTpl: 'Ingredient breakdown', trendOn: true }))
              : [
                  { name: 'Refined sugar, ICUMSA 45', code: '100231 · 24,000 KG', specTpl: 'Refined sugar · TS-01', priceTpl: 'Local supply, standard', costTpl: 'Ingredient breakdown', trendOn: true },
                  { name: 'Food-grade CO2', code: '100503 · 60,000 KG', specTpl: 'Food-grade gas · TS-09', priceTpl: 'Local supply, standard', costTpl: 'Cylinder & gas breakdown', trendOn: true }
                ];
          const activeLineIdx = Math.min(state.rfqPreviewRow || 0, matrixItems.length - 1);
          const activeLine = matrixItems[activeLineIdx];
          const isCommOnly = w.template === 'TP-03';
          const pvKind = isCommOnly ? 'price' : (state.rfqMatrixView === 'price' ? 'price' : state.rfqMatrixView === 'cost' ? 'cost' : 'spec');
          const showPreview = state.rfqShowPreview !== false;
          const eyeSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>`;
          const chevSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>`;

          const previewHtml = pvKind === 'spec' ? `
            <div class="matrix-preview-card">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px">
                <div>
                  <div class="pv-kicker">Spec Preview</div>
                  <h3 class="pv-title">Technical Mapping</h3>
                  <div class="pv-sub">Line ${activeLineIdx + 1} • ${esc(activeLine.name)}</div>
                </div>
                <button type="button" class="pv-close-btn" id="pvCloseBtn" aria-label="Close preview">✕</button>
              </div>
              <div class="pv-info-box">
                <div class="full">Template: <strong>${esc(activeLine.specTpl || 'Refined sugar (TS-01)')}</strong></div>
                <div>Questions: <strong>5 criteria</strong></div>
                <div style="text-align:right">Total weight: <span class="blue">100 pts</span></div>
              </div>
              <table class="pv-table">
                <thead><tr><th>Question</th><th>Expected</th><th>Wt.</th></tr></thead>
                <tbody>
                  <tr><td><div class="cell-primary">ICUMSA colour</div><div class="cell-sub">Number, IU</div></td><td><strong>≤ 45</strong></td><td><strong>30</strong><div class="cell-sub">hidden</div></td></tr>
                  <tr><td><div class="cell-primary">Moisture</div><div class="cell-sub">Number, %</div></td><td><strong>≤ 0.04</strong></td><td><strong>20</strong><div class="cell-sub">hidden</div></td></tr>
                  <tr><td><div class="cell-primary">Polarisation</div><div class="cell-sub">Number, °Z</div></td><td><strong>≥ 99.8</strong></td><td><strong>25</strong><div class="cell-sub">hidden</div></td></tr>
                  <tr><td><div class="cell-primary">Halal certificate</div><div class="cell-sub">Yes / No</div></td><td><strong>Yes</strong></td><td><strong>15</strong><div class="cell-green" style="font-size:10px">shown to vendors</div></td></tr>
                  <tr><td><div class="cell-primary">COA with every lot</div><div class="cell-sub">Yes / No</div></td><td><strong>Yes</strong></td><td><strong>10</strong><div class="cell-green" style="font-size:10px">shown to vendors</div></td></tr>
                </tbody>
              </table>
              <button type="button" class="pv-footer-link" data-pv-nav="specs-tech">Manage master templates in Specifications ↗</button>
            </div>
          ` : pvKind === 'price' ? `
            <div class="matrix-preview-card">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px">
                <div>
                  <div class="pv-kicker">Commercial Preview</div>
                  <h3 class="pv-title">Price Lines Mapping</h3>
                  <div class="pv-sub">Line ${activeLineIdx + 1} • ${esc(activeLine.name)}</div>
                </div>
                <button type="button" class="pv-close-btn" id="pvCloseBtn" aria-label="Close preview">✕</button>
              </div>
              <div class="pv-info-box">
                <div class="full">Template: <strong>${esc(activeLine.priceTpl || 'Local supply, standard')}</strong></div>
                <div>Price heads: <strong>6 fields</strong></div>
                <div style="text-align:right">Currency: <span class="blue">BDT (no tax embedded)</span></div>
              </div>
              <table class="pv-table">
                <thead><tr><th>Specification Head</th><th>Input Type</th><th>Req.</th></tr></thead>
                <tbody>
                  <tr><td><div class="cell-primary">Unit price</div><div class="cell-sub">Price per unit</div></td><td>Price, BDT</td><td><span style="color:#2563EB;font-weight:700;font-size:11px">Mandatory</span></td></tr>
                  <tr><td><div class="cell-primary">VAT</div><div class="cell-sub">Value Added Tax</div></td><td>Percentage (%)</td><td><span style="color:#2563EB;font-weight:700;font-size:11px">Mandatory</span></td></tr>
                  <tr><td><div class="cell-primary">AIT</div><div class="cell-sub">Advance Income Tax</div></td><td>Percent / Fixed</td><td><span style="color:#94A3B8;font-weight:600;font-size:11px">Optional</span></td></tr>
                  <tr><td><div class="cell-primary">Delivery lead time</div><div class="cell-sub">Days from PO</div></td><td>Days</td><td><span style="color:#2563EB;font-weight:700;font-size:11px">Mandatory</span></td></tr>
                  <tr><td><div class="cell-primary">Payment terms</div><div class="cell-sub">Credit period</div></td><td>Text</td><td><span style="color:#94A3B8;font-weight:600;font-size:11px">Optional</span></td></tr>
                  <tr><td><div class="cell-primary">Quote validity</div><div class="cell-sub">Offer expiry</div></td><td>Days</td><td><span style="color:#2563EB;font-weight:700;font-size:11px">Mandatory</span></td></tr>
                </tbody>
              </table>
              <button type="button" class="pv-footer-link" data-pv-nav="specs-comm">Manage price templates in Specifications ›</button>
            </div>
          ` : `
            <div class="matrix-preview-card">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px">
                <div>
                  <div class="pv-kicker">Cost Sheet Preview</div>
                  <h3 class="pv-title">Cost Sheet Mapping</h3>
                  <div class="pv-sub">Line ${activeLineIdx + 1} • ${esc(activeLine.name)}</div>
                </div>
                <button type="button" class="pv-close-btn" id="pvCloseBtn" aria-label="Close preview">✕</button>
              </div>
              <div class="pv-info-box">
                <div class="full">Template: <strong>${esc(activeLine.costTpl || 'Ingredient breakdown')}</strong></div>
                <div>Cost heads: <strong>5 components</strong></div>
                <div style="text-align:right">Sum check: <span class="green">Auto-validated</span></div>
              </div>
              <table class="pv-table">
                <thead><tr><th>Cost Component</th><th>Input Type</th><th>Req.</th></tr></thead>
                <tbody>
                  <tr><td><div class="cell-primary">Raw material</div><div class="cell-sub">Base raw material cost</div></td><td>Price, BDT</td><td><span style="color:#2563EB;font-weight:700;font-size:11px">Mandatory</span></td></tr>
                  <tr><td><div class="cell-primary">Processing</div><div class="cell-sub">Refining &amp; overhead</div></td><td>Price, BDT</td><td><span style="color:#2563EB;font-weight:700;font-size:11px">Mandatory</span></td></tr>
                  <tr><td><div class="cell-primary">Packing</div><div class="cell-sub">Food-grade bag / drum</div></td><td>Price, BDT</td><td><span style="color:#2563EB;font-weight:700;font-size:11px">Mandatory</span></td></tr>
                  <tr><td><div class="cell-primary">Freight to plant</div><div class="cell-sub">DDP transport &amp; unload</div></td><td>Price, BDT</td><td><span style="color:#2563EB;font-weight:700;font-size:11px">Mandatory</span></td></tr>
                  <tr><td><div class="cell-primary">Other / Shrinkage</div><div class="cell-sub">Loss &amp; handling</div></td><td>Price, BDT</td><td><span style="color:#94A3B8;font-weight:600;font-size:11px">Optional</span></td></tr>
                </tbody>
              </table>
              <div class="pv-note-box">
                <div class="cell-primary" style="font-size:12px;margin-bottom:2px">Should-Cost Analysis Enabled</div>
                <div class="cell-sub" style="margin:0">Vendors must balance cost sheet sum to match Unit Price.</div>
              </div>
              <button type="button" class="pv-footer-link" data-pv-nav="specs-cost">Manage cost templates in Specifications ›</button>
            </div>
          `;

          return isCommOnly ? `
            <div class="matrix-layout ${showPreview ? '' : 'no-preview'}">
              <div class="matrix-card">
                <div class="card-header">
                  <div>
                    <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
                      <h2 class="card-title">Commercial price lines matrix</h2>
                      <span class="pill-count" style="padding:3px 10px;font-size:11px">Commercial Only (TP-03)</span>
                    </div>
                    <p class="card-subtitle">Technical, cost breakdown, and trend sections are skipped per template settings in Step 1.</p>
                  </div>
                  <button type="button" class="btn btn-outline btn-sm" id="applyAllBtn">Apply Line 1 mapping to all</button>
                </div>

                <div class="matrix-table-wrap">
                  <table class="matrix-table" style="min-width:620px">
                    <thead>
                      <tr>
                        <th style="width:40px">#</th>
                        <th>Item</th>
                        <th style="min-width:220px">Price Lines Mapping</th>
                        <th>Price Heads</th>
                        <th>Currency</th>
                        <th style="width:74px;text-align:center">Preview</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${matrixItems.map((it, idx) => `
                        <tr class="${idx === activeLineIdx && showPreview ? 'active-row' : ''}">
                          <td>${idx + 1}</td>
                          <td><div class="cell-primary">${esc(it.name)}</div><div class="cell-sub">${esc(it.code)}</div></td>
                          <td>
                            <div class="req-tb-select-wrap" style="width:100%">
                              <select class="req-tb-select ${idx === activeLineIdx && showPreview ? 'active-sel' : ''}" style="width:100%" data-sel-field="priceTpl" data-sel-idx="${idx}">
                                <option ${(it.priceTpl || '').includes('Local') ? 'selected' : ''}>Local supply, standard</option>
                                <option ${(it.priceTpl || '').includes('Import') ? 'selected' : ''}>Import CIF + Duties</option>
                              </select>
                              ${chevSvg}
                            </div>
                          </td>
                          <td>${(it.priceTpl || '').includes('Import') ? '9 fields (CIF, Duty, VAT)' : '6 fields (Unit, VAT, AIT)'}</td>
                          <td><strong>BDT</strong></td>
                          <td style="text-align:center">
                            <button type="button" class="eye-btn ${showPreview && activeLineIdx === idx ? 'active' : ''}" style="margin:0 auto" data-eye-kind="price" data-eye-idx="${idx}" title="Preview Commercial Price Lines">${eyeSvg}</button>
                          </td>
                        </tr>
                      `).join('')}
                    </tbody>
                  </table>
                </div>

                <div class="pv-note-box" style="margin-top:16px;margin-bottom:0;background:#FAFBFD;font-size:12px">
                  Need technical compliance questions for these items? Switch template back to
                  <button type="button" id="switchBackTp01" style="color:#2563EB;font-weight:700;padding:0">Full evaluation (TP-01)</button>
                  in Step 1.
                </div>

                <div class="matrix-foot-note">Showing 1–${matrixItems.length} of ${matrixItems.length} items · Click the Eye icon to inspect commercial price heads.</div>
              </div>

              ${showPreview ? previewHtml : ''}
            </div>
          ` : `
            <div class="matrix-layout ${showPreview ? '' : 'no-preview'}">
              <div class="matrix-card">
                <div class="card-header">
                  <div>
                    <h2 class="card-title">Line-item evaluation matrix</h2>
                    <p class="card-subtitle">Configure technical specs, commercial price lines, cost breakdown, and monthly trend schedules per item.</p>
                  </div>
                  <button type="button" class="btn btn-outline btn-sm" id="applyAllBtn">Apply Line 1 mapping to all</button>
                </div>

                <div class="matrix-table-wrap">
                  <table class="matrix-table">
                    <thead>
                      <tr>
                        <th style="width:36px">#</th>
                        <th>Item</th>
                        <th>Technical Spec</th>
                        <th>Price Lines</th>
                        <th>Cost Sheet</th>
                        <th style="width:78px;text-align:center;padding-left:16px">Trend</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${matrixItems.map((it, idx) => `
                        <tr class="${idx === activeLineIdx && showPreview ? 'active-row' : ''}">
                          <td>${idx + 1}</td>
                          <td><div class="cell-primary">${esc(it.name)}</div><div class="cell-sub">${esc(it.code)}</div></td>
                          <td>
                            <div class="matrix-ctrl">
                              <div class="req-tb-select-wrap">
                                <select class="req-tb-select ${showPreview && activeLineIdx === idx && pvKind === 'spec' ? 'active-sel' : ''}" data-sel-field="specTpl" data-sel-idx="${idx}">
                                  <option ${(it.specTpl || '').includes('TS-01') ? 'selected' : ''}>Refined sugar · TS-01</option>
                                  <option ${(it.specTpl || '').includes('TS-09') ? 'selected' : ''}>Food-grade gas · TS-09</option>
                                  <option ${(it.specTpl || '').includes('TS-02') ? 'selected' : ''}>Dairy powder · TS-02</option>
                                  <option ${(it.specTpl || '').includes('TS-05') ? 'selected' : ''}>Edible oils · TS-05</option>
                                </select>
                                ${chevSvg}
                              </div>
                              <button type="button" class="eye-btn ${showPreview && activeLineIdx === idx && pvKind === 'spec' ? 'active' : ''}" data-eye-kind="spec" data-eye-idx="${idx}" title="Preview Technical Spec">${eyeSvg}</button>
                            </div>
                          </td>
                          <td>
                            <div class="matrix-ctrl">
                              <div class="req-tb-select-wrap">
                                <select class="req-tb-select ${showPreview && activeLineIdx === idx && pvKind === 'price' ? 'active-sel' : ''}" data-sel-field="priceTpl" data-sel-idx="${idx}">
                                  <option ${(it.priceTpl || '').includes('Local') ? 'selected' : ''}>Local supply, standard</option>
                                  <option ${(it.priceTpl || '').includes('Import') ? 'selected' : ''}>Import CIF + Duties</option>
                                </select>
                                ${chevSvg}
                              </div>
                              <button type="button" class="eye-btn ${showPreview && activeLineIdx === idx && pvKind === 'price' ? 'active' : ''}" data-eye-kind="price" data-eye-idx="${idx}" title="Preview Price Lines">${eyeSvg}</button>
                            </div>
                          </td>
                          <td>
                            <div class="matrix-ctrl">
                              <div class="req-tb-select-wrap">
                                <select class="req-tb-select ${showPreview && activeLineIdx === idx && pvKind === 'cost' ? 'active-sel' : ''}" data-sel-field="costTpl" data-sel-idx="${idx}">
                                  <option ${(it.costTpl || '').includes('Ingredient') ? 'selected' : ''}>Ingredient breakdown</option>
                                  <option ${(it.costTpl || '').includes('Cylinder') ? 'selected' : ''}>Cylinder &amp; gas breakdown</option>
                                  <option ${(it.costTpl || '').includes('Bulk') ? 'selected' : ''}>Bulk tanker landed cost</option>
                                </select>
                                ${chevSvg}
                              </div>
                              <button type="button" class="eye-btn ${showPreview && activeLineIdx === idx && pvKind === 'cost' ? 'active' : ''}" data-eye-kind="cost" data-eye-idx="${idx}" title="Preview Cost Sheet">${eyeSvg}</button>
                            </div>
                          </td>
                          <td style="text-align:center;padding-left:16px">
                            <label class="switch" title="Include monthly delivery trend"><input type="checkbox" data-trend-idx="${idx}" ${it.trendOn !== false ? 'checked' : ''} /><span class="slider"></span></label>
                          </td>
                        </tr>
                      `).join('')}
                    </tbody>
                  </table>
                </div>

                <div class="matrix-foot-note">Showing 1–${matrixItems.length} of ${matrixItems.length} items · Click any Eye icon to inspect specification heads and weights.</div>
              </div>

              ${showPreview ? previewHtml : ''}
            </div>
          `;
        })()}
      ` : step === 3 ? `
        ${(() => {
          const vq = (state.rfqVendorQuery || '').trim().toLowerCase();
          const vg = state.rfqVendorGroup || '';
          const vGroups = ['Flour and grains', 'Oils and fats', 'Cocoa'];
          const vFiltered = w.vendors.filter(v => {
            const mQ = !vq || `${v.name} ${v.erp} ${v.contact} ${v.email} ${v.groups}`.toLowerCase().includes(vq);
            const mG = !vg || v.groups.toLowerCase().includes(vg.toLowerCase());
            return mQ && mG;
          });
          const exclReasons = [
            'Capacity hold (Q1)',
            'Quality / compliance issue',
            'Pending KYC / documentation',
            'Delivery / lead-time constraint',
            'Commercial / rate dispute'
          ];
          return `
            <div class="rfq-panel" style="gap:16px">
              <div class="card-header" style="margin-bottom:0;align-items:center">
                <div>
                  <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
                    <h2 class="card-title">Invited vendors</h2>
                    <span class="pill-count" style="padding:3px 11px;font-size:11.5px">${invitedVendors.length} Selected</span>
                  </div>
                  <p class="card-subtitle">Enlisted vendors matched by item group. Unchecking an enlisted vendor requires an audit reason.</p>
                </div>
                <div class="header-actions">
                  <div class="req-tb-select-wrap">
                    <select class="req-tb-select" id="wizVendorGroup" aria-label="Matched item groups">
                      <option value="">All matched groups</option>
                      ${vGroups.map(g => `<option value="${esc(g)}" ${vg === g ? 'selected' : ''}>${esc(g)}</option>`).join('')}
                    </select>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>
                  </div>
                  <div class="req-tb-search" style="min-width:220px;max-width:260px">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
                    <input id="wizVendorSearch" value="${esc(state.rfqVendorQuery || '')}" placeholder="Filter vendors by name, ERP ID..." autocomplete="off" />
                  </div>
                </div>
              </div>

              <div class="pr-inner-table-wrap" style="margin-bottom:0">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th style="width:62px">Invite</th>
                      <th>Vendor &amp; ERP ID</th>
                      <th>Matched Item Groups</th>
                      <th>Primary Contact</th>
                      <th>Status / Rating</th>
                      <th style="text-align:right">Exclusion Audit / Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${vFiltered.length ? vFiltered.map(v => `
                      <tr class="${!v.invited && v.enlisted ? 'vend-row-excluded' : ''}">
                        <td><input type="checkbox" class="approvals-checkbox wiz-vendor-cb" data-vid="${esc(v.id)}" ${v.invited ? 'checked' : ''} /></td>
                        <td>
                          <div class="cell-primary">
                            ${esc(v.name)}
                            ${!v.enlisted ? `<span class="vend-unreg-pill">Unregistered</span>` : ''}
                          </div>
                          <div class="cell-sub" style="${!v.invited && v.enlisted ? 'color:#DC2626;font-weight:600' : ''}">
                            ${v.enlisted ? `ERP ${esc(v.erp)} • ${v.invited ? 'Enlisted' : 'Excluded from RFQ'}` : 'One-time portal invite'}
                          </div>
                        </td>
                        <td>${esc(v.groups)}</td>
                        <td>
                          <div class="cell-primary">${esc(v.contact)}</div>
                          <div class="cell-sub">${esc(v.email)}</div>
                        </td>
                        <td>
                          ${!v.enlisted
                            ? `<span style="color:#B45309;font-size:12px;font-weight:600">Pending KYC</span>`
                            : v.rating === 'Paused'
                              ? `<span style="color:#94A3B8;font-size:12px;font-weight:600">Paused</span>`
                              : `<span class="vend-rating">★ ${esc(v.rating)}</span>`}
                        </td>
                        <td style="text-align:right">
                          ${!v.enlisted
                            ? `<button type="button" class="vend-remove-btn" data-rm-vendor="${esc(v.id)}">Remove</button>`
                            : !v.invited
                              ? `<div class="req-tb-select-wrap" style="display:inline-block">
                                  <select class="vend-excl-select" data-excl-sel="${esc(v.id)}">
                                    ${exclReasons.map(rs => `<option value="${esc(rs)}" ${v.excludeReason === rs ? 'selected' : ''}>${esc(rs)} *</option>`).join('')}
                                  </select>
                                  <svg viewBox="0 0 24 24" fill="none" stroke="#DC2626" stroke-width="2" style="width:13px;height:13px;right:10px"><path d="M6 9l6 6 6-6"/></svg>
                                </div>`
                              : `<span style="color:#94A3B8">—</span>`}
                        </td>
                      </tr>
                    `).join('') : `<tr><td colspan="6" style="text-align:center;padding:30px;color:#64748B">No vendors match your filter.</td></tr>`}
                  </tbody>
                </table>
              </div>

              <div class="vend-invite-card">
                <div class="cell-primary" style="font-size:13.5px;font-weight:700">Invite an unregistered vendor</div>
                <div class="cell-sub">Send a temporary bidding link to a new supplier not yet onboarded in Core ERP.</div>
                <div class="vend-invite-form">
                  <div class="form-field">
                    <label class="form-label">Business email *</label>
                    <input class="form-input" id="uvEmail" placeholder="name@company.com" style="height:38px" />
                  </div>
                  <div class="form-field">
                    <label class="form-label">Vendor legal name *</label>
                    <input class="form-input" id="uvName" placeholder="Company Ltd." style="height:38px" />
                  </div>
                  <div class="form-field">
                    <label class="form-label">Mobile no. *</label>
                    <input class="form-input" id="uvPhone" placeholder="+880" style="height:38px" />
                  </div>
                  <div class="form-field">
                    <label class="form-label">Contact person *</label>
                    <input class="form-input" id="uvContact" placeholder="Full name" style="height:38px" />
                  </div>
                  <button type="button" class="btn btn-soft-blue" id="uvAddBtn" style="height:38px;padding:0 18px">+ Add</button>
                </div>
                <div class="cell-sub" style="margin:0">Tip: Unregistered vendors must complete KYC onboarding before PO award.</div>
              </div>
            </div>
          `;
        })()}
      ` : step === 4 ? `
        ${(() => {
          const isAuction = w.method === 'Live Reverse Auction' || w.method === 'Live reverse auction';
          const eligible = estLakh >= 50 && invitedVendors.length >= 2;
          const termsText = w.termsText ?? `1. All food-grade raw materials must arrive with an original Batch Certificate of Analysis (COA).\n2. Minimum 80% shelf life remaining at the time of unloading at Northwind Dhaka / Gazipur plants.\n3. Prices quoted must remain firm for the full validity period; VAT & AIT deducted as per NBR rules.\n4. Supplier bears transit insurance and unloading labor charges up to the designated plant bay.`;
          const visibility = w.visibility || 'Open';
          const techOrder = w.techOrder || 'Technical first';
          const partialOn = w.allowPartial !== false;
          const acceptOn = w.requireAccept !== false;

          return `
            <div class="tm-grid">
              <div class="tm-card">
                <h2 class="card-title">Commercial terms &amp; conditions</h2>
                <p class="card-subtitle">Set payment &amp; delivery terms, special instructions, and vendor compliance rules.</p>

                <div class="tm-3col">
                  <div class="form-field">
                    <label class="form-label">Payment terms *</label>
                    <div class="req-tb-select-wrap">
                      <select class="req-tb-select" id="wizPay" style="width:100%">
                        <option ${w.payment === 'Net 30 days from GRN' ? 'selected' : ''}>Net 30 days from GRN</option>
                        <option ${w.payment === 'Net 45 days from GRN' ? 'selected' : ''}>Net 45 days from GRN</option>
                        <option ${w.payment === 'LC at Sight' ? 'selected' : ''}>LC at Sight</option>
                      </select>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>
                    </div>
                  </div>
                  <div class="form-field">
                    <label class="form-label">Delivery Incoterms *</label>
                    <div class="req-tb-select-wrap">
                      <select class="req-tb-select" id="wizInco" style="width:100%">
                        <option value="DDP" ${w.incoterms === 'DDP' ? 'selected' : ''}>DDP · Delivered to Plant</option>
                        <option value="EXW" ${w.incoterms === 'EXW' ? 'selected' : ''}>EXW · Ex-Works</option>
                        <option value="CIF" ${w.incoterms === 'CIF' ? 'selected' : ''}>CIF · Chattogram Port</option>
                      </select>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>
                    </div>
                  </div>
                  <div class="form-field">
                    <label class="form-label">Quote validity *</label>
                    <div class="spot-qty-wrap">
                      <input type="number" class="form-input" id="wizValDays" value="${esc(w.valDays || 30)}" min="1" style="height:38px;padding-right:44px" />
                      <span class="spot-qty-unit">Days</span>
                    </div>
                  </div>
                </div>

                <div class="tm-mini-label">General terms &amp; special instructions</div>
                <div class="tm-editor-wrap">
                  <div class="tm-editor-bar">
                    <div class="tm-editor-tools">
                      <button type="button" title="Bold"><strong>B</strong></button>
                      <button type="button" title="Italic"><em>I</em></button>
                      <button type="button" title="Underline"><u>U</u></button>
                      <span style="width:1px;height:14px;background:#CBD5E1"></span>
                      <button type="button" style="font-weight:500">• Bullet list</button>
                    </div>
                    <button type="button" id="insertRmClause" style="color:#2563EB;font-weight:600;font-size:11.5px">Insert standard RM clause ↗</button>
                  </div>
                  <textarea class="tm-editor-ta" id="wizTermsText" placeholder="Click anywhere inside to edit or append custom instructions...">${esc(termsText)}</textarea>
                </div>

                <div class="tm-mini-label">Attachments</div>
                <div class="tm-attach-row">
                  <span class="tm-file-chip">
                    <span class="tm-pdf-mini">PDF</span>
                    <span>Northwind_PO_Terms_2026.pdf</span>
                    <button type="button" id="rmAttachBtn" style="color:#94A3B8;font-size:14px;margin-left:2px" title="Remove">−</button>
                  </span>
                  <button type="button" class="tm-attach-btn" id="addAttachBtn">+ Attach file</button>
                </div>

                <div class="tm-toggle-row" style="margin-top:auto">
                  <div>
                    <div class="cell-primary">Allow partial line-item quoting</div>
                    <div class="cell-sub">Vendors can quote on selected items instead of the entire bundle.</div>
                  </div>
                  <label class="switch"><input type="checkbox" id="wizPartialCb" ${partialOn ? 'checked' : ''} /><span class="slider"></span></label>
                </div>
                <div class="tm-toggle-row" style="padding-bottom:2px">
                  <div>
                    <div class="cell-primary">Require digital terms acceptance</div>
                    <div class="cell-sub">Vendors must accept commercial clauses before submitting a bid.</div>
                  </div>
                  <label class="switch"><input type="checkbox" id="wizAcceptCb" ${acceptOn ? 'checked' : ''} /><span class="slider"></span></label>
                </div>
              </div>

              <div class="tm-card">
                <h2 class="card-title">Quotation method</h2>
                <p class="card-subtitle">Live reverse auction unlocks when value ≥ BDT 50.0L and ≥ 2 vendors.</p>

                <div class="tm-elig-bar ${eligible ? '' : 'locked'}">
                  <div><div class="tm-elig-k">Estimated Value</div><div class="tm-elig-v">BDT ${estLakh.toFixed(1)} lakh</div></div>
                  <div><div class="tm-elig-k">Invited Vendors</div><div class="tm-elig-v">${invitedVendors.length} Active</div></div>
                  <div><div class="tm-elig-k">Live Bidding</div><div class="tm-elig-v">${eligible ? '<svg class="ic-check" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.4L6.6 11.5L12.5 4.8"/></svg> Allowed' : 'Locked'}</div></div>
                </div>

                <div class="tm-radio-pair">
                  <button type="button" class="rfq-radio-card ${!isAuction ? 'active' : ''}" data-method="Sealed Quote">
                    <span class="rfq-radio-dot"></span>
                    <div>
                      <div class="rfq-tpl-title" style="font-size:12.5px">Sealed quotation</div>
                      <div class="rfq-tpl-desc">Bids stay encrypted until the submission deadline passes.</div>
                    </div>
                  </button>
                  <button type="button" class="rfq-radio-card ${isAuction ? 'active' : ''}" data-method="Live Reverse Auction">
                    <span class="rfq-radio-dot"></span>
                    <div>
                      <div class="rfq-tpl-title" style="font-size:12.5px">Live reverse auction</div>
                      <div class="rfq-tpl-desc">Real-time competitive bidding with live rank visibility.</div>
                    </div>
                  </button>
                </div>

                <div class="tm-mini-label">Bidding visibility</div>
                <div class="tm-radio-pair">
                  <button type="button" class="rfq-radio-card ${visibility === 'Open' ? 'active' : ''}" data-vis="Open" style="padding:11px 13px">
                    <span class="rfq-radio-dot"></span>
                    <div>
                      <div class="rfq-tpl-title" style="font-size:12.5px">Open</div>
                      <div class="rfq-tpl-desc">Vendors see their rank &amp; lowest bid</div>
                    </div>
                  </button>
                  <button type="button" class="rfq-radio-card ${visibility === 'Rank only' ? 'active' : ''}" data-vis="Rank only" style="padding:11px 13px">
                    <span class="rfq-radio-dot"></span>
                    <div>
                      <div class="rfq-tpl-title" style="font-size:12.5px">Rank only</div>
                      <div class="rfq-tpl-desc">Vendors see only their own position</div>
                    </div>
                  </button>
                </div>

                <div class="tm-mini-label">With the technical section</div>
                <div class="tm-radio-pair">
                  <button type="button" class="rfq-radio-card ${techOrder === 'Technical first' ? 'active' : ''}" data-order="Technical first" style="padding:11px 13px">
                    <span class="rfq-radio-dot"></span>
                    <div>
                      <div class="rfq-tpl-title" style="font-size:12.5px">Technical first</div>
                      <div class="rfq-tpl-desc">Compliant vendors bid; lowest wins</div>
                    </div>
                  </button>
                  <button type="button" class="rfq-radio-card ${techOrder === 'Bid first' ? 'active' : ''}" data-order="Bid first" style="padding:11px 13px">
                    <span class="rfq-radio-dot"></span>
                    <div>
                      <div class="rfq-tpl-title" style="font-size:12.5px">Bid first</div>
                      <div class="rfq-tpl-desc">Evaluate technical after bidding ends</div>
                    </div>
                  </button>
                </div>

                ${isAuction ? `
                  <div class="tm-guardrails">
                    <div class="tm-mini-label" style="margin-bottom:9px">Auction guardrails</div>
                    <div class="form-grid" style="gap:10px">
                      <div class="form-field">
                        <label class="form-label">Min. bid decrement</label>
                        <input class="form-input" id="wizMinDec" value="${esc(w.minStep || '0.5% (or BDT 5,000)')}" style="height:36px;font-size:12px" />
                      </div>
                      <div class="form-field">
                        <label class="form-label">Anti-sniping auto-extend</label>
                        <input class="form-input" id="wizAutoExt" value="${esc(w.autoExtend || '+3 mins if bid in last 2 mins')}" style="height:36px;font-size:12px" />
                      </div>
                    </div>
                  </div>
                ` : ''}

                <p class="cell-sub" style="margin:auto 0 0">Auction room opens automatically in <button type="button" id="goLiveAuctionLink" style="color:#2563EB;font-weight:700;padding:0">RFQs → Live auction</button> upon publish.</p>
              </div>
            </div>
          `;
        })()}
      ` : `
        ${(() => {
          const preset = w.preset || 'standard';
          const enlistedNames = w.vendors.filter(v => v.enlisted && v.invited).map(v => v.name.split(' ').slice(0,2).join(' ')).join(', ') || '—';
          const unregNames = w.vendors.filter(v => !v.enlisted && v.invited).map(v => v.name).join(', ') || 'None';
          const subDate = preset === 'urgent' ? '18 Dec 2026' : preset === 'extended' ? '25 Dec 2026' : '21 Dec 2026';
          const aucDate = preset === 'urgent' ? '20 Dec 2026' : preset === 'extended' ? '28 Dec 2026' : '23 Dec 2026';
          const subShort = subDate.replace(' 2026', '');
          const aucShort = aucDate.replace(' 2026', '');
          return `
            <div class="sp-grid">
              <div class="tm-card">
                <div class="sp-pass-banner">
                  <span class="sp-pass-icon"><svg class="ic-check" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.4L6.6 11.5L12.5 4.8"/></svg></span>
                  <div>
                    <div class="sp-pass-title">All pre-publish checks passed</div>
                    <div class="sp-pass-sub">PR items mapped, exclusion audit logged, ${invitedVendors.length} vendors verified, and auction schedule validated.</div>
                  </div>
                </div>

                <div class="sp-quad-grid">
                  <div class="sp-quad-cell">
                    <div class="sp-quad-head"><span class="sp-quad-k">1. Scope &amp; Items</span><button type="button" class="sp-edit-link" data-jump-step="1">Edit ↗</button></div>
                    <div class="sp-quad-title">${isSpot ? 'Direct Spot RFQ' : 'PR-Based Sourcing'} • ${activeItems.length} Line ${activeItems.length === 1 ? 'Item' : 'Items'}</div>
                    <p class="sp-quad-line">${isSpot ? 'Source: Manual Spot Entry' : `PRs: ${esc([...new Set(w.items.map(i => i.pr))].join(', ') || '10004530, 10004541, 10004555')}`}</p>
                    <p class="sp-quad-line">Category: ${esc(w.category)} (${esc(w.pg.split('·')[0].trim())})</p>
                    <p class="sp-quad-line">Plants: Dhaka P100, Gazipur P200</p>
                    <p class="sp-quad-line" style="color:#2563EB;font-weight:700;margin-top:6px">Est. Budget: BDT ${estLakh.toFixed(1)} lakh (Internal only)</p>
                  </div>

                  <div class="sp-quad-cell">
                    <div class="sp-quad-head"><span class="sp-quad-k">2. Evaluation Matrix</span><button type="button" class="sp-edit-link" data-jump-step="2">Edit ↗</button></div>
                    <div class="sp-quad-title">${w.template === 'TP-03' ? 'Commercial Only (TP-03)' : 'Full Evaluation (TP-01)'}</div>
                    ${w.template === 'TP-03'
                      ? `<p class="sp-quad-line">• Technical Specs: Skipped</p><p class="sp-quad-line">• Price Lines: Local supply, standard (6 heads)</p><p class="sp-quad-line">• Cost Sheet: Skipped</p><p class="sp-quad-line">• Monthly Trend: Skipped</p>`
                      : `<p class="sp-quad-line">• Technical Specs: Mapped (100 pts / item)</p><p class="sp-quad-line">• Price Lines: Local supply, standard (6 heads)</p><p class="sp-quad-line">• Cost Sheet: Ingredient breakdown</p><p class="sp-quad-line">• Monthly Trend: Enabled</p>`}
                  </div>

                  <div class="sp-quad-cell">
                    <div class="sp-quad-head"><span class="sp-quad-k">3. Vendors</span><button type="button" class="sp-edit-link" data-jump-step="3">Edit ↗</button></div>
                    <div class="sp-quad-title">${invitedVendors.length} Invited Suppliers</div>
                    <p class="sp-quad-line">• Enlisted: ${esc(enlistedNames)}</p>
                    <p class="sp-quad-line">• Unregistered: ${esc(unregNames)}</p>
                    ${excludedWithReason.length
                      ? `<p class="sp-quad-line">• Excluded: ${excludedWithReason.length} (${esc(excludedWithReason[0].name.split(' ')[0])} — Audit reason logged)</p>`
                      : `<p class="sp-quad-line">• Excluded: None</p>`}
                  </div>

                  <div class="sp-quad-cell">
                    <div class="sp-quad-head"><span class="sp-quad-k">4. Terms &amp; Method</span><button type="button" class="sp-edit-link" data-jump-step="4">Edit ↗</button></div>
                    <div class="sp-quad-title">${esc(w.method)} • ${esc(w.incoterms)}</div>
                    <p class="sp-quad-line">• Payment: ${esc(w.payment)} • ${esc(w.validity)}</p>
                    <p class="sp-quad-line">• Mode: ${esc(w.visibility || 'Open')} Rank • ${esc(w.techOrder || 'Technical First')}</p>
                    <p class="sp-quad-line">• Rules: ${esc(w.minStep)} • ${esc(w.autoExtend)}</p>
                    <p class="sp-quad-line" style="color:#2563EB;font-weight:600">• Attachment: Northwind_PO_Terms_2026.pdf</p>
                  </div>
                </div>

                <div class="sp-notify-strip">
                  <span class="sp-notify-dot"></span>
                  <div>
                    <div class="cell-primary" style="font-size:12.5px">Ready to notify ${invitedVendors.length} invited vendors via Email &amp; SMS</div>
                    <div class="cell-sub" style="margin:2px 0 0">Internal budget (BDT ${estLakh.toFixed(1)}L), scoring weights, and excluded supplier names remain hidden from vendors.</div>
                  </div>
                </div>
              </div>

              <div class="tm-card">
                <h2 class="card-title">Sourcing schedule</h2>
                <p class="card-subtitle">Asia/Dhaka (UTC+6) • Quick presets auto-fill milestones.</p>

                <div class="sp-presets">
                  <button type="button" class="sp-preset-btn ${preset === 'urgent' ? 'active' : ''}" data-preset="urgent">Urgent (3 days)</button>
                  <button type="button" class="sp-preset-btn ${preset === 'standard' ? 'active' : ''}" data-preset="standard">Standard (6 days)</button>
                  <button type="button" class="sp-preset-btn ${preset === 'extended' ? 'active' : ''}" data-preset="extended">Extended (10 days)</button>
                </div>

                <div class="form-field">
                  <label class="form-label">Submission deadline *</label>
                  <div style="display:grid;grid-template-columns:1.3fr 1fr;gap:10px">
                    <input class="form-input" value="${subDate}" style="height:38px" />
                    <input class="form-input" value="3:00 PM" style="height:38px" />
                  </div>
                </div>

                <div class="sp-auction-box">
                  <span class="pv-kicker" style="margin-bottom:6px">Live Auction Window</span>
                  <div class="cell-primary" style="font-size:13.5px">Reverse auction session</div>
                  <div class="cell-sub" style="margin-bottom:12px">Opens after technical compliance check (${esc(w.techOrder || 'Technical First')}).</div>
                  <div style="display:grid;grid-template-columns:1.2fr 1fr 0.85fr;gap:8px">
                    <div class="form-field"><label class="form-label">Auction date *</label><input class="form-input" value="${aucDate}" style="height:36px;font-size:12px" /></div>
                    <div class="form-field"><label class="form-label">Start time *</label><input class="form-input" value="11:00 AM" style="height:36px;font-size:12px" /></div>
                    <div class="form-field"><label class="form-label">Duration *</label><input class="form-input" value="45 mins" style="height:36px;font-size:12px" /></div>
                  </div>
                  <div class="sp-milestones">
                    <div class="sp-ms-node"><span class="sp-ms-dot green"></span><span class="sp-ms-label">Publish</span><span class="sp-ms-date">15 Dec</span></div>
                    <div class="sp-ms-node"><span class="sp-ms-dot"></span><span class="sp-ms-label">Submissions</span><span class="sp-ms-date">${subShort}</span></div>
                    <div class="sp-ms-node"><span class="sp-ms-dot"></span><span class="sp-ms-label blue">Live Auction</span><span class="sp-ms-date">${aucShort}</span></div>
                  </div>
                </div>

                <div class="sp-sim-box">
                  <div class="cell-primary" style="font-size:12.5px;margin-bottom:2px">Want to double-check what suppliers see?</div>
                  <div class="cell-sub" style="margin-bottom:10px">Open the full scrollable supplier portal simulation for Delta Agro Foods.</div>
                  <button type="button" class="btn btn-outline-blue btn-sm" id="spPreviewFormBtn">Preview Vendor Form ↗</button>
                </div>
              </div>
            </div>
          `;
        })()}
      `}

      </div>
      <div class="rfq-builder-footer">
        <div style="display:flex;gap:10px;align-items:center">
          <button type="button" class="btn btn-outline btn-sm" id="wizCancelLeft">Cancel</button>
          <button type="button" class="btn btn-soft-blue btn-sm" id="wizSaveDraft">Save Draft</button>
        </div>
        <div style="display:flex;gap:10px;align-items:center">
          ${step > 1 ? `<button type="button" class="btn btn-outline btn-sm" id="wizPrev">‹ Previous</button>` : ''}
          ${step === 1 && !hasItems
            ? `<button type="button" class="rfq-btn-disabled" disabled>Next: Evaluation Matrix ›</button>`
            : `<button type="button" class="btn btn-primary btn-sm" id="wizNext">${step === 5 ? `Publish &amp; Notify ${invitedVendors.length} Vendors` : `Next: ${steps[step]} ›`}</button>`}
        </div>
      </div>
    </div>`;

    // Wire Header & Stepper
    if (el.querySelector('#closeRfqBuilder')) el.querySelector('#closeRfqBuilder').onclick = () => navigate('rfqs');
    if (el.querySelector('#deleteDraftBtn')) el.querySelector('#deleteDraftBtn').onclick = () => { state.rfqWiz = null; state.rfqStep = 1; showToast('Draft discarded.', 'warn'); navigate('rfqs'); };
    if (el.querySelector('#previewVendorBtn')) el.querySelector('#previewVendorBtn').onclick = openVendorPreview;
    if (el.querySelector('#wizPreviewFooter')) el.querySelector('#wizPreviewFooter').onclick = openVendorPreview;
    if (el.querySelector('#wizSaveDraft')) el.querySelector('#wizSaveDraft').onclick = () => showToast(`Draft ${w.code} saved.`);
    el.querySelectorAll('[data-step]').forEach(b => b.onclick = () => { state.rfqStep = Number(b.dataset.step); renderRfqBuilder(ctx); });

    // Step 1 controls
    if (el.querySelector('#wizTitle')) el.querySelector('#wizTitle').oninput = e => { w.title = e.target.value; };
    if (el.querySelector('#wizCat')) el.querySelector('#wizCat').onchange = e => { w.category = e.target.value; };
    if (el.querySelector('#wizPg')) el.querySelector('#wizPg').onchange = e => { w.pg = e.target.value; };
    el.querySelectorAll('[data-src]').forEach(b => b.onclick = () => {
      w.sourceMode = b.dataset.src;
      if (w.sourceMode === 'spot') {
        w.template = 'TP-03';
        state.rfqMatrixView = 'price';
        if (!w.title) w.title = 'Spot Dairy & Ingredients Procurement';
      } else {
        w.template = 'TP-01';
        if (w.title === 'Spot Dairy & Ingredients Procurement') w.title = '';
      }
      renderRfqBuilder(ctx);
    });
    el.querySelectorAll('[data-tpl]').forEach(b => b.onclick = () => { w.template = b.dataset.tpl; state.rfqMatrixView = w.template === 'TP-03' ? 'price' : 'spec'; renderRfqBuilder(ctx); });
    if (el.querySelector('#optTrendCb')) el.querySelector('#optTrendCb').onchange = e => { w.optTrend = e.target.checked; };
    if (el.querySelector('#optCostCb')) el.querySelector('#optCostCb').onchange = e => { w.optCost = e.target.checked; };
    if (el.querySelector('#addPrItemsBtn')) el.querySelector('#addPrItemsBtn').onclick = openAddPrModal;
    if (el.querySelector('#addPrEmptyBtn')) el.querySelector('#addPrEmptyBtn').onclick = openAddPrModal;
    el.querySelectorAll('[data-rm-pr]').forEach(b => b.onclick = () => { w.items.splice(Number(b.dataset.rmPr), 1); renderRfqBuilder(ctx); });
    if (el.querySelector('#dlExcelTpl')) el.querySelector('#dlExcelTpl').onclick = () => showToast('Downloaded spot-items-template.xlsx', 'info');
    if (el.querySelector('#bulkUploadBtn')) el.querySelector('#bulkUploadBtn').onclick = () => showToast('Bulk Excel upload dialog ready.', 'info');
    if (el.querySelector('#spotCatSelect')) {
      el.querySelector('#spotCatSelect').onchange = e => {
        const uom = e.target.value.split('|')[3] || 'KG';
        const u = el.querySelector('#spotQtyUnit');
        if (u) u.textContent = uom;
      };
    }
    if (el.querySelector('#spotAddLineBtn')) {
      el.querySelector('#spotAddLineBtn').onclick = () => {
        const [code, name, group, uom, rateStr] = el.querySelector('#spotCatSelect').value.split('|');
        const qty = Math.max(1, Number(el.querySelector('#spotQtyInput').value) || 0);
        const rate = Number(rateStr) || 0;
        const [plantCode, plantName] = el.querySelector('#spotPlantSelect').value.split('|');
        const dVal = el.querySelector('#spotDateInput').value;
        const needBy = dVal ? new Date(dVal).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '22 Dec 2026';
        w.spotItems.push({ code, name, group, qty, uom, rate, plantCode, plantName, needBy, estLakh: +((qty * rate) / 100000).toFixed(2) });
        showToast(`Added ${name} (${qty} ${uom})`);
        renderRfqBuilder(ctx);
      };
    }
    el.querySelectorAll('[data-rm-spot]').forEach(b => b.onclick = () => {
      w.spotItems.splice(Number(b.dataset.rmSpot), 1);
      renderRfqBuilder(ctx);
    });

    // Step 2 controls (Eye buttons switch between Technical / Price Lines / Cost Sheet Preview!)
    el.querySelectorAll('[data-eye-kind]').forEach(btn => {
      btn.onclick = () => {
        state.rfqMatrixView = btn.dataset.eyeKind;
        state.rfqPreviewRow = Number(btn.dataset.eyeIdx);
        state.rfqShowPreview = true;
        renderRfqBuilder(ctx);
      };
    });
    if (el.querySelector('#pvCloseBtn')) {
      el.querySelector('#pvCloseBtn').onclick = () => { state.rfqShowPreview = false; renderRfqBuilder(ctx); };
    }
    if (el.querySelector('#switchBackTp01')) {
      el.querySelector('#switchBackTp01').onclick = () => {
        w.template = 'TP-01';
        state.rfqMatrixView = 'spec';
        state.rfqStep = 1;
        renderRfqBuilder(ctx);
      };
    }
    el.querySelectorAll('[data-pv-nav]').forEach(b => b.onclick = () => navigate(b.dataset.pvNav));
    el.querySelectorAll('[data-sel-field]').forEach(sel => {
      sel.onchange = () => {
        const idx = Number(sel.dataset.selIdx);
        if (w.items[idx]) w.items[idx][sel.dataset.selField] = sel.value;
        state.rfqPreviewRow = idx;
        renderRfqBuilder(ctx);
      };
    });
    el.querySelectorAll('[data-trend-idx]').forEach(cb => {
      cb.onchange = e => {
        const idx = Number(cb.dataset.trendIdx);
        if (w.items[idx]) w.items[idx].trendOn = e.target.checked;
        showToast(`Monthly trend ${e.target.checked ? 'enabled' : 'disabled'} for Line ${idx + 1}.`, 'info');
      };
    });
    if (el.querySelector('#applyAllBtn')) {
      el.querySelector('#applyAllBtn').onclick = () => {
        if (w.items.length > 1) {
          const src = w.items[0];
          w.items.slice(1).forEach(it => { it.specTpl = src.specTpl; it.priceTpl = src.priceTpl; it.costTpl = src.costTpl; });
        }
        showToast('Line 1 mapping applied to all items.');
        renderRfqBuilder(ctx);
      };
    }

    // Step 3 controls (Filter, Search, Exclusion Audit Popup/Inline Dropdown, Remove, Invite Unregistered Vendor)
    if (el.querySelector('#wizVendorGroup')) {
      el.querySelector('#wizVendorGroup').onchange = e => { state.rfqVendorGroup = e.target.value; renderRfqBuilder(ctx); };
    }
    if (el.querySelector('#wizVendorSearch')) {
      el.querySelector('#wizVendorSearch').oninput = e => {
        state.rfqVendorQuery = e.target.value;
        const pos = e.target.selectionStart;
        renderRfqBuilder(ctx);
        const inp = el.querySelector('#wizVendorSearch');
        if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
      };
    }
    el.querySelectorAll('.wiz-vendor-cb').forEach(cb => cb.onchange = e => {
      const v = w.vendors.find(x => x.id === cb.dataset.vid);
      if (!v) return;
      if (!e.target.checked && v.enlisted) {
        openExclusionModal(v);
      } else {
        v.invited = e.target.checked;
        if (v.invited) v.excludeReason = '';
        renderRfqBuilder(ctx);
      }
    });
    el.querySelectorAll('[data-excl-sel]').forEach(sel => sel.onchange = () => {
      const v = w.vendors.find(x => x.id === sel.dataset.exclSel);
      if (v) { v.excludeReason = sel.value; showToast(`Updated audit reason for ${v.name}: ${sel.value}`, 'info'); }
    });
    el.querySelectorAll('[data-rm-vendor]').forEach(btn => btn.onclick = () => {
      const idx = w.vendors.findIndex(x => x.id === btn.dataset.rmVendor);
      if (idx >= 0) {
        const nm = w.vendors[idx].name;
        w.vendors.splice(idx, 1);
        showToast(`Removed ${nm}`, 'warn');
        renderRfqBuilder(ctx);
      }
    });
    if (el.querySelector('#uvAddBtn')) {
      el.querySelector('#uvAddBtn').onclick = () => {
        const email = el.querySelector('#uvEmail').value.trim();
        const name = el.querySelector('#uvName').value.trim();
        const phone = el.querySelector('#uvPhone').value.trim();
        const contact = el.querySelector('#uvContact').value.trim();
        if (!email || !name) {
          showToast('Please enter Business email and Vendor legal name.', 'warn');
          return;
        }
        w.vendors.push({
          id: `uv-${Date.now()}`,
          name, erp: '', enlisted: false, groups: w.category || 'Raw Material',
          contact: contact || 'Portal Contact',
          email: phone ? `${email} · ${phone}` : email,
          rating: 'Pending KYC', invited: true, excludeReason: ''
        });
        showToast(`Added unregistered vendor: ${name}`);
        renderRfqBuilder(ctx);
      };
    }

    // Step 4 controls
    el.querySelectorAll('[data-method]').forEach(b => b.onclick = () => { w.method = b.dataset.method; renderRfqBuilder(ctx); });
    el.querySelectorAll('[data-vis]').forEach(b => b.onclick = () => { w.visibility = b.dataset.vis; renderRfqBuilder(ctx); });
    el.querySelectorAll('[data-order]').forEach(b => b.onclick = () => { w.techOrder = b.dataset.order; renderRfqBuilder(ctx); });
    if (el.querySelector('#wizInco')) el.querySelector('#wizInco').onchange = e => { w.incoterms = e.target.value; };
    if (el.querySelector('#wizPay')) el.querySelector('#wizPay').onchange = e => { w.payment = e.target.value; };
    if (el.querySelector('#wizValDays')) el.querySelector('#wizValDays').oninput = e => { w.valDays = e.target.value; w.validity = `${e.target.value}d validity`; };
    if (el.querySelector('#wizTermsText')) el.querySelector('#wizTermsText').oninput = e => { w.termsText = e.target.value; };
    if (el.querySelector('#wizMinDec')) el.querySelector('#wizMinDec').oninput = e => { w.minStep = e.target.value; };
    if (el.querySelector('#wizAutoExt')) el.querySelector('#wizAutoExt').oninput = e => { w.autoExtend = e.target.value; };
    if (el.querySelector('#wizPartialCb')) el.querySelector('#wizPartialCb').onchange = e => { w.allowPartial = e.target.checked; };
    if (el.querySelector('#wizAcceptCb')) el.querySelector('#wizAcceptCb').onchange = e => { w.requireAccept = e.target.checked; };
    if (el.querySelector('#insertRmClause')) {
      el.querySelector('#insertRmClause').onclick = () => {
        w.termsText = `1. All food-grade raw materials must arrive with an original Batch Certificate of Analysis (COA).\n2. Minimum 80% shelf life remaining at the time of unloading at Northwind Dhaka / Gazipur plants.\n3. Prices quoted must remain firm for the full validity period; VAT & AIT deducted as per NBR rules.\n4. Supplier bears transit insurance and unloading labor charges up to the designated plant bay.`;
        showToast('Standard RM clauses inserted.', 'info');
        renderRfqBuilder(ctx);
      };
    }
    if (el.querySelector('#addAttachBtn')) el.querySelector('#addAttachBtn').onclick = () => showToast('File attachment dialog ready.', 'info');
    if (el.querySelector('#rmAttachBtn')) el.querySelector('#rmAttachBtn').onclick = () => showToast('Attachment removed.', 'info');
    if (el.querySelector('#goLiveAuctionLink')) el.querySelector('#goLiveAuctionLink').onclick = () => navigate('rfqs-live');

    // Step 5 controls
    el.querySelectorAll('[data-jump-step]').forEach(b => b.onclick = () => { state.rfqStep = Number(b.dataset.jumpStep); renderRfqBuilder(ctx); });
    if (el.querySelector('#spPreviewFormBtn')) el.querySelector('#spPreviewFormBtn').onclick = openVendorPreview;
    el.querySelectorAll('[data-preset]').forEach(b => b.onclick = () => {
      w.preset = b.dataset.preset;
      if (w.preset === 'urgent') { w.publishAt = '15 Dec 2026 · 9:00 AM'; w.closeAt = '18 Dec 2026 · 3:00 PM'; w.auctionWindow = '20 Dec 2026 · 11:00 AM (45 mins)'; }
      else if (w.preset === 'extended') { w.publishAt = '15 Dec 2026 · 9:00 AM'; w.closeAt = '25 Dec 2026 · 3:00 PM'; w.auctionWindow = '28 Dec 2026 · 11:00 AM (45 mins)'; }
      else { w.publishAt = '15 Dec 2026 · 9:00 AM'; w.closeAt = '21 Dec 2026 · 3:00 PM'; w.auctionWindow = '23 Dec 2026 · 11:00 AM (45 mins)'; }
      renderRfqBuilder(ctx);
    });

    // Footer Navigation & Published Success Modal (763:1557)
    if (el.querySelector('#wizCancelLeft')) el.querySelector('#wizCancelLeft').onclick = () => navigate('rfqs');
    if (el.querySelector('#wizPrev')) el.querySelector('#wizPrev').onclick = () => {
      if (step === 1) { navigate('rfqs'); return; }
      state.rfqStep = step - 1; renderRfqBuilder(ctx);
    };
    if (el.querySelector('#wizNext')) el.querySelector('#wizNext').onclick = () => {
      if (step < 5) { state.rfqStep = step + 1; renderRfqBuilder(ctx); return; }

      const newCode = w.code;
      state.rfqs.unshift({
        code: newCode, title: w.title || 'New RFQ Event',
        pg: w.pg.split('·')[0].trim(), pgDesc: w.pg.split('·')[1]?.trim() || 'Raw Material',
        floating: '10 Dec 2026', deadline: w.closeAt.split('·')[0].trim(), deadlineNote: '', opened: '—',
        fromPr: isSpot ? 'No' : 'Yes', status: w.method === 'Live Reverse Auction' ? 'Bidding' : 'In Progress',
        lineStatus: '—', lines: activeItems.length
      });
      updateBadges();

      openModal({
        title: `${newCode} Published`,
        subtitle: `${w.method} is scheduled and ${invitedVendors.length} vendors have been notified via Email & SMS.`,
        bodyHtml: `
          <div style="text-align:center;margin-bottom:14px">
            <div class="rfq-success-badge"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg></div>
            <div class="cell-primary">${esc(w.title)}</div>
          </div>
          <div class="rfq-preview-box">
            <div class="kv-row"><span class="kv-key">Notified Vendors</span><span class="kv-val">${invitedVendors.length} Enlisted</span></div>
            ${excludedWithReason.length ? `<div class="kv-row"><span class="kv-key">Excluded Audit Lock</span><span class="kv-val" style="color:#DC2626">${esc(excludedWithReason[0].name)} · ${esc(excludedWithReason[0].excludeReason)}</span></div>` : ''}
            <div class="kv-row" style="border-bottom:none"><span class="kv-key">Auction Window</span><span class="kv-val">${esc(w.auctionWindow)}</span></div>
          </div>
          ${!isSpot && w.items.length ? `<p class="cell-sub" style="margin:12px 0 0;text-align:center">PR lines ${esc([...new Set(w.items.map(i => i.pr))].join(', '))} are now allocated &amp; locked to ${esc(newCode)}.</p>` : ''}
        `,
        footerHtml: `<button type="button" class="btn btn-primary btn-block" id="pubDoneBtn">Go to All RFQs ›</button>`
      });
      document.getElementById('pubDoneBtn').onclick = () => {
        state.rfqWiz = null;
        state.rfqStep = 1;
        closeModal();
        navigate('rfqs');
      };
    };
  }

  /* -------------------------------------------------------------------------
     6. Technical & Commercial Evaluation Lists + Comparison Sheet v3 + Offer View
     ------------------------------------------------------------------------- */
  function renderEvalTech(ctx) {
    const { state, el, navigate, showToast } = ctx;
    const allRows = state.techEvaluations || [];
    const categories = [...new Set(allRows.map(e => e.category))];
    const evaluators = [...new Set(allRows.map(e => e.creator))];

    let activeTab = 'All';
    let q = '';
    let catFilter = '';
    let evalFilter = '';
    let sortBy = 'recent';

    const countBy = st => allRows.filter(e => e.status === st).length;

    const render = () => {
      const filtered = allRows
        .filter(e => {
          const mTab = activeTab === 'All' || e.status === activeTab;
          const mQ = !q || `${e.title} ${e.rfq} ${e.creator} ${e.category} ${e.sub}`.toLowerCase().includes(q.toLowerCase());
          const mCat = !catFilter || e.category === catFilter;
          const mEval = !evalFilter || e.creator === evalFilter;
          return mTab && mQ && mCat && mEval;
        })
        .sort((a, b) => sortBy === 'oldest' ? a.rfq.localeCompare(b.rfq) : sortBy === 'name' ? a.title.localeCompare(b.title) : b.rfq.localeCompare(a.rfq));

      const inApprovalCount = countBy('In Approval');
      const approvedCount = countBy('Approved');
      const waitingCount = countBy('Waiting');
      const chevSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>`;

      el.innerHTML = `
        <div class="te-page-shell">
          <div class="te-header">
            <h1 class="te-title">Technical Evaluation</h1>
            <p class="te-subtitle">Review vendor technical compliance, lab certificates, and engineering approvals.</p>
          </div>

          <div class="te-tabs-bar">
            <div class="te-tabs-left" role="tablist">
              <button type="button" class="te-tab-pill ${activeTab === 'All' ? 'active' : ''}" data-te-tab="All">
                All RFQs <span class="te-tab-count">${allRows.length}</span>
              </button>
              <button type="button" class="te-tab-pill ${activeTab === 'In Approval' ? 'active' : ''}" data-te-tab="In Approval">
                In Approval <span class="te-tab-count amber">${inApprovalCount}</span>
              </button>
              <button type="button" class="te-tab-pill ${activeTab === 'Approved' ? 'active' : ''}" data-te-tab="Approved">
                Approved <span class="te-tab-count green">${approvedCount}</span>
              </button>
              <button type="button" class="te-tab-pill ${activeTab === 'Waiting' ? 'active' : ''}" data-te-tab="Waiting">
                Waiting <span class="te-tab-count">${waitingCount}</span>
              </button>
            </div>
            <div class="te-status-chips">
              <span class="te-summary-chip"><span class="te-dot amber"></span>${inApprovalCount} Matrix in Approval</span>
              <span class="te-summary-chip"><span class="te-dot green"></span>${approvedCount} Cleared for Commercial</span>
            </div>
          </div>

          <div class="te-card">
            <div class="te-toolbar">
              <div class="te-tb-left">
                <input type="text" class="te-search" id="teSearch" value="${esc(q)}" placeholder="Search RFQ name, ID, creator, or category..." autocomplete="off" />
                <div class="te-select-wrap">
                  <select class="te-select" id="teCatSel" aria-label="Filter by category">
                    <option value="">All Categories</option>
                    ${categories.map(c => `<option value="${esc(c)}" ${catFilter === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
                  </select>
                  ${chevSvg}
                </div>
                <div class="te-select-wrap">
                  <select class="te-select" id="teEvalSel" aria-label="Filter by evaluator">
                    <option value="">All Evaluators</option>
                    ${evaluators.map(ev => `<option value="${esc(ev)}" ${evalFilter === ev ? 'selected' : ''}>${esc(ev)}</option>`).join('')}
                  </select>
                  ${chevSvg}
                </div>
              </div>
              <div class="te-tb-right">
                <div class="te-select-wrap">
                  <select class="te-select sort" id="teSortSel" aria-label="Sort evaluations">
                    <option value="recent" ${sortBy === 'recent' ? 'selected' : ''}>Sort: Recent</option>
                    <option value="oldest" ${sortBy === 'oldest' ? 'selected' : ''}>Sort: Oldest</option>
                    <option value="name" ${sortBy === 'name' ? 'selected' : ''}>Sort: Name (A–Z)</option>
                  </select>
                  ${chevSvg}
                </div>
                <button type="button" class="te-export-btn" id="teExportBtn">Export</button>
              </div>
            </div>

            <div class="te-table-wrap">
              <table class="te-table">
                <thead>
                  <tr>
                    <th>RFQ Name / ID</th>
                    <th>Category &amp; Bidders</th>
                    <th>Approval Created On</th>
                    <th>Created By</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  ${filtered.length === 0 ? `
                    <tr><td colspan="6" class="te-empty">No technical evaluations match your filter.</td></tr>
                  ` : filtered.map(e => {
                    const isApproved = e.status === 'Approved';
                    const isWaiting = e.status === 'Waiting';
                    const accentCls = isApproved ? 'accent-green' : isWaiting ? '' : 'accent-amber';
                    const pillCls = isApproved ? 'green' : isWaiting ? 'gray' : 'amber';
                    return `
                      <tr class="${accentCls}">
                        <td>
                          <div class="te-row-title">${esc(e.title)}</div>
                          <div class="te-row-sub">
                            <span class="te-rfq-pill" data-go-tech-sheet>${esc(e.rfq)}</span>
                            <span>· ${esc(e.sub)}</span>
                          </div>
                        </td>
                        <td>
                          <div class="te-cat-title">${esc(e.category)}</div>
                          <div class="te-cat-sub ${isApproved ? 'green' : ''}">${esc(e.bidders)}</div>
                        </td>
                        <td>
                          <div class="te-date">${esc(e.date)}</div>
                          <div class="te-time">${esc(e.time)}</div>
                        </td>
                        <td>
                          <div class="te-user">
                            <span class="te-avatar ${isApproved ? 'green' : ''}">${esc(e.initials)}</span>
                            <div>
                              <div class="te-user-name">${esc(e.creator)}</div>
                              <div class="te-user-role">${esc(e.role)}</div>
                            </div>
                          </div>
                        </td>
                        <td><span class="te-status-pill ${pillCls}">${esc(e.status)}</span></td>
                        <td style="text-align:right">
                          <button type="button" class="${isApproved ? 'te-btn-outline' : 'te-btn-primary'}" data-go-tech-sheet>${esc(e.action)}</button>
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>

            <div class="te-footer">
              <span class="te-foot-text">${filtered.length === 0 ? '0 technical evaluations' : `1–${filtered.length} of ${filtered.length} technical evaluations`}</span>
              <div class="te-foot-right">
                <div class="te-select-wrap">
                  <select class="te-page-size" aria-label="Rows per page"><option selected>20</option><option>50</option></select>
                  ${chevSvg}
                </div>
                <div class="te-pager">
                  <button type="button" class="te-pg-btn" aria-label="Previous page">‹</button>
                  <button type="button" class="te-pg-btn active" aria-current="page">1</button>
                  <button type="button" class="te-pg-btn" aria-label="Next page">›</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;

      el.querySelectorAll('[data-te-tab]').forEach(b => b.onclick = () => { activeTab = b.dataset.teTab; render(); });
      const searchEl = el.querySelector('#teSearch');
      searchEl.oninput = e => {
        q = e.target.value;
        const pos = e.target.selectionStart;
        render();
        const nextSearch = el.querySelector('#teSearch');
        if (nextSearch) { nextSearch.focus(); nextSearch.setSelectionRange(pos, pos); }
      };
      el.querySelector('#teCatSel').onchange = e => { catFilter = e.target.value; render(); };
      el.querySelector('#teEvalSel').onchange = e => { evalFilter = e.target.value; render(); };
      el.querySelector('#teSortSel').onchange = e => { sortBy = e.target.value; render(); };
      el.querySelector('#teExportBtn').onclick = () => showToast(`Exported ${filtered.length} technical evaluations (CSV)`, 'info');
      el.querySelectorAll('[data-go-tech-sheet]').forEach(b => b.onclick = () => navigate('eval-tech-sheet'));
    };

    render();
  }

  function renderTechSheet(ctx) {
    const { el, navigate, showToast } = ctx;
    const t = window.EPROC_DATA.techSheet;
    const svgCheck = `<svg class="ic-check" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.4L6.6 11.5L12.5 4.8"/></svg>`;
    const svgX = `<svg class="ic-x sm" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7"/></svg>`;

    // Local interactive state seeded from EPROC_DATA
    const localWf = t.workflow.map(w => ({ ...w }));
    const attachments = [
      { name: 'COA_RFQ1039.pdf', primary: true },
      { name: 'Halal_Cert_Ref.pdf', primary: false }
    ];
    let remark = '';
    let hasError = false;
    let lastRemark = 'Moisture & Halal checked';
    let wfProgressText = 'In progress · Stage 1/2';
    let wfProgressTone = '';
    let newAttached = false;

    const getNow12 = () => {
      const d = new Date();
      let h = d.getHours();
      const m = String(d.getMinutes()).padStart(2, '0');
      const ap = h >= 12 ? 'PM' : 'AM';
      h = h % 12 || 12;
      return `17 Dec 2026, ${h}:${m} ${ap}`;
    };

    const vendorCardClass = v => {
      if (!v.ok) return 'fail';
      if (v.score === '100%') return 'best';
      return '';
    };
    const vendorScoreClass = v => {
      if (!v.ok) return 'red';
      if (v.score === '100%') return 'green';
      return '';
    };
    const avatarFor = idx => idx === 0 ? 'SK' : idx === 1 ? 'MR' : '';
    const stateCls = st => st === 'Active' ? 'active' : st === 'Approved' ? 'approved' : st === 'Rejected' ? 'rejected' : 'queued';
    const decCls = d => {
      if (d === 'Recheck sent') return 'amber';
      if (d === 'Approved') return 'green';
      if (d === 'Rejected') return 'red';
      if (d === 'Submitted') return 'blue';
      return 'gray';
    };

    const render = () => {
      el.innerHTML = `
        <div class="cs-page-shell">
          <div class="cs-header">
            <div>
              <h1 class="cs-title">${esc(t.title)}</h1>
              <p class="cs-subtitle">${esc(t.subtitle)}</p>
            </div>
            <div class="cs-head-actions">
              <button type="button" class="cs-head-btn" id="printTech">Print</button>
              <button type="button" class="cs-head-btn" id="openRfqBtn">RFQ</button>
            </div>
          </div>

          <div class="cs-vendor-grid">
            ${t.vendors.map(v => `
              <div class="cs-v-card ${vendorCardClass(v)}">
                <div class="cs-v-top">
                  <span class="cs-v-name">${esc(v.name)}</span>
                  <span class="cs-v-pill ${v.ok ? 'ok' : 'fail'}">${esc(v.status)}</span>
                </div>
                <div class="cs-v-bottom">
                  <span class="cs-v-score ${vendorScoreClass(v)}">${esc(v.score)}</span>
                  <span class="cs-v-detail">${esc(v.detail)}</span>
                </div>
              </div>
            `).join('')}
          </div>

          <div class="cs-table-card">
            <div class="cs-table-wrap">
              <table class="cs-table">
                <thead>
                  <tr>
                    <th style="width:46px">SL</th>
                    <th>Tech spec head</th>
                    <th style="width:68px">Unit</th>
                    <th style="width:88px">Type</th>
                    <th style="width:58px">Wt.</th>
                    <th style="width:94px">Req. val</th>
                    <th style="width:142px">Delta Agro</th>
                    <th style="width:142px">Eastern Sugar</th>
                    <th style="width:142px">Bengal Dairy</th>
                    <th style="width:142px">Coastal Milk</th>
                  </tr>
                </thead>
                <tbody>
                  ${t.specs.map(s => `
                    <tr>
                      <td>${s.sl}</td>
                      <td class="cs-spec-name">${esc(s.name)}</td>
                      <td>${esc(s.unit)}</td>
                      <td>${esc(s.type)}</td>
                      <td class="cs-wt">${s.wt}</td>
                      <td>${esc(s.req)}</td>
                      ${s.vals.map((val, i) => `
                        <td>
                          <span class="cs-bar ${s.ok[i] ? 'ok' : 'fail'}">
                            ${s.ok[i] ? svgCheck : svgX}${esc(String(val).replace(/^[✓✕]\s*/, ''))}
                          </span>
                        </td>
                      `).join('')}
                    </tr>
                  `).join('')}
                  <tr class="cs-score-row">
                    <td colspan="4">Weighted score</td>
                    <td>105</td>
                    <td></td>
                    <td class="cs-score-cell green">100%</td>
                    <td class="cs-score-cell">81%</td>
                    <td class="cs-score-cell green">100%</td>
                    <td class="cs-score-cell red">62%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <section class="cs-card">
            <div class="cs-rev-head">
              <div class="cs-rev-left">
                <h2 class="cs-rev-title">Technical review &amp; remarks</h2>
                <span class="cs-rev-meta">Reviewer: <strong>Sadia Karim (QA Lead)</strong> · Last remark: <strong>${esc(lastRemark)}</strong></span>
              </div>
              <span class="cs-att-pill">${attachments.length} ${attachments.length === 1 ? 'attachment' : 'attachments'} ready</span>
            </div>

            <div class="cs-rev-body">
              <div class="cs-remark-box ${hasError ? 'error' : ''}" id="csRemarkBox">
                <textarea class="cs-remark-ta" id="csRemarkTa" placeholder="Add technical remark (required for Recheck / Send Back)...">${esc(remark)}</textarea>
                <div class="cs-chip-row">
                  ${attachments.map(a => `<button type="button" class="cs-file-chip ${a.primary ? 'blue' : ''}" data-cs-file="${esc(a.name)}">${esc(a.name)}</button>`).join('')}
                  <button type="button" class="cs-attach-btn" id="csAttachBtn">+ Attach lab report</button>
                </div>
              </div>

              <div class="cs-action-col">
                <div class="cs-action-btns">
                  <button type="button" class="cs-btn-recheck" id="techRecheckBtn">Recheck &amp; Send Back</button>
                  <button type="button" class="cs-btn-reject" id="techRejectBtn">Reject</button>
                  <button type="button" class="cs-btn-approve" id="techApproveBtn">Approve</button>
                </div>
                <div class="cs-action-hint">
                  Recheck requires a remark or new attachment.
                  <span class="green">Updates Stage 1 workflow &amp; audit trail</span>
                </div>
              </div>
            </div>
          </section>

          <section class="cs-card">
            <div class="cs-card-head">
              <h2 class="cs-wf-title">Approval Workflow</h2>
              <span class="cs-wf-progress ${wfProgressTone}">${esc(wfProgressText)}</span>
            </div>
            <div class="cs-wf-grid">
              ${localWf.map((w, idx) => {
                const av = avatarFor(idx);
                const sCls = stateCls(w.state);
                const avCls = w.state === 'Active' ? 'blue' : w.state === 'Approved' ? 'green' : w.state === 'Rejected' ? 'red' : '';
                const dCls = decCls(w.decision);
                return `
                  <div class="cs-wf-card ${sCls}">
                    <div class="cs-wf-top">
                      <div class="cs-wf-person">
                        ${av ? `<span class="cs-wf-avatar ${avCls}">${av}</span>` : ''}
                        <div>
                          <div class="cs-wf-stage">${esc(w.stage)}</div>
                          <div class="cs-wf-time">${esc(w.time)}</div>
                        </div>
                      </div>
                      <span class="cs-wf-state ${sCls}">${esc(w.state)}</span>
                    </div>
                    <div class="cs-wf-comment">
                      <span class="k">Comment:</span>
                      ${idx === 0 ? `<strong>${esc(w.comment)}</strong>` : esc(w.comment)}
                    </div>
                    <div class="cs-wf-dec">
                      <span class="cs-wf-dec-k">Decision</span>
                      <span class="cs-wf-dec-pill ${dCls}">${esc(w.decision)}</span>
                    </div>
                    ${w.file
                      ? `<button type="button" class="cs-wf-file-btn ${idx === 0 ? 'blue' : ''}" data-cs-file="${esc(w.file)}">${esc(w.file)}</button>`
                      : `<span class="cs-wf-file-btn muted">No attachment</span>`}
                  </div>
                  ${idx < 2 ? `<div class="cs-wf-arrow" aria-hidden="true">→</div>` : ''}
                `;
              }).join('')}
            </div>
          </section>
        </div>
      `;

      el.querySelector('#printTech').onclick = () => window.print();
      el.querySelector('#openRfqBtn').onclick = () => navigate('eval-tech');
      el.querySelectorAll('[data-cs-file]').forEach(btn => {
        btn.onclick = () => showToast(`Opening ${btn.dataset.csFile} (preview)`, 'info');
      });

      const ta = el.querySelector('#csRemarkTa');
      ta.oninput = e => {
        remark = e.target.value;
        if (hasError && remark.trim()) {
          hasError = false;
          el.querySelector('#csRemarkBox').classList.remove('error');
        }
      };

      el.querySelector('#csAttachBtn').onclick = () => {
        const nextIdx = attachments.length - 1;
        const fname = nextIdx === 1 ? 'Lab_Moisture_Retest.pdf' : `Lab_Report_v${nextIdx}.pdf`;
        attachments.push({ name: fname, primary: false });
        newAttached = true;
        hasError = false;
        showToast(`Attached ${fname}`, 'success');
        render();
      };

      el.querySelector('#techRecheckBtn').onclick = () => {
        if (!remark.trim() && !newAttached) {
          hasError = true;
          render();
          showToast('Add a remark or attach a new lab report before requesting recheck.', 'warn');
          return;
        }
        const msg = remark.trim() || 'Lab retest attached — requesting buyer recheck';
        localWf[0].comment = `"${msg}"`;
        localWf[0].decision = 'Recheck sent';
        localWf[0].time = getNow12();
        lastRemark = msg;
        remark = '';
        newAttached = false;
        render();
        showToast('Recheck request logged & Stage 1 workflow updated.', 'warn');
      };

      el.querySelector('#techRejectBtn').onclick = () => {
        if (!remark.trim()) {
          hasError = true;
          render();
          showToast('Please add a remark explaining the rejection.', 'warn');
          return;
        }
        localWf[0].comment = `"${remark.trim()}"`;
        localWf[0].decision = 'Rejected';
        localWf[0].state = 'Rejected';
        localWf[0].time = getNow12();
        wfProgressText = 'Rejected · Stage 1';
        wfProgressTone = 'rej';
        lastRemark = remark.trim();
        remark = '';
        render();
        showToast('Technical sheet rejected & audit trail updated.', 'warn');
      };

      el.querySelector('#techApproveBtn').onclick = () => {
        const msg = remark.trim() || 'Stage 1 QA compliance verified and approved';
        localWf[0].comment = `"${msg}"`;
        localWf[0].decision = 'Approved';
        localWf[0].state = 'Approved';
        localWf[0].time = getNow12();
        if (localWf[1].state === 'Queued') {
          localWf[1].state = 'Active';
          localWf[1].decision = 'Pending';
          localWf[1].comment = 'Ready for Head of R&D sign-off';
          wfProgressText = 'In progress · Stage 2/2';
          wfProgressTone = '';
        }
        lastRemark = msg;
        remark = '';
        render();
        showToast('Stage 1 approved! Forwarded to Head of R&D.', 'success');
      };
    };

    render();
  }

  function renderEvalComm(ctx) {
    const { state, el, navigate, showToast } = ctx;
    const allRows = state.commEvaluations || [];
    const categories = [...new Set(allRows.map(e => e.category))];

    let activeTab = 'All';
    let q = '';
    let catFilter = '';
    let budgetFilter = '';
    let sortBy = 'recent';

    const countBy = st => allRows.filter(e => e.status === st).length;
    const chevSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>`;

    const render = () => {
      const filtered = allRows
        .filter(e => {
          const mTab = activeTab === 'All' || e.status === activeTab;
          const mQ = !q || `${e.title} ${e.rfq} ${e.creator} ${e.category} ${e.sub} ${e.l1}`.toLowerCase().includes(q.toLowerCase());
          const mCat = !catFilter || e.category === catFilter;
          const l1Low = String(e.l1 || '').toLowerCase();
          const mBud = !budgetFilter
            || (budgetFilter === 'under' && l1Low.includes('under'))
            || (budgetFilter === 'over' && l1Low.includes('over'))
            || (budgetFilter === 'at' && !l1Low.includes('under') && !l1Low.includes('over'));
          return mTab && mQ && mCat && mBud;
        })
        .sort((a, b) => sortBy === 'oldest' ? a.rfq.localeCompare(b.rfq) : sortBy === 'name' ? a.title.localeCompare(b.title) : b.rfq.localeCompare(a.rfq));

      const inApprovalCount = countBy('In Approval');
      const approvedCount = countBy('Approved');
      const waitingCount = countBy('Waiting');

      el.innerHTML = `
        <div class="te-page-shell">
          <div class="te-header">
            <h1 class="te-title">Commercial Evaluation</h1>
            <p class="te-subtitle">Compare L1/L2 commercial bids, budget variance, and commercial sign-off status.</p>
          </div>

          <div class="te-tabs-bar">
            <div class="te-tabs-left" role="tablist">
              <button type="button" class="te-tab-pill ${activeTab === 'All' ? 'active' : ''}" data-ce-tab="All">
                All RFQs <span class="te-tab-count">${allRows.length}</span>
              </button>
              <button type="button" class="te-tab-pill ${activeTab === 'In Approval' ? 'active' : ''}" data-ce-tab="In Approval">
                In Approval <span class="te-tab-count amber">${inApprovalCount}</span>
              </button>
              <button type="button" class="te-tab-pill ${activeTab === 'Approved' ? 'active' : ''}" data-ce-tab="Approved">
                Approved <span class="te-tab-count green">${approvedCount}</span>
              </button>
              <button type="button" class="te-tab-pill ${activeTab === 'Waiting' ? 'active' : ''}" data-ce-tab="Waiting">
                Waiting <span class="te-tab-count">${waitingCount}</span>
              </button>
            </div>
            <div class="te-status-chips">
              <span class="te-summary-chip"><span class="te-dot amber"></span>${inApprovalCount} Sheet in Approval</span>
              <span class="te-summary-chip"><span class="te-dot green"></span>${approvedCount} Ready for Award to ERP</span>
            </div>
          </div>

          <div class="te-card">
            <div class="te-toolbar">
              <div class="te-tb-left">
                <input type="text" class="te-search" id="ceSearch" value="${esc(q)}" placeholder="Search RFQ name, ID, creator, or category..." autocomplete="off" />
                <div class="te-select-wrap">
                  <select class="te-select" id="ceCatSel" aria-label="Filter by category">
                    <option value="">All Categories</option>
                    ${categories.map(c => `<option value="${esc(c)}" ${catFilter === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
                  </select>
                  ${chevSvg}
                </div>
                <div class="te-select-wrap">
                  <select class="te-select" id="ceBudSel" aria-label="Filter by budget status">
                    <option value="">All Budget Status</option>
                    <option value="under" ${budgetFilter === 'under' ? 'selected' : ''}>Under budget</option>
                    <option value="at" ${budgetFilter === 'at' ? 'selected' : ''}>At budget</option>
                    <option value="over" ${budgetFilter === 'over' ? 'selected' : ''}>Over budget</option>
                  </select>
                  ${chevSvg}
                </div>
              </div>
              <div class="te-tb-right">
                <div class="te-select-wrap">
                  <select class="te-select sort" id="ceSortSel" aria-label="Sort commercial evaluations">
                    <option value="recent" ${sortBy === 'recent' ? 'selected' : ''}>Sort: Recent</option>
                    <option value="oldest" ${sortBy === 'oldest' ? 'selected' : ''}>Sort: Oldest</option>
                    <option value="name" ${sortBy === 'name' ? 'selected' : ''}>Sort: Name (A–Z)</option>
                  </select>
                  ${chevSvg}
                </div>
                <button type="button" class="te-export-btn" id="ceExportBtn">Export</button>
              </div>
            </div>

            <div class="te-table-wrap">
              <table class="te-table">
                <thead>
                  <tr>
                    <th>RFQ Name / ID</th>
                    <th>Category &amp; L1 Quote</th>
                    <th>Approval Created On</th>
                    <th>Created By</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  ${filtered.length === 0 ? `
                    <tr><td colspan="6" class="te-empty">No commercial evaluations match your filter.</td></tr>
                  ` : filtered.map(e => {
                    const isApproved = e.status === 'Approved';
                    const isWaiting = e.status === 'Waiting';
                    const accentCls = isApproved ? 'accent-green' : isWaiting ? '' : 'accent-amber';
                    const pillCls = isApproved ? 'green' : isWaiting ? 'gray' : 'amber';
                    return `
                      <tr class="${accentCls}">
                        <td>
                          <div class="te-row-title">${esc(e.title)}</div>
                          <div class="te-row-sub">
                            <span class="te-rfq-pill" data-go-comm-sheet>${esc(e.rfq)}</span>
                            <span>· ${esc(e.sub)}</span>
                          </div>
                        </td>
                        <td>
                          <div class="te-cat-title">${esc(e.category)}</div>
                          <div class="te-cat-sub green">${esc(e.l1)}</div>
                        </td>
                        <td>
                          <div class="te-date">${esc(e.date)}</div>
                          <div class="te-time">${esc(e.time)}</div>
                        </td>
                        <td>
                          <div class="te-user">
                            <span class="te-avatar ${isApproved ? 'green' : ''}">${esc(e.initials)}</span>
                            <div>
                              <div class="te-user-name">${esc(e.creator)}</div>
                              <div class="te-user-role">${esc(e.role)}</div>
                            </div>
                          </div>
                        </td>
                        <td><span class="te-status-pill ${pillCls}">${esc(e.status)}</span></td>
                        <td style="text-align:right">
                          <button type="button" class="${isApproved ? 'te-btn-outline' : 'te-btn-primary'}" data-go-comm-sheet>${esc(e.action)}</button>
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>

            <div class="te-footer">
              <span class="te-foot-text">${filtered.length === 0 ? '0 commercial evaluations' : `1–${filtered.length} of ${filtered.length} commercial evaluations`}</span>
              <div class="te-foot-right">
                <div class="te-select-wrap">
                  <select class="te-page-size" aria-label="Rows per page"><option selected>20</option><option>50</option></select>
                  ${chevSvg}
                </div>
                <div class="te-pager">
                  <button type="button" class="te-pg-btn" aria-label="Previous page">‹</button>
                  <button type="button" class="te-pg-btn active" aria-current="page">1</button>
                  <button type="button" class="te-pg-btn" aria-label="Next page">›</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;

      el.querySelectorAll('[data-ce-tab]').forEach(b => b.onclick = () => { activeTab = b.dataset.ceTab; render(); });
      const searchEl = el.querySelector('#ceSearch');
      searchEl.oninput = e => {
        q = e.target.value;
        const pos = e.target.selectionStart;
        render();
        const nextSearch = el.querySelector('#ceSearch');
        if (nextSearch) { nextSearch.focus(); nextSearch.setSelectionRange(pos, pos); }
      };
      el.querySelector('#ceCatSel').onchange = e => { catFilter = e.target.value; render(); };
      el.querySelector('#ceBudSel').onchange = e => { budgetFilter = e.target.value; render(); };
      el.querySelector('#ceSortSel').onchange = e => { sortBy = e.target.value; render(); };
      el.querySelector('#ceExportBtn').onclick = () => showToast(`Exported ${filtered.length} commercial evaluations (CSV)`, 'info');
      el.querySelectorAll('[data-go-comm-sheet]').forEach(b => b.onclick = () => navigate('eval-comm-sheet'));
    };

    render();
  }

  function renderCommSheet(ctx) {
    const { state, el, navigate, showToast } = ctx;
    const c = window.EPROC_DATA.commSheet;
    const tab = state.commTab || 'comparison';
    const mode = state.commMode || 'vendor'; // 'vendor' | 'offer'
    const dec = state.commDec ?? 2;
    const chevSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>`;

    const vendorHeaderName = name => {
      const parts = String(name || '').split(' ');
      return parts[0] === 'Delta' ? 'Delta Agro Foods' : parts.slice(0, 2).join(' ');
    };

    const approvalMeta = [
      {
        code: 'RFQ-1037/1',
        lines: [
          'Refined sugar, ICUMSA 45 (100231)',
          'Budget: 33,92,000 · Plant: Dhaka beverage plant',
          'IO#: IO-4340 · PR creator: Asif Mahmud',
          'Quantity: 25,000 KG'
        ],
        badge: 'Commercial approval in progress',
        badgeCls: 'amber',
        approverNote: 'Tanvir Ahmed + Rehana Akter',
        breakdowns: [
          { rows: [['Raw material', '81.00'], ['Processing', '15.65'], ['Packing', '7.84'], ['Freight to plant', '10.45'], ['Overhead and margin', '14.48'], ['Multiplier', '1']], share: '30% · Qty 7,500' },
          { rows: [['Raw material', '78.37'], ['Processing', '15.17'], ['Packing', '7.58'], ['Freight to plant', '10.11'], ['Overhead and margin', '15.17'], ['Multiplier', '1']], share: '70% · Qty 17,500' },
          { rows: [['Raw material', '77.77']], share: '' },
          { rows: [], share: '' },
          { rows: [], share: '' }
        ]
      },
      {
        code: 'RFQ-1037/2',
        lines: [
          'Palm olein, RBD (100402)',
          'Budget: 83,47,500 · Plant: Chattogram food plant',
          'IO#: IO-4340 · PR creator: Nusrat Jahan',
          'Quantity: 45,000 L'
        ],
        badge: 'Technical approved',
        badgeCls: 'green',
        approverNote: '',
        breakdowns: [
          { rows: [], share: '' },
          { rows: [], share: '' },
          { rows: [], share: '100% · Qty 45,000' },
          { rows: [], share: '' },
          { rows: [], share: '' }
        ]
      },
      {
        code: 'RFQ-1037/3',
        lines: [
          'Natural vanilla flavour (100517)',
          'Budget: 5,04,560 · PR creator: Asif Mahmud'
        ],
        badge: 'Commercial approved',
        badgeCls: 'green',
        approverNote: '',
        breakdowns: [
          { rows: [], share: '100% · Qty 200' },
          { rows: [], share: '' },
          { rows: [], share: '' },
          { rows: [], share: '' },
          { rows: [], share: '' }
        ]
      }
    ];

    el.innerHTML = `
      <div class="cc-page-shell">
        <div class="cc-header">
          <div>
            <h1 class="cc-title">${esc(c.title)}</h1>
            <p class="cc-subtitle">${tab === 'approval' ? 'RFQ-1037 · Commercial approval' : esc(c.subtitle)}</p>
          </div>
          <div class="cc-head-actions">
            <button type="button" class="cc-head-btn" id="printComm">Print</button>
            <button type="button" class="cc-head-btn" id="goRfqBtn">RFQ</button>
          </div>
        </div>

        <div class="cc-tabs" role="tablist">
          <button type="button" class="cc-tab ${tab === 'comparison' ? 'active' : ''}" data-ctab="comparison">Comparison</button>
          <button type="button" class="cc-tab ${tab === 'approval' ? 'active' : ''}" data-ctab="approval">Approval</button>
        </div>

        ${tab === 'comparison' ? `
          <div class="cc-vendor-grid">
            ${c.vendors.map((v, i) => `
              <div class="cc-v-card ${v.best ? 'best' : i === 0 ? 'rank2' : ''}">
                <div class="cc-v-top">
                  <div class="cc-v-id">
                    <span class="cc-v-av ${v.best ? 'green' : ''}">${esc(v.abbr)}</span>
                    <div style="min-width:0">
                      <div class="cc-v-name" title="${esc(v.name)}">${esc(v.name)}</div>
                      <div class="cc-v-lines">${esc(v.lines)}</div>
                    </div>
                  </div>
                  ${v.rank ? `<span class="cc-rank-pill ${v.best ? 'best' : ''}">${esc(v.rank)}</span>` : ''}
                </div>
                <div class="cc-v-total">${esc(v.total)}</div>
                <div class="cc-v-note ${v.best ? 'green' : ''}">${esc(v.note)}</div>
              </div>
            `).join('')}
          </div>

          <div class="cc-card">
            <div class="cc-card-bar">
              <span class="cc-bar-note">Prices in BDT. <strong>L1</strong> marks the lowest unit price; the amber tag shows who holds the award.</span>
              <div class="cc-dec-wrap">
                <span>Decimal places</span>
                <div class="cc-dec-sel-wrap">
                  <select class="cc-dec-sel" id="decSelect" aria-label="Decimal places">
                    <option value="0" ${dec === 0 ? 'selected' : ''}>0</option>
                    <option value="2" ${dec === 2 ? 'selected' : ''}>2</option>
                  </select>
                  ${chevSvg}
                </div>
              </div>
            </div>

            <div class="cc-table-wrap">
              <table class="cc-table">
                <thead>
                  <tr>
                    <th style="min-width:255px">Item</th>
                    ${c.vendors.map(v => `<th style="min-width:142px">${esc(vendorHeaderName(v.name))} <span class="code">(${v.code})</span></th>`).join('')}
                    <th style="min-width:170px">Comments</th>
                  </tr>
                </thead>
                <tbody>
                  ${c.items.map((it, idx) => `
                    <tr>
                      <td>
                        <div class="cc-item-name">${esc(it.name)}</div>
                        <div class="cc-item-meta">${esc(it.meta)}</div>
                        <div class="cc-item-sub">${esc(it.sub)}</div>
                      </td>
                      ${it.cells.map(cell => cell.failed ? `
                        <td class="cc-fail-cell">Not cleared technically</td>
                      ` : `
                        <td class="cc-num ${cell.l1 ? 'cc-l1-bg' : ''}">
                          <div class="cc-unit-row ${cell.l1 ? 'green' : ''}">
                            <span>${fmtMoney(cell.unit, dec)}</span>
                            ${cell.l1 ? `<span class="cc-l1-tag">L1</span>` : ''}
                          </div>
                          <div class="cc-line-amt">${fmtMoney(cell.total, dec)}</div>
                          <div class="cc-diff ${cell.diffTone === 'green' ? 'green' : 'red'}">${esc(cell.diff)}</div>
                          ${cell.split ? `<span class="cc-split-pill">${esc(cell.split)}</span>` : ''}
                        </td>
                      `).join('')}
                      <td>
                        ${idx === 0
                          ? `<div class="cc-comment-author">Rehana Akter <span class="cc-comment-cnt">1</span></div><div class="cc-comment-text">Split 70/30 keeps supply safe and stays inside budget.</div>`
                          : `<span style="color:#94A3B8">—</span>`}
                      </td>
                    </tr>
                  `).join('')}
                  <tr class="cc-sum-row">
                    <td>Total</td>
                    ${c.totals.map(t => `<td class="cc-num">${fmtMoney(t, dec)}</td>`).join('')}
                    <td></td>
                  </tr>
                  <tr class="cc-sum-row muted">
                    <td>Additional charges</td>
                    ${c.charges.map(t => `<td class="cc-num">${fmtMoney(t, dec)}</td>`).join('')}
                    <td></td>
                  </tr>
                  <tr class="cc-grand-row">
                    <td>Grand total</td>
                    ${c.grands.map((t, i) => `
                      <td class="cc-num ${i === 2 ? 'cc-grand-green' : ''}">
                        <div>${fmtMoney(t, dec)}</div>
                        ${[1, 3, 4].includes(i) ? `<div class="cc-sub-lines">2 of 3 lines</div>` : ''}
                      </td>
                    `).join('')}
                    <td></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <p class="cc-footnote">Totals count only the lines a vendor is technically cleared for. Ranking compares vendors that cover every line.</p>
        ` : `
          <div class="apv-subbar">
            <span class="apv-subbar-title">Commercial comparison · ${mode === 'vendor' ? 'Vendor view' : 'Offer view'}</span>
            <div class="apv-subbar-right">
              <div class="cc-dec-wrap">
                <span>Decimal places</span>
                <div class="cc-dec-sel-wrap">
                  <select class="cc-dec-sel" id="decSelect" aria-label="Decimal places">
                    <option value="0" ${dec === 0 ? 'selected' : ''}>0</option>
                    <option value="2" ${dec === 2 ? 'selected' : ''}>2</option>
                  </select>
                  ${chevSvg}
                </div>
              </div>
              <div class="apv-mode-toggle" role="tablist">
                <button type="button" class="apv-mode-btn ${mode === 'vendor' ? 'active' : ''}" data-cmode="vendor">Vendor view</button>
                <button type="button" class="apv-mode-btn ${mode === 'offer' ? 'active' : ''}" data-cmode="offer">Offer view</button>
              </div>
            </div>
          </div>

          <div class="apv-table-card">
            <div class="apv-table-wrap">
              <table class="apv-table">
                <thead>
                  <tr>
                    <th style="width:44px">SL</th>
                    <th style="min-width:240px">Item name &amp; details</th>
                    ${c.vendors.map(v => `
                      <th style="min-width:176px">
                        ${esc(v.name)} (${v.code})
                        <span class="apv-th-sub">BDT (Bangladeshi Taka): 1</span>
                      </th>
                    `).join('')}
                  </tr>
                </thead>
                <tbody>
                  ${c.items.map((it, idx) => {
                    const meta = approvalMeta[idx];
                    return `
                      <tr>
                        <td style="font-weight:700;color:#0F172A">${idx + 1}</td>
                        <td>
                          <div class="apv-item-code">${esc(meta.code)}</div>
                          ${meta.lines.map(l => `<div class="apv-item-line">${esc(l)}</div>`).join('')}
                          <span class="apv-item-badge ${meta.badgeCls}">${esc(meta.badge)}</span>
                          ${meta.approverNote ? `<div class="apv-approver-note">${esc(meta.approverNote)}</div>` : ''}
                        </td>
                        ${it.cells.map((cell, ci) => {
                          if (cell.failed) {
                            return `
                              <td class="apv-fail">
                                <div class="apv-fail-title">Technically not complied</div>
                                <div class="apv-fail-sub">Not taken to commercial</div>
                              </td>
                            `;
                          }
                          const bd = meta.breakdowns[ci];
                          const isWin = !!cell.winner;
                          const isLowest = !!cell.l1;
                          return `
                            <td class="${isWin ? 'apv-win' : ''}">
                              <div class="apv-cell-inner">
                                <div class="apv-kv"><span class="k">Offer 1</span><span class="v ${isLowest ? 'green' : !cell.offer2 ? 'bold' : ''}">${fmtMoney(cell.offer1, dec)}</span></div>
                                ${cell.offer2 ? `<div class="apv-kv"><span class="k">Offer 2</span><span class="v bold">${fmtMoney(cell.offer2, dec)}</span></div>` : ''}
                                ${mode === 'vendor' && bd.rows.length ? bd.rows.map(([k, v]) => `
                                  <div class="apv-kv"><span class="k">${esc(k)}</span><span class="v">${esc(v)}</span></div>
                                `).join('') : ''}
                                ${mode === 'offer' && idx === 0 && (ci === 0 || ci === 1) ? `<div class="apv-kv"><span class="k">Multiplier</span><span class="v">1</span></div>` : ''}
                                <div class="apv-kv sep"><span class="k">Item-wise total</span><span class="v ${isLowest ? 'green' : 'bold'}">${fmtMoney(cell.total, dec)}</span></div>
                                ${idx === 0 || mode === 'vendor' ? `<div class="apv-kv"><span class="k">Unit price</span><span class="v ${isLowest ? 'green' : 'bold'}">${fmtMoney(cell.unit, dec)}</span></div>` : ''}
                                <div class="apv-win-foot">
                                  <span class="apv-win-label ${isWin ? '' : 'muted'}">${isWin ? 'Winner' : 'Not winner'}</span>
                                  <span class="apv-win-share ${isWin ? '' : 'muted'}">${isWin ? esc(bd.share) : '0% · Qty 0'}</span>
                                </div>
                              </div>
                            </td>
                          `;
                        }).join('')}
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>

          <div class="apv-info-grid">
            <div class="apv-info-card">
              <label class="apv-regret-label">
                <input type="checkbox" id="apvRegretChk" />
                <span>Send a regret notification to the vendors who lose</span>
              </label>
              <div class="apv-att-k">Attachments</div>
              <div class="apv-att-v">No attachments</div>
            </div>
            <div class="apv-info-card">
              <div class="apv-next-k">Next approvers</div>
              <div class="apv-next-v">1. Shahriar Kabir + Nasreen Haque</div>
            </div>
          </div>

          <div class="apv-comments-card">
            <div class="apv-comments-head">
              <h3 class="apv-comments-title">Commercial approval comments</h3>
            </div>
            <div class="apv-table-wrap">
              <table class="apv-comments-table">
                <thead>
                  <tr><th>By</th><th>Date</th><th>Decision</th><th>Comment</th></tr>
                </thead>
                <tbody>
                  ${c.comments.map(cm => `
                    <tr>
                      <td style="font-weight:700;color:#0F172A">${esc(cm.by)}</td>
                      <td>${esc(cm.date)}</td>
                      <td><span class="te-status-pill green">${esc(cm.decision)}</span></td>
                      <td>${esc(cm.text)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
            <div class="te-footer">
              <span class="te-foot-text">1–1 of 1</span>
              <div class="te-foot-right">
                <div class="te-select-wrap">
                  <select class="te-page-size" aria-label="Rows per page"><option selected>20</option><option>50</option></select>
                  ${chevSvg}
                </div>
                <div class="te-pager">
                  <button type="button" class="te-pg-btn" aria-label="Previous page">‹</button>
                  <button type="button" class="te-pg-btn active" aria-current="page">1</button>
                  <button type="button" class="te-pg-btn" aria-label="Next page">›</button>
                </div>
              </div>
            </div>
          </div>
        `}
      </div>
    `;

    el.querySelectorAll('[data-ctab]').forEach(b => b.onclick = () => { state.commTab = b.dataset.ctab; renderCommSheet(ctx); });
    el.querySelectorAll('[data-cmode]').forEach(b => b.onclick = () => { state.commMode = b.dataset.cmode; renderCommSheet(ctx); });
    if (el.querySelector('#decSelect')) el.querySelector('#decSelect').onchange = e => { state.commDec = Number(e.target.value); renderCommSheet(ctx); };
    if (el.querySelector('#apvRegretChk')) el.querySelector('#apvRegretChk').onchange = e => {
      showToast(e.target.checked ? 'Regret notification enabled for non-selected vendors.' : 'Regret notification disabled.', 'info');
    };
    el.querySelector('#printComm').onclick = () => window.print();
    el.querySelector('#goRfqBtn').onclick = () => navigate('rfqs');
  }

  /* -------------------------------------------------------------------------
     7. Award to ERP (381:1734)
     ------------------------------------------------------------------------- */
  function renderAwards(ctx) {
    const { state, el, navigate, showToast, updateBadges } = ctx;
    const allRows = state.awards || [];
    const pgList = [...new Set(allRows.map(a => a.pg))];
    let q = '';
    let pgFilter = '';
    const selected = new Set();

    const chevSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>`;
    const dlSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m0 0l-4-4m4 4l4-4M4 19h16"/></svg>`;

    const parseBdt = str => Number(String(str || '').replace(/[^\d.]/g, '')) || 0;
    const formatBdtLakhs = n => {
      if (n <= 0) return 'BDT 0';
      return 'BDT ' + Math.round(n).toLocaleString('en-IN');
    };

    const render = () => {
      const tab = state.awardTab || 'ready';
      const readyRows = allRows.filter(a => a.state === 'ready');
      const procRows = allRows.filter(a => a.state === 'processed');
      const readyValue = readyRows.reduce((s, a) => s + parseBdt(a.value), 0);

      const list = allRows.filter(a => {
        const mTab = a.state === tab;
        const mQ = !q || `${a.rfq} ${a.item} ${a.code} ${a.winner} ${a.erpRfq} ${a.pg}`.toLowerCase().includes(q.toLowerCase());
        const mPg = !pgFilter || a.pg === pgFilter;
        return mTab && mQ && mPg;
      });
      const allChecked = list.length > 0 && list.every(a => selected.has(a.rfq));

      el.innerHTML = `
        <div class="te-page-shell">
          <div class="te-header">
            <h1 class="te-title">Award to ERP</h1>
            <p class="te-subtitle">Core ERP Integration • Release commercially approved awards to generate Purchase Orders</p>
          </div>

          <div class="te-tabs-bar">
            <div class="te-tabs-left" role="tablist">
              <button type="button" class="te-tab-pill ${tab === 'ready' ? 'active' : ''}" data-awtab="ready">
                Ready <span class="te-tab-count">${readyRows.length}</span>
              </button>
              <button type="button" class="te-tab-pill ${tab === 'processed' ? 'active' : ''}" data-awtab="processed">
                Processed <span class="te-tab-count">${procRows.length}</span>
              </button>
            </div>
            <div class="te-status-chips">
              <span class="aw-ready-chip">Ready Value: <strong>${formatBdtLakhs(readyValue)}</strong></span>
              <span class="aw-gw-pill">ERP Gateway Online</span>
            </div>
          </div>

          <div class="te-card">
            <div class="te-toolbar">
              <div class="te-tb-left">
                <input type="text" class="te-search" id="awSearch" value="${esc(q)}" placeholder="Search RFQ, item, winning vendor or ERP ref..." autocomplete="off" style="width:270px" />
                <div class="te-select-wrap">
                  <select class="te-select" id="awPgSel" aria-label="Filter by purchase group">
                    <option value="">All Purchase Groups</option>
                    ${pgList.map(pg => `<option value="${esc(pg)}" ${pgFilter === pg ? 'selected' : ''}>${esc(pg)}</option>`).join('')}
                  </select>
                  ${chevSvg}
                </div>
              </div>
              <div class="te-tb-right">
                ${selected.size > 0 && tab === 'ready' ? `<button type="button" class="te-btn-primary" id="awBulkPushBtn">Push ${selected.size} to ERP ›</button>` : ''}
                <button type="button" class="aw-export-btn" id="expAwards">${dlSvg} Export</button>
              </div>
            </div>

            <div class="te-table-wrap">
              <table class="te-table">
                <thead>
                  <tr>
                    <th style="width:44px;padding-right:6px"><input type="checkbox" id="awSelAll" class="vp-chk" ${allChecked ? 'checked' : ''} aria-label="Select all" /></th>
                    <th>RFQ</th>
                    <th>Purchase Group</th>
                    <th>Item</th>
                    <th>Qty</th>
                    <th>Winners</th>
                    <th style="text-align:right;color:#2563EB">Value</th>
                    <th>ERP RFQ</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  ${list.length === 0 ? `
                    <tr><td colspan="10" class="te-empty">${tab === 'ready' ? 'All awards have been pushed to Core ERP.' : 'No processed ERP awards match your filter.'}</td></tr>
                  ` : list.map(a => {
                    const isReady = a.state === 'ready';
                    const isChecked = selected.has(a.rfq);
                    return `
                      <tr class="${isReady ? 'accent-green' : ''}" style="${isChecked ? 'background:#F0F7FF' : ''}">
                        <td style="padding-right:6px"><input type="checkbox" class="vp-chk" data-aw-chk="${esc(a.rfq)}" ${isChecked ? 'checked' : ''} aria-label="Select ${esc(a.rfq)}" /></td>
                        <td>
                          <div class="cell-link" data-aw-open="${esc(a.rfq)}" style="font-weight:700;font-size:12.5px;cursor:pointer">${esc(a.rfq)}</div>
                          <div class="te-time" style="margin-top:2px">${esc(a.line)}</div>
                        </td>
                        <td>
                          <span class="aw-pg-chip">${esc(a.pg)}</span>
                          <div class="te-time" style="margin-top:3px">${esc(a.pgDesc)}</div>
                        </td>
                        <td>
                          <div class="te-row-title" style="font-size:12.5px">${esc(a.item)}</div>
                          <div class="te-time" style="margin-top:2px">${esc(a.code)}</div>
                        </td>
                        <td style="font-weight:700;color:#0F172A;white-space:nowrap">${esc(a.qty)}</td>
                        <td>
                          <div style="font-size:12.5px;font-weight:700;color:#0F172A;white-space:nowrap">${esc(a.winner)}<span class="aw-alloc-pill">${esc(a.alloc)}</span></div>
                          <div class="te-time" style="margin-top:2px">Single Award Allocation</div>
                        </td>
                        <td style="text-align:right;font-weight:800;color:#0F172A;font-variant-numeric:tabular-nums;white-space:nowrap">${esc(a.value)}</td>
                        <td style="color:${a.erpRfq && a.erpRfq !== '—' ? '#0F172A' : '#94A3B8'};font-weight:${a.erpRfq && a.erpRfq !== '—' ? '700' : '500'};font-variant-numeric:tabular-nums">${esc(a.erpRfq)}</td>
                        <td><span class="te-status-pill green">${esc(a.status)}</span></td>
                        <td style="text-align:right">
                          ${isReady
                            ? `<button type="button" class="te-btn-primary" data-push="${esc(a.rfq)}">Push to ERP ›</button>`
                            : `<span class="te-btn-outline" style="display:inline-flex;align-items:center;height:32px;cursor:default;color:#15803D;border-color:#BBF7D0;background:#F0FDF4">Synced</span>`}
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>

            <div class="te-footer">
              <span class="te-foot-text">${list.length === 0 ? '0 of 0' : `1–${list.length} of ${list.length}`}</span>
              <div class="te-foot-right">
                <div class="te-select-wrap">
                  <select class="te-page-size" aria-label="Rows per page"><option selected>20</option><option>50</option></select>
                  ${chevSvg}
                </div>
                <div class="te-pager">
                  <button type="button" class="te-pg-btn" aria-label="Previous page">‹</button>
                  <button type="button" class="te-pg-btn active" aria-current="page">1</button>
                  <button type="button" class="te-pg-btn" aria-label="Next page">›</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;

      el.querySelectorAll('[data-awtab]').forEach(b => b.onclick = () => { state.awardTab = b.dataset.awtab; selected.clear(); render(); });
      const searchEl = el.querySelector('#awSearch');
      searchEl.oninput = e => {
        q = e.target.value;
        const pos = e.target.selectionStart;
        render();
        const nextSearch = el.querySelector('#awSearch');
        if (nextSearch) { nextSearch.focus(); nextSearch.setSelectionRange(pos, pos); }
      };
      el.querySelector('#awPgSel').onchange = e => { pgFilter = e.target.value; render(); };
      el.querySelector('#expAwards').onclick = () => showToast(`Exported ${list.length} award records (CSV)`, 'info');
      el.querySelector('#awSelAll').onchange = e => {
        list.forEach(a => e.target.checked ? selected.add(a.rfq) : selected.delete(a.rfq));
        render();
      };
      el.querySelectorAll('[data-aw-chk]').forEach(cb => cb.onchange = () => {
        cb.checked ? selected.add(cb.dataset.awChk) : selected.delete(cb.dataset.awChk);
        render();
      });
      el.querySelectorAll('[data-aw-open]').forEach(link => link.onclick = () => navigate('eval-comm-sheet'));
      if (el.querySelector('#awBulkPushBtn')) el.querySelector('#awBulkPushBtn').onclick = () => {
        const count = selected.size;
        selected.forEach(rfq => {
          const a = state.awards.find(x => x.rfq === rfq);
          if (a && a.state === 'ready') { a.state = 'processed'; a.status = 'Posted to ERP'; a.erpRfq = '4500012875'; }
        });
        selected.clear();
        updateBadges();
        showToast(`Pushed ${count} award(s) to Core ERP.`);
        render();
      };
      el.querySelectorAll('[data-push]').forEach(b => b.onclick = () => {
        const a = state.awards.find(x => x.rfq === b.dataset.push);
        if (a) { a.state = 'processed'; a.status = 'Posted to ERP'; a.erpRfq = '4500012875'; }
        selected.delete(b.dataset.push);
        updateBadges();
        showToast(`Award ${b.dataset.push} pushed to Core ERP! PO ref 4500012875 generated.`);
        render();
      });
    };

    render();
  }

  /* -------------------------------------------------------------------------
     8. Vendors v2 (681:2073)
     ------------------------------------------------------------------------- */
  function renderVendors(ctx) {
    const { state, el, openModal, closeModal, showToast } = ctx;
    const allGroups = [
      'Buildings and utilities', 'Cleaning chemicals',
      'Cocoa', 'Dairy',
      'Facility services', 'Flavours',
      'Flour and grains', 'Fruit concentrates',
      'Gases', 'Lab consumables',
      'Lubricants', 'Machinery',
      'Maintenance services', 'Oils and fats',
      'PPE', 'Sweeteners'
    ];
    let q = '';
    let groupFilter = '';
    let levelFilter = '';
    const chevSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>`;
    const searchSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>`;

    const openNewEnlistmentDrawer = () => {
      const backdrop = document.getElementById('approvalDrawerBackdrop');
      const drawerEl = document.getElementById('approvalDrawer');
      if (!backdrop || !drawerEl) return;

      const origClass = drawerEl.className;
      const origHtml = drawerEl.innerHTML;
      drawerEl.className = 've-drawer';

      let gQuery = '';
      const picked = new Set();
      let form = { name: '', contact: '', email: '', phone: '' };
      let errs = {};

      const closeDrawer = () => {
        backdrop.classList.add('hidden');
        backdrop.setAttribute('aria-hidden', 'true');
        drawerEl.className = origClass;
        drawerEl.innerHTML = origHtml;
        document.removeEventListener('keydown', onEsc);
      };
      const onEsc = e => { if (e.key === 'Escape') closeDrawer(); };
      document.addEventListener('keydown', onEsc);
      backdrop.onclick = e => { if (e.target === backdrop) closeDrawer(); };
      backdrop.classList.remove('hidden');
      backdrop.setAttribute('aria-hidden', 'false');

      const renderGroupsList = () => {
        const gridEl = drawerEl.querySelector('#veGroupsGrid');
        if (!gridEl) return;
        const vis = allGroups.filter(g => !gQuery || g.toLowerCase().includes(gQuery.toLowerCase()));
        gridEl.innerHTML = vis.length
          ? vis.map(g => `
              <label class="ve-group-opt">
                <input type="checkbox" data-ve-grp="${esc(g)}" ${picked.has(g) ? 'checked' : ''} />
                <span>${esc(g)}</span>
              </label>
            `).join('')
          : `<div style="grid-column:1/-1;font-size:12px;color:#94A3B8;padding:8px 0">No item groups match "${esc(gQuery)}"</div>`;

        gridEl.querySelectorAll('[data-ve-grp]').forEach(cb => {
          cb.onchange = () => {
            cb.checked ? picked.add(cb.dataset.veGrp) : picked.delete(cb.dataset.veGrp);
            const saBtn = drawerEl.querySelector('#veSelAllBtn');
            if (saBtn) saBtn.textContent = picked.size === allGroups.length ? 'Clear all' : 'Select all';
          };
        });
      };

      const renderDrawer = () => {
        drawerEl.innerHTML = `
          <div class="ve-drawer-head">
            <div>
              <h2 class="ve-drawer-title">New enlistment request</h2>
              <p class="ve-drawer-sub">Send onboarding invitation &amp; KYC compliance portal link</p>
            </div>
            <button type="button" class="ve-drawer-close" id="veCloseX" aria-label="Close">✕</button>
          </div>

          <div class="ve-drawer-body">
            <div class="ve-field">
              <label class="ve-label" for="veName">Vendor name<span class="ve-req">*</span></label>
              <input type="text" class="ve-input ${errs.name ? 'error' : ''}" id="veName" value="${esc(form.name)}" placeholder="e.g. Bengal Aroma &amp; Extracts Ltd." />
            </div>
            <div class="ve-field">
              <label class="ve-label" for="veContact">Contact person<span class="ve-req">*</span></label>
              <input type="text" class="ve-input ${errs.contact ? 'error' : ''}" id="veContact" value="${esc(form.contact)}" placeholder="Full name of primary account manager" />
            </div>
            <div class="ve-field">
              <label class="ve-label" for="veEmail">Email<span class="ve-req">*</span></label>
              <input type="email" class="ve-input ${errs.email ? 'error' : ''}" id="veEmail" value="${esc(form.email)}" placeholder="bids@vendorcompany.com" />
            </div>
            <div class="ve-field">
              <label class="ve-label" for="vePhone">Phone<span class="ve-req">*</span></label>
              <input type="tel" class="ve-input ${errs.phone ? 'error' : ''}" id="vePhone" value="${esc(form.phone)}" placeholder="+880 17XX-XXXXXX" />
            </div>

            <div class="ve-groups-head">
              <label class="ve-label" style="margin:0">Item groups</label>
              <button type="button" class="ve-selall-link" id="veSelAllBtn">${picked.size === allGroups.length ? 'Clear all' : 'Select all'}</button>
            </div>
            <div class="ve-group-search-wrap">
              ${searchSvg}
              <input type="text" class="ve-group-search" id="veGroupSearch" value="${esc(gQuery)}" placeholder="Filter item groups..." autocomplete="off" />
            </div>
            <div class="ve-groups-grid" id="veGroupsGrid"></div>
          </div>

          <div class="ve-drawer-foot">
            <button type="button" class="ve-send-btn" id="veSendBtn">Send invitation</button>
            <button type="button" class="ve-cancel-btn" id="veCancelBtn">Cancel</button>
          </div>
        `;

        renderGroupsList();
        const nameEl = drawerEl.querySelector('#veName');
        if (nameEl) nameEl.focus();

        drawerEl.querySelector('#veCloseX').onclick = closeDrawer;
        drawerEl.querySelector('#veCancelBtn').onclick = closeDrawer;

        ['name', 'contact', 'email', 'phone'].forEach(key => {
          const inp = drawerEl.querySelector(`#ve${key.charAt(0).toUpperCase() + key.slice(1)}`);
          if (inp) inp.oninput = e => {
            form[key] = e.target.value;
            if (errs[key] && form[key].trim()) {
              errs[key] = false;
              inp.classList.remove('error');
            }
          };
        });

        drawerEl.querySelector('#veSelAllBtn').onclick = () => {
          if (picked.size === allGroups.length) picked.clear();
          else allGroups.forEach(g => picked.add(g));
          drawerEl.querySelector('#veSelAllBtn').textContent = picked.size === allGroups.length ? 'Clear all' : 'Select all';
          renderGroupsList();
        };

        drawerEl.querySelector('#veGroupSearch').oninput = e => {
          gQuery = e.target.value;
          renderGroupsList();
        };

        drawerEl.querySelector('#veSendBtn').onclick = () => {
          errs = {
            name: !form.name.trim(),
            contact: !form.contact.trim(),
            email: !form.email.trim(),
            phone: !form.phone.trim()
          };
          if (errs.name || errs.contact || errs.email || errs.phone) {
            ['name', 'contact', 'email', 'phone'].forEach(k => {
              const inp = drawerEl.querySelector(`#ve${k.charAt(0).toUpperCase() + k.slice(1)}`);
              if (inp) inp.classList.toggle('error', !!errs[k]);
            });
            showToast('Please fill all required fields marked with *.', 'warn');
            return;
          }
          const grpLabel = picked.size > 0 ? [...picked][0] + (picked.size > 1 ? ` +${picked.size - 1}` : '') : 'General';
          state.vendorRequests.unshift({
            id: `EN-${31 + state.vendorRequests.length}`,
            time: ctx.getNow12Hour(),
            name: form.name.trim(),
            email: form.email.trim(),
            group: grpLabel,
            level: '—',
            erp: '—',
            status: 'Invited'
          });
          closeDrawer();
          showToast(`Invitation sent to ${form.name.trim()}!`);
          render();
        };
      };

      renderDrawer();
    };

    const render = () => {
      const tab = state.vendorTab || 'all';
      const rows = state.vendorRequests || [];
      const rowGroups = [...new Set(rows.map(v => v.group))];
      const levels = [...new Set(rows.map(v => v.level).filter(Boolean))];
      const countInApproval = rows.filter(v => v.status.toLowerCase().includes('approval')).length;
      const countInvited = rows.filter(v => v.status.toLowerCase().includes('invited')).length;
      const countApproved = rows.filter(v => v.status.toLowerCase().includes('approved')).length;

      const list = rows.filter(v => {
        const mTab = tab === 'all' || v.status.toLowerCase().includes(tab);
        const mQ = !q || `${v.id} ${v.name} ${v.email} ${v.group} ${v.erp}`.toLowerCase().includes(q.toLowerCase());
        const mGrp = !groupFilter || v.group === groupFilter;
        const mLvl = !levelFilter || v.level === levelFilter;
        return mTab && mQ && mGrp && mLvl;
      });

      el.innerHTML = `
        <div class="te-page-shell">
          <div class="ve-header-row">
            <div>
              <h1 class="te-title">Vendor enlistment</h1>
              <p class="te-subtitle">Manage supplier onboarding invitations, KYC verification levels, and Core ERP vendor code sync.</p>
            </div>
            <button type="button" class="ve-new-btn" id="newVendorReqBtn">+ New request</button>
          </div>

          <div class="te-tabs-bar">
            <div class="te-tabs-left" role="tablist">
              <button type="button" class="te-tab-pill ${tab === 'all' ? 'active' : ''}" data-vtab="all">
                All Requests <span class="te-tab-count">${rows.length}</span>
              </button>
              <button type="button" class="te-tab-pill ${tab === 'approval' ? 'active' : ''}" data-vtab="approval">
                In Approval <span class="te-tab-count amber">${countInApproval}</span>
              </button>
              <button type="button" class="te-tab-pill ${tab === 'invited' ? 'active' : ''}" data-vtab="invited">
                Invited <span class="te-tab-count blue">${countInvited}</span>
              </button>
              <button type="button" class="te-tab-pill ${tab === 'approved' ? 'active' : ''}" data-vtab="approved">
                Approved <span class="te-tab-count">${countApproved}</span>
              </button>
            </div>
          </div>

          <div class="te-card">
            <div class="te-toolbar">
              <div class="te-tb-left">
                <input type="text" class="te-search" id="veSearch" value="${esc(q)}" placeholder="Search request ID, vendor name, email or group..." autocomplete="off" />
                <div class="te-select-wrap">
                  <select class="te-select" id="veGroupSel" aria-label="Filter by item group">
                    <option value="">All Item Groups</option>
                    ${rowGroups.map(g => `<option value="${esc(g)}" ${groupFilter === g ? 'selected' : ''}>${esc(g)}</option>`).join('')}
                  </select>
                  ${chevSvg}
                </div>
                <div class="te-select-wrap">
                  <select class="te-select" id="veLevelSel" aria-label="Filter by approval level">
                    <option value="">All Approval Levels</option>
                    ${levels.map(l => `<option value="${esc(l)}" ${levelFilter === l ? 'selected' : ''}>${esc(l)}</option>`).join('')}
                  </select>
                  ${chevSvg}
                </div>
              </div>
              <div class="te-tb-right">
                <button type="button" class="te-export-btn" id="expVend">Export</button>
              </div>
            </div>

            <div class="te-table-wrap">
              <table class="te-table">
                <thead>
                  <tr>
                    <th>Request</th>
                    <th>Vendor</th>
                    <th>Groups</th>
                    <th>Level</th>
                    <th>ERP Code</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  ${list.length === 0 ? `
                    <tr><td colspan="7" class="te-empty">No enlistment requests match your filter.</td></tr>
                  ` : list.map(v => {
                    const isAppr = v.status.toLowerCase().includes('approval');
                    const isDone = v.status.toLowerCase().includes('approved');
                    const accentCls = isAppr ? 'accent-amber' : isDone ? 'accent-green' : 'accent-slate';
                    const pillCls = isAppr ? 'amber' : isDone ? 'green' : 'gray';
                    return `
                      <tr class="${accentCls}">
                        <td>
                          <div class="cell-link" style="font-weight:700;font-size:12.5px">${esc(v.id)}</div>
                          <div class="te-time" style="margin-top:2px">${esc(v.time)}</div>
                        </td>
                        <td>
                          <div class="te-row-title" style="font-size:12.5px">${esc(v.name)}</div>
                          <div class="te-time" style="margin-top:2px">${esc(v.email)}</div>
                        </td>
                        <td><span class="ve-group-pill">${esc(v.group)}</span></td>
                        <td>${v.level && v.level !== '—' ? `<span class="ve-level-pill">${esc(v.level)}</span>` : `<span style="color:#94A3B8">—</span>`}</td>
                        <td style="color:${v.erp && v.erp !== '—' ? '#0F172A' : '#94A3B8'};font-weight:${v.erp && v.erp !== '—' ? '700' : '500'}">${esc(v.erp)}</td>
                        <td><span class="te-status-pill ${pillCls}">${esc(v.status)}</span></td>
                        <td style="text-align:right;white-space:nowrap">
                          <button type="button" class="te-btn-outline" data-resend="${esc(v.name)}" style="margin-right:6px">Resend Link</button>
                          ${isAppr ? `<button type="button" class="te-btn-primary" data-kyc="${esc(v.id)}">Review KYC ›</button>` : ''}
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>

            <div class="te-footer">
              <span class="te-foot-text">${list.length === 0 ? '0 of 0' : `1–${list.length} of ${list.length}`}</span>
              <div class="te-foot-right">
                <div class="te-select-wrap">
                  <select class="te-page-size" aria-label="Rows per page"><option selected>20</option><option>50</option></select>
                  ${chevSvg}
                </div>
                <div class="te-pager">
                  <button type="button" class="te-pg-btn" aria-label="Previous page">‹</button>
                  <button type="button" class="te-pg-btn active" aria-current="page">1</button>
                  <button type="button" class="te-pg-btn" aria-label="Next page">›</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;

      el.querySelectorAll('[data-vtab]').forEach(b => b.onclick = () => { state.vendorTab = b.dataset.vtab; render(); });
      const searchEl = el.querySelector('#veSearch');
      searchEl.oninput = e => {
        q = e.target.value;
        const pos = e.target.selectionStart;
        render();
        const nextSearch = el.querySelector('#veSearch');
        if (nextSearch) { nextSearch.focus(); nextSearch.setSelectionRange(pos, pos); }
      };
      el.querySelector('#veGroupSel').onchange = e => { groupFilter = e.target.value; render(); };
      el.querySelector('#veLevelSel').onchange = e => { levelFilter = e.target.value; render(); };
      el.querySelector('#newVendorReqBtn').onclick = openNewEnlistmentDrawer;
      el.querySelector('#expVend').onclick = () => showToast(`Exported ${list.length} vendor requests (CSV)`, 'info');
      el.querySelectorAll('[data-resend]').forEach(b => b.onclick = () => showToast(`Onboarding invitation link resent to ${b.dataset.resend}.`, 'info'));
      el.querySelectorAll('[data-kyc]').forEach(b => b.onclick = () => {
        const v = state.vendorRequests.find(x => x.id === b.dataset.kyc);
        openModal({
          title: `KYC Review — ${v.name} (${v.id})`,
          subtitle: `Category: ${v.group} • Submitted ${v.time}`,
          bodyHtml: `<div class="info-strip">Trade license, TIN, Bank Solvency, and Food Safety / Halal certificates uploaded.</div><p style="font-size:12.5px;margin:0;color:var(--text-secondary)">Approving completes Level 2 sign-off and syncs a new Vendor Code in Core ERP.</p>`,
          footerHtml: `<button class="btn btn-outline btn-sm" id="mkCancel">Close</button><button class="btn btn-primary btn-sm" id="mkApprove">Approve &amp; Sync ERP</button>`
        });
        document.getElementById('mkCancel').onclick = closeModal;
        document.getElementById('mkApprove').onclick = () => {
          v.status = 'Approved'; v.level = '2/2'; v.erp = 'V-10104';
          closeModal(); showToast(`${v.name} approved and assigned ERP code V-10104.`); render();
        };
      });
    };

    render();
  }

  /* -------------------------------------------------------------------------
     9. Orders: POs & Invoices, Complaints, Samples
     ------------------------------------------------------------------------- */
  function renderOrders(ctx) {
    const { state, el, showToast, openModal, closeModal } = ctx;
    const chevSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>`;
    const dlSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m0 0l-4-4m4 4l4-4M4 19h16"/></svg>`;
    const syncSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 1-15.4 6.4M3 12a9 9 0 0 1 15.4-6.4"/><path d="M18 2v4h-4M6 22v-4h4"/></svg>`;

    const parseBdt = str => Number(String(str || '').replace(/[^\d.]/g, '')) || 0;
    const formatBdt = n => 'BDT ' + Math.round(n).toLocaleString('en-IN');

    let q = '';
    let vendorFilter = '';
    let grnFilter = '';

    const render = () => {
      const tab = state.ordersTab || 'pos';
      const poRows = state.orders || [];
      const invRows = window.EPROC_DATA.invoices || [];
      const vendors = [...new Set([...poRows.map(o => o.vendor), ...invRows.map(i => i.vendor)])];
      const grnStatuses = [...new Set(poRows.map(o => o.status))];
      const totalPoVal = poRows.reduce((s, o) => s + parseBdt(o.value), 0);

      const fPos = poRows.filter(o => {
        const mQ = !q || `${o.po} ${o.vendor} ${o.rfq} ${o.grn} ${o.vmeta}`.toLowerCase().includes(q.toLowerCase());
        const mV = !vendorFilter || o.vendor === vendorFilter;
        const mG = !grnFilter || o.status === grnFilter;
        return mQ && mV && mG;
      });
      const fInvs = invRows.filter(i => {
        const mQ = !q || `${i.inv} ${i.po} ${i.vendor} ${i.status} ${i.match}`.toLowerCase().includes(q.toLowerCase());
        const mV = !vendorFilter || i.vendor === vendorFilter;
        return mQ && mV;
      });
      const shownCount = tab === 'pos' ? fPos.length : fInvs.length;

      el.innerHTML = `
        <div class="te-page-shell">
          <div class="te-header">
            <h1 class="te-title">POs and invoices</h1>
            <p class="te-subtitle">Track released Purchase Orders, Goods Receipt Notes (GRN), and 3-way invoice matching</p>
          </div>

          <div class="te-tabs-bar">
            <div class="te-tabs-left" role="tablist">
              <button type="button" class="te-tab-pill ${tab === 'pos' ? 'active' : ''}" data-otab="pos">
                POs <span class="te-tab-count">${poRows.length}</span>
              </button>
              <button type="button" class="te-tab-pill ${tab === 'invoices' ? 'active' : ''}" data-otab="invoices">
                Invoices <span class="te-tab-count blue">${invRows.length}</span>
              </button>
            </div>
            <div class="te-status-chips">
              <span class="aw-ready-chip">Active PO Value: <strong>${formatBdt(totalPoVal)}</strong></span>
              <button type="button" class="po-sync-btn" id="syncPoBtn">${syncSvg} Sync PO status</button>
            </div>
          </div>

          <div class="te-card">
            <div class="te-toolbar">
              <div class="te-tb-left">
                <input type="text" class="te-search" id="poSearch" value="${esc(q)}" placeholder="Search PO number, vendor, RFQ or GRN..." autocomplete="off" style="width:270px" />
                <div class="te-select-wrap">
                  <select class="te-select" id="poVendorSel" aria-label="Filter by vendor">
                    <option value="">All Vendors</option>
                    ${vendors.map(v => `<option value="${esc(v)}" ${vendorFilter === v ? 'selected' : ''}>${esc(v)}</option>`).join('')}
                  </select>
                  ${chevSvg}
                </div>
                ${tab === 'pos' ? `
                  <div class="te-select-wrap">
                    <select class="te-select" id="poGrnSel" aria-label="Filter by GRN status">
                      <option value="">All GRN Status</option>
                      ${grnStatuses.map(g => `<option value="${esc(g)}" ${grnFilter === g ? 'selected' : ''}>${esc(g)}</option>`).join('')}
                    </select>
                    ${chevSvg}
                  </div>
                ` : ''}
              </div>
              <div class="te-tb-right">
                <button type="button" class="aw-export-btn" id="poExportBtn">${dlSvg} Export</button>
              </div>
            </div>

            <div class="te-table-wrap">
              ${tab === 'pos' ? `
                <table class="te-table">
                  <thead>
                    <tr>
                      <th>PO</th>
                      <th>Date</th>
                      <th>Vendor</th>
                      <th>RFQ</th>
                      <th>Qty</th>
                      <th style="text-align:right;color:#2563EB">Value</th>
                      <th>GRN</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${fPos.length === 0 ? `
                      <tr><td colspan="9" class="te-empty">No purchase orders match your filter.</td></tr>
                    ` : fPos.map(o => `
                      <tr class="accent-green">
                        <td>
                          <div class="te-row-title" style="font-size:12.5px;font-variant-numeric:tabular-nums">${esc(o.po)}</div>
                          <div class="te-time" style="margin-top:2px">${esc(o.type)}</div>
                        </td>
                        <td style="color:#334155;white-space:nowrap">${esc(o.date)}</td>
                        <td>
                          <div class="te-row-title" style="font-size:12.5px">${esc(o.vendor)}</div>
                          <div class="te-time" style="margin-top:2px">${esc(o.vmeta)}</div>
                        </td>
                        <td><span class="te-rfq-pill">${esc(o.rfq)}</span></td>
                        <td style="font-weight:700;color:#0F172A;font-variant-numeric:tabular-nums">${esc(o.qty)}</td>
                        <td style="text-align:right;font-weight:800;color:#0F172A;font-variant-numeric:tabular-nums;white-space:nowrap">${esc(o.value)}</td>
                        <td style="font-weight:600;color:#334155;font-variant-numeric:tabular-nums">${esc(o.grn)}</td>
                        <td><span class="te-status-pill green">${esc(o.status)}</span></td>
                        <td style="text-align:right"><button type="button" class="te-btn-outline" data-grn="${esc(o.grn)}">View GRN ›</button></td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              ` : `
                <table class="te-table">
                  <thead>
                    <tr>
                      <th>Invoice</th>
                      <th>PO Ref</th>
                      <th>Vendor</th>
                      <th>Date</th>
                      <th style="text-align:right;color:#2563EB">Amount</th>
                      <th>Match</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${fInvs.length === 0 ? `
                      <tr><td colspan="7" class="te-empty">No invoices match your filter.</td></tr>
                    ` : fInvs.map(i => `
                      <tr class="accent-green">
                        <td class="te-row-title" style="font-size:12.5px">${esc(i.inv)}</td>
                        <td style="font-weight:600;color:#334155;font-variant-numeric:tabular-nums">${esc(i.po)}</td>
                        <td class="te-row-title" style="font-size:12.5px">${esc(i.vendor)}</td>
                        <td style="color:#334155;white-space:nowrap">${esc(i.date)}</td>
                        <td style="text-align:right;font-weight:800;color:#0F172A;font-variant-numeric:tabular-nums;white-space:nowrap">${esc(i.amount)}</td>
                        <td><span class="ve-group-pill">${esc(i.match)}</span></td>
                        <td><span class="te-status-pill green">${esc(i.status)}</span></td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              `}
            </div>

            <div class="te-footer">
              <span class="te-foot-text">${shownCount === 0 ? '0 of 0' : `1–${shownCount} of ${shownCount}`}</span>
              <div class="te-foot-right">
                <div class="te-select-wrap">
                  <select class="te-page-size" aria-label="Rows per page"><option selected>20</option><option>50</option></select>
                  ${chevSvg}
                </div>
                <div class="te-pager">
                  <button type="button" class="te-pg-btn" aria-label="Previous page">‹</button>
                  <button type="button" class="te-pg-btn active" aria-current="page">1</button>
                  <button type="button" class="te-pg-btn" aria-label="Next page">›</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;

      el.querySelectorAll('[data-otab]').forEach(b => b.onclick = () => { state.ordersTab = b.dataset.otab; render(); });
      const searchEl = el.querySelector('#poSearch');
      searchEl.oninput = e => {
        q = e.target.value;
        const pos = e.target.selectionStart;
        render();
        const nextSearch = el.querySelector('#poSearch');
        if (nextSearch) { nextSearch.focus(); nextSearch.setSelectionRange(pos, pos); }
      };
      el.querySelector('#poVendorSel').onchange = e => { vendorFilter = e.target.value; render(); };
      if (el.querySelector('#poGrnSel')) el.querySelector('#poGrnSel').onchange = e => { grnFilter = e.target.value; render(); };
      el.querySelector('#poExportBtn').onclick = () => showToast(`Exported ${shownCount} ${tab === 'pos' ? 'PO' : 'invoice'} record(s) (CSV)`, 'info');
      el.querySelector('#syncPoBtn').onclick = () => showToast(`PO & GRN status refreshed at ${ctx.getNow12Hour()}.`);
      el.querySelectorAll('[data-grn]').forEach(b => b.onclick = () => {
        openModal({
          title: `Goods Receipt Note — ${b.dataset.grn}`,
          subtitle: '3-Way Match verified in Core ERP',
          bodyHtml: `<div class="info-strip">Received quantity matches Purchase Order &amp; Quality Inspection passed at Gazipur Gate B.</div>`,
          footerHtml: `<button class="btn btn-primary btn-sm" id="grnClose">Close</button>`
        });
        document.getElementById('grnClose').onclick = closeModal;
      });
    };

    render();
  }

  function renderComplaints(ctx) {
    const { state, el, openModal, closeModal, showToast, updateBadges } = ctx;
    const chevSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>`;
    const dlSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m0 0l-4-4m4 4l4-4M4 19h16"/></svg>`;
    const upSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4m0 0l-4 4m4-4l4 4M4 20h16"/></svg>`;
    const vendorOptions = [
      'Delta Agro Foods',
      'SafeGuard Facility Services',
      'Hygiene Chem Bangladesh',
      'Meghna Oil Refinery',
      'Padma Edible Oils',
      'Bengal Dairy Ingredients'
    ];
    const poOptions = [
      'None / Not linked to PO',
      'PO-4500012871',
      'PO-4500012870',
      'GRN-5000081400',
      'GRN-5000081234'
    ];

    let activeTab = 'all';
    let q = '';
    let vendorFilter = '';

    const openNewComplaintDrawer = () => {
      const backdrop = document.getElementById('approvalDrawerBackdrop');
      const drawerEl = document.getElementById('approvalDrawer');
      if (!backdrop || !drawerEl) return;

      const origClass = drawerEl.className;
      const origHtml = drawerEl.innerHTML;
      drawerEl.className = 've-drawer';

      let form = { vendor: vendorOptions[0], subject: '', po: poOptions[0], message: '' };
      let fileAttached = false;
      let errs = {};

      const closeDrawer = () => {
        backdrop.classList.add('hidden');
        backdrop.setAttribute('aria-hidden', 'true');
        drawerEl.className = origClass;
        drawerEl.innerHTML = origHtml;
        document.removeEventListener('keydown', onEsc);
      };
      const onEsc = e => { if (e.key === 'Escape') closeDrawer(); };
      document.addEventListener('keydown', onEsc);
      backdrop.onclick = e => { if (e.target === backdrop) closeDrawer(); };
      backdrop.classList.remove('hidden');
      backdrop.setAttribute('aria-hidden', 'false');

      const renderDrawer = () => {
        drawerEl.innerHTML = `
          <div class="ve-drawer-head">
            <div>
              <h2 class="ve-drawer-title">New complaint</h2>
              <p class="ve-drawer-sub">Send non-conformance complaint &amp; attach QA evidence</p>
            </div>
            <button type="button" class="ve-drawer-close" id="cmCloseX" aria-label="Close">✕</button>
          </div>

          <div class="ve-drawer-body">
            <div class="ve-field">
              <label class="ve-label" for="cmVendor">Vendor<span class="ve-req">*</span></label>
              <div class="te-select-wrap" style="width:100%">
                <select class="ve-input" id="cmVendor" style="appearance:none;-webkit-appearance:none;padding-right:30px">
                  ${vendorOptions.map(v => `<option value="${esc(v)}" ${form.vendor === v ? 'selected' : ''}>${esc(v)}</option>`).join('')}
                </select>
                ${chevSvg}
              </div>
            </div>

            <div class="ve-field">
              <label class="ve-label" for="cmSubject">Subject<span class="ve-req">*</span></label>
              <input type="text" class="ve-input ${errs.subject ? 'error' : ''}" id="cmSubject" value="${esc(form.subject)}" placeholder="e.g. Damaged packaging on delivery batch #42" />
            </div>

            <div class="ve-field">
              <label class="ve-label" for="cmPo">Related PO or GRN <span class="cm-opt">(Optional)</span></label>
              <div class="te-select-wrap" style="width:100%">
                <select class="ve-input" id="cmPo" style="appearance:none;-webkit-appearance:none;padding-right:30px">
                  ${poOptions.map(p => `<option value="${esc(p)}" ${form.po === p ? 'selected' : ''}>${esc(p)}</option>`).join('')}
                </select>
                ${chevSvg}
              </div>
            </div>

            <div class="ve-field">
              <label class="ve-label" for="cmMsg">Message<span class="ve-req">*</span></label>
              <textarea class="cm-textarea ${errs.message ? 'error' : ''}" id="cmMsg" placeholder="Describe the quality issue, affected quantity, lot number, and expected corrective action...">${esc(form.message)}</textarea>
            </div>

            <div class="ve-field">
              <label class="ve-label">Inspection Photos / Lab Report <span class="cm-opt">(Optional)</span></label>
              <button type="button" class="cm-upload-zone ${fileAttached ? 'uploaded' : ''}" id="cmUploadBtn">
                ${fileAttached
                  ? `<span>QA_Defect_Evidence.pdf · 2.1 MB</span><span style="text-decoration:underline;font-size:11px">Remove</span>`
                  : `${upSvg}<span><strong>Click to upload</strong> images or PDF (Max 10 MB)</span>`}
              </button>
            </div>
          </div>

          <div class="ve-drawer-foot">
            <button type="button" class="ve-send-btn" id="cmSendBtn">Send</button>
            <button type="button" class="ve-cancel-btn" id="cmCancelBtn">Cancel</button>
          </div>
        `;

        const subjEl = drawerEl.querySelector('#cmSubject');
        if (subjEl) subjEl.focus();

        drawerEl.querySelector('#cmCloseX').onclick = closeDrawer;
        drawerEl.querySelector('#cmCancelBtn').onclick = closeDrawer;
        drawerEl.querySelector('#cmVendor').onchange = e => { form.vendor = e.target.value; };
        drawerEl.querySelector('#cmPo').onchange = e => { form.po = e.target.value; };
        drawerEl.querySelector('#cmSubject').oninput = e => {
          form.subject = e.target.value;
          if (errs.subject && form.subject.trim()) { errs.subject = false; e.target.classList.remove('error'); }
        };
        drawerEl.querySelector('#cmMsg').oninput = e => {
          form.message = e.target.value;
          if (errs.message && form.message.trim()) { errs.message = false; e.target.classList.remove('error'); }
        };
        drawerEl.querySelector('#cmUploadBtn').onclick = () => {
          fileAttached = !fileAttached;
          showToast(fileAttached ? 'Attached QA_Defect_Evidence.pdf (simulated)' : 'Attachment removed', 'info');
          renderDrawer();
        };
        drawerEl.querySelector('#cmSendBtn').onclick = () => {
          errs = { subject: !form.subject.trim(), message: !form.message.trim() };
          if (errs.subject || errs.message) {
            drawerEl.querySelector('#cmSubject').classList.toggle('error', !!errs.subject);
            drawerEl.querySelector('#cmMsg').classList.toggle('error', !!errs.message);
            showToast('Please enter both Subject and Message.', 'warn');
            return;
          }
          state.complaints.unshift({
            ref: `CM-${101 + state.complaints.length}`,
            po: form.po.startsWith('None') ? 'Unlinked NCR' : form.po,
            vendor: form.vendor,
            vmeta: 'Approved Supplier',
            subject: form.subject.trim(),
            sub: fileAttached ? 'NCR · QA evidence attached' : 'Quality Non-Conformance Report',
            last: `Today, ${ctx.getNow12Hour()}`,
            status: 'Open'
          });
          updateBadges();
          closeDrawer();
          showToast(`Complaint sent to ${form.vendor}.`);
          render();
        };
      };

      renderDrawer();
    };

    const render = () => {
      const rows = state.complaints || [];
      const vendors = [...new Set(rows.map(c => c.vendor))];
      const openCount = rows.filter(c => c.status === 'Open').length;
      const resolvedCount = rows.filter(c => c.status === 'Resolved').length;

      const list = rows.filter(c => {
        const mTab = activeTab === 'all' || c.status.toLowerCase() === activeTab;
        const mQ = !q || `${c.ref} ${c.po} ${c.vendor} ${c.subject} ${c.sub}`.toLowerCase().includes(q.toLowerCase());
        const mV = !vendorFilter || c.vendor === vendorFilter;
        return mTab && mQ && mV;
      });

      el.innerHTML = `
        <div class="te-page-shell">
          <div class="ve-header-row">
            <div>
              <h1 class="te-title">Complaints</h1>
              <p class="te-subtitle">Log vendor quality non-conformances (NCR), lot defects, and CAPA resolution tracking</p>
            </div>
            <button type="button" class="ve-new-btn" id="newCompBtn">+ New complaint</button>
          </div>

          <div class="te-tabs-bar">
            <div class="te-tabs-left" role="tablist">
              <button type="button" class="te-tab-pill ${activeTab === 'all' ? 'active' : ''}" data-ctab="all">
                All Complaints <span class="te-tab-count">${rows.length}</span>
              </button>
              <button type="button" class="te-tab-pill ${activeTab === 'open' ? 'active' : ''}" data-ctab="open">
                Open <span class="te-tab-count green">${openCount}</span>
              </button>
              <button type="button" class="te-tab-pill ${activeTab === 'resolved' ? 'active' : ''}" data-ctab="resolved">
                Resolved <span class="te-tab-count">${resolvedCount}</span>
              </button>
            </div>
          </div>

          <div class="te-card">
            <div class="te-toolbar">
              <div class="te-tb-left">
                <input type="text" class="te-search" id="cmSearch" value="${esc(q)}" placeholder="Search complaint ref, vendor, subject or lot..." autocomplete="off" style="width:270px" />
                <div class="te-select-wrap">
                  <select class="te-select" id="cmVendorSel" aria-label="Filter by vendor">
                    <option value="">All Vendors</option>
                    ${vendors.map(v => `<option value="${esc(v)}" ${vendorFilter === v ? 'selected' : ''}>${esc(v)}</option>`).join('')}
                  </select>
                  ${chevSvg}
                </div>
              </div>
              <div class="te-tb-right">
                <button type="button" class="aw-export-btn" id="cmExportBtn">${dlSvg} Export</button>
              </div>
            </div>

            <div class="te-table-wrap">
              <table class="te-table">
                <thead>
                  <tr>
                    <th>Ref</th>
                    <th>Vendor</th>
                    <th>Subject</th>
                    <th>Last</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  ${list.length === 0 ? `
                    <tr><td colspan="6" class="te-empty">No complaints match your filter.</td></tr>
                  ` : list.map(c => {
                    const isOpen = c.status === 'Open';
                    return `
                      <tr class="${isOpen ? 'accent-green' : ''}">
                        <td>
                          <div class="cell-link" data-thread="${esc(c.ref)}" style="font-weight:700;font-size:12.5px;cursor:pointer">${esc(c.ref)}</div>
                          <div class="te-time" style="margin-top:2px">${esc(c.po)}</div>
                        </td>
                        <td>
                          <div class="te-row-title" style="font-size:12.5px">${esc(c.vendor)}</div>
                          <div class="te-time" style="margin-top:2px">${esc(c.vmeta)}</div>
                        </td>
                        <td>
                          <div class="te-row-title" style="font-size:12.5px">${esc(c.subject)}</div>
                          <div class="te-time" style="margin-top:2px">${esc(c.sub)}</div>
                        </td>
                        <td style="color:#334155;white-space:nowrap">${esc(c.last)}</td>
                        <td><span class="te-status-pill ${isOpen ? 'green' : 'gray'}">${esc(c.status)}</span></td>
                        <td style="text-align:right">
                          <button type="button" class="te-btn-outline" data-thread="${esc(c.ref)}">View Thread ›</button>
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>

            <div class="te-footer">
              <span class="te-foot-text">${list.length === 0 ? '0 of 0' : `1–${list.length} of ${list.length}`}</span>
              <div class="te-foot-right">
                <div class="te-select-wrap">
                  <select class="te-page-size" aria-label="Rows per page"><option selected>20</option><option>50</option></select>
                  ${chevSvg}
                </div>
                <div class="te-pager">
                  <button type="button" class="te-pg-btn" aria-label="Previous page">‹</button>
                  <button type="button" class="te-pg-btn active" aria-current="page">1</button>
                  <button type="button" class="te-pg-btn" aria-label="Next page">›</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;

      el.querySelectorAll('[data-ctab]').forEach(b => b.onclick = () => { activeTab = b.dataset.ctab; render(); });
      const searchEl = el.querySelector('#cmSearch');
      searchEl.oninput = e => {
        q = e.target.value;
        const pos = e.target.selectionStart;
        render();
        const nextSearch = el.querySelector('#cmSearch');
        if (nextSearch) { nextSearch.focus(); nextSearch.setSelectionRange(pos, pos); }
      };
      el.querySelector('#cmVendorSel').onchange = e => { vendorFilter = e.target.value; render(); };
      el.querySelector('#cmExportBtn').onclick = () => showToast(`Exported ${list.length} complaint(s) (CSV)`, 'info');
      el.querySelector('#newCompBtn').onclick = openNewComplaintDrawer;
      el.querySelectorAll('[data-thread]').forEach(b => b.onclick = () => {
        const item = rows.find(x => x.ref === b.dataset.thread) || rows[0];
        openModal({
          title: `${item.ref} — NCR Thread`,
          subtitle: `${item.subject} • ${item.vendor}`,
          bodyHtml: `
            <div class="quote-row"><div><div class="cell-primary">QA Team · 7 Dec 2026, 10:00 AM</div><div class="cell-sub">Reported defect in batch. Requested replacement lot and CAPA report.</div></div></div>
            <div class="quote-row winner"><div><div class="cell-primary">${esc(item.vendor)} · 7 Dec 2026, 2:15 PM</div><div class="cell-sub">Acknowledged. Replacement dispatch scheduled for 11 Dec 2026.</div></div></div>
          `,
          footerHtml: `
            ${item.status === 'Open' ? `<button type="button" class="btn btn-outline btn-sm" id="thResolve">Mark Resolved</button>` : ''}
            <button type="button" class="btn btn-primary btn-sm" id="thClose">Close</button>
          `
        });
        document.getElementById('thClose').onclick = closeModal;
        if (document.getElementById('thResolve')) document.getElementById('thResolve').onclick = () => {
          item.status = 'Resolved';
          updateBadges();
          closeModal();
          showToast(`${item.ref} marked as Resolved.`);
          render();
        };
      });
    };

    render();
  }

  function renderSamples(ctx) {
    const { state, el, openModal, closeModal, showToast, updateBadges } = ctx;
    const chevSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>`;
    const dlSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m0 0l-4-4m4 4l4-4M4 19h16"/></svg>`;

    let activeTab = 'all';
    let q = '';
    let vendorFilter = '';

    const render = () => {
      const rows = state.samples || [];
      const vendors = [...new Set(rows.map(s => s.vendor))];
      const reqCount = rows.filter(s => s.status.toLowerCase().includes('requested')).length;
      const evalCount = rows.filter(s => s.status.toLowerCase().includes('evaluation')).length;
      const apprCount = rows.filter(s => s.status.toLowerCase().includes('approved')).length;

      const list = rows.filter(s => {
        const stLow = s.status.toLowerCase();
        const mTab = activeTab === 'all'
          || (activeTab === 'requested' && stLow.includes('requested'))
          || (activeTab === 'evaluation' && stLow.includes('evaluation'))
          || (activeTab === 'approved' && stLow.includes('approved'));
        const mQ = !q || `${s.id} ${s.item} ${s.code} ${s.vendor} ${s.size}`.toLowerCase().includes(q.toLowerCase());
        const mV = !vendorFilter || s.vendor === vendorFilter;
        return mTab && mQ && mV;
      });

      el.innerHTML = `
        <div class="te-page-shell">
          <div class="ve-header-row">
            <div>
              <h1 class="te-title">Samples</h1>
              <p class="te-subtitle">Request vendor product samples, track courier dispatch, and record R&amp;D lab evaluation results</p>
            </div>
            <button type="button" class="ve-new-btn" id="reqSampleBtn">+ Request sample</button>
          </div>

          <div class="te-tabs-bar">
            <div class="te-tabs-left" role="tablist">
              <button type="button" class="te-tab-pill ${activeTab === 'all' ? 'active' : ''}" data-stab="all">
                All Samples <span class="te-tab-count">${rows.length}</span>
              </button>
              <button type="button" class="te-tab-pill ${activeTab === 'requested' ? 'active' : ''}" data-stab="requested">
                Sample Requested <span class="te-tab-count blue">${reqCount}</span>
              </button>
              <button type="button" class="te-tab-pill ${activeTab === 'evaluation' ? 'active' : ''}" data-stab="evaluation">
                Under Evaluation <span class="te-tab-count amber">${evalCount}</span>
              </button>
              <button type="button" class="te-tab-pill ${activeTab === 'approved' ? 'active' : ''}" data-stab="approved">
                Approved <span class="te-tab-count">${apprCount}</span>
              </button>
            </div>
          </div>

          <div class="te-card">
            <div class="te-toolbar">
              <div class="te-tb-left">
                <input type="text" class="te-search" id="smSearch" value="${esc(q)}" placeholder="Search request ID, item name or vendor..." autocomplete="off" style="width:270px" />
                <div class="te-select-wrap">
                  <select class="te-select" id="smVendorSel" aria-label="Filter by vendor">
                    <option value="">All Vendors</option>
                    ${vendors.map(v => `<option value="${esc(v)}" ${vendorFilter === v ? 'selected' : ''}>${esc(v)}</option>`).join('')}
                  </select>
                  ${chevSvg}
                </div>
              </div>
              <div class="te-tb-right">
                <button type="button" class="aw-export-btn" id="smExportBtn">${dlSvg} Export</button>
              </div>
            </div>

            <div class="te-table-wrap">
              <table class="te-table">
                <thead>
                  <tr>
                    <th>Request</th>
                    <th>Item</th>
                    <th>Vendor</th>
                    <th style="color:#2563EB">Due</th>
                    <th style="text-align:center">Messages</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  ${list.length === 0 ? `
                    <tr><td colspan="7" class="te-empty">No sample requests match your filter.</td></tr>
                  ` : list.map(s => {
                    const stLow = s.status.toLowerCase();
                    const isEval = stLow.includes('evaluation');
                    const isAppr = stLow.includes('approved');
                    const accentCls = isAppr ? 'accent-green' : isEval ? 'accent-amber' : 'accent-blue';
                    const pillCls = isAppr ? 'green' : isEval ? 'amber' : 'blue';
                    const urgentDue = String(s.dueNote || '').includes('5 day') || isEval;
                    return `
                      <tr class="${accentCls}">
                        <td>
                          <div class="cell-link" data-smp="${esc(s.id)}" style="font-weight:700;font-size:12.5px;cursor:pointer">${esc(s.id)}</div>
                          <div class="te-time" style="margin-top:2px">${esc(s.size)}</div>
                        </td>
                        <td>
                          <div class="te-row-title" style="font-size:12.5px">${esc(s.item)}</div>
                          <div class="te-time" style="margin-top:2px">${esc(s.code)}</div>
                        </td>
                        <td>
                          <div class="te-row-title" style="font-size:12.5px">${esc(s.vendor)}</div>
                          <div class="te-time" style="margin-top:2px">${esc(s.vmeta)}</div>
                        </td>
                        <td>
                          <div class="te-date">${esc(s.due)}</div>
                          <div class="te-time ${urgentDue && !isAppr ? 'sm-due-amber' : ''}" style="margin-top:2px">${esc(s.dueNote)}</div>
                        </td>
                        <td style="text-align:center"><span class="sm-msg-pill ${s.msgs > 0 ? 'blue' : ''}">${s.msgs}</span></td>
                        <td><span class="te-status-pill ${pillCls}">${esc(s.status)}</span></td>
                        <td style="text-align:right">
                          <button type="button" class="${isEval ? 'te-btn-primary' : 'te-btn-outline'}" data-smp="${esc(s.id)}">${esc(s.action)}</button>
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>

            <div class="te-footer">
              <span class="te-foot-text">${list.length === 0 ? '0 of 0' : `1–${list.length} of ${list.length}`}</span>
              <div class="te-foot-right">
                <div class="te-select-wrap">
                  <select class="te-page-size" aria-label="Rows per page"><option selected>20</option><option>50</option></select>
                  ${chevSvg}
                </div>
                <div class="te-pager">
                  <button type="button" class="te-pg-btn" aria-label="Previous page">‹</button>
                  <button type="button" class="te-pg-btn active" aria-current="page">1</button>
                  <button type="button" class="te-pg-btn" aria-label="Next page">›</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;

      el.querySelectorAll('[data-stab]').forEach(b => b.onclick = () => { activeTab = b.dataset.stab; render(); });
      const searchEl = el.querySelector('#smSearch');
      searchEl.oninput = e => {
        q = e.target.value;
        const pos = e.target.selectionStart;
        render();
        const nextSearch = el.querySelector('#smSearch');
        if (nextSearch) { nextSearch.focus(); nextSearch.setSelectionRange(pos, pos); }
      };
      el.querySelector('#smVendorSel').onchange = e => { vendorFilter = e.target.value; render(); };
      el.querySelector('#smExportBtn').onclick = () => showToast(`Exported ${list.length} sample request(s) (CSV)`, 'info');
      el.querySelectorAll('[data-smp]').forEach(b => b.onclick = () => {
        const s = rows.find(x => x.id === b.dataset.smp) || rows[0];
        const isEval = s.status.toLowerCase().includes('evaluation');
        openModal({
          title: `${s.id} — ${s.item}`,
          subtitle: `${s.vendor} • ${s.size} • Due ${s.due}`,
          bodyHtml: isEval
            ? `<div class="form-grid"><div class="form-field full"><label class="form-label">R&amp;D Lab Evaluation Note</label><textarea class="form-textarea" id="smResNote" rows="3" placeholder="Record sensory, solubility, and microbial test results..."></textarea></div></div>`
            : `<div class="info-strip">Sample dispatch request sent to <strong>${esc(s.vendor)}</strong>. Awaiting courier tracking update.</div>`,
          footerHtml: isEval
            ? `<button type="button" class="btn btn-outline btn-sm" id="smResClose">Cancel</button><button type="button" class="btn btn-primary btn-sm" id="smApproveBtn">Approve Sample</button>`
            : `<button type="button" class="btn btn-primary btn-sm" id="smResClose">Close</button>`
        });
        document.getElementById('smResClose').onclick = closeModal;
        if (document.getElementById('smApproveBtn')) document.getElementById('smApproveBtn').onclick = () => {
          s.status = 'Approved';
          s.action = 'View Report';
          updateBadges();
          closeModal();
          showToast(`${s.id} approved by R&D Lab.`);
          render();
        };
      });
      el.querySelector('#reqSampleBtn').onclick = () => {
        openModal({
          title: 'Request Vendor Sample',
          subtitle: 'Send sample dispatch instruction to a qualified supplier.',
          bodyHtml: `<div class="form-grid"><div class="form-field full"><label class="form-label">Item Name</label><input class="form-input" id="smItem" placeholder="e.g., Mango pulp concentrate 28 Bx" /></div><div class="form-field"><label class="form-label">Vendor</label><input class="form-input" id="smVendor" value="Delta Agro Foods" /></div><div class="form-field"><label class="form-label">Sample Size</label><input class="form-input" id="smSize" value="1 kg Lab Trial" /></div></div>`,
          footerHtml: `<button class="btn btn-outline btn-sm" id="smCancel">Cancel</button><button class="btn btn-primary btn-sm" id="smSave">Send Request</button>`
        });
        document.getElementById('smCancel').onclick = closeModal;
        document.getElementById('smSave').onclick = () => {
          const item = document.getElementById('smItem').value.trim();
          if (!item) return;
          state.samples.unshift({
            id: `SR-${2043 + state.samples.length}`,
            size: document.getElementById('smSize').value || '1 kg Lab Trial',
            item,
            code: 'Raw Material',
            vendor: document.getElementById('smVendor').value || 'Delta Agro Foods',
            vmeta: 'Qualified Vendor',
            due: '24 Dec 2026',
            dueNote: 'in 14 days',
            msgs: 0,
            status: 'Sample requested',
            action: 'View Details ›'
          });
          updateBadges(); closeModal(); showToast('Sample request sent!'); render();
        };
      };
    };

    render();
  }

  /* -------------------------------------------------------------------------
     10. Admin: Specifications (552:20656) & Setup (552:16968)
     ------------------------------------------------------------------------- */
  function renderSpecs(ctx, specKind) {
    const { state, el, openModal, closeModal, showToast } = ctx;
    const chevSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>`;
    const searchSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>`;
    const trashSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/></svg>`;
    const editSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`;

    if (!state.techHeads) {
      state.techHeads = [
        { code: 'TH-001', name: 'ICUMSA colour', vendorName: 'ICUMSA colour', type: 'Number', unit: 'IU', wt: 30, wtVis: 'No', exp: '≤ 45', min: '—', max: '—', expVis: 'Yes', active: true },
        { code: 'TH-002', name: 'Moisture', vendorName: 'Moisture', type: 'Number', unit: '%', wt: 20, wtVis: 'No', exp: '≤ 0.04', min: '—', max: '—', expVis: 'Yes', active: true },
        { code: 'TH-003', name: 'Polarisation', vendorName: 'Polarisation', type: 'Number', unit: '°Z', wt: 25, wtVis: 'No', exp: '≥ 99.8', min: '—', max: '—', expVis: 'Yes', active: true },
        { code: 'TH-004', name: 'Halal certificate', vendorName: 'Halal certificate', type: 'Yes / No', unit: '—', wt: 15, wtVis: 'No', exp: 'Yes', min: '—', max: '—', expVis: 'Yes', active: true },
        { code: 'TH-005', name: 'COA with every lot', vendorName: 'COA with every lot', type: 'Yes / No', unit: '—', wt: 10, wtVis: 'No', exp: 'Yes', min: '—', max: '—', expVis: 'Yes', active: true },
        { code: 'TH-006', name: 'Fat', vendorName: 'Fat', type: 'Number', unit: '%', wt: 30, wtVis: 'No', exp: '26–28', min: '—', max: '—', expVis: 'Yes', active: true },
        { code: 'TH-007', name: 'Solubility index', vendorName: 'Solubility index', type: 'Number', unit: 'ml', wt: 15, wtVis: 'No', exp: '≤ 1.0', min: '—', max: '—', expVis: 'Yes', active: true },
        { code: 'TH-008', name: 'Total plate count', vendorName: 'Total plate count', type: 'Number', unit: 'cfu/g', wt: 25, wtVis: 'No', exp: '≤ 10,000', min: '—', max: '—', expVis: 'Yes', active: true },
        { code: 'TH-009', name: 'Free fatty acid', vendorName: 'Free fatty acid', type: 'Number', unit: '%', wt: 30, wtVis: 'No', exp: '≤ 0.1', min: '—', max: '—', expVis: 'Yes', active: true },
        { code: 'TH-010', name: 'Peroxide value', vendorName: 'Peroxide value', type: 'Number', unit: 'meq/kg', wt: 25, wtVis: 'No', exp: '≤ 2', min: '—', max: '—', expVis: 'Yes', active: true },
        { code: 'TH-011', name: 'Iodine value', vendorName: 'Iodine value', type: 'Number', unit: '—', wt: 20, wtVis: 'No', exp: '56–61', min: '—', max: '—', expVis: 'Yes', active: true },
        { code: 'TH-012', name: 'Food-grade certificate', vendorName: 'Food-grade certificate', type: 'Yes / No', unit: '—', wt: 20, wtVis: 'No', exp: 'Yes', min: '—', max: '—', expVis: 'Yes', active: true },
        { code: 'TH-013', name: 'Purity', vendorName: 'Purity', type: 'Number', unit: '%', wt: 30, wtVis: 'No', exp: '≥ 99.9', min: '—', max: '—', expVis: 'Yes', active: true },
        { code: 'TH-014', name: 'Shelf life', vendorName: 'Shelf life', type: 'Number', unit: 'months', wt: 20, wtVis: 'No', exp: '≥ 6', min: '—', max: '—', expVis: 'Yes', active: true }
      ];
    }
    if (!state.techMappings) {
      state.techMappings = [
        { code: '100231', item: 'Refined sugar, ICUMSA 45', name: 'Refined sugar', mapId: 'TS-01', desc: '—', heads: ['ICUMSA colour', 'Moisture', 'Polarisation', 'Halal certificate', 'COA with every lot'], rfqs: 3, active: true },
        { code: '100245', item: 'Full cream milk powder 26%', name: 'Dairy powder', mapId: 'TS-02', desc: '—', heads: ['Fat', 'Moisture', 'Solubility index', 'Total plate count', 'Halal certificate'], rfqs: 2, active: true },
        { code: '100402', item: 'Palm olein, RBD', name: 'Edible oil', mapId: 'TS-03', desc: '—', heads: ['Free fatty acid', 'Peroxide value', 'Iodine value', 'Food-grade certificate'], rfqs: 2, active: true },
        { code: '100471', item: 'Orange juice concentrate 65 Bx', name: 'Fruit concentrate', mapId: 'TS-04', desc: '—', heads: ['Brix', 'Acidity', 'Pulp', 'Cold chain delivery'], rfqs: 1, active: true },
        { code: '100517', item: 'Natural vanilla flavour', name: 'Food ingredient, general', mapId: 'TS-05', desc: '—', heads: ['Food-grade certificate', 'Purity', 'Shelf life', 'COA with every lot'], rfqs: 3, active: true },
        { code: '300081', item: 'PET blow moulding machine', name: 'Machinery, general', mapId: 'TS-06', desc: '—', heads: ['Rated output', 'Motor power', 'Warranty', 'Installation and commissioning', 'After-sales service in country'], rfqs: 1, active: true },
        { code: '400105', item: 'Food-grade lubricant, H1, 200 L', name: 'Food-grade lubricant', mapId: 'TS-07', desc: '—', heads: ['ISO viscosity grade', 'NSF H1 registration', 'Pack size'], rfqs: 2, active: true },
        { code: '400135', item: 'CIP caustic soda 50%', name: 'Cleaning chemical', mapId: 'TS-08', desc: '—', heads: ['Concentration', 'Food-contact approval (NSF or equal)', 'Safety data sheet supplied', 'Shelf life'], rfqs: 1, active: true },
        { code: '400210', item: 'Pest control service, annual', name: 'Service, general', mapId: 'TS-09', desc: '—', heads: ['Licensed for the work', 'Response time', 'Trained staff on site', 'Insurance cover'], rfqs: 0, active: true }
      ];
    }

    const extraChecklistHeads = [
      { name: 'Concentration', type: 'Number', unit: '%', wt: 20 },
      { name: 'Food-contact approval (NSF or equal)', type: 'Yes / No', unit: '—', wt: 20 },
      { name: 'Safety data sheet supplied', type: 'Yes / No', unit: '—', wt: 10 },
      { name: 'Rated output', type: 'Number', unit: 'units/h', wt: 30 },
      { name: 'Motor power', type: 'Number', unit: 'kW', wt: 15 },
      { name: 'Warranty', type: 'Number', unit: 'months', wt: 20 },
      { name: 'Installation and commissioning', type: 'Yes / No', unit: '—', wt: 20 },
      { name: 'After-sales service in country', type: 'Yes / No', unit: '—', wt: 15 },
      { name: 'Brix', type: 'Number', unit: '°Bx', wt: 30 },
      { name: 'Acidity', type: 'Number', unit: '%', wt: 20 },
      { name: 'Pulp', type: 'Number', unit: '%', wt: 15 },
      { name: 'Cold chain delivery', type: 'Yes / No', unit: '—', wt: 15 },
      { name: 'ISO viscosity grade', type: 'Number', unit: 'cSt', wt: 25 },
      { name: 'NSF H1 registration', type: 'Yes / No', unit: '—', wt: 30 },
      { name: 'Pack size', type: 'Text', unit: '—', wt: 15 },
      { name: 'Licensed for the work', type: 'Yes / No', unit: '—', wt: 30 },
      { name: 'Response time', type: 'Number', unit: 'hours', wt: 20 },
      { name: 'Trained staff on site', type: 'Yes / No', unit: '—', wt: 20 },
      { name: 'Insurance cover', type: 'Yes / No', unit: '—', wt: 15 }
    ];

    if (specKind === 'tech') {
      let headQuery = '';

      const openAddHeadDrawer = editHead => {
        const backdrop = document.getElementById('approvalDrawerBackdrop');
        const drawerEl = document.getElementById('approvalDrawer');
        if (!backdrop || !drawerEl) return;
        const origClass = drawerEl.className;
        const origHtml = drawerEl.innerHTML;
        drawerEl.className = 've-drawer';

        const closeD = () => {
          backdrop.classList.add('hidden');
          backdrop.setAttribute('aria-hidden', 'true');
          drawerEl.className = origClass;
          drawerEl.innerHTML = origHtml;
          document.removeEventListener('keydown', onEsc);
        };
        const onEsc = e => { if (e.key === 'Escape') closeD(); };
        document.addEventListener('keydown', onEsc);
        backdrop.onclick = e => { if (e.target === backdrop) closeD(); };
        backdrop.classList.remove('hidden');
        backdrop.setAttribute('aria-hidden', 'false');

        const f = editHead ? { ...editHead } : {
          name: '', vendorName: '', type: 'Yes / No', unit: '',
          wt: '', wtVis: 'No', exp: '', min: '', max: '', expVis: 'Yes'
        };

        drawerEl.innerHTML = `
          <div class="ve-drawer-head">
            <div><h2 class="ve-drawer-title">${editHead ? 'Edit technical specification head' : 'New technical specification head'}</h2></div>
            <button type="button" class="ve-drawer-close" id="thCloseX" aria-label="Close">✕</button>
          </div>
          <div class="ve-drawer-body">
            <div class="ve-field">
              <label class="ve-label" for="thName">Specification head<span class="ve-req">*</span></label>
              <input type="text" class="ve-input" id="thName" value="${esc(f.name)}" />
            </div>
            <div class="ve-field">
              <label class="ve-label" for="thVendor">Head displayed to vendor<span class="ve-req">*</span></label>
              <input type="text" class="ve-input" id="thVendor" value="${esc(f.vendorName)}" />
            </div>
            <div class="spec-form-2col ve-field">
              <div>
                <label class="ve-label" for="thType">Input type</label>
                <div class="te-select-wrap" style="width:100%">
                  <select class="ve-input" id="thType" style="appearance:none;-webkit-appearance:none;padding-right:28px">
                    <option ${f.type === 'Yes / No' ? 'selected' : ''}>Yes / No</option>
                    <option ${f.type === 'Number' ? 'selected' : ''}>Number</option>
                    <option ${f.type === 'Text' ? 'selected' : ''}>Text</option>
                  </select>${chevSvg}
                </div>
              </div>
              <div>
                <label class="ve-label" for="thUnit">Input unit</label>
                <input type="text" class="ve-input" id="thUnit" value="${esc(f.unit === '—' ? '' : f.unit)}" />
              </div>
            </div>
            <div class="spec-form-2col ve-field">
              <div>
                <label class="ve-label" for="thWt">Weightage</label>
                <input type="number" class="ve-input" id="thWt" value="${esc(f.wt)}" />
              </div>
              <div>
                <label class="ve-label" for="thWtVis">Weightage visible to vendor?</label>
                <div class="te-select-wrap" style="width:100%">
                  <select class="ve-input" id="thWtVis" style="appearance:none;-webkit-appearance:none;padding-right:28px">
                    <option ${f.wtVis === 'No' ? 'selected' : ''}>No</option>
                    <option ${f.wtVis === 'Yes' ? 'selected' : ''}>Yes</option>
                  </select>${chevSvg}
                </div>
              </div>
            </div>
            <div class="spec-form-2col ve-field">
              <div>
                <label class="ve-label" for="thExp">Expected value</label>
                <input type="text" class="ve-input" id="thExp" value="${esc(f.exp === '—' ? '' : f.exp)}" />
              </div>
              <div>
                <label class="ve-label" for="thMin">Expected minimum</label>
                <input type="text" class="ve-input" id="thMin" value="${esc(f.min === '—' ? '' : f.min)}" />
              </div>
            </div>
            <div class="spec-form-2col ve-field">
              <div>
                <label class="ve-label" for="thMax">Expected maximum</label>
                <input type="text" class="ve-input" id="thMax" value="${esc(f.max === '—' ? '' : f.max)}" />
              </div>
            </div>
            <div class="ve-field">
              <label class="ve-label" for="thExpVis">Expected value displayed to vendor?</label>
              <div class="te-select-wrap" style="width:100%">
                <select class="ve-input" id="thExpVis" style="appearance:none;-webkit-appearance:none;padding-right:28px">
                  <option ${f.expVis === 'Yes' ? 'selected' : ''}>Yes</option>
                  <option ${f.expVis === 'No' ? 'selected' : ''}>No</option>
                </select>${chevSvg}
              </div>
            </div>
          </div>
          <div class="ve-drawer-foot">
            <button type="button" class="ve-send-btn" id="thSaveBtn">Save</button>
            <button type="button" class="ve-cancel-btn" id="thCancelBtn">Cancel</button>
          </div>
        `;

        drawerEl.querySelector('#thName').focus();
        drawerEl.querySelector('#thCloseX').onclick = closeD;
        drawerEl.querySelector('#thCancelBtn').onclick = closeD;
        drawerEl.querySelector('#thSaveBtn').onclick = () => {
          const name = drawerEl.querySelector('#thName').value.trim();
          const vendorName = drawerEl.querySelector('#thVendor').value.trim() || name;
          if (!name) {
            drawerEl.querySelector('#thName').classList.add('error');
            showToast('Specification head name is required.', 'warn');
            return;
          }
          const rec = {
            code: editHead ? editHead.code : `TH-${String(state.techHeads.length + 1).padStart(3, '0')}`,
            name, vendorName,
            type: drawerEl.querySelector('#thType').value,
            unit: drawerEl.querySelector('#thUnit').value.trim() || '—',
            wt: Number(drawerEl.querySelector('#thWt').value) || 10,
            wtVis: drawerEl.querySelector('#thWtVis').value,
            exp: drawerEl.querySelector('#thExp').value.trim() || '—',
            min: drawerEl.querySelector('#thMin').value.trim() || '—',
            max: drawerEl.querySelector('#thMax').value.trim() || '—',
            expVis: drawerEl.querySelector('#thExpVis').value,
            active: editHead ? editHead.active : true
          };
          if (editHead) Object.assign(editHead, rec);
          else state.techHeads.push(rec);
          closeD();
          showToast(editHead ? `Updated ${name}` : `Added ${rec.code} · ${name}`);
          renderTech();
        };
      };

      const openAddMappingDrawer = editMap => {
        const backdrop = document.getElementById('approvalDrawerBackdrop');
        const drawerEl = document.getElementById('approvalDrawer');
        if (!backdrop || !drawerEl) return;
        const origClass = drawerEl.className;
        const origHtml = drawerEl.innerHTML;
        drawerEl.className = 've-drawer';

        const closeD = () => {
          backdrop.classList.add('hidden');
          backdrop.setAttribute('aria-hidden', 'true');
          drawerEl.className = origClass;
          drawerEl.innerHTML = origHtml;
          document.removeEventListener('keydown', onEsc);
        };
        const onEsc = e => { if (e.key === 'Escape') closeD(); };
        document.addEventListener('keydown', onEsc);
        backdrop.onclick = e => { if (e.target === backdrop) closeD(); };
        backdrop.classList.remove('hidden');
        backdrop.setAttribute('aria-hidden', 'false');

        const allChecklist = [
          ...state.techHeads.map(h => ({ name: h.name, type: h.type, unit: h.unit, wt: h.wt })),
          ...extraChecklistHeads.filter(x => !state.techHeads.some(h => h.name === x.name))
        ];
        let hQuery = '';
        const picked = new Set(editMap ? editMap.heads : []);
        const itemOpts = state.techMappings.map(m => ({ code: m.code, item: m.item }));

        drawerEl.innerHTML = `
          <div class="ve-drawer-head">
            <div><h2 class="ve-drawer-title">${editMap ? 'Edit technical mapping' : 'New technical mapping'}</h2></div>
            <button type="button" class="ve-drawer-close" id="tmCloseX" aria-label="Close">✕</button>
          </div>
          <div class="ve-drawer-body">
            <div class="ve-field">
              <label class="ve-label" for="tmItem">Item<span class="ve-req">*</span></label>
              <div class="te-select-wrap" style="width:100%">
                <select class="ve-input" id="tmItem" style="appearance:none;-webkit-appearance:none;padding-right:28px">
                  <option value="">Choose an item</option>
                  ${itemOpts.map(o => `<option value="${esc(o.code)}" ${editMap && editMap.code === o.code ? 'selected' : ''}>${esc(o.code)} · ${esc(o.item)}</option>`).join('')}
                </select>${chevSvg}
              </div>
            </div>
            <div class="ve-field">
              <label class="ve-label" for="tmName">Mapping name<span class="ve-req">*</span></label>
              <input type="text" class="ve-input" id="tmName" value="${esc(editMap ? editMap.name : '')}" />
            </div>
            <div class="ve-field">
              <label class="ve-label" for="tmDesc">Description</label>
              <input type="text" class="ve-input" id="tmDesc" value="${esc(editMap && editMap.desc !== '—' ? editMap.desc : '')}" />
            </div>
            <label class="ve-label" style="font-size:10.5px;letter-spacing:.05em;text-transform:uppercase;color:#64748B">Heads</label>
            <div class="ve-group-search-wrap" style="margin-bottom:8px">
              ${searchSvg}
              <input type="text" class="ve-group-search" id="tmHeadSearch" placeholder="Search heads" autocomplete="off" />
            </div>
            <div class="spec-heads-box" id="tmHeadsBox"></div>
          </div>
          <div class="ve-drawer-foot">
            <button type="button" class="ve-send-btn" id="tmSaveBtn">Save</button>
            <button type="button" class="ve-cancel-btn" id="tmCancelBtn">Cancel</button>
          </div>
        `;

        const drawHeads = () => {
          const box = drawerEl.querySelector('#tmHeadsBox');
          const vis = allChecklist.filter(h => !hQuery || h.name.toLowerCase().includes(hQuery.toLowerCase()));
          box.innerHTML = vis.map(h => `
            <label class="spec-head-opt">
              <span class="spec-head-opt-left">
                <input type="checkbox" data-tm-h="${esc(h.name)}" ${picked.has(h.name) ? 'checked' : ''} />
                <span>${esc(h.name)}</span>
              </span>
              <span class="spec-head-opt-meta">${esc(h.type)} · ${h.unit && h.unit !== '—' ? esc(h.unit) + ' · ' : ''}wt ${h.wt}</span>
            </label>
          `).join('');
          box.querySelectorAll('[data-tm-h]').forEach(cb => {
            cb.onchange = () => cb.checked ? picked.add(cb.dataset.tmH) : picked.delete(cb.dataset.tmH);
          });
        };
        drawHeads();

        drawerEl.querySelector('#tmHeadSearch').oninput = e => { hQuery = e.target.value; drawHeads(); };
        drawerEl.querySelector('#tmCloseX').onclick = closeD;
        drawerEl.querySelector('#tmCancelBtn').onclick = closeD;
        drawerEl.querySelector('#tmSaveBtn').onclick = () => {
          const code = drawerEl.querySelector('#tmItem').value;
          const name = drawerEl.querySelector('#tmName').value.trim();
          if (!code || !name) {
            showToast('Please select an Item and enter a Mapping name.', 'warn');
            return;
          }
          const foundItem = itemOpts.find(x => x.code === code);
          const desc = drawerEl.querySelector('#tmDesc').value.trim() || '—';
          if (editMap) {
            editMap.code = code; editMap.item = foundItem ? foundItem.item : editMap.item;
            editMap.name = name; editMap.desc = desc; editMap.heads = [...picked];
          } else {
            state.techMappings.push({
              code, item: foundItem ? foundItem.item : code, name,
              mapId: `TS-${String(state.techMappings.length + 1).padStart(2, '0')}`,
              desc, heads: [...picked], rfqs: 0, active: true
            });
          }
          closeD();
          showToast(editMap ? `Updated mapping ${name}` : `Created mapping ${name}`);
          renderTech();
        };
      };

      const renderTech = () => {
        const curTab = state.specTechTab || 'heads';
        const visHeads = state.techHeads.filter(h => !headQuery || `${h.code} ${h.name} ${h.vendorName} ${h.type}`.toLowerCase().includes(headQuery.toLowerCase()));

        el.innerHTML = `
          <div class="te-page-shell">
            <div class="ve-header-row">
              <div>
                <h1 class="te-title">Technical specification</h1>
                <p class="te-subtitle">${curTab === 'heads'
                  ? 'Manage standardized technical evaluation heads, weightages, expected values, and vendor visibility.'
                  : 'Map standardized technical evaluation heads to specific material codes for automatic RFQ loading.'}</p>
              </div>
              <div class="spec-head-btns">
                ${curTab === 'heads' ? `
                  <button type="button" class="spec-btn-outline" id="spTplBtn">Excel template</button>
                  <button type="button" class="spec-btn-outline" id="spBulkBtn">Bulk upload</button>
                  <button type="button" class="ve-new-btn" id="spAddBtn">+ Add</button>
                ` : `
                  <button type="button" class="ve-new-btn" id="spNewMapBtn">+ New mapping</button>
                `}
              </div>
            </div>

            <div class="te-tabs-bar">
              <div class="te-tabs-left" role="tablist">
                <button type="button" class="te-tab-pill ${curTab === 'heads' ? 'active' : ''}" data-ts-tab="heads">
                  Heads <span class="te-tab-count">${state.techHeads.length}</span>
                </button>
                <button type="button" class="te-tab-pill ${curTab === 'mapping' ? 'active' : ''}" data-ts-tab="mapping">
                  Mapping <span class="te-tab-count">${state.techMappings.length}</span>
                </button>
              </div>
            </div>

            <div class="te-card">
              ${curTab === 'heads' ? `
                <div class="te-toolbar" style="justify-content:flex-end">
                  <input type="text" class="te-search" id="spHeadSearch" value="${esc(headQuery)}" placeholder="Filter specification heads..." autocomplete="off" style="width:240px" />
                </div>
                <div class="te-table-wrap">
                  <table class="spec-table">
                    <thead>
                      <tr>
                        <th style="width:40px">SL</th>
                        <th>Spec. Head</th>
                        <th>Spec. Head (Vendor)</th>
                        <th>Input Type</th>
                        <th>Unit</th>
                        <th>Weightage</th>
                        <th>Wt. Visible?</th>
                        <th>Exp. Val.</th>
                        <th>Exp. Min</th>
                        <th>Exp. Max</th>
                        <th>Exp. Visible?</th>
                        <th>Active</th>
                        <th style="width:42px"></th>
                      </tr>
                    </thead>
                    <tbody>
                      ${visHeads.map((h, i) => `
                        <tr>
                          <td style="color:#64748B">${i + 1}</td>
                          <td>
                            <div class="spec-link" data-edit-head="${esc(h.code)}">${esc(h.name)}</div>
                            <div class="spec-code-sub">${esc(h.code)}</div>
                          </td>
                          <td>${esc(h.vendorName)}</td>
                          <td>${esc(h.type)}</td>
                          <td>${esc(h.unit)}</td>
                          <td style="font-weight:700;color:#0F172A">${h.wt}</td>
                          <td>${esc(h.wtVis)}</td>
                          <td>${esc(h.exp)}</td>
                          <td style="color:#94A3B8">${esc(h.min)}</td>
                          <td style="color:#94A3B8">${esc(h.max)}</td>
                          <td>${h.expVis === 'Yes' ? `<span class="spec-yes-pill">Yes</span>` : `No`}</td>
                          <td><label class="switch"><input type="checkbox" data-toggle-head="${esc(h.code)}" ${h.active ? 'checked' : ''} /><span class="slider"></span></label></td>
                          <td><button type="button" class="spec-icon-btn danger" data-del-head="${esc(h.code)}" title="Delete">${trashSvg}</button></td>
                        </tr>
                      `).join('')}
                    </tbody>
                  </table>
                </div>
                <div class="te-footer">
                  <span class="te-foot-text">1–${visHeads.length} of ${visHeads.length}</span>
                  <div class="te-foot-right">
                    <div class="te-select-wrap"><select class="te-page-size" aria-label="Rows per page"><option selected>20</option><option>50</option></select>${chevSvg}</div>
                    <div class="te-pager"><button type="button" class="te-pg-btn">‹</button><button type="button" class="te-pg-btn active">1</button><button type="button" class="te-pg-btn">›</button></div>
                  </div>
                </div>
              ` : `
                <div class="te-table-wrap">
                  <table class="spec-table">
                    <thead>
                      <tr>
                        <th style="min-width:190px">Item</th>
                        <th style="min-width:160px">Mapping</th>
                        <th>Description</th>
                        <th>Heads</th>
                        <th style="text-align:center">RFQs</th>
                        <th>Active</th>
                        <th style="width:42px"></th>
                      </tr>
                    </thead>
                    <tbody>
                      ${state.techMappings.map(m => `
                        <tr>
                          <td>
                            <div style="font-weight:700;color:#0F172A;font-size:12px">${esc(m.code)}</div>
                            <div class="spec-code-sub" style="color:#64748B">${esc(m.item)}</div>
                          </td>
                          <td>
                            <div class="spec-link" data-edit-map="${esc(m.mapId)}">${esc(m.name)}</div>
                            <div class="spec-code-sub">${esc(m.mapId)}</div>
                          </td>
                          <td style="color:#94A3B8">${esc(m.desc)}</td>
                          <td><div class="spec-chip-list">${m.heads.map(h => `<span class="spec-head-tag">${esc(h)}</span>`).join('')}</div></td>
                          <td style="text-align:center;font-weight:800;color:#0F172A">${m.rfqs}</td>
                          <td><label class="switch"><input type="checkbox" data-toggle-map="${esc(m.mapId)}" ${m.active ? 'checked' : ''} /><span class="slider"></span></label></td>
                          <td><button type="button" class="spec-icon-btn" data-edit-map="${esc(m.mapId)}" title="Edit">${editSvg}</button></td>
                        </tr>
                      `).join('')}
                    </tbody>
                  </table>
                </div>
                <div class="te-footer">
                  <span class="te-foot-text">1–${state.techMappings.length} of ${state.techMappings.length}</span>
                  <div class="te-foot-right">
                    <div class="te-select-wrap"><select class="te-page-size" aria-label="Rows per page"><option selected>20</option><option>50</option></select>${chevSvg}</div>
                    <div class="te-pager"><button type="button" class="te-pg-btn">‹</button><button type="button" class="te-pg-btn active">1</button><button type="button" class="te-pg-btn">›</button></div>
                  </div>
                </div>
              `}
            </div>
          </div>
        `;

        el.querySelectorAll('[data-ts-tab]').forEach(b => b.onclick = () => { state.specTechTab = b.dataset.tsTab; renderTech(); });
        if (el.querySelector('#spTplBtn')) el.querySelector('#spTplBtn').onclick = () => showToast('Downloaded Technical_Spec_Heads_Template.xlsx', 'info');
        if (el.querySelector('#spBulkBtn')) el.querySelector('#spBulkBtn').onclick = () => showToast('Bulk upload ready — select an Excel template.', 'info');
        if (el.querySelector('#spAddBtn')) el.querySelector('#spAddBtn').onclick = () => openAddHeadDrawer(null);
        if (el.querySelector('#spNewMapBtn')) el.querySelector('#spNewMapBtn').onclick = () => openAddMappingDrawer(null);
        if (el.querySelector('#spHeadSearch')) {
          el.querySelector('#spHeadSearch').oninput = e => {
            headQuery = e.target.value;
            const pos = e.target.selectionStart;
            renderTech();
            const n = el.querySelector('#spHeadSearch');
            if (n) { n.focus(); n.setSelectionRange(pos, pos); }
          };
        }
        el.querySelectorAll('[data-edit-head]').forEach(b => b.onclick = () => {
          const h = state.techHeads.find(x => x.code === b.dataset.editHead);
          if (h) openAddHeadDrawer(h);
        });
        el.querySelectorAll('[data-toggle-head]').forEach(cb => cb.onchange = () => {
          const h = state.techHeads.find(x => x.code === cb.dataset.toggleHead);
          if (h) { h.active = cb.checked; showToast(`${h.name} ${h.active ? 'activated' : 'deactivated'}.`, 'info'); }
        });
        el.querySelectorAll('[data-del-head]').forEach(btn => btn.onclick = () => {
          state.techHeads = state.techHeads.filter(x => x.code !== btn.dataset.delHead);
          showToast(`Deleted ${btn.dataset.delHead}`, 'warn');
          renderTech();
        });
        el.querySelectorAll('[data-edit-map]').forEach(b => b.onclick = () => {
          const m = state.techMappings.find(x => x.mapId === b.dataset.editMap);
          if (m) openAddMappingDrawer(m);
        });
        el.querySelectorAll('[data-toggle-map]').forEach(cb => cb.onchange = () => {
          const m = state.techMappings.find(x => x.mapId === cb.dataset.toggleMap);
          if (m) { m.active = cb.checked; showToast(`${m.name} mapping ${m.active ? 'activated' : 'deactivated'}.`, 'info'); }
        });
      };

      renderTech();
      return;
    }

    if (specKind === 'comm') {
      if (!state.commHeads) {
        state.commHeads = [
          { code: 'CH-001', name: 'Unit price', vendorName: 'Unit price', vReq: 'Yes', inComp: 'Yes', toBdt: 'No', type: 'Price, BDT', active: true },
          { code: 'CH-002', name: 'VAT', vendorName: 'VAT', vReq: 'Yes', inComp: 'Yes', toBdt: 'No', type: '%', active: true },
          { code: 'CH-003', name: 'AIT', vendorName: 'AIT', vReq: 'Yes', inComp: 'Yes', toBdt: 'No', type: '%', active: true },
          { code: 'CH-004', name: 'Delivery lead time', vendorName: 'Delivery lead time', vReq: 'Yes', inComp: 'No', toBdt: 'No', type: 'Days', active: true },
          { code: 'CH-005', name: 'Payment terms', vendorName: 'Payment terms', vReq: 'Yes', inComp: 'No', toBdt: 'No', type: 'Text', active: true },
          { code: 'CH-006', name: 'Quote validity', vendorName: 'Quote validity', vReq: 'Yes', inComp: 'No', toBdt: 'No', type: 'Days', active: true },
          { code: 'CH-007', name: 'Freight', vendorName: 'Freight', vReq: 'Yes', inComp: 'Yes', toBdt: 'Yes', type: 'Price, USD', active: true },
          { code: 'CH-008', name: 'Incoterm', vendorName: 'Incoterm', vReq: 'Yes', inComp: 'No', toBdt: 'No', type: 'List', active: true },
          { code: 'CH-009', name: 'Port of loading', vendorName: 'Port of loading', vReq: 'Yes', inComp: 'No', toBdt: 'No', type: 'Text', active: true },
          { code: 'CH-010', name: 'Shipment lead time', vendorName: 'Shipment lead time', vReq: 'Yes', inComp: 'No', toBdt: 'No', type: 'Days', active: true },
          { code: 'CH-011', name: 'LC terms', vendorName: 'LC terms', vReq: 'Yes', inComp: 'No', toBdt: 'No', type: 'Text', active: true },
          { code: 'CH-012', name: 'Installation charge', vendorName: 'Installation charge', vReq: 'Yes', inComp: 'Yes', toBdt: 'No', type: 'Price, BDT', active: true },
          { code: 'CH-013', name: 'Payment milestones', vendorName: 'Payment milestones', vReq: 'Yes', inComp: 'No', toBdt: 'No', type: 'Text', active: true }
        ];
      }
      if (!state.commMappings) {
        state.commMappings = [
          { code: '100231', item: 'Refined sugar, ICUMSA 45', name: 'Local supply, standard', mapId: 'CS-01', desc: '—', heads: ['Unit price', 'VAT', 'AIT', 'Delivery lead time', 'Payment terms', 'Quote validity'], rfqs: 1, active: true },
          { code: '100402', item: 'Palm olein, RBD', name: 'Import, CFR', mapId: 'CS-02', desc: '—', heads: ['Unit price', 'Freight', 'Incoterm', 'Port of loading', 'Shipment lead time', 'LC terms'], rfqs: 1, active: true },
          { code: '300015', item: 'PET blow moulder, 6-cavity', name: 'Capital equipment', mapId: 'CS-03', desc: '—', heads: ['Unit price', 'Installation charge', 'Delivery lead time', 'Payment milestones', 'Quote validity'], rfqs: 0, active: true }
        ];
      }

      const ynPill = val => val === 'Yes'
        ? `<span class="spec-yes-pill">Yes</span>`
        : `<span class="spec-no-pill">No</span>`;

      const openCommHeadDrawer = editHead => {
        const backdrop = document.getElementById('approvalDrawerBackdrop');
        const drawerEl = document.getElementById('approvalDrawer');
        if (!backdrop || !drawerEl) return;
        const origClass = drawerEl.className;
        const origHtml = drawerEl.innerHTML;
        drawerEl.className = 've-drawer';

        const closeD = () => {
          backdrop.classList.add('hidden');
          backdrop.setAttribute('aria-hidden', 'true');
          drawerEl.className = origClass;
          drawerEl.innerHTML = origHtml;
          document.removeEventListener('keydown', onEsc);
        };
        const onEsc = e => { if (e.key === 'Escape') closeD(); };
        document.addEventListener('keydown', onEsc);
        backdrop.onclick = e => { if (e.target === backdrop) closeD(); };
        backdrop.classList.remove('hidden');
        backdrop.setAttribute('aria-hidden', 'false');

        const f = editHead ? { ...editHead } : { name: '', vendorName: '', type: 'Price, BDT', vReq: 'Yes', inComp: 'No', toBdt: 'No' };
        const typeOpts = ['Price, BDT', 'Price, USD', '%', 'Days', 'Text', 'List'];

        drawerEl.innerHTML = `
          <div class="ve-drawer-head">
            <div><h2 class="ve-drawer-title">${editHead ? 'Edit commercial specification head' : 'New commercial specification head'}</h2></div>
            <button type="button" class="ve-drawer-close" id="chCloseX" aria-label="Close">✕</button>
          </div>
          <div class="ve-drawer-body">
            <div class="ve-field">
              <label class="ve-label" for="chName">Specification head<span class="ve-req">*</span></label>
              <input type="text" class="ve-input" id="chName" value="${esc(f.name)}" />
            </div>
            <div class="ve-field">
              <label class="ve-label" for="chVendor">Head displayed to vendor<span class="ve-req">*</span></label>
              <input type="text" class="ve-input" id="chVendor" value="${esc(f.vendorName)}" />
            </div>
            <div class="spec-form-2col ve-field">
              <div>
                <label class="ve-label" for="chType">Input type</label>
                <div class="te-select-wrap" style="width:100%">
                  <select class="ve-input" id="chType" style="appearance:none;-webkit-appearance:none;padding-right:28px">
                    ${typeOpts.map(t => `<option ${f.type === t ? 'selected' : ''}>${t}</option>`).join('')}
                  </select>${chevSvg}
                </div>
              </div>
              <div>
                <label class="ve-label" for="chVReq">Vendor input required?</label>
                <div class="te-select-wrap" style="width:100%">
                  <select class="ve-input" id="chVReq" style="appearance:none;-webkit-appearance:none;padding-right:28px">
                    <option ${f.vReq === 'Yes' ? 'selected' : ''}>Yes</option>
                    <option ${f.vReq === 'No' ? 'selected' : ''}>No</option>
                  </select>${chevSvg}
                </div>
              </div>
            </div>
            <div class="spec-form-2col ve-field">
              <div>
                <label class="ve-label" for="chComp">Included in commercial comparison?</label>
                <div class="te-select-wrap" style="width:100%">
                  <select class="ve-input" id="chComp" style="appearance:none;-webkit-appearance:none;padding-right:28px">
                    <option ${f.inComp === 'No' ? 'selected' : ''}>No</option>
                    <option ${f.inComp === 'Yes' ? 'selected' : ''}>Yes</option>
                  </select>${chevSvg}
                </div>
              </div>
              <div>
                <label class="ve-label" for="chBdt">Convert to local currency (BDT)?</label>
                <div class="te-select-wrap" style="width:100%">
                  <select class="ve-input" id="chBdt" style="appearance:none;-webkit-appearance:none;padding-right:28px">
                    <option ${f.toBdt === 'No' ? 'selected' : ''}>No</option>
                    <option ${f.toBdt === 'Yes' ? 'selected' : ''}>Yes</option>
                  </select>${chevSvg}
                </div>
              </div>
            </div>
          </div>
          <div class="ve-drawer-foot">
            <button type="button" class="ve-send-btn" id="chSaveBtn">Save</button>
            <button type="button" class="ve-cancel-btn" id="chCancelBtn">Cancel</button>
          </div>
        `;

        drawerEl.querySelector('#chName').focus();
        drawerEl.querySelector('#chCloseX').onclick = closeD;
        drawerEl.querySelector('#chCancelBtn').onclick = closeD;
        drawerEl.querySelector('#chSaveBtn').onclick = () => {
          const name = drawerEl.querySelector('#chName').value.trim();
          const vendorName = drawerEl.querySelector('#chVendor').value.trim() || name;
          if (!name) {
            drawerEl.querySelector('#chName').classList.add('error');
            showToast('Specification head name is required.', 'warn');
            return;
          }
          const rec = {
            code: editHead ? editHead.code : `CH-${String(state.commHeads.length + 1).padStart(3, '0')}`,
            name, vendorName,
            type: drawerEl.querySelector('#chType').value,
            vReq: drawerEl.querySelector('#chVReq').value,
            inComp: drawerEl.querySelector('#chComp').value,
            toBdt: drawerEl.querySelector('#chBdt').value,
            active: editHead ? editHead.active : true
          };
          if (editHead) Object.assign(editHead, rec);
          else state.commHeads.push(rec);
          closeD();
          showToast(editHead ? `Updated ${name}` : `Added ${rec.code} · ${name}`);
          renderCommSpecs();
        };
      };

      const openCommMapDrawer = editMap => {
        const backdrop = document.getElementById('approvalDrawerBackdrop');
        const drawerEl = document.getElementById('approvalDrawer');
        if (!backdrop || !drawerEl) return;
        const origClass = drawerEl.className;
        const origHtml = drawerEl.innerHTML;
        drawerEl.className = 've-drawer';

        const closeD = () => {
          backdrop.classList.add('hidden');
          backdrop.setAttribute('aria-hidden', 'true');
          drawerEl.className = origClass;
          drawerEl.innerHTML = origHtml;
          document.removeEventListener('keydown', onEsc);
        };
        const onEsc = e => { if (e.key === 'Escape') closeD(); };
        document.addEventListener('keydown', onEsc);
        backdrop.onclick = e => { if (e.target === backdrop) closeD(); };
        backdrop.classList.remove('hidden');
        backdrop.setAttribute('aria-hidden', 'false');

        let hQuery = '';
        const picked = new Set(editMap ? editMap.heads : []);
        const itemOpts = [
          { code: '100231', item: 'Refined sugar, ICUMSA 45' },
          { code: '100402', item: 'Palm olein, RBD' },
          { code: '300015', item: 'PET blow moulder, 6-cavity' },
          { code: '100245', item: 'Full cream milk powder 26%' },
          { code: '100517', item: 'Natural vanilla flavour' }
        ];

        drawerEl.innerHTML = `
          <div class="ve-drawer-head">
            <div><h2 class="ve-drawer-title">${editMap ? 'Edit commercial mapping' : 'New commercial mapping'}</h2></div>
            <button type="button" class="ve-drawer-close" id="cmMapCloseX" aria-label="Close">✕</button>
          </div>
          <div class="ve-drawer-body">
            <div class="ve-field">
              <label class="ve-label" for="cmMapItem">Item<span class="ve-req">*</span></label>
              <div class="te-select-wrap" style="width:100%">
                <select class="ve-input" id="cmMapItem" style="appearance:none;-webkit-appearance:none;padding-right:28px">
                  <option value="">Choose an item</option>
                  ${itemOpts.map(o => `<option value="${esc(o.code)}" ${editMap && editMap.code === o.code ? 'selected' : ''}>${esc(o.code)} · ${esc(o.item)}</option>`).join('')}
                </select>${chevSvg}
              </div>
            </div>
            <div class="ve-field">
              <label class="ve-label" for="cmMapName">Mapping name<span class="ve-req">*</span></label>
              <input type="text" class="ve-input" id="cmMapName" value="${esc(editMap ? editMap.name : '')}" />
            </div>
            <div class="ve-field">
              <label class="ve-label" for="cmMapDesc">Description</label>
              <input type="text" class="ve-input" id="cmMapDesc" value="${esc(editMap && editMap.desc !== '—' ? editMap.desc : '')}" />
            </div>
            <label class="ve-label" style="font-size:10.5px;letter-spacing:.05em;text-transform:uppercase;color:#64748B">Heads (${state.commHeads.length})</label>
            <div class="ve-group-search-wrap" style="margin-bottom:8px">
              ${searchSvg}
              <input type="text" class="ve-group-search" id="cmHeadSearch" placeholder="Search heads" autocomplete="off" />
            </div>
            <div class="spec-heads-box" id="cmHeadsBox"></div>
          </div>
          <div class="ve-drawer-foot">
            <button type="button" class="ve-send-btn" id="cmMapSaveBtn">Save</button>
            <button type="button" class="ve-cancel-btn" id="cmMapCancelBtn">Cancel</button>
          </div>
        `;

        const drawHeads = () => {
          const box = drawerEl.querySelector('#cmHeadsBox');
          const vis = state.commHeads.filter(h => !hQuery || h.name.toLowerCase().includes(hQuery.toLowerCase()));
          box.innerHTML = vis.map(h => `
            <label class="spec-head-opt">
              <span class="spec-head-opt-left">
                <input type="checkbox" data-cm-h="${esc(h.name)}" ${picked.has(h.name) ? 'checked' : ''} />
                <span>${esc(h.name)}</span>
              </span>
              <span class="spec-head-opt-meta">${esc(h.type)}</span>
            </label>
          `).join('');
          box.querySelectorAll('[data-cm-h]').forEach(cb => {
            cb.onchange = () => cb.checked ? picked.add(cb.dataset.cmH) : picked.delete(cb.dataset.cmH);
          });
        };
        drawHeads();

        drawerEl.querySelector('#cmHeadSearch').oninput = e => { hQuery = e.target.value; drawHeads(); };
        drawerEl.querySelector('#cmMapCloseX').onclick = closeD;
        drawerEl.querySelector('#cmMapCancelBtn').onclick = closeD;
        drawerEl.querySelector('#cmMapSaveBtn').onclick = () => {
          const code = drawerEl.querySelector('#cmMapItem').value;
          const name = drawerEl.querySelector('#cmMapName').value.trim();
          if (!code || !name) {
            showToast('Please select an Item and enter a Mapping name.', 'warn');
            return;
          }
          const foundItem = itemOpts.find(x => x.code === code);
          const desc = drawerEl.querySelector('#cmMapDesc').value.trim() || '—';
          if (editMap) {
            editMap.code = code; editMap.item = foundItem ? foundItem.item : editMap.item;
            editMap.name = name; editMap.desc = desc; editMap.heads = [...picked];
          } else {
            state.commMappings.push({
              code, item: foundItem ? foundItem.item : code, name,
              mapId: `CS-${String(state.commMappings.length + 1).padStart(2, '0')}`,
              desc, heads: [...picked], rfqs: 0, active: true
            });
          }
          closeD();
          showToast(editMap ? `Updated mapping ${name}` : `Created mapping ${name}`);
          renderCommSpecs();
        };
      };

      const renderCommSpecs = () => {
        const curTab = state.specCommTab || 'heads';
        el.innerHTML = `
          <div class="te-page-shell">
            <div class="ve-header-row">
              <div>
                <h1 class="te-title">Commercial specification</h1>
                <p class="te-subtitle">${curTab === 'heads'
                  ? 'Configure commercial evaluation heads, vendor inputs, comparison flags, and currency conversion.'
                  : 'Map commercial evaluation templates to material items for automated RFQ loading.'}</p>
              </div>
              <div class="spec-head-btns">
                ${curTab === 'heads' ? `
                  <button type="button" class="spec-btn-outline" id="csTplBtn">Excel template</button>
                  <button type="button" class="spec-btn-outline" id="csBulkBtn">Bulk upload</button>
                  <button type="button" class="ve-new-btn" id="csAddBtn">+ Add</button>
                ` : `
                  <button type="button" class="ve-new-btn" id="csNewMapBtn">+ New mapping</button>
                `}
              </div>
            </div>

            <div class="te-tabs-bar">
              <div class="te-tabs-left" role="tablist">
                <button type="button" class="te-tab-pill ${curTab === 'heads' ? 'active' : ''}" data-cs-tab="heads">
                  Heads <span class="te-tab-count">${state.commHeads.length}</span>
                </button>
                <button type="button" class="te-tab-pill ${curTab === 'mapping' ? 'active' : ''}" data-cs-tab="mapping">
                  Mapping <span class="te-tab-count">${state.commMappings.length}</span>
                </button>
              </div>
            </div>

            <div class="te-card">
              ${curTab === 'heads' ? `
                <div class="te-table-wrap">
                  <table class="spec-table">
                    <thead>
                      <tr>
                        <th style="width:40px">SL</th>
                        <th>Spec. Head</th>
                        <th>Spec. Head (Vendor)</th>
                        <th>Vendor Input?</th>
                        <th>In Comm. Comparison?</th>
                        <th>Convert to BDT?</th>
                        <th>Input Type</th>
                        <th>Active</th>
                        <th style="width:42px"></th>
                      </tr>
                    </thead>
                    <tbody>
                      ${state.commHeads.map((h, i) => `
                        <tr>
                          <td style="color:#64748B">${i + 1}</td>
                          <td>
                            <div class="spec-link" data-edit-ch="${esc(h.code)}">${esc(h.name)}</div>
                            <div class="spec-code-sub">${esc(h.code)}</div>
                          </td>
                          <td>${esc(h.vendorName)}</td>
                          <td>${ynPill(h.vReq)}</td>
                          <td>${ynPill(h.inComp)}</td>
                          <td>${ynPill(h.toBdt)}</td>
                          <td>${esc(h.type)}</td>
                          <td><label class="switch"><input type="checkbox" data-toggle-ch="${esc(h.code)}" ${h.active ? 'checked' : ''} /><span class="slider"></span></label></td>
                          <td><button type="button" class="spec-icon-btn danger" data-del-ch="${esc(h.code)}" title="Delete">${trashSvg}</button></td>
                        </tr>
                      `).join('')}
                    </tbody>
                  </table>
                </div>
                <div class="te-footer">
                  <span class="te-foot-text">1–${state.commHeads.length} of ${state.commHeads.length}</span>
                  <div class="te-foot-right">
                    <div class="te-select-wrap"><select class="te-page-size" aria-label="Rows per page"><option selected>20</option><option>50</option></select>${chevSvg}</div>
                    <div class="te-pager"><button type="button" class="te-pg-btn">‹</button><button type="button" class="te-pg-btn active">1</button><button type="button" class="te-pg-btn">›</button></div>
                  </div>
                </div>
              ` : `
                <div class="te-table-wrap">
                  <table class="spec-table">
                    <thead>
                      <tr>
                        <th style="min-width:190px">Item</th>
                        <th style="min-width:170px">Mapping</th>
                        <th>Description</th>
                        <th>Heads</th>
                        <th style="text-align:center">RFQs</th>
                        <th>Active</th>
                        <th style="width:42px"></th>
                      </tr>
                    </thead>
                    <tbody>
                      ${state.commMappings.map(m => `
                        <tr>
                          <td>
                            <div style="font-weight:700;color:#0F172A;font-size:12px">${esc(m.code)}</div>
                            <div class="spec-code-sub" style="color:#64748B">${esc(m.item)}</div>
                          </td>
                          <td>
                            <div class="spec-link" data-edit-cm="${esc(m.mapId)}">${esc(m.name)}</div>
                            <div class="spec-code-sub">${esc(m.mapId)}</div>
                          </td>
                          <td style="color:#94A3B8">${esc(m.desc)}</td>
                          <td><div class="spec-chip-list">${m.heads.map(h => `<span class="spec-head-tag">${esc(h)}</span>`).join('')}</div></td>
                          <td style="text-align:center;font-weight:800;color:#0F172A">${m.rfqs}</td>
                          <td><label class="switch"><input type="checkbox" data-toggle-cm="${esc(m.mapId)}" ${m.active ? 'checked' : ''} /><span class="slider"></span></label></td>
                          <td><button type="button" class="spec-icon-btn" data-edit-cm="${esc(m.mapId)}" title="Edit">${editSvg}</button></td>
                        </tr>
                      `).join('')}
                    </tbody>
                  </table>
                </div>
                <div class="te-footer">
                  <span class="te-foot-text">1–${state.commMappings.length} of ${state.commMappings.length}</span>
                  <div class="te-foot-right">
                    <div class="te-select-wrap"><select class="te-page-size" aria-label="Rows per page"><option selected>20</option><option>50</option></select>${chevSvg}</div>
                    <div class="te-pager"><button type="button" class="te-pg-btn">‹</button><button type="button" class="te-pg-btn active">1</button><button type="button" class="te-pg-btn">›</button></div>
                  </div>
                </div>
              `}
            </div>
          </div>
        `;

        el.querySelectorAll('[data-cs-tab]').forEach(b => b.onclick = () => { state.specCommTab = b.dataset.csTab; renderCommSpecs(); });
        if (el.querySelector('#csTplBtn')) el.querySelector('#csTplBtn').onclick = () => showToast('Downloaded Commercial_Spec_Heads_Template.xlsx', 'info');
        if (el.querySelector('#csBulkBtn')) el.querySelector('#csBulkBtn').onclick = () => showToast('Bulk upload ready — select an Excel template.', 'info');
        if (el.querySelector('#csAddBtn')) el.querySelector('#csAddBtn').onclick = () => openCommHeadDrawer(null);
        if (el.querySelector('#csNewMapBtn')) el.querySelector('#csNewMapBtn').onclick = () => openCommMapDrawer(null);
        el.querySelectorAll('[data-edit-ch]').forEach(b => b.onclick = () => {
          const h = state.commHeads.find(x => x.code === b.dataset.editCh);
          if (h) openCommHeadDrawer(h);
        });
        el.querySelectorAll('[data-toggle-ch]').forEach(cb => cb.onchange = () => {
          const h = state.commHeads.find(x => x.code === cb.dataset.toggleCh);
          if (h) { h.active = cb.checked; showToast(`${h.name} ${h.active ? 'activated' : 'deactivated'}.`, 'info'); }
        });
        el.querySelectorAll('[data-del-ch]').forEach(btn => btn.onclick = () => {
          state.commHeads = state.commHeads.filter(x => x.code !== btn.dataset.delCh);
          showToast(`Deleted ${btn.dataset.delCh}`, 'warn');
          renderCommSpecs();
        });
        el.querySelectorAll('[data-edit-cm]').forEach(b => b.onclick = () => {
          const m = state.commMappings.find(x => x.mapId === b.dataset.editCm);
          if (m) openCommMapDrawer(m);
        });
        el.querySelectorAll('[data-toggle-cm]').forEach(cb => cb.onchange = () => {
          const m = state.commMappings.find(x => x.mapId === cb.dataset.toggleCm);
          if (m) { m.active = cb.checked; showToast(`${m.name} mapping ${m.active ? 'activated' : 'deactivated'}.`, 'info'); }
        });
      };

      renderCommSpecs();
      return;
    }

    if (!state.costHeads) {
      const names = [
        'Raw material', 'Processing', 'Packing', 'Freight to plant', 'Overhead and margin',
        'Material', 'Labour', 'Logistics', 'Overhead', 'Margin',
        'Equipment', 'Change parts', 'Installation', 'Training'
      ];
      state.costHeads = names.map((name, i) => ({
        code: `BH-${String(i + 1).padStart(3, '0')}`,
        name, vendorName: name, type: 'Price, BDT', unit: '—',
        exp: '—', min: '—', max: '—', expVis: 'No', active: true
      }));
    }
    if (!state.costMappings) {
      state.costMappings = [
        { code: '100231', item: 'Refined sugar, ICUMSA 45', name: 'Ingredient breakdown', mapId: 'CB-01', desc: '—', heads: ['Raw material', 'Processing', 'Packing', 'Freight to plant', 'Overhead and margin'], rfqs: 1, active: true },
        { code: '300015', item: 'PET blow moulder, 6-cavity', name: 'Equipment breakdown', mapId: 'CB-02', desc: '—', heads: ['Equipment', 'Change parts', 'Installation', 'Training', 'Margin'], rfqs: 0, active: true },
        { code: '400210', item: 'Pest control service, annual', name: 'Service and indirect breakdown', mapId: 'CB-03', desc: '—', heads: ['Material', 'Labour', 'Logistics', 'Overhead', 'Margin'], rfqs: 1, active: true }
      ];
    }

    const openCostHeadDrawer = editHead => {
      const backdrop = document.getElementById('approvalDrawerBackdrop');
      const drawerEl = document.getElementById('approvalDrawer');
      if (!backdrop || !drawerEl) return;
      const origClass = drawerEl.className;
      const origHtml = drawerEl.innerHTML;
      drawerEl.className = 've-drawer';

      const closeD = () => {
        backdrop.classList.add('hidden');
        backdrop.setAttribute('aria-hidden', 'true');
        drawerEl.className = origClass;
        drawerEl.innerHTML = origHtml;
        document.removeEventListener('keydown', onEsc);
      };
      const onEsc = e => { if (e.key === 'Escape') closeD(); };
      document.addEventListener('keydown', onEsc);
      backdrop.onclick = e => { if (e.target === backdrop) closeD(); };
      backdrop.classList.remove('hidden');
      backdrop.setAttribute('aria-hidden', 'false');

      const f = editHead ? { ...editHead } : { name: '', vendorName: '', type: 'Price, BDT', unit: '', exp: '', min: '', max: '', expVis: 'No' };

      drawerEl.innerHTML = `
        <div class="ve-drawer-head">
          <div><h2 class="ve-drawer-title">${editHead ? 'Edit cost breakdown head' : 'New cost breakdown head'}</h2></div>
          <button type="button" class="ve-drawer-close" id="bhCloseX" aria-label="Close">✕</button>
        </div>
        <div class="ve-drawer-body">
          <div class="ve-field">
            <label class="ve-label" for="bhName">Cost breakdown head<span class="ve-req">*</span></label>
            <input type="text" class="ve-input" id="bhName" value="${esc(f.name)}" />
          </div>
          <div class="ve-field">
            <label class="ve-label" for="bhVendor">Head displayed to vendor<span class="ve-req">*</span></label>
            <input type="text" class="ve-input" id="bhVendor" value="${esc(f.vendorName)}" />
          </div>
          <div class="spec-form-2col ve-field">
            <div>
              <label class="ve-label" for="bhType">Input type</label>
              <div class="te-select-wrap" style="width:100%">
                <select class="ve-input" id="bhType" style="appearance:none;-webkit-appearance:none;padding-right:28px">
                  <option ${f.type === 'Price, BDT' ? 'selected' : ''}>Price, BDT</option>
                  <option ${f.type === 'Price, USD' ? 'selected' : ''}>Price, USD</option>
                  <option ${f.type === '%' ? 'selected' : ''}>%</option>
                  <option ${f.type === 'Number' ? 'selected' : ''}>Number</option>
                </select>${chevSvg}
              </div>
            </div>
            <div>
              <label class="ve-label" for="bhUnit">Input unit</label>
              <input type="text" class="ve-input" id="bhUnit" value="${esc(f.unit === '—' ? '' : f.unit)}" />
            </div>
          </div>
          <div class="spec-form-2col ve-field">
            <div>
              <label class="ve-label" for="bhExp">Expected value</label>
              <input type="text" class="ve-input" id="bhExp" value="${esc(f.exp === '—' ? '' : f.exp)}" />
            </div>
            <div>
              <label class="ve-label" for="bhMin">Expected minimum</label>
              <input type="text" class="ve-input" id="bhMin" value="${esc(f.min === '—' ? '' : f.min)}" />
            </div>
          </div>
          <div class="spec-form-2col ve-field">
            <div>
              <label class="ve-label" for="bhMax">Expected maximum</label>
              <input type="text" class="ve-input" id="bhMax" value="${esc(f.max === '—' ? '' : f.max)}" />
            </div>
          </div>
          <div class="ve-field">
            <label class="ve-label" for="bhExpVis">Expected value displayed to vendor?</label>
            <div class="te-select-wrap" style="width:100%">
              <select class="ve-input" id="bhExpVis" style="appearance:none;-webkit-appearance:none;padding-right:28px">
                <option ${f.expVis === 'No' ? 'selected' : ''}>No</option>
                <option ${f.expVis === 'Yes' ? 'selected' : ''}>Yes</option>
              </select>${chevSvg}
            </div>
          </div>
        </div>
        <div class="ve-drawer-foot">
          <button type="button" class="ve-send-btn" id="bhSaveBtn">Save</button>
          <button type="button" class="ve-cancel-btn" id="bhCancelBtn">Cancel</button>
        </div>
      `;

      drawerEl.querySelector('#bhName').focus();
      drawerEl.querySelector('#bhCloseX').onclick = closeD;
      drawerEl.querySelector('#bhCancelBtn').onclick = closeD;
      drawerEl.querySelector('#bhSaveBtn').onclick = () => {
        const name = drawerEl.querySelector('#bhName').value.trim();
        const vendorName = drawerEl.querySelector('#bhVendor').value.trim() || name;
        if (!name) {
          drawerEl.querySelector('#bhName').classList.add('error');
          showToast('Cost breakdown head name is required.', 'warn');
          return;
        }
        const rec = {
          code: editHead ? editHead.code : `BH-${String(state.costHeads.length + 1).padStart(3, '0')}`,
          name, vendorName,
          type: drawerEl.querySelector('#bhType').value,
          unit: drawerEl.querySelector('#bhUnit').value.trim() || '—',
          exp: drawerEl.querySelector('#bhExp').value.trim() || '—',
          min: drawerEl.querySelector('#bhMin').value.trim() || '—',
          max: drawerEl.querySelector('#bhMax').value.trim() || '—',
          expVis: drawerEl.querySelector('#bhExpVis').value,
          active: editHead ? editHead.active : true
        };
        if (editHead) Object.assign(editHead, rec);
        else state.costHeads.push(rec);
        closeD();
        showToast(editHead ? `Updated ${name}` : `Added ${rec.code} · ${name}`);
        renderCostSpecs();
      };
    };

    const openCostMapDrawer = editMap => {
      const backdrop = document.getElementById('approvalDrawerBackdrop');
      const drawerEl = document.getElementById('approvalDrawer');
      if (!backdrop || !drawerEl) return;
      const origClass = drawerEl.className;
      const origHtml = drawerEl.innerHTML;
      drawerEl.className = 've-drawer';

      const closeD = () => {
        backdrop.classList.add('hidden');
        backdrop.setAttribute('aria-hidden', 'true');
        drawerEl.className = origClass;
        drawerEl.innerHTML = origHtml;
        document.removeEventListener('keydown', onEsc);
      };
      const onEsc = e => { if (e.key === 'Escape') closeD(); };
      document.addEventListener('keydown', onEsc);
      backdrop.onclick = e => { if (e.target === backdrop) closeD(); };
      backdrop.classList.remove('hidden');
      backdrop.setAttribute('aria-hidden', 'false');

      let hQuery = '';
      const picked = new Set(editMap ? editMap.heads : []);
      const itemOpts = [
        { code: '100231', item: 'Refined sugar, ICUMSA 45' },
        { code: '300015', item: 'PET blow moulder, 6-cavity' },
        { code: '400210', item: 'Pest control service, annual' },
        { code: '100245', item: 'Full cream milk powder 26%' },
        { code: '100402', item: 'Palm olein, RBD' }
      ];

      drawerEl.innerHTML = `
        <div class="ve-drawer-head">
          <div><h2 class="ve-drawer-title">${editMap ? 'Edit cost breakdown mapping' : 'New cost breakdown mapping'}</h2></div>
          <button type="button" class="ve-drawer-close" id="cbMapCloseX" aria-label="Close">✕</button>
        </div>
        <div class="ve-drawer-body">
          <div class="ve-field">
            <label class="ve-label" for="cbMapItem">Item<span class="ve-req">*</span></label>
            <div class="te-select-wrap" style="width:100%">
              <select class="ve-input" id="cbMapItem" style="appearance:none;-webkit-appearance:none;padding-right:28px">
                <option value="">Choose an item</option>
                ${itemOpts.map(o => `<option value="${esc(o.code)}" ${editMap && editMap.code === o.code ? 'selected' : ''}>${esc(o.code)} · ${esc(o.item)}</option>`).join('')}
              </select>${chevSvg}
            </div>
          </div>
          <div class="ve-field">
            <label class="ve-label" for="cbMapName">Mapping name<span class="ve-req">*</span></label>
            <input type="text" class="ve-input" id="cbMapName" value="${esc(editMap ? editMap.name : '')}" />
          </div>
          <div class="ve-field">
            <label class="ve-label" for="cbMapDesc">Description</label>
            <input type="text" class="ve-input" id="cbMapDesc" value="${esc(editMap && editMap.desc !== '—' ? editMap.desc : '')}" />
          </div>
          <label class="ve-label" style="font-size:10.5px;letter-spacing:.05em;text-transform:uppercase;color:#64748B">Heads (${state.costHeads.length})</label>
          <div class="ve-group-search-wrap" style="margin-bottom:8px">
            ${searchSvg}
            <input type="text" class="ve-group-search" id="cbHeadSearch" placeholder="Search heads" autocomplete="off" />
          </div>
          <div class="spec-heads-box" id="cbHeadsBox"></div>
        </div>
        <div class="ve-drawer-foot">
          <button type="button" class="ve-send-btn" id="cbMapSaveBtn">Save</button>
          <button type="button" class="ve-cancel-btn" id="cbMapCancelBtn">Cancel</button>
        </div>
      `;

      const drawHeads = () => {
        const box = drawerEl.querySelector('#cbHeadsBox');
        const vis = state.costHeads.filter(h => !hQuery || h.name.toLowerCase().includes(hQuery.toLowerCase()));
        box.innerHTML = vis.map(h => `
          <label class="spec-head-opt">
            <span class="spec-head-opt-left">
              <input type="checkbox" data-cb-h="${esc(h.name)}" ${picked.has(h.name) ? 'checked' : ''} />
              <span>${esc(h.name)}</span>
            </span>
            <span class="spec-head-opt-meta">${esc(h.type)}</span>
          </label>
        `).join('');
        box.querySelectorAll('[data-cb-h]').forEach(cb => {
          cb.onchange = () => cb.checked ? picked.add(cb.dataset.cbH) : picked.delete(cb.dataset.cbH);
        });
      };
      drawHeads();

      drawerEl.querySelector('#cbHeadSearch').oninput = e => { hQuery = e.target.value; drawHeads(); };
      drawerEl.querySelector('#cbMapCloseX').onclick = closeD;
      drawerEl.querySelector('#cbMapCancelBtn').onclick = closeD;
      drawerEl.querySelector('#cbMapSaveBtn').onclick = () => {
        const code = drawerEl.querySelector('#cbMapItem').value;
        const name = drawerEl.querySelector('#cbMapName').value.trim();
        if (!code || !name) {
          showToast('Please select an Item and enter a Mapping name.', 'warn');
          return;
        }
        const foundItem = itemOpts.find(x => x.code === code);
        const desc = drawerEl.querySelector('#cbMapDesc').value.trim() || '—';
        if (editMap) {
          editMap.code = code; editMap.item = foundItem ? foundItem.item : editMap.item;
          editMap.name = name; editMap.desc = desc; editMap.heads = [...picked];
        } else {
          state.costMappings.push({
            code, item: foundItem ? foundItem.item : code, name,
            mapId: `CB-${String(state.costMappings.length + 1).padStart(2, '0')}`,
            desc, heads: [...picked], rfqs: 0, active: true
          });
        }
        closeD();
        showToast(editMap ? `Updated mapping ${name}` : `Created mapping ${name}`);
        renderCostSpecs();
      };
    };

    const renderCostSpecs = () => {
      const curTab = state.specCostTab || 'heads';
      el.innerHTML = `
        <div class="te-page-shell">
          <div class="ve-header-row">
            <div>
              <h1 class="te-title">Cost breakdown</h1>
              <p class="te-subtitle">${curTab === 'heads'
                ? 'Manage standardized cost breakdown heads, input types, expected ranges, and vendor visibility.'
                : 'Map cost breakdown templates to material items for automated RFQ loading.'}</p>
            </div>
            <div class="spec-head-btns">
              ${curTab === 'heads' ? `
                <button type="button" class="spec-btn-outline" id="cbTplBtn">Excel template</button>
                <button type="button" class="spec-btn-outline" id="cbBulkBtn">Bulk upload</button>
                <button type="button" class="ve-new-btn" id="cbAddBtn">+ Add</button>
              ` : `
                <button type="button" class="ve-new-btn" id="cbNewMapBtn">+ New mapping</button>
              `}
            </div>
          </div>

          <div class="te-tabs-bar">
            <div class="te-tabs-left" role="tablist">
              <button type="button" class="te-tab-pill ${curTab === 'heads' ? 'active' : ''}" data-cb-tab="heads">
                Heads <span class="te-tab-count">${state.costHeads.length}</span>
              </button>
              <button type="button" class="te-tab-pill ${curTab === 'mapping' ? 'active' : ''}" data-cb-tab="mapping">
                Mapping <span class="te-tab-count">${state.costMappings.length}</span>
              </button>
            </div>
          </div>

          <div class="te-card">
            ${curTab === 'heads' ? `
              <div class="te-table-wrap">
                <table class="spec-table">
                  <thead>
                    <tr>
                      <th style="width:40px">SL</th>
                      <th>Breakdown Head</th>
                      <th>Breakdown Head (Vendor)</th>
                      <th>Input Type</th>
                      <th>Unit</th>
                      <th>Exp. Val.</th>
                      <th>Exp. Min</th>
                      <th>Exp. Max</th>
                      <th>Exp. Val. Visible?</th>
                      <th>Active</th>
                      <th style="width:42px"></th>
                    </tr>
                  </thead>
                  <tbody>
                    ${state.costHeads.map((h, i) => `
                      <tr>
                        <td style="color:#64748B">${i + 1}</td>
                        <td>
                          <div class="spec-link" data-edit-bh="${esc(h.code)}">${esc(h.name)}</div>
                          <div class="spec-code-sub">${esc(h.code)}</div>
                        </td>
                        <td>${esc(h.vendorName)}</td>
                        <td>${esc(h.type)}</td>
                        <td style="color:#94A3B8">${esc(h.unit)}</td>
                        <td style="color:#94A3B8">${esc(h.exp)}</td>
                        <td style="color:#94A3B8">${esc(h.min)}</td>
                        <td style="color:#94A3B8">${esc(h.max)}</td>
                        <td>${h.expVis === 'Yes' ? `<span class="spec-yes-pill">Yes</span>` : `<span class="spec-no-pill">No</span>`}</td>
                        <td><label class="switch"><input type="checkbox" data-toggle-bh="${esc(h.code)}" ${h.active ? 'checked' : ''} /><span class="slider"></span></label></td>
                        <td><button type="button" class="spec-icon-btn danger" data-del-bh="${esc(h.code)}" title="Delete">${trashSvg}</button></td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
              <div class="te-footer">
                <span class="te-foot-text">1–${state.costHeads.length} of ${state.costHeads.length}</span>
                <div class="te-foot-right">
                  <div class="te-select-wrap"><select class="te-page-size" aria-label="Rows per page"><option selected>20</option><option>50</option></select>${chevSvg}</div>
                  <div class="te-pager"><button type="button" class="te-pg-btn">‹</button><button type="button" class="te-pg-btn active">1</button><button type="button" class="te-pg-btn">›</button></div>
                </div>
              </div>
            ` : `
              <div class="te-table-wrap">
                <table class="spec-table">
                  <thead>
                    <tr>
                      <th style="min-width:190px">Item</th>
                      <th style="min-width:190px">Mapping</th>
                      <th>Description</th>
                      <th>Heads</th>
                      <th style="text-align:center">RFQs</th>
                      <th>Active</th>
                      <th style="width:42px"></th>
                    </tr>
                  </thead>
                  <tbody>
                    ${state.costMappings.map(m => `
                      <tr>
                        <td>
                          <div style="font-weight:700;color:#0F172A;font-size:12px">${esc(m.code)}</div>
                          <div class="spec-code-sub" style="color:#64748B">${esc(m.item)}</div>
                        </td>
                        <td>
                          <div class="spec-link" data-edit-cb="${esc(m.mapId)}">${esc(m.name)}</div>
                          <div class="spec-code-sub">${esc(m.mapId)}</div>
                        </td>
                        <td style="color:#94A3B8">${esc(m.desc)}</td>
                        <td><div class="spec-chip-list">${m.heads.map(h => `<span class="spec-head-tag">${esc(h)}</span>`).join('')}</div></td>
                        <td style="text-align:center;font-weight:800;color:#0F172A">${m.rfqs}</td>
                        <td><label class="switch"><input type="checkbox" data-toggle-cb="${esc(m.mapId)}" ${m.active ? 'checked' : ''} /><span class="slider"></span></label></td>
                        <td><button type="button" class="spec-icon-btn" data-edit-cb="${esc(m.mapId)}" title="Edit">${editSvg}</button></td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
              <div class="te-footer">
                <span class="te-foot-text">1–${state.costMappings.length} of ${state.costMappings.length}</span>
                <div class="te-foot-right">
                  <div class="te-select-wrap"><select class="te-page-size" aria-label="Rows per page"><option selected>20</option><option>50</option></select>${chevSvg}</div>
                  <div class="te-pager"><button type="button" class="te-pg-btn">‹</button><button type="button" class="te-pg-btn active">1</button><button type="button" class="te-pg-btn">›</button></div>
                </div>
              </div>
            `}
          </div>
        </div>
      `;

      el.querySelectorAll('[data-cb-tab]').forEach(b => b.onclick = () => { state.specCostTab = b.dataset.cbTab; renderCostSpecs(); });
      if (el.querySelector('#cbTplBtn')) el.querySelector('#cbTplBtn').onclick = () => showToast('Downloaded Cost_Breakdown_Heads_Template.xlsx', 'info');
      if (el.querySelector('#cbBulkBtn')) el.querySelector('#cbBulkBtn').onclick = () => showToast('Bulk upload ready — select an Excel template.', 'info');
      if (el.querySelector('#cbAddBtn')) el.querySelector('#cbAddBtn').onclick = () => openCostHeadDrawer(null);
      if (el.querySelector('#cbNewMapBtn')) el.querySelector('#cbNewMapBtn').onclick = () => openCostMapDrawer(null);
      el.querySelectorAll('[data-edit-bh]').forEach(b => b.onclick = () => {
        const h = state.costHeads.find(x => x.code === b.dataset.editBh);
        if (h) openCostHeadDrawer(h);
      });
      el.querySelectorAll('[data-toggle-bh]').forEach(cb => cb.onchange = () => {
        const h = state.costHeads.find(x => x.code === cb.dataset.toggleBh);
        if (h) { h.active = cb.checked; showToast(`${h.name} ${h.active ? 'activated' : 'deactivated'}.`, 'info'); }
      });
      el.querySelectorAll('[data-del-bh]').forEach(btn => btn.onclick = () => {
        state.costHeads = state.costHeads.filter(x => x.code !== btn.dataset.delBh);
        showToast(`Deleted ${btn.dataset.delBh}`, 'warn');
        renderCostSpecs();
      });
      el.querySelectorAll('[data-edit-cb]').forEach(b => b.onclick = () => {
        const m = state.costMappings.find(x => x.mapId === b.dataset.editCb);
        if (m) openCostMapDrawer(m);
      });
      el.querySelectorAll('[data-toggle-cb]').forEach(cb => cb.onchange = () => {
        const m = state.costMappings.find(x => x.mapId === cb.dataset.toggleCb);
        if (m) { m.active = cb.checked; showToast(`${m.name} mapping ${m.active ? 'activated' : 'deactivated'}.`, 'info'); }
      });
    };

    renderCostSpecs();
  }

  function renderSetupErp(ctx) {
    const { state, el, showToast } = ctx;
    const chevSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>`;
    const syncSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 1-15.4 6.4M3 12a9 9 0 0 1 15.4-6.4"/><path d="M18 2v4h-4M6 22v-4h4"/></svg>`;

    const syncRunsData = [
      { stream: 'Requisitions', lastRun: state.lastErpRunTime || 'Today, 3:32 PM', records: '46', result: 'Partly', note: '2 skipped: category not set' },
      { stream: 'Items', lastRun: state.lastErpRunTime || 'Today, 3:32 PM', records: '1,284', result: 'OK', note: '' },
      { stream: 'Plants', lastRun: state.lastErpRunTime || 'Today, 3:32 PM', records: '3', result: 'OK', note: '' },
      { stream: 'Purchase groups', lastRun: state.lastErpRunTime || 'Today, 3:32 PM', records: '3', result: 'OK', note: '' },
      { stream: 'Currencies', lastRun: state.lastErpRunTime || 'Today, 3:32 PM', records: '4', result: 'OK', note: '' },
      { stream: 'Vendors', lastRun: state.lastErpRunTime || 'Today, 3:32 PM', records: '13', result: 'OK', note: '' },
      { stream: 'PO status', lastRun: state.lastErpRunTime || 'Today, 3:32 PM', records: '9', result: 'OK', note: '' }
    ];

    const itemsData = [
      { code: '100231', item: 'Refined sugar, ICUMSA 45', group: 'Sweeteners', cat: 'Raw Material', uom: 'KG', price: '128' },
      { code: '100245', item: 'Full cream milk powder 26%', group: 'Dairy', cat: 'Raw Material', uom: 'KG', price: '520' },
      { code: '100312', item: 'Wheat flour, biscuit grade', group: 'Flour and grains', cat: 'Raw Material', uom: 'KG', price: '58' },
      { code: '100318', item: 'Cocoa powder, alkalised', group: 'Cocoa', cat: 'Raw Material', uom: 'KG', price: '690' },
      { code: '100402', item: 'Palm olein, RBD', group: 'Oils and fats', cat: 'Raw Material', uom: 'L', price: '176' },
      { code: '100411', item: 'Orange juice concentrate 65 Bx', group: 'Fruit concentrates', cat: 'Raw Material', uom: 'KG', price: '310' },
      { code: '100503', item: 'Food-grade CO2', group: 'Gases', cat: 'Raw Material', uom: 'KG', price: '22' },
      { code: '100517', item: 'Natural vanilla flavour', group: 'Flavours', cat: 'Raw Material', uom: 'KG', price: '2,400' },
      { code: '400105', item: 'Food-grade lubricant, H1, VG 68', group: 'Lubricants', cat: 'SnIM', uom: 'L', price: '1,450' },
      { code: '400118', item: 'CIP caustic soda 50%', group: 'Cleaning chemicals', cat: 'SnIM', uom: 'KG', price: '95' },
      { code: '400126', item: 'Lab media and reagent kit', group: 'Lab consumables', cat: 'SnIM', uom: 'EA', price: '18,500' },
      { code: '400210', item: 'Pest control service, annual', group: 'Facility services', cat: 'SnIM', uom: 'JOB', price: '12,00,000' },
      { code: '400222', item: 'Boiler maintenance service', group: 'Maintenance services', cat: 'SnIM', uom: 'JOB', price: '6,50,000' },
      { code: '400305', item: 'Safety shoes and helmet kit', group: 'PPE', cat: 'SnIM', uom: 'PC', price: '1,450' },
      { code: '300015', item: 'PET blow moulder, 6-cavity', group: 'Machinery', cat: 'Capex', uom: 'EA', price: '48,50,000' },
      { code: '300022', item: 'Aseptic carton filler', group: 'Machinery', cat: 'Capex', uom: 'EA', price: '2,95,00,000' },
      { code: '300031', item: 'Cold storage room, 200 m³', group: 'Buildings and utilities', cat: 'Capex', uom: 'EA', price: '1,85,00,000' }
    ];

    const plantsData = [
      { code: 'P100', name: 'Dhaka beverage plant' },
      { code: 'P200', name: 'Chattogram food plant' },
      { code: 'P300', name: 'Central warehouse, Gazipur' }
    ];

    const pgData = [
      { code: 'RM', name: 'Raw Material' },
      { code: 'SNIM', name: 'Service and indirect material' },
      { code: 'CAPEX', name: 'Capex' }
    ];

    const currData = [
      { code: 'BDT', name: 'Bangladeshi taka', rate: '1.00' },
      { code: 'USD', name: 'US dollar', rate: '121.40' },
      { code: 'EUR', name: 'Euro', rate: '131.85' },
      { code: 'AUD', name: 'Australian dollar', rate: '79.60' }
    ];

    const skippedData = [
      { prNo: '10004575', prItem: '10', item: '100620', desc: 'Stevia extract', reason: 'Category and subcategory not set', at: '10 Dec 2026, 8:30 AM' },
      { prNo: '10004576', prItem: '10', item: '400340', desc: 'Disposable ear plugs', reason: 'Category and subcategory not set', at: '10 Dec 2026, 8:30 AM' }
    ];

    let itemQuery = '';

    const draw = () => {
      const tab = state.setupErpTab || 'sync';
      const visItems = itemsData.filter(i => !itemQuery || `${i.code} ${i.item} ${i.group} ${i.cat}`.toLowerCase().includes(itemQuery.toLowerCase()));
      const footText = tab === 'sync' ? `1–${syncRunsData.length} of ${syncRunsData.length}`
        : tab === 'items' ? (visItems.length ? `1–${visItems.length} of ${visItems.length}` : '0 of 0')
        : tab === 'plants' ? `1–${plantsData.length} of ${plantsData.length}`
        : tab === 'pg' ? `1–${pgData.length} of ${pgData.length}`
        : tab === 'curr' ? `1–${currData.length} of ${currData.length}`
        : `1–${skippedData.length} of ${skippedData.length}`;

      el.innerHTML = `
        <div class="te-page-shell">
          <div class="ve-header-row">
            <div>
              <h1 class="te-title">ERP master data</h1>
              <p class="te-subtitle">Core ERP · read-only</p>
            </div>
            <button type="button" class="po-sync-btn" id="runErpSyncNow">${syncSvg} Run sync now</button>
          </div>

          <div class="te-tabs-bar">
            <div class="te-tabs-left" role="tablist">
              <button type="button" class="te-tab-pill ${tab === 'sync' ? 'active' : ''}" data-etab="sync">Sync runs <span class="te-tab-count">${syncRunsData.length}</span></button>
              <button type="button" class="te-tab-pill ${tab === 'items' ? 'active' : ''}" data-etab="items">Items <span class="te-tab-count">${itemsData.length}</span></button>
              <button type="button" class="te-tab-pill ${tab === 'plants' ? 'active' : ''}" data-etab="plants">Plants <span class="te-tab-count">${plantsData.length}</span></button>
              <button type="button" class="te-tab-pill ${tab === 'pg' ? 'active' : ''}" data-etab="pg">Purchase groups <span class="te-tab-count">${pgData.length}</span></button>
              <button type="button" class="te-tab-pill ${tab === 'curr' ? 'active' : ''}" data-etab="curr">Currencies <span class="te-tab-count">${currData.length}</span></button>
              <button type="button" class="te-tab-pill ${tab === 'skip' ? 'active' : ''}" data-etab="skip">Skipped items <span class="te-tab-count red">${skippedData.length}</span></button>
            </div>
          </div>

          ${tab === 'items' ? `
            <div style="margin-bottom:12px">
              <input type="text" class="te-search" id="erpItemSearch" value="${esc(itemQuery)}" placeholder="Search code, name or group" autocomplete="off" style="width:240px;height:36px" />
            </div>
          ` : ''}

          <div class="te-card" style="${tab === 'sync' || tab === 'items' ? '' : 'flex:0 0 auto'}">
            <div class="te-table-wrap">
              ${tab === 'sync' ? `
                <table class="spec-table" style="min-width:740px">
                  <thead>
                    <tr>
                      <th style="width:36%">Stream from Core ERP</th>
                      <th style="width:22%">Last Run</th>
                      <th style="width:12%;text-align:right">Records</th>
                      <th>Result</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${syncRunsData.map(s => `
                      <tr>
                        <td style="font-weight:700;color:#0F172A;font-size:12.5px">${esc(s.stream)}</td>
                        <td style="color:#64748B">${esc(s.lastRun)}</td>
                        <td style="text-align:right;font-weight:800;color:#0F172A;font-variant-numeric:tabular-nums">${esc(s.records)}</td>
                        <td>
                          ${s.result === 'Partly'
                            ? `<span class="erp-partly-pill">Partly</span><span style="margin-left:10px;font-weight:700;color:#0F172A;font-size:12px">${esc(s.note)}</span>`
                            : `<span class="te-status-pill green" style="padding:3px 10px">OK</span>`}
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              ` : tab === 'items' ? `
                <table class="spec-table" style="min-width:860px">
                  <thead>
                    <tr>
                      <th style="width:110px">Code</th>
                      <th>Item</th>
                      <th>Group</th>
                      <th>Service Category</th>
                      <th style="width:90px">UOM</th>
                      <th style="text-align:right;width:140px">Last Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${visItems.length === 0
                      ? `<tr><td colspan="6" class="te-empty">No items match "${esc(itemQuery)}"</td></tr>`
                      : visItems.map(i => `
                        <tr>
                          <td style="font-weight:700;color:#0F172A;font-variant-numeric:tabular-nums">${esc(i.code)}</td>
                          <td style="color:#334155">${esc(i.item)}</td>
                          <td style="color:#475569">${esc(i.group)}</td>
                          <td style="color:#475569">${esc(i.cat)}</td>
                          <td style="color:#475569">${esc(i.uom)}</td>
                          <td style="text-align:right;font-weight:700;color:#0F172A;font-variant-numeric:tabular-nums">${esc(i.price)}</td>
                        </tr>
                      `).join('')}
                  </tbody>
                </table>
              ` : tab === 'plants' ? `
                <table class="spec-table" style="min-width:520px">
                  <thead>
                    <tr><th style="width:240px">Plant</th><th>Name</th></tr>
                  </thead>
                  <tbody>
                    ${plantsData.map(p => `
                      <tr>
                        <td style="font-weight:700;color:#0F172A">${esc(p.code)}</td>
                        <td style="color:#334155">${esc(p.name)}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              ` : tab === 'pg' ? `
                <table class="spec-table" style="min-width:520px">
                  <thead>
                    <tr><th style="width:260px">Purchase Group</th><th>Name</th></tr>
                  </thead>
                  <tbody>
                    ${pgData.map(p => `
                      <tr>
                        <td style="font-weight:700;color:#0F172A">${esc(p.code)}</td>
                        <td style="color:#334155">${esc(p.name)}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              ` : tab === 'curr' ? `
                <table class="spec-table" style="min-width:560px">
                  <thead>
                    <tr><th style="width:220px">Currency</th><th>Name</th><th style="text-align:right;width:180px">Rate to BDT</th></tr>
                  </thead>
                  <tbody>
                    ${currData.map(c => `
                      <tr>
                        <td style="font-weight:700;color:#0F172A">${esc(c.code)}</td>
                        <td style="color:#334155">${esc(c.name)}</td>
                        <td style="text-align:right;font-weight:800;color:#0F172A;font-variant-numeric:tabular-nums">${esc(c.rate)}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              ` : `
                <table class="spec-table" style="min-width:820px">
                  <thead>
                    <tr>
                      <th style="width:130px">PR No.</th>
                      <th style="width:90px">PR Item</th>
                      <th style="width:110px">Item</th>
                      <th>Description</th>
                      <th>Reason</th>
                      <th style="text-align:right;width:180px">Skipped At</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${skippedData.map(s => `
                      <tr>
                        <td style="font-weight:700;color:#0F172A;font-variant-numeric:tabular-nums">${esc(s.prNo)}</td>
                        <td style="color:#475569">${esc(s.prItem)}</td>
                        <td style="color:#475569;font-variant-numeric:tabular-nums">${esc(s.item)}</td>
                        <td style="color:#334155">${esc(s.desc)}</td>
                        <td style="color:#DC2626;font-weight:500">${esc(s.reason)}</td>
                        <td style="text-align:right;color:#64748B;white-space:nowrap">${esc(s.at)}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              `}
            </div>
            <div class="te-footer">
              <span class="te-foot-text">${footText}</span>
              <div class="te-foot-right">
                <div class="te-select-wrap"><select class="te-page-size" aria-label="Rows per page"><option selected>20</option><option>50</option></select>${chevSvg}</div>
                <div class="te-pager"><button type="button" class="te-pg-btn">‹</button><button type="button" class="te-pg-btn active">1</button><button type="button" class="te-pg-btn">›</button></div>
              </div>
            </div>
          </div>
        </div>
      `;

      el.querySelectorAll('[data-etab]').forEach(b => b.onclick = () => { state.setupErpTab = b.dataset.etab; draw(); });
      el.querySelector('#runErpSyncNow').onclick = () => {
        const now = ctx.getNow12Hour();
        state.lastErpRunTime = `Today, ${now}`;
        ctx.runSync();
        showToast(`Core ERP sync completed at ${now}.`);
        draw();
      };
      if (el.querySelector('#erpItemSearch')) {
        el.querySelector('#erpItemSearch').oninput = e => {
          itemQuery = e.target.value;
          const pos = e.target.selectionStart;
          draw();
          const n = el.querySelector('#erpItemSearch');
          if (n) { n.focus(); n.setSelectionRange(pos, pos); }
        };
      }
    };

    draw();
  }

  function renderSetupPage(ctx, kind) {
    const { state, el, navigate, showToast } = ctx;
    const svgCheck = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.4L6.6 11.5L12.5 4.8"/></svg>`;
    const navItems = [
      { key: 'checklist', route: 'setup-checklist', label: 'Checklist' },
      { key: 'templates', route: 'setup-templates', label: 'RFQ templates' },
      { key: 'approvals', route: 'setup-approvals', label: 'Approvals' },
      { key: 'rules', route: 'setup-rules', label: 'RFQ rules' },
      { key: 'enlistment', route: 'setup-enlistment', label: 'Enlistment checklist' },
      { key: 'notifications', route: 'setup-notifications', label: 'Notifications' }
    ];
    const titles = {
      checklist: ['Checklist', 'Workspace readiness checklist before launching live RFQs.'],
      templates: ['RFQ templates', 'Reusable sourcing blueprints for recurring contracts.'],
      approvals: ['Approvals', 'Configure enlistment approval levels and technical approver sets.'],
      rules: ['RFQ rules', 'Policy thresholds, minimum vendor counts, and auction timers.'],
      enlistment: ['Enlistment checklist', 'Mandatory KYC documents required during vendor onboarding.'],
      notifications: ['Notifications', 'Email & in-app templates including enlistment invitations.']
    };
    const [title, sub] = titles[kind] || ['Setup', 'Workspace configuration.'];

    const checklistItems = [
      { label: 'Workspace and ERP connection', route: 'setup-erp' },
      { label: 'Users and roles', route: 'settings' },
      { label: 'Purchase groups and buyers', route: 'setup-erp' },
      { label: 'RFQ templates', route: 'setup-templates' },
      { label: 'Specification heads and mappings', route: 'specs-tech' },
      { label: 'Approvals', route: 'setup-approvals' },
      { label: 'RFQ rules', route: 'setup-rules' },
      { label: 'Enlistment checklist', route: 'setup-enlistment' },
      { label: 'Notifications', route: 'setup-notifications' }
    ];

    const sideNavHtml = `
      <nav class="scl-sidenav" aria-label="Setup navigation">
        ${navItems.map(n => `
          <button type="button" class="scl-nav-btn ${kind === n.key ? 'active' : ''}" data-setup-nav="${n.route}">
            ${kind === 'checklist' && n.key === 'checklist' ? svgCheck : ''}
            <span>${esc(n.label)}</span>
          </button>
        `).join('')}
      </nav>
    `;

    if (kind === 'checklist') {
      el.innerHTML = `
        <div class="te-page-shell">
          <div class="te-header">
            <h1 class="te-title">${esc(title)}</h1>
            <p class="te-subtitle">${esc(sub)}</p>
          </div>
          <div class="scl-layout">
            ${sideNavHtml}
            <div class="scl-main">
              <div class="scl-prog-card">
                <div class="scl-prog-top">
                  <div class="scl-score">9 <span>/ 9</span></div>
                  <span class="scl-ready-pill">Ready</span>
                </div>
                <div class="scl-prog-track"><div class="scl-prog-fill" style="width:100%"></div></div>
              </div>
              ${checklistItems.map(it => `
                <div class="scl-row">
                  <div class="scl-row-left">
                    <span class="scl-check-box">${svgCheck}</span>
                    <span class="scl-row-title">${esc(it.label)}</span>
                  </div>
                  <button type="button" class="scl-review-btn" data-cl-go="${it.route}">Review</button>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;
      el.querySelectorAll('[data-setup-nav]').forEach(b => b.onclick = () => navigate(b.dataset.setupNav));
      el.querySelectorAll('[data-cl-go]').forEach(b => b.onclick = () => navigate(b.dataset.clGo));
      return;
    }

    if (kind === 'templates') {
      if (!state.rfqTemplates) {
        state.rfqTemplates = [
          { code: 'TP-01', name: 'Full evaluation', cats: 'Raw Material', tech: 'Mandatory', price: 'Mandatory', trend: 'Optional', cost: 'Optional', rfqs: 10, active: true },
          { code: 'TP-02', name: 'SNIM, standard', cats: 'SNIM', tech: 'Optional', price: 'Mandatory', trend: '—', cost: 'Optional', rfqs: 1, active: true },
          { code: 'TP-03', name: 'Commercial only', cats: 'Raw Material, SNIM, Capex', tech: '—', price: 'Mandatory', trend: '—', cost: '—', rfqs: 3, active: true },
          { code: 'TP-04', name: 'Capital equipment', cats: 'Capex', tech: 'Mandatory', price: 'Mandatory', trend: '—', cost: 'Mandatory', rfqs: 0, active: true }
        ];
      }
      const chevSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>`;
      const editSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`;
      const secPill = val => {
        if (val === 'Mandatory') return `<span class="stp-pill green">Mandatory</span>`;
        if (val === 'Optional') return `<span class="stp-pill slate">Optional</span>`;
        return `<span style="color:#94A3B8">—</span>`;
      };

      const openNewTplDrawer = editTpl => {
        const backdrop = document.getElementById('approvalDrawerBackdrop');
        const drawerEl = document.getElementById('approvalDrawer');
        if (!backdrop || !drawerEl) return;
        const origClass = drawerEl.className;
        const origHtml = drawerEl.innerHTML;
        drawerEl.className = 've-drawer wide';

        const closeD = () => {
          backdrop.classList.add('hidden');
          backdrop.setAttribute('aria-hidden', 'true');
          drawerEl.className = origClass;
          drawerEl.innerHTML = origHtml;
          document.removeEventListener('keydown', onEsc);
        };
        const onEsc = e => { if (e.key === 'Escape') closeD(); };
        document.addEventListener('keydown', onEsc);
        backdrop.onclick = e => { if (e.target === backdrop) closeD(); };
        backdrop.classList.remove('hidden');
        backdrop.setAttribute('aria-hidden', 'false');

        const f = editTpl ? {
          name: editTpl.name, cats: editTpl.cats, type: 'Material',
          tech: editTpl.tech === '—' ? 'Off' : editTpl.tech,
          trend: editTpl.trend === '—' ? 'Off' : editTpl.trend,
          cost: editTpl.cost === '—' ? 'Off' : editTpl.cost,
          minScore: '70', note: ''
        } : { name: '', cats: '', type: 'Material', tech: 'Optional', trend: 'Optional', cost: 'Optional', minScore: '70', note: '' };

        drawerEl.innerHTML = `
          <div class="ve-drawer-head">
            <div><h2 class="ve-drawer-title">${editTpl ? 'Edit template' : 'New template'}</h2></div>
            <button type="button" class="ve-drawer-close" id="ntCloseX" aria-label="Close">✕</button>
          </div>
          <div class="ve-drawer-body">
            <div class="spec-form-2col ve-field">
              <div>
                <label class="ve-label" for="ntName">Name</label>
                <input type="text" class="ve-input" id="ntName" value="${esc(f.name)}" placeholder="e.g. Packaging standard" />
              </div>
              <div>
                <label class="ve-label" for="ntPg">Procurement group</label>
                <div class="te-select-wrap" style="width:100%">
                  <select class="ve-input" id="ntPg" style="appearance:none;-webkit-appearance:none;padding-right:28px">
                    <option value="">Choose a procurement group</option>
                    <option ${f.cats.includes('Raw Material') ? 'selected' : ''}>Raw Material</option>
                    <option ${f.cats === 'SNIM' ? 'selected' : ''}>SNIM</option>
                    <option ${f.cats === 'Capex' ? 'selected' : ''}>Capex</option>
                    <option ${f.cats.includes(',') ? 'selected' : ''}>Raw Material, SNIM, Capex</option>
                  </select>${chevSvg}
                </div>
              </div>
            </div>
            <div class="ve-field" style="max-width:210px">
              <label class="ve-label" for="ntType">Type</label>
              <div class="te-select-wrap" style="width:100%">
                <select class="ve-input" id="ntType" style="appearance:none;-webkit-appearance:none;padding-right:28px">
                  <option>Material</option><option>Service</option><option>Capex</option>
                </select>${chevSvg}
              </div>
            </div>

            <div class="stp-sec-h">Sections</div>
            <p class="stp-sec-sub">Mandatory sections must be filled in every RFQ; optional ones may be left out. Price lines, the commercial specification, and terms are always on.</p>
            <div class="stp-radio-tbl">
              <div class="stp-rt-head"><span></span><span>Mandatory</span><span>Optional</span><span>Off</span></div>
              ${[['tech', 'Technical specification'], ['trend', 'Monthly trend'], ['cost', 'Cost sheet']].map(([key, label]) => `
                <div class="stp-rt-row">
                  <span class="stp-rt-label">${label}</span>
                  ${['Mandatory', 'Optional', 'Off'].map(opt => `<span class="stp-rt-cell"><input type="radio" name="nt_${key}" value="${opt}" ${f[key] === opt ? 'checked' : ''} /></span>`).join('')}
                </div>
              `).join('')}
            </div>

            <div class="stp-sec-h" style="margin-top:18px">Line limits</div>
            <p class="stp-sec-sub">The most lines an RFQ may carry. A limit is not used while its section is Off.</p>
            <div class="stp-3col">
              <div><label class="stp-mini-lbl">Technical lines by SCM</label><input type="number" class="ve-input" value="25" /></div>
              <div><label class="stp-mini-lbl">Technical lines by vendor</label><input type="number" class="ve-input" value="10" /></div>
              <div><label class="stp-mini-lbl">Commercial lines by SCM</label><input type="number" class="ve-input" value="20" /></div>
              <div><label class="stp-mini-lbl">Commercial lines by vendor</label><input type="number" class="ve-input" value="10" /></div>
              <div><label class="stp-mini-lbl">Cost sheet heads</label><input type="number" class="ve-input" value="12" /></div>
              <div><label class="stp-mini-lbl">Terms &amp; conditions clauses</label><input type="number" class="ve-input" value="15" /></div>
            </div>

            <div class="spec-form-2col" style="margin-top:18px">
              <div>
                <label class="ve-label" for="ntScore">Minimum technical score</label>
                <input type="number" class="ve-input" id="ntScore" value="${esc(f.minScore)}" />
                <div class="stp-field-hint">Out of 100. Vendors below won't pass technical stage.</div>
              </div>
              <div>
                <label class="ve-label" for="ntNote">Change note</label>
                <input type="text" class="ve-input" id="ntNote" value="${esc(f.note)}" placeholder="Optional note" />
                <div class="stp-field-hint">Optional, shown in the version history.</div>
              </div>
            </div>
          </div>
          <div class="ve-drawer-foot" style="justify-content:flex-end">
            <button type="button" class="ve-cancel-btn" id="ntCancelBtn">Cancel</button>
            <button type="button" class="ve-send-btn" id="ntSaveBtn">${editTpl ? 'Save changes' : 'Create template'}</button>
          </div>
        `;

        const nameInp = drawerEl.querySelector('#ntName');
        const saveBtn = drawerEl.querySelector('#ntSaveBtn');
        const syncReady = () => { saveBtn.style.opacity = nameInp.value.trim() ? '1' : '0.55'; };
        nameInp.oninput = syncReady;
        syncReady();
        nameInp.focus();

        drawerEl.querySelector('#ntCloseX').onclick = closeD;
        drawerEl.querySelector('#ntCancelBtn').onclick = closeD;
        saveBtn.onclick = () => {
          const name = nameInp.value.trim();
          if (!name) { nameInp.classList.add('error'); showToast('Enter a template name.', 'warn'); return; }
          const cats = drawerEl.querySelector('#ntPg').value || 'Raw Material';
          const getR = k => drawerEl.querySelector(`input[name="nt_${k}"]:checked`)?.value || 'Optional';
          const tech = getR('tech') === 'Off' ? '—' : getR('tech');
          const trend = getR('trend') === 'Off' ? '—' : getR('trend');
          const cost = getR('cost') === 'Off' ? '—' : getR('cost');
          if (editTpl) {
            Object.assign(editTpl, { name, cats, tech, trend, cost });
          } else {
            state.rfqTemplates.push({
              code: `TP-${String(state.rfqTemplates.length + 1).padStart(2, '0')}`,
              name, cats, tech, price: 'Mandatory', trend, cost, rfqs: 0, active: true
            });
          }
          closeD();
          showToast(editTpl ? `Updated ${name}` : `Created template ${name}`);
          renderSetupPage(ctx, 'templates');
        };
      };

      el.innerHTML = `
        <div class="te-page-shell">
          <div class="ve-header-row">
            <div>
              <h1 class="te-title">${esc(title)}</h1>
              <p class="te-subtitle">${esc(sub)}</p>
            </div>
            <button type="button" class="ve-new-btn" id="ntOpenBtn">+ New template</button>
          </div>
          <div class="scl-layout">
            ${sideNavHtml}
            <div class="scl-main">
              <div class="te-card">
                <div class="te-table-wrap">
                  <table class="spec-table" style="min-width:780px">
                    <thead>
                      <tr>
                        <th>Template</th>
                        <th>Categories</th>
                        <th>Technical</th>
                        <th>Price Lines</th>
                        <th>Monthly Trend</th>
                        <th>Cost Sheet</th>
                        <th style="text-align:center">RFQs</th>
                        <th>Active</th>
                        <th style="width:42px"></th>
                      </tr>
                    </thead>
                    <tbody>
                      ${state.rfqTemplates.map(tp => `
                        <tr>
                          <td>
                            <div class="spec-link" data-edit-tpl="${esc(tp.code)}">${esc(tp.name)}</div>
                            <div class="spec-code-sub">${esc(tp.code)}</div>
                          </td>
                          <td>${esc(tp.cats)}</td>
                          <td>${secPill(tp.tech)}</td>
                          <td>${secPill(tp.price)}</td>
                          <td>${secPill(tp.trend)}</td>
                          <td>${secPill(tp.cost)}</td>
                          <td style="text-align:center;font-weight:800;color:#0F172A">${tp.rfqs}</td>
                          <td><label class="switch"><input type="checkbox" data-tog-tpl="${esc(tp.code)}" ${tp.active ? 'checked' : ''} /><span class="slider"></span></label></td>
                          <td><button type="button" class="spec-icon-btn" data-edit-tpl="${esc(tp.code)}" title="Edit">${editSvg}</button></td>
                        </tr>
                      `).join('')}
                    </tbody>
                  </table>
                </div>
                <div class="te-footer">
                  <span class="te-foot-text">1–${state.rfqTemplates.length} of ${state.rfqTemplates.length}</span>
                  <div class="te-foot-right">
                    <div class="te-select-wrap"><select class="te-page-size" aria-label="Rows per page"><option selected>20</option><option>50</option></select>${chevSvg}</div>
                    <div class="te-pager"><button type="button" class="te-pg-btn">‹</button><button type="button" class="te-pg-btn active">1</button><button type="button" class="te-pg-btn">›</button></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;

      el.querySelectorAll('[data-setup-nav]').forEach(b => b.onclick = () => navigate(b.dataset.setupNav));
      el.querySelector('#ntOpenBtn').onclick = () => openNewTplDrawer(null);
      el.querySelectorAll('[data-edit-tpl]').forEach(b => b.onclick = () => {
        const tp = state.rfqTemplates.find(x => x.code === b.dataset.editTpl);
        if (tp) openNewTplDrawer(tp);
      });
      el.querySelectorAll('[data-tog-tpl]').forEach(cb => cb.onchange = () => {
        const tp = state.rfqTemplates.find(x => x.code === cb.dataset.togTpl);
        if (tp) { tp.active = cb.checked; showToast(`${tp.name} ${tp.active ? 'enabled' : 'disabled'}.`, 'info'); }
      });
      return;
    }

    if (kind === 'approvals') {
      if (!state.techApproverSets) {
        state.techApproverSets = [
          { id: 'tas-1', name: 'QA, then R&D', members: ['Sadia Karim', 'Mizanur Rahman'] },
          { id: 'tas-2', name: 'QA only', members: ['Sadia Karim'] }
        ];
      }
      const chevSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>`;
      const trashSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/></svg>`;
      const peopleOpts = [
        'Farhana Rahman · Buyer',
        'Sadia Karim · QA Lead',
        'Mizanur Rahman · Head of R&D',
        'Tanvir Ahmed · GM Supply Chain',
        'Rehana Akter · Head of Finance',
        'Shahriar Kabir · Director',
        'Nasreen Haque · MD'
      ];

      const openApproverSetDrawer = editSet => {
        const backdrop = document.getElementById('approvalDrawerBackdrop');
        const drawerEl = document.getElementById('approvalDrawer');
        if (!backdrop || !drawerEl) return;
        const origClass = drawerEl.className;
        const origHtml = drawerEl.innerHTML;
        drawerEl.className = 've-drawer';

        const closeD = () => {
          backdrop.classList.add('hidden');
          backdrop.setAttribute('aria-hidden', 'true');
          drawerEl.className = origClass;
          drawerEl.innerHTML = origHtml;
          document.removeEventListener('keydown', onEsc);
        };
        const onEsc = e => { if (e.key === 'Escape') closeD(); };
        document.addEventListener('keydown', onEsc);
        backdrop.onclick = e => { if (e.target === backdrop) closeD(); };
        backdrop.classList.remove('hidden');
        backdrop.setAttribute('aria-hidden', 'false');

        let setName = editSet ? editSet.name : '';
        let rows = editSet
          ? editSet.members.map(m => peopleOpts.find(p => p.startsWith(m)) || peopleOpts[0])
          : [peopleOpts[0]];

        const renderD = () => {
          drawerEl.innerHTML = `
            <div class="ve-drawer-head">
              <div><h2 class="ve-drawer-title">${editSet ? 'Edit technical approver set' : 'New technical approver set'}</h2></div>
              <button type="button" class="ve-drawer-close" id="tasCloseX" aria-label="Close">✕</button>
            </div>
            <div class="ve-drawer-body">
              <div class="ve-field">
                <label class="ve-label" for="tasName">Name<span class="ve-req">*</span></label>
                <input type="text" class="ve-input" id="tasName" value="${esc(setName)}" placeholder="e.g. QA + Plant Head" />
              </div>
              <label class="ve-label">Approvers, in order</label>
              <div class="stp-appr-list">
                ${rows.map((val, idx) => `
                  <div class="stp-appr-row">
                    <div class="te-select-wrap" style="flex:1">
                      <select class="ve-input" data-tas-sel="${idx}" style="appearance:none;-webkit-appearance:none;padding-right:28px">
                        ${peopleOpts.map(p => `<option value="${esc(p)}" ${val === p ? 'selected' : ''}>${esc(p)}</option>`).join('')}
                      </select>${chevSvg}
                    </div>
                    <button type="button" class="spec-icon-btn danger" data-tas-rm="${idx}" title="Remove" ${rows.length === 1 ? 'disabled style="opacity:.35"' : ''}>✕</button>
                  </div>
                `).join('')}
              </div>
              <button type="button" class="stp-add-appr-btn" id="tasAddBtn">+ Add approver</button>
              <div class="stp-inline-actions">
                <button type="button" class="ve-send-btn" id="tasSaveBtn">Save</button>
                <button type="button" class="ve-cancel-btn" id="tasCancelBtn">Cancel</button>
              </div>
            </div>
          `;

          drawerEl.querySelector('#tasName').oninput = e => { setName = e.target.value; };
          drawerEl.querySelector('#tasCloseX').onclick = closeD;
          drawerEl.querySelector('#tasCancelBtn').onclick = closeD;
          drawerEl.querySelectorAll('[data-tas-sel]').forEach(sel => {
            sel.onchange = e => { rows[Number(sel.dataset.tasSel)] = e.target.value; };
          });
          drawerEl.querySelectorAll('[data-tas-rm]').forEach(btn => {
            btn.onclick = () => {
              if (rows.length > 1) { rows.splice(Number(btn.dataset.tasRm), 1); renderD(); }
            };
          });
          drawerEl.querySelector('#tasAddBtn').onclick = () => {
            const next = peopleOpts.find(p => !rows.includes(p)) || peopleOpts[0];
            rows.push(next);
            renderD();
          };
          drawerEl.querySelector('#tasSaveBtn').onclick = () => {
            if (!setName.trim()) {
              drawerEl.querySelector('#tasName').classList.add('error');
              showToast('Approver set name is required.', 'warn');
              return;
            }
            const cleanNames = rows.map(r => r.split('·')[0].trim());
            if (editSet) { editSet.name = setName.trim(); editSet.members = cleanNames; }
            else state.techApproverSets.push({ id: `tas-${Date.now()}`, name: setName.trim(), members: cleanNames });
            closeD();
            showToast(editSet ? `Updated ${setName.trim()}` : `Added approver set ${setName.trim()}`);
            renderSetupPage(ctx, 'approvals');
          };
        };
        renderD();
      };

      el.innerHTML = `
        <div class="te-page-shell">
          <div class="te-header">
            <h1 class="te-title">${esc(title)}</h1>
            <p class="te-subtitle">${esc(sub)}</p>
          </div>
          <div class="scl-layout">
            ${sideNavHtml}
            <div class="stp-appr-grid">
              <div class="stp-panel">
                <div class="stp-panel-head">
                  <h2 class="stp-panel-title">Commercial approval matrix</h2>
                  <button type="button" class="stp-mini-btn" id="saNewMatrixBtn">+ New</button>
                </div>

                <div class="stp-matrix-block">
                  <div class="stp-mb-head">
                    <strong>Default, all purchase groups</strong>
                    <div class="stp-mb-right">
                      <span>from 10 Dec 2025</span>
                      <button type="button" class="stp-mini-btn" data-sa-edit="Default matrix">Edit</button>
                    </div>
                  </div>
                  <div class="stp-inner-tbl">
                    <div class="stp-it-head"><span>Up to</span><span>Stages, two approvals each</span></div>
                    <div class="stp-it-row"><strong>BDT 1,00,00,000</strong><span>Tanvir Ahmed + Rehana Akter</span></div>
                    <div class="stp-it-row"><strong>Any value</strong><span>Tanvir Ahmed + Rehana Akter → Shahriar Kabir + Nasreen Haque</span></div>
                    <div class="stp-it-foot">1–2 of 2</div>
                  </div>
                </div>

                <div class="stp-matrix-block" style="margin-bottom:0">
                  <div class="stp-mb-head">
                    <strong>CAPEX · Capex</strong>
                    <div class="stp-mb-right">
                      <span>from 11 Sep 2026</span>
                      <button type="button" class="stp-mini-btn" data-sa-edit="CAPEX matrix">Edit</button>
                      <button type="button" class="spec-icon-btn danger" data-sa-del="CAPEX" title="Delete">${trashSvg}</button>
                    </div>
                  </div>
                  <div class="stp-inner-tbl">
                    <div class="stp-it-head"><span>Up to</span><span>Stages, two approvals each</span></div>
                    <div class="stp-it-row"><strong>BDT 1,00,00,000</strong><span>Tanvir Ahmed + Shahriar Kabir</span></div>
                    <div class="stp-it-row"><strong>Any value</strong><span>Tanvir Ahmed + Shahriar Kabir → Rehana Akter + Nasreen Haque</span></div>
                    <div class="stp-it-foot">1–2 of 2</div>
                  </div>
                </div>
              </div>

              <div class="stp-right-stack">
                <div class="stp-panel">
                  <div class="stp-panel-head">
                    <h2 class="stp-panel-title">Technical approver sets</h2>
                    <button type="button" class="stp-mini-btn" id="saNewSetBtn">+ New</button>
                  </div>
                  <div class="stp-inner-tbl">
                    <div class="stp-it-head stp-3"><span>Set</span><span>In order</span><span></span></div>
                    ${state.techApproverSets.map(s => `
                      <div class="stp-it-row stp-3">
                        <strong>${esc(s.name)}</strong>
                        <span>${esc(s.members.join(' → '))}</span>
                        <button type="button" class="stp-mini-btn" data-tas-edit="${esc(s.id)}">Edit</button>
                      </div>
                    `).join('')}
                    <div class="stp-it-foot">1–${state.techApproverSets.length} of ${state.techApproverSets.length}</div>
                  </div>
                </div>

                <div class="stp-panel">
                  <div class="stp-panel-head" style="margin-bottom:10px">
                    <h2 class="stp-panel-title">Enlistment approval levels</h2>
                    <button type="button" class="stp-mini-btn" data-sa-edit="Enlistment levels">Edit</button>
                  </div>
                  <div class="stp-order-line"><strong>1. Tanvir Ahmed</strong> · GM Supply Chain</div>
                  <div class="stp-order-line"><strong>2. Rehana Akter</strong> · Head of Finance</div>
                </div>

                <div class="stp-panel">
                  <div class="stp-panel-head" style="margin-bottom:10px">
                    <h2 class="stp-panel-title">Invoice approvers</h2>
                    <button type="button" class="stp-mini-btn" data-sa-edit="Invoice approvers">Edit</button>
                  </div>
                  <div class="stp-order-line"><strong>1. Rehana Akter</strong> · Head of Finance</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;

      el.querySelectorAll('[data-setup-nav]').forEach(b => b.onclick = () => navigate(b.dataset.setupNav));
      el.querySelector('#saNewSetBtn').onclick = () => openApproverSetDrawer(null);
      el.querySelector('#saNewMatrixBtn').onclick = () => showToast('New commercial approval matrix dialog coming soon.', 'info');
      el.querySelectorAll('[data-tas-edit]').forEach(b => b.onclick = () => {
        const s = state.techApproverSets.find(x => x.id === b.dataset.tasEdit);
        if (s) openApproverSetDrawer(s);
      });
      el.querySelectorAll('[data-sa-edit]').forEach(b => b.onclick = () => showToast(`Editing ${b.dataset.saEdit}.`, 'info'));
      el.querySelectorAll('[data-sa-del]').forEach(b => b.onclick = () => showToast(`Cannot delete active ${b.dataset.saDel} rule while RFQs reference it.`, 'warn'));
      return;
    }

    if (kind === 'rules') {
      if (!state.rfqRules) {
        state.rfqRules = {
          threshold: '5000000',
          offersPerLine: '3',
          reminderDays: '2',
          terms: [
            '1. Prices are firm until the quote validity date, delivered to the named plant.',
            '2. Every lot carries a certificate of analysis, batch number and expiry date.',
            '3. Ingredients must be food grade and halal certified; lubricants and chemicals that may touch food must be food grade.',
            '4. Northwind may split the quantity between vendors.',
            '5. Payment within 45 days of goods receipt and a correct invoice.'
          ].join('\n')
        };
      }
      const chevSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>`;
      el.innerHTML = `
        <div class="te-page-shell">
          <div class="te-header">
            <h1 class="te-title">${esc(title)}</h1>
            <p class="te-subtitle">Set global bidding thresholds, reminder timelines, and default terms &amp; conditions.</p>
          </div>
          <div class="scl-layout">
            ${sideNavHtml}
            <div class="stp-panel" style="padding:22px 24px">
              <div class="rr-3col">
                <div>
                  <label class="ve-label" for="rrThresh">Bidding threshold<span class="ve-req">*</span></label>
                  <div class="rr-affix-wrap">
                    <span class="rr-prefix">BDT</span>
                    <input type="text" class="ve-input has-prefix" id="rrThresh" value="${esc(state.rfqRules.threshold)}" />
                  </div>
                </div>
                <div>
                  <label class="ve-label" for="rrOffers">Offers per line</label>
                  <div class="te-select-wrap" style="width:100%">
                    <select class="ve-input" id="rrOffers" style="appearance:none;-webkit-appearance:none;padding-right:28px;font-weight:700">
                      ${['1', '2', '3', '4', '5'].map(n => `<option value="${n}" ${state.rfqRules.offersPerLine === n ? 'selected' : ''}>${n}</option>`).join('')}
                    </select>${chevSvg}
                  </div>
                </div>
                <div>
                  <label class="ve-label" for="rrRem">Reminder before due date</label>
                  <div class="rr-affix-wrap">
                    <input type="number" min="0" class="ve-input has-suffix" id="rrRem" value="${esc(state.rfqRules.reminderDays)}" />
                    <span class="rr-suffix">days</span>
                  </div>
                </div>
              </div>

              <div class="ve-field">
                <label class="ve-label" for="rrTerms">Default terms and conditions<span class="ve-req">*</span></label>
                <textarea class="rr-textarea" id="rrTerms">${esc(state.rfqRules.terms)}</textarea>
              </div>

              <button type="button" class="ve-send-btn" id="rrSaveBtn">Save</button>
            </div>
          </div>
        </div>
      `;

      el.querySelectorAll('[data-setup-nav]').forEach(b => b.onclick = () => navigate(b.dataset.setupNav));
      el.querySelector('#rrSaveBtn').onclick = () => {
        const thresh = el.querySelector('#rrThresh').value.trim();
        const terms = el.querySelector('#rrTerms').value.trim();
        if (!thresh || !terms) {
          showToast('Bidding threshold and default terms are required.', 'warn');
          return;
        }
        state.rfqRules = {
          threshold: thresh,
          offersPerLine: el.querySelector('#rrOffers').value,
          reminderDays: el.querySelector('#rrRem').value.trim() || '2',
          terms
        };
        showToast('RFQ rules saved.');
      };
      return;
    }
    if (kind === 'enlistment') {
      if (!state.enlistmentDocs) {
        state.enlistmentDocs = [
          { id: 'ed-1', name: 'Trade licence', required: true },
          { id: 'ed-2', name: 'TIN certificate', required: true },
          { id: 'ed-3', name: 'BIN / VAT registration', required: true },
          { id: 'ed-4', name: 'Bank certificate', required: true },
          { id: 'ed-5', name: 'Company profile', required: false }
        ];
      }
      const trashSvg = $trashSvg;
      const drawEnl = () => {
        el.innerHTML = `
          <div class="te-page-shell">
            <div class="te-header">
              <h1 class="te-title">${esc(title)}</h1>
              <p class="te-subtitle">Required and optional documents vendors must upload during onboarding.</p>
            </div>
            <div class="scl-layout">
              ${sideNavHtml}
              <div class="te-card">
                ${state.enlistmentDocs.map(d => `
                  <div class="ec-row">
                    <span class="ec-row-title">${esc(d.name)}</span>
                    <div class="ec-row-right">
                      <span class="ec-toggle-wrap">
                        <label class="switch"><input type="checkbox" data-ed-tog="${esc(d.id)}" ${d.required ? 'checked' : ''} /><span class="slider"></span></label>
                        <span>Required</span>
                      </span>
                      <button type="button" class="spec-icon-btn danger" data-ed-del="${esc(d.id)}" title="Delete">${trashSvg}</button>
                    </div>
                  </div>
                `).join('')}
                <div class="ec-add-area">
                  <label class="ve-label" for="edNewInp">Document</label>
                  <div class="ec-add-row">
                    <input type="text" class="ve-input" id="edNewInp" placeholder="For example: Food safety certificate (ISO 22000)" style="flex:1" />
                    <button type="button" class="ve-new-btn" id="edAddBtn">+ Add</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        `;

        el.querySelectorAll('[data-setup-nav]').forEach(b => b.onclick = () => navigate(b.dataset.setupNav));
        el.querySelectorAll('[data-ed-tog]').forEach(cb => cb.onchange = () => {
          const d = state.enlistmentDocs.find(x => x.id === cb.dataset.edTog);
          if (d) { d.required = cb.checked; showToast(` set to .`, 'info'); }
        });
        el.querySelectorAll('[data-ed-del]').forEach(btn => btn.onclick = () => {
          state.enlistmentDocs = state.enlistmentDocs.filter(x => x.id !== btn.dataset.edDel);
          showToast('Document removed from checklist.', 'warn');
          drawEnl();
        });
        const addDoc = () => {
          const inp = el.querySelector('#edNewInp');
          const val = inp.value.trim();
          if (!val) { inp.focus(); showToast('Enter a document name first.', 'warn'); return; }
          state.enlistmentDocs.push({ id: `ed-`, name: val, required: true });
          showToast(`Added "" to enlistment checklist.`);
          drawEnl();
        };
        el.querySelector('#edAddBtn').onclick = addDoc;
        el.querySelector('#edNewInp').onkeydown = e => { if (e.key === 'Enter') addDoc(); };
      };
      drawEnl();
      return;
    }
    if (kind === 'notifications') {
      if (!state.notifRules) {
        state.notifRules = [
          { id: 'n1', name: 'RFQ floated', subject: '{rfq}: request for quotation', recipients: 'Invited vendors', email: true, sms: true, on: true, body: 'Dear {vendor},\nYou are invited to quote for {title}. Submit by {due}.\n{link}' },
          { id: 'n2', name: 'Portal password link', subject: 'Set your Vendor Portal password', recipients: 'First-time vendors', email: true, sms: true, on: true, body: 'Dear {vendor},\nActivate your Northwind Supplier Portal account using the secure link below:\n{link}' },
          { id: 'n3', name: 'Reminder before due date', subject: '2 days before · {rfq}: due {due}', recipients: 'Vendors not yet submitted', email: true, sms: true, on: true, body: 'Dear {vendor},\nReminder: {rfq} ({title}) closes on {due}. Please submit your bid before the deadline.\n{link}' },
          { id: 'n4', name: 'Due date changed', subject: '{rfq}: new due date {due}', recipients: 'Invited vendors', email: true, sms: true, on: true, body: 'Dear {vendor},\nThe submission deadline for {rfq} ({title}) has been updated to {due}.\n{link}' },
          { id: 'n5', name: 'RFQ canceled', subject: '{rfq}: canceled', recipients: 'Invited vendors, PR creators', email: true, sms: false, on: true, body: 'Dear {vendor},\nPlease note that {rfq} ({title}) has been canceled by Northwind Foods & Beverages.' },
          { id: 'n6', name: 'Bidding opened', subject: '{rfq}: bidding is open', recipients: 'Compliant vendors', email: true, sms: false, on: true, body: 'Dear {vendor},\nLive reverse auction for {rfq} ({title}) is now open. Join via:\n{link}' },
          { id: 'n7', name: 'Negotiation round', subject: '{rfq}: round {round}', recipients: 'Shortlisted vendors', email: true, sms: false, on: true, body: 'Dear {vendor},\nNegotiation round {round} is active for {rfq} ({title}). Submit your revised offer by {due}.\n{link}' },
          { id: 'n8', name: 'Award', subject: '{rfq}: award', recipients: 'Winning vendors', email: true, sms: false, on: true, body: 'Dear {vendor},\nCongratulations! Your offer for {rfq} ({title}) has been selected for award.\n{link}' },
          { id: 'n9', name: 'Not selected', subject: '{rfq}: result', recipients: 'Other vendors', email: true, sms: false, on: true, body: 'Dear {vendor},\nThank you for quoting on {rfq} ({title}). Unfortunately, your offer was not selected in this round.' },
          { id: 'n10', name: 'Approval waiting', subject: 'Approval waiting: {rfq}', recipients: 'Approvers', email: true, sms: false, on: true, body: 'Hello,\n{rfq} ({title}) is waiting for your approval in Northwind E-Procurement.\n{link}' },
          { id: 'n11', name: 'Enlistment invitation', subject: 'Enlistment with {workspace}', recipients: 'Vendor', email: true, sms: false, on: true, body: 'Dear {vendor},\nYou are invited to complete KYC enlistment with {workspace}.\n{link}' },
          { id: 'n12', name: 'Invoice query', subject: 'Query on invoice {invoice}', recipients: 'Vendor', email: true, sms: false, on: true, body: 'Dear {vendor},\nFinance has raised a query regarding your invoice {invoice}. Please respond via:\n{link}' }
        ];
      }
      const chevSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>`;
      const vars = ['{rfq}', '{title}', '{vendor}', '{due}', '{round}', '{link}'];

      const openTplDrawer = rule => {
        const backdrop = document.getElementById('approvalDrawerBackdrop');
        const drawerEl = document.getElementById('approvalDrawer');
        if (!backdrop || !drawerEl) return;
        const origClass = drawerEl.className;
        const origHtml = drawerEl.innerHTML;
        drawerEl.className = 've-drawer';

        const closeD = () => {
          backdrop.classList.add('hidden');
          backdrop.setAttribute('aria-hidden', 'true');
          drawerEl.className = origClass;
          drawerEl.innerHTML = origHtml;
          document.removeEventListener('keydown', onEsc);
        };
        const onEsc = e => { if (e.key === 'Escape') closeD(); };
        document.addEventListener('keydown', onEsc);
        backdrop.onclick = e => { if (e.target === backdrop) closeD(); };
        backdrop.classList.remove('hidden');
        backdrop.setAttribute('aria-hidden', 'false');

        drawerEl.innerHTML = `
          <div class="ve-drawer-head">
            <div><h2 class="ve-drawer-title">${esc(rule.name)}</h2></div>
            <button type="button" class="ve-drawer-close" id="nfCloseX" aria-label="Close">✕</button>
          </div>
          <div class="ve-drawer-body">
            <div class="ve-field">
              <label class="ve-label" for="nfSubj">Subject<span class="ve-req">*</span></label>
              <input type="text" class="ve-input" id="nfSubj" value="${esc(rule.subject)}" />
            </div>
            <div class="ve-field">
              <label class="ve-label" for="nfBody">Message<span class="ve-req">*</span></label>
              <textarea class="cm-textarea" id="nfBody" style="min-height:150px">${esc(rule.body)}</textarea>
            </div>
            <div class="ntf-vars-row">
              ${vars.map(v => `<button type="button" class="ntf-var-chip" data-nf-var="${v}">${v}</button>`).join('')}
            </div>
            <div class="stp-inline-actions" style="margin-top:18px">
              <button type="button" class="ve-send-btn" id="nfSaveBtn">Save</button>
              <button type="button" class="ve-cancel-btn" id="nfCancelBtn">Cancel</button>
            </div>
          </div>
        `;

        const subjInp = drawerEl.querySelector('#nfSubj');
        const bodyTa = drawerEl.querySelector('#nfBody');
        subjInp.focus();

        drawerEl.querySelectorAll('[data-nf-var]').forEach(btn => {
          btn.onclick = () => {
            const tok = btn.dataset.nfVar;
            const start = bodyTa.selectionStart ?? bodyTa.value.length;
            const end = bodyTa.selectionEnd ?? bodyTa.value.length;
            bodyTa.value = bodyTa.value.slice(0, start) + tok + bodyTa.value.slice(end);
            bodyTa.focus();
            bodyTa.setSelectionRange(start + tok.length, start + tok.length);
          };
        });

        drawerEl.querySelector('#nfCloseX').onclick = closeD;
        drawerEl.querySelector('#nfCancelBtn').onclick = closeD;
        drawerEl.querySelector('#nfSaveBtn').onclick = () => {
          const s = subjInp.value.trim();
          const b = bodyTa.value.trim();
          if (!s || !b) {
            showToast('Subject and Message are required.', 'warn');
            return;
          }
          rule.subject = s;
          rule.body = b;
          closeD();
          showToast(`Saved template for "${rule.name}".`);
          renderNotifs();
        };
      };

      const renderNotifs = () => {
        el.innerHTML = `
          <div class="te-page-shell">
            <div class="te-header">
              <h1 class="te-title">${esc(title)}</h1>
              <p class="te-subtitle">Control email, SMS channels, and message templates for automated procurement alerts.</p>
            </div>
            <div class="scl-layout">
              ${sideNavHtml}
              <div class="te-card">
                <div class="te-table-wrap">
                  <table class="spec-table" style="min-width:760px">
                    <thead>
                      <tr>
                        <th style="min-width:210px">Event</th>
                        <th style="min-width:170px">Recipients</th>
                        <th>Email</th>
                        <th>SMS</th>
                        <th>On</th>
                        <th style="width:104px"></th>
                      </tr>
                    </thead>
                    <tbody>
                      ${state.notifRules.map(r => `
                        <tr>
                          <td>
                            <div style="font-weight:700;color:#0F172A;font-size:12.5px">${esc(r.name)}</div>
                            <div class="spec-code-sub" style="color:#64748B">${esc(r.subject)}</div>
                          </td>
                          <td style="color:#475569">${esc(r.recipients)}</td>
                          <td><label class="switch"><input type="checkbox" data-nf-ch="${r.id}:email" ${r.email ? 'checked' : ''} /><span class="slider"></span></label></td>
                          <td><label class="switch"><input type="checkbox" data-nf-ch="${r.id}:sms" ${r.sms ? 'checked' : ''} /><span class="slider"></span></label></td>
                          <td><label class="switch"><input type="checkbox" data-nf-ch="${r.id}:on" ${r.on ? 'checked' : ''} /><span class="slider"></span></label></td>
                          <td style="text-align:right">
                            <button type="button" class="stp-mini-btn" data-nf-edit="${r.id}">Template</button>
                          </td>
                        </tr>
                      `).join('')}
                    </tbody>
                  </table>
                </div>
                <div class="te-footer">
                  <span class="te-foot-text">1–${state.notifRules.length} of ${state.notifRules.length}</span>
                  <div class="te-foot-right">
                    <div class="te-select-wrap"><select class="te-page-size" aria-label="Rows per page"><option selected>20</option><option>50</option></select>${chevSvg}</div>
                    <div class="te-pager"><button type="button" class="te-pg-btn">‹</button><button type="button" class="te-pg-btn active">1</button><button type="button" class="te-pg-btn">›</button></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        `;

        el.querySelectorAll('[data-setup-nav]').forEach(b => b.onclick = () => navigate(b.dataset.setupNav));
        el.querySelectorAll('[data-nf-ch]').forEach(cb => cb.onchange = () => {
          const [id, ch] = cb.dataset.nfCh.split(':');
          const r = state.notifRules.find(x => x.id === id);
          if (r) { r[ch] = cb.checked; showToast(`${r.name} · ${ch.toUpperCase()} ${cb.checked ? 'enabled' : 'disabled'}.`, 'info'); }
        });
        el.querySelectorAll('[data-nf-edit]').forEach(btn => btn.onclick = () => {
          const r = state.notifRules.find(x => x.id === btn.dataset.nfEdit);
          if (r) openTplDrawer(r);
        });
      };

      renderNotifs();
      return;
    }

    el.innerHTML = `
      <div class="te-page-shell">
        <div class="ve-header-row">
          <div><h1 class="te-title">${esc(title)}</h1><p class="te-subtitle">${esc(sub)}</p></div>
          <button type="button" class="ve-new-btn" id="setupSaveBtn">${kind === 'approvals' ? '+ New technical approver set' : 'Save changes'}</button>
        </div>
        <div class="scl-layout">
          ${sideNavHtml}
          <div class="scl-main">
            <div class="card">
              <h2 class="card-title" style="margin-bottom:10px">${kind === 'templates' ? 'Active Templates' : kind === 'enlistment' ? 'Required Documents' : 'Active Policy Rules'}</h2>
              <div class="setting-row"><div><div class="cell-primary">${kind === 'templates' ? 'Annual Raw Material Contract' : kind === 'approvals' ? 'Level 1 · QA & Technical Sign-off' : kind === 'enlistment' ? 'Trade License & TIN Certificate' : kind === 'notifications' ? 'Enlistment invitation' : 'Minimum 3 vendor bids per RFQ'}</div><div class="cell-sub">${kind === 'notifications' ? 'Template: Enlistment with {workspace}' : 'Enabled for Northwind Foods & Beverages'}</div></div><label class="switch"><input type="checkbox" checked><span class="slider"></span></label></div>
              <div class="setting-row"><div><div class="cell-primary">${kind === 'templates' ? 'Reverse Auction (Bulk Oil)' : kind === 'approvals' ? 'Level 2 · MD Commercial Approval (> BDT 25 L)' : kind === 'enlistment' ? 'Halal & Food Safety Certificate' : kind === 'notifications' ? 'Overdue bid opening reminder' : 'Sealed two-envelope custody'}</div><div class="cell-sub">Audit log enabled with 12-hour AM/PM timestamps</div></div><label class="switch"><input type="checkbox" checked><span class="slider"></span></label></div>
            </div>
            <div class="card">
              <h2 class="card-title" style="margin-bottom:10px">Summary</h2>
              <p class="page-subtitle" style="line-height:1.6">All ${esc(title.toLowerCase())} policies are synchronized with <strong>northwind.eproc.app</strong>. Changes take effect immediately for all buyers and approvers.</p>
            </div>
          </div>
        </div>
      </div>
    `;
    el.querySelectorAll('[data-setup-nav]').forEach(b => b.onclick = () => navigate(b.dataset.setupNav));
    el.querySelector('#setupSaveBtn').onclick = () => showToast(`${title} settings saved.`);
  }

  function renderSettings(ctx) {
    const { el, showToast } = ctx;
    el.innerHTML = `
      <div class="page-header"><div><h1 class="page-title">Settings</h1><p class="page-subtitle">Workspace preferences, 12-hour clock format, security, and ERP integration controls.</p></div><button class="btn btn-primary btn-sm" id="saveSetBtn">Save Preferences</button></div>
      <div class="settings-grid">
        <div class="card">
          <h2 class="card-title" style="margin-bottom:10px">Display &amp; Localization</h2>
          <div class="setting-row"><div><div class="cell-primary">Time format: 12-hour (AM / PM)</div><div class="cell-sub">Applied across ERP pills, schedules, logs, and tables</div></div><label class="switch"><input type="checkbox" checked><span class="slider"></span></label></div>
          <div class="setting-row"><div><div class="cell-primary">Default currency: BDT (৳)</div><div class="cell-sub">Display Crore &amp; Lakh notation on executive views</div></div><label class="switch"><input type="checkbox" checked><span class="slider"></span></label></div>
        </div>
        <div class="card">
          <h2 class="card-title" style="margin-bottom:10px">Security &amp; Audit</h2>
          <div class="setting-row"><div><div class="cell-primary">Dual-custody sealed bid opening</div><div class="cell-sub">Record timestamped approver trail on bid unlock</div></div><label class="switch"><input type="checkbox" checked><span class="slider"></span></label></div>
          <div class="setting-row"><div><div class="cell-primary">Auto-sync ERP master data</div><div class="cell-sub">Refresh PRs, Vendors, Plants &amp; POs every 30 min</div></div><label class="switch"><input type="checkbox" checked><span class="slider"></span></label></div>
        </div>
      </div>
    `;
    el.querySelector('#saveSetBtn').onclick = () => showToast('Workspace preferences saved.');
  }

  /* -------------------------------------------------------------------------
     11. Full-screen Landing Page & Login Screen (381:9, 745:2)
     ------------------------------------------------------------------------- */
  function renderLanding(ctx) {
    const { el, navigate, showToast } = ctx;
    const svgChk = (cls = 'lp-chk') => `<svg class="${cls}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.2 8.4L6.4 11.6L12.8 4.6"/></svg>`;
    const svgChevronLogo = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 16.5L12 11l5.5 5.5"/><path d="M6.5 11.5L12 6l5.5 5.5"/></svg>`;
    const svgPlayIcon = `<span class="lp-play-ic" aria-hidden="true"><svg viewBox="0 0 12 12" fill="currentColor"><path d="M3.5 2.2L9.8 6l-6.3 3.8V2.2z"/></svg></span>`;
    const svgSpark = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5l2.2 6.8 6.8 2.2-6.8 2.2L12 20.5l-2.2-6.8-6.8-2.2 6.8-2.2L12 2.5z"/></svg>`;
    const svgTrendUp = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>`;

    const roles = [
      {
        num: '01',
        key: 'requesters',
        tab: 'Requesters',
        badgeCls: 'cyan',
        title: 'Department Requesters',
        desc: 'Create, submit, and track PR approval lifecycles with automated cost-center budget checks.',
        cta: 'Explore PR Module →',
        ctaCls: 'teal'
      },
      {
        num: '02',
        key: 'scm',
        tab: 'SCM & Approvers',
        badgeCls: 'blue',
        pill: 'Core Engine',
        title: 'SCM & Approval Committees',
        desc: 'Convert approved PRs into sealed RFQs, unlock bids by quorum, and evaluate side-by-side CS matrices.',
        cta: 'Open Comparative Matrix →',
        ctaCls: 'blue'
      },
      {
        num: '03',
        key: 'suppliers',
        tab: 'Suppliers',
        badgeCls: 'mint',
        title: 'Enlisted Suppliers',
        desc: 'Submit encrypted quotes in the sealed vault and receive instant Oracle-synced Purchase Orders.',
        cta: 'Supplier Gateway →',
        ctaCls: 'green'
      }
    ];

    const clients = [
      { code: 'AF', tone: 'blue', name: 'AKIJ FOOD', sub: '& Beverage Ltd.' },
      { code: 'MG', tone: 'teal', name: 'MEGHNA', sub: 'Group of Industries' },
      { code: 'SQ', tone: 'green', name: 'SQUARE', sub: 'Pharma PLC' },
      { code: 'BG', tone: 'indigo', name: 'BENGAL', sub: 'Polymers & Pack' },
      { code: 'PR', tone: 'amber', name: 'PRAN-RFL', sub: 'Supply Chain' },
      { code: 'AK', tone: 'dark', name: 'ABUL KHAIR', sub: 'Steel & Consumer' }
    ];

    const renderRoleSection = (activeKey) => `
      <div class="lp-role-tabs" role="tablist" aria-label="Role workspaces">
        ${roles.map(r => `<button type="button" class="lp-role-tab ${r.key === activeKey ? 'active' : ''}" data-lp-role="${r.key}" role="tab" aria-selected="${r.key === activeKey}">${r.tab}</button>`).join('')}
      </div>
      <div class="lp-role-grid">
        ${roles.map(r => {
          const isAct = r.key === activeKey;
          return `
            <article class="lp-role-card ${isAct ? 'featured' : ''}" data-lp-role-card="${r.key}">
              <div class="lp-rc-top">
                <span class="lp-rc-num ${isAct ? 'white' : r.badgeCls}">${r.num}</span>
                ${isAct ? `<span class="lp-rc-core">${r.pill || 'Core Engine'}</span>` : ''}
              </div>
              <h3 class="lp-rc-title">${r.title}</h3>
              <p class="lp-rc-desc">${r.desc}</p>
              <div class="lp-rc-foot">
                ${isAct
                  ? `<button type="button" class="lp-rc-btn-white" data-go-login>${r.cta}</button>`
                  : `<button type="button" class="lp-rc-link ${r.ctaCls}" data-go-login>${r.cta}</button>`}
              </div>
            </article>
          `;
        }).join('')}
      </div>
    `;

    el.innerHTML = `
      <div class="lp-page">
        <!-- 1. Hero Banner (Exact Cyan -> Blue -> Indigo Gradient + Glass Shapes) -->
        <section class="lp-hero-outer">
          <div class="lp-hero">
            <div class="lp-hero-shape s1" aria-hidden="true"></div>
            <div class="lp-hero-shape s2" aria-hidden="true"></div>
            <div class="lp-hero-shape s3" aria-hidden="true"></div>
            <div class="lp-hero-shape s4" aria-hidden="true"></div>
            <div class="lp-hero-shape s5" aria-hidden="true"></div>
            <div class="lp-hero-sheen" aria-hidden="true"></div>

            <!-- Navbar -->
            <header class="lp-nav">
              <div class="lp-brand">
                <div class="lp-brand-mark">${svgChevronLogo}</div>
                <div>
                  <div class="lp-brand-name white">NEOS E-Procurement</div>
                  <div class="lp-brand-sub white">Enterprise Source-to-Pay SaaS</div>
                </div>
              </div>

              <nav class="lp-nav-pill" aria-label="Landing navigation">
                <button type="button" class="active" data-lp-scroll="lpFeatures">Features</button>
                <button type="button" data-lp-scroll="lpClients">Our Clients</button>
                <button type="button" data-lp-scroll="lpPricing">Pricing</button>
                <button type="button" data-lp-scroll="lpSupport">24/7 Support</button>
              </nav>

              <div class="lp-nav-actions">
                <button type="button" class="lp-nav-signin" data-go-login>Sign In</button>
                <button type="button" class="lp-nav-signup" data-go-login>${svgPlayIcon}<span>Sign Up Free</span></button>
              </div>
            </header>

            <!-- Hero Copy -->
            <div class="lp-hero-content">
              <div class="lp-hero-eyebrow"><span class="lp-live-dot"></span><span>Next-Gen Enterprise Sourcing Suite</span></div>
              <h1 class="lp-hero-title">Streamline Requisitions, Sealed RFQs,<br />Approvals, and Oracle PO Sync in One Portal.</h1>
              <p class="lp-hero-sub">Connect requesters, SCM officers, approval committees, and suppliers with auditable workflows &amp; sealed quotation vaults.</p>

              <div class="lp-hero-cta-shell">
                <button type="button" class="lp-cta-dark" data-go-login>${svgPlayIcon}<span>Sign Up — Start Free Trial</span></button>
                <button type="button" class="lp-cta-glass" data-go-login>Sign In to Organization Portal →</button>
              </div>
            </div>

            <!-- 3 Floating Showcase Cards (Docked Flush to Bottom Edge) -->
            <div class="lp-showcase">
              <article class="lp-sc side">
                <div class="lp-sc-head">
                  <span class="lp-sc-badge cyan">PR</span>
                  <div>
                    <div class="lp-sc-title">Purchase Requisition</div>
                    <div class="lp-sc-sub">Digital Indent &amp; Budget Check</div>
                  </div>
                </div>
                <div class="lp-sc-box">
                  <div class="lp-sc-meta">Approved Indent #PR-FB-8812</div>
                  <div class="lp-sc-row">
                    <strong class="lp-sc-qty">120,000 Kg</strong>
                    <span class="lp-pill-green sm">RFQ Ready ${svgChk()}</span>
                  </div>
                  <div class="lp-sc-hr"></div>
                  <button type="button" class="lp-sc-link teal" data-go-login>1-Click Conversion to Sealed RFQ →</button>
                </div>
              </article>

              <article class="lp-sc center">
                <div class="lp-sc-head">
                  <span class="lp-sc-badge solid-blue">CS</span>
                  <div>
                    <div class="lp-sc-title lg">Sealed Quotation Vault &amp; L1 Award</div>
                    <div class="lp-sc-sub">SHA-256 Encrypted Bids • Auto-Ranked Comparative Matrix</div>
                  </div>
                </div>
                <div class="lp-sc-amount-row">
                  <strong class="lp-sc-amount">BDT 7,84,00,000</strong>
                  <span class="lp-pill-green">↓ 4.2% Cost Saved</span>
                </div>
                <div class="lp-sc-winner">
                  <div class="lp-sc-w-title">L1 Winner: Meghna Foil &amp; Packaging Ltd.</div>
                  <div class="lp-sc-w-sub">Committee Quorum Unlocked • 60 Days Credit • QA Lab Cleared</div>
                  <button type="button" class="lp-sc-w-btn" data-go-login>Approve &amp; Sync PO →</button>
                </div>
              </article>

              <article class="lp-sc side">
                <div class="lp-sc-head">
                  <span class="lp-sc-badge lav"><span class="lp-ind-dot"></span></span>
                  <div>
                    <div class="lp-sc-title">Oracle ERP &amp; SSO</div>
                    <div class="lp-sc-sub">Real-Time Financial Sync</div>
                  </div>
                </div>
                <div class="lp-sc-box">
                  <div class="lp-sc-meta indigo">Automated PO Posting</div>
                  <strong class="lp-sc-qty">PO-2026-0881</strong>
                  <div class="lp-sc-hr"></div>
                  <div class="lp-sc-foot-txt">AD / Entra SSO + 2FA OTP Protected</div>
                </div>
              </article>
            </div>
          </div>
        </section>

        <!-- Ambient Light Body Wrapper -->
        <div class="lp-body-bg">
          <!-- 2. Our Clients -->
          <section class="lp-sec lp-clients-sec" id="lpClients">
            <div class="lp-glow lp-g-cyan-l" aria-hidden="true"></div>
            <div class="lp-glow lp-g-lav-r" aria-hidden="true"></div>
            <div class="lp-inner center">
              <span class="lp-kicker-pill">OUR CLIENTS</span>
              <h2 class="lp-h2 sm">Trusted by Leading <span class="blue">Enterprise Groups</span></h2>
              <div class="lp-clients-grid">
                ${clients.map(c => `
                  <div class="lp-client-card">
                    <span class="lp-c-badge ${c.tone}">${c.code}</span>
                    <div class="lp-c-info">
                      <strong>${c.name}</strong>
                      <span>${c.sub}</span>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          </section>

          <!-- 3. Role-Tailored Workspaces -->
          <section class="lp-sec lp-roles-sec" id="lpFeatures">
            <div class="lp-inner center">
              <span class="lp-kicker-pill">Role-Tailored Workspaces</span>
              <h2 class="lp-h2">Get The Most Powerful and<br /><span class="blue">Easy to Use</span> Sourcing Software</h2>
              <div id="lpRolesWrap">${renderRoleSection('scm')}</div>
            </div>
          </section>

          <!-- 4. Sealed Quotation Vault (with Full-Width Sine Wave) -->
          <section class="lp-sec lp-wave-sec">
            <div class="lp-glow lp-g-cyan-tr" aria-hidden="true"></div>
            <svg class="lp-wave-svg" viewBox="0 0 1440 220" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id="lpWaveG1" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.45"/>
                  <stop offset="50%" stop-color="#60A5FA" stop-opacity="0.5"/>
                  <stop offset="100%" stop-color="#818CF8" stop-opacity="0.45"/>
                </linearGradient>
              </defs>
              <path d="M-20,120 C240,20 480,190 760,115 C1040,40 1240,175 1460,85" fill="none" stroke="url(#lpWaveG1)" stroke-width="2"/>
            </svg>
            <div class="lp-inner center">
              <span class="lp-kicker-pill teal">Sealed Quotation Vault</span>
              <h2 class="lp-h2">Zero Price Leakage Until<br /><span class="blue">Committee</span> Bid Opening</h2>
              <p class="lp-sec-sub">Supplier bids remain cryptographically encrypted until RFQ closing, unlocking instant side-by-side comparison.</p>

              <div class="lp-vault-card">
                <div class="lp-v-top">
                  <div class="lp-v-left">
                    <span class="lp-sc-badge solid-sky">RFQ</span>
                    <div class="tl">
                      <div class="lp-v-title">Sealed Bid Vault — TND-PKG-042</div>
                      <div class="lp-v-sub">4 Supplier Quotations Cryptographically Encrypted</div>
                    </div>
                  </div>
                  <div class="lp-v-right">
                    <strong class="lp-v-amt">BDT 7.84 Cr</strong>
                    <span class="lp-v-ok">L1 Auto-Evaluated ${svgChk()}</span>
                  </div>
                </div>
                <div class="lp-v-grid">
                  <div class="lp-v-pill ind">Source Indent: PR-FB-8812</div>
                  <div class="lp-v-pill grn">Committee Quorum: 3 of 3 Keys Verified</div>
                </div>
                <div class="lp-v-strip">
                  <span>Side-by-side Landed Cost, VAT &amp; Credit Terms Ready</span>
                  <span class="lp-v-chip">CS Matrix</span>
                </div>
                <button type="button" class="lp-btn-blue full" data-go-login>Open Comparative Statement Matrix →</button>
              </div>
            </div>
          </section>

          <!-- 5. Multi-Level Approvals & SSO Hub Diagram -->
          <section class="lp-sec lp-hub-sec">
            <div class="lp-inner center">
              <span class="lp-kicker-pill indigo">Multi-Level Approvals &amp; SSO</span>
              <h2 class="lp-h2">Keep Your Procurement <span class="blue">Auditable Always</span></h2>
              <p class="lp-sec-sub">Unified My Approvals inbox for PRs, RFQ Awards, and POs with AD/SSO, 2FA OTP, and complete audit lifecycle.</p>

              <div class="lp-hub-wrap">
                <svg class="lp-hub-lines" viewBox="0 0 880 230" fill="none" aria-hidden="true">
                  <path d="M235 46 H318 V100 H342" stroke="#60A5FA" stroke-width="1.6"/>
                  <path d="M235 184 H318 V130 H342" stroke="#818CF8" stroke-width="1.6"/>
                  <path d="M645 46 H562 V100 H538" stroke="#34D399" stroke-width="1.6"/>
                  <path d="M645 184 H562 V130 H538" stroke="#22D3EE" stroke-width="1.6"/>
                </svg>

                <div class="lp-hub-col">
                  <div class="lp-hub-node"><span class="lp-nd blue"></span>AD / Entra SSO</div>
                  <div class="lp-hub-node"><span class="lp-nd indigo"></span>2FA (OTP) Auth</div>
                </div>

                <div class="lp-hub-center">
                  <span class="lp-hub-tag">My Approvals Inbox</span>
                  <div class="lp-hub-big">100% Auditable</div>
                  <div class="lp-hub-sub">PRs • RFQ Awards • POs</div>
                  <span class="lp-pill-green sm">Oracle ERP Synced ${svgChk()}</span>
                </div>

                <div class="lp-hub-col">
                  <div class="lp-hub-node"><span class="lp-nd green"></span>Audit Trail Logs</div>
                  <div class="lp-hub-node"><span class="lp-nd cyan"></span>Role Permissions</div>
                </div>
              </div>
            </div>
          </section>

          <!-- 6. 24/7 Support & SLA Guarantee -->
          <section class="lp-sec lp-sup-sec" id="lpSupport">
            <div class="lp-glow lp-g-mint-l" aria-hidden="true"></div>
            <svg class="lp-wave-svg bottom" viewBox="0 0 1440 160" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id="lpWaveG2" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.4"/>
                  <stop offset="55%" stop-color="#60A5FA" stop-opacity="0.42"/>
                  <stop offset="100%" stop-color="#8B5CF6" stop-opacity="0.42"/>
                </linearGradient>
              </defs>
              <path d="M-20,65 C300,155 620,10 920,105 C1180,175 1340,45 1460,30" fill="none" stroke="url(#lpWaveG2)" stroke-width="2"/>
            </svg>
            <div class="lp-inner">
              <div class="lp-sup-box">
                <div class="lp-sup-left">
                  <span class="lp-pill-green sm"><span class="lp-live-dot sm"></span>24/7 Hour Dedicated Support</span>
                  <h2 class="lp-h2 left">Round-the-Clock Enterprise<br /><span class="blue">Support &amp; SLA Guarantee</span></h2>
                  <p class="lp-sec-sub left">Our dedicated source-to-pay engineers and supplier onboarding specialists are available 24/7/365 via live chat, hotline, and priority incident desk.</p>
                  <button type="button" class="lp-btn-blue" id="lpSupportBtn">Talk to 24/7 Support →</button>
                </div>

                <div class="lp-sup-right">
                  <div class="lp-sup-item">
                    <span class="lp-si-ic cyan">24/7</span>
                    <div class="lp-si-body">
                      <strong>24/7 Live Tender &amp; Bid Opening Desk</strong>
                      <span>Real-time assistance during live RFQ closings &amp; committee unsealing</span>
                    </div>
                    <span class="lp-pill-green xs"><span class="lp-live-dot xs"></span>Online Now</span>
                  </div>
                  <div class="lp-sup-item">
                    <span class="lp-si-ic blue">15m</span>
                    <div class="lp-si-body">
                      <strong>&lt; 15 Minutes Critical SLA Response</strong>
                      <span>Direct phone, WhatsApp &amp; dedicated Slack/Teams escalation channel</span>
                    </div>
                    <span class="lp-pill-soft blue xs">99.98% SLA</span>
                  </div>
                  <div class="lp-sup-item">
                    <span class="lp-si-ic lav">VIP</span>
                    <div class="lp-si-body">
                      <strong>Dedicated Supplier Helpdesk &amp; ERP Engineers</strong>
                      <span>24-hour vendor training, KYC verification &amp; Oracle PO sync monitoring</span>
                    </div>
                    <span class="lp-pill-soft indigo xs">Included</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <!-- 7. Direct ERP Integration + 4 Feature Pills -->
          <section class="lp-sec lp-erp-sec">
            <div class="lp-inner">
              <div class="lp-erp-grid">
                <div>
                  <span class="lp-kicker-pill teal">Direct ERP Integration</span>
                  <h2 class="lp-h2 left">Post Approved Orders<br />Within <span class="blue">Seconds</span></h2>
                  <p class="lp-sec-sub left">Eliminate manual double-entry. Approved Purchase Orders sync automatically to Oracle ERP with full tax, budget, and GL mapping.</p>
                </div>
                <div class="lp-erp-card">
                  <div class="lp-e-head">
                    <div class="lp-e-hl">
                      <span class="lp-sc-badge solid-indigo">PO</span>
                      <strong>Oracle ERP PO Sync</strong>
                    </div>
                    <span class="lp-pill-green sm">Synced ${svgChk()}</span>
                  </div>
                  <div class="lp-e-po">PO-2026-0881</div>
                  <div class="lp-e-vendor">
                    <strong>Meghna Foil &amp; Packaging Ltd.</strong>
                    <span>Status: Posted to Oracle ERP Ledger • Dispatched</span>
                  </div>
                  <button type="button" class="lp-btn-blue full" id="lpPoBtn">Download Official PO Copy</button>
                </div>
              </div>

              <div class="lp-chk-pills">
                <span class="lp-cp teal">${svgChk()}Purchase Requisition</span>
                <span class="lp-cp blue">${svgChk()}Sealed Quotation Vault</span>
                <span class="lp-cp green">${svgChk()}Multi-Level Approvals</span>
                <span class="lp-cp indigo">${svgChk()}Oracle ERP &amp; SSO</span>
              </div>
            </div>
          </section>

          <!-- 8. NEOS AI Intelligence -->
          <section class="lp-sec lp-ai-sec" id="lpAi">
            <div class="lp-inner">
              <div class="lp-ai-box">
                <span class="lp-ai-kicker">${svgSpark}<span>Built-In Procurement AI</span></span>
                <h2 class="lp-h2 left sm-mb">Smarter Decisions with <span class="grad">NEOS AI Intelligence</span></h2>
                <p class="lp-sec-sub left">Embedded machine learning analyzes supplier quotes, flags pricing anomalies, and recommends optimal L1 awards automatically.</p>

                <div class="lp-ai-grid">
                  <article class="lp-ai-card">
                    <span class="lp-ai-ic lav">${svgSpark}</span>
                    <h3>AI Bid Anomaly &amp; Cartel Detection</h3>
                    <p>Automatically detects abnormal price clustering, hidden tax discrepancies, and outlier quotes.</p>
                    <span class="lp-ai-pill lav">Real-Time Risk Score</span>
                  </article>
                  <article class="lp-ai-card">
                    <span class="lp-ai-ic cyan">AI</span>
                    <h3>Automated CS &amp; L1 Recommendation</h3>
                    <p>Evaluates True Landed Cost, delivery lead time, and vendor QA history to rank best-value bids.</p>
                    <span class="lp-ai-pill cyan">99.4% Ranking Accuracy</span>
                  </article>
                  <article class="lp-ai-card">
                    <span class="lp-ai-ic mint">${svgTrendUp}</span>
                    <h3>Predictive LPP &amp; Negotiation Target</h3>
                    <p>Benchmarks quotes against Last Purchase Price and suggests optimal V2 counter-offer targets.</p>
                    <span class="lp-ai-pill mint">Avg. 4.8% Extra Savings</span>
                  </article>
                </div>
              </div>
            </div>
          </section>

          <!-- 9. Subscription Plans (with Dark Corporate Card) -->
          <section class="lp-sec lp-price-sec" id="lpPricing">
            <div class="lp-glow lp-g-cyan-mid" aria-hidden="true"></div>
            <div class="lp-inner center">
              <span class="lp-kicker-pill blue">Flexible SaaS Plans</span>
              <h2 class="lp-h2">Subscription Plans</h2>
              <p class="lp-sec-sub">Select a plan to proceed to payment and activate your organization portal immediately.</p>

              <div class="lp-price-grid">
                <article class="lp-p-card">
                  <div class="lp-p-head">
                    <strong>Monthly</strong>
                    <span class="lp-pill-soft cyan xs">Starter</span>
                  </div>
                  <div class="lp-p-amt">BDT 18,000<span>/ month</span></div>
                  <p class="lp-p-desc">For growing procurement teams getting started with digital PR &amp; RFQ workflows.</p>
                  <div class="lp-p-hr"></div>
                  <ul class="lp-p-list">
                    <li>${svgChk('lp-chk blue')}Up to 15 System Users</li>
                    <li>${svgChk('lp-chk blue')}PR, RFQ &amp; Quotation Vault</li>
                    <li>${svgChk('lp-chk blue')}2FA (OTP) &amp; Email Notifications</li>
                    <li>${svgChk('lp-chk blue')}24/7 Standard Email &amp; Chat Support</li>
                  </ul>
                  <button type="button" class="lp-p-btn outline" data-go-login>Proceed to Subscription</button>
                </article>

                <article class="lp-p-card pop">
                  <div class="lp-p-head">
                    <strong>Yearly</strong>
                    <div class="lp-p-tags">
                      <span class="lp-pill-green xs">Save BDT 36K</span>
                      <span class="lp-pill-soft blue xs">Popular</span>
                    </div>
                  </div>
                  <div class="lp-p-amt">BDT 180,000<span>/ year</span></div>
                  <p class="lp-p-desc">Full Source-to-Pay suite with custom approval groups and supplier onboarding.</p>
                  <div class="lp-p-hr"></div>
                  <ul class="lp-p-list">
                    <li>${svgChk('lp-chk blue')}Up to 50 System Users</li>
                    <li>${svgChk('lp-chk blue')}Unlimited RFQs &amp; Sealed Vault</li>
                    <li>${svgChk('lp-chk blue')}Supplier Invite &amp; Master Data</li>
                    <li>${svgChk('lp-chk blue')}24/7 Priority Phone &amp; WhatsApp Support</li>
                  </ul>
                  <button type="button" class="lp-p-btn blue" data-go-login>Proceed to Subscription →</button>
                </article>

                <article class="lp-p-card dark">
                  <div class="lp-p-head">
                    <strong>Corporate</strong>
                    <span class="lp-p-ent">Enterprise</span>
                  </div>
                  <div class="lp-p-amt white">BDT 480,000<span>/ year</span></div>
                  <p class="lp-p-desc dark">Dedicated enterprise instance with AD/SSO, Oracle ERP sync, and custom subdomain.</p>
                  <div class="lp-p-hr dark"></div>
                  <ul class="lp-p-list dark">
                    <li>${svgChk('lp-chk mint')}100+ System Users &amp; Unlimited RFQs</li>
                    <li>${svgChk('lp-chk mint')}AD / Microsoft Entra SSO Integration</li>
                    <li>${svgChk('lp-chk mint')}Oracle ERP PO Sync &amp; Audit Trail</li>
                    <li>${svgChk('lp-chk mint')}24/7 Dedicated Account Engineer (&lt;15m SLA)</li>
                  </ul>
                  <button type="button" class="lp-p-btn grad" data-go-login>Proceed to Subscription →</button>
                </article>
              </div>
            </div>
          </section>

          <!-- 10. Bottom Indigo CTA Banner -->
          <section class="lp-sec lp-cta-sec">
            <div class="lp-inner">
              <div class="lp-cta-banner">
                <div class="lp-cb-shape l" aria-hidden="true"></div>
                <div class="lp-cb-shape r" aria-hidden="true"></div>
                <h2>Activate Your Organization Portal<br />in Just 4 Minutes</h2>
                <div class="lp-hero-cta-shell dark">
                  <button type="button" class="lp-cta-dark" data-go-login>${svgPlayIcon}<span>Create Free Account</span></button>
                  <button type="button" class="lp-cta-glass" data-go-login>Sign In to Existing Portal →</button>
                </div>
              </div>
            </div>
          </section>

          <!-- 11. Footer -->
          <footer class="lp-footer">
            <div class="lp-footer-inner">
              <div class="lp-footer-grid">
                <div>
                  <div class="lp-brand" style="margin-bottom:14px">
                    <div class="lp-brand-mark">${svgChevronLogo}</div>
                    <div class="lp-brand-name">NEOS E-Procurement</div>
                  </div>
                  <p class="lp-foot-desc">Enterprise Source-to-Pay SaaS connecting requesters, SCM officers, approval committees, and suppliers.</p>
                </div>
                <div>
                  <h4>Platform</h4>
                  <a href="#landing" data-lp-scroll="lpFeatures">Purchase Requisition</a>
                  <a href="#landing" data-lp-scroll="lpFeatures">Sealed Quotation Vault</a>
                  <a href="#landing" data-lp-scroll="lpFeatures">Multi-Level Approvals</a>
                  <a href="#landing" data-lp-scroll="lpAi">Oracle ERP &amp; SSO</a>
                </div>
                <div>
                  <h4>Portal Access</h4>
                  <button type="button" data-go-login>Sign Up / Start Trial</button>
                  <button type="button" data-go-login>Organization Sign In</button>
                  <button type="button" data-lp-scroll="lpPricing">Subscription Plans</button>
                  <button type="button" data-lp-scroll="lpSupport">24/7 Support Desk</button>
                </div>
                <div>
                  <h4>Security &amp; SLA</h4>
                  <span>AD / Microsoft Entra SSO</span>
                  <span>2FA (OTP) Verification</span>
                  <span>99.98% Uptime Guarantee</span>
                </div>
              </div>
              <div class="lp-footer-bottom">
                <span>© 2026 - All right reserved by Neoscoder</span>
                <span>24/7 Enterprise Support Active</span>
              </div>
            </div>
          </footer>
        </div>
      </div>
    `;

    const wireCommon = () => {
      el.querySelectorAll('[data-go-login]').forEach(b => b.onclick = () => navigate('login'));
      el.querySelectorAll('[data-lp-scroll]').forEach(b => b.onclick = e => {
        if (b.tagName === 'A') e.preventDefault();
        el.querySelector(`#${b.dataset.lpScroll}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    };
    const wireRoles = () => {
      el.querySelectorAll('[data-lp-role]').forEach(btn => {
        btn.onclick = () => {
          const wrap = el.querySelector('#lpRolesWrap');
          wrap.innerHTML = renderRoleSection(btn.dataset.lpRole);
          wireRoles();
          wireCommon();
        };
      });
    };
    wireRoles();
    wireCommon();
    el.querySelector('#lpSupportBtn').onclick = () => showToast('24/7 Enterprise Support desk is online — hotline: +880 9610-000247', 'info');
    el.querySelector('#lpPoBtn').onclick = () => showToast('Official PO copy PO-2026-0881 queued for download.', 'success');
  }

  function renderLogin(ctx) {
    const { el, navigate, showToast } = ctx;
    const eyeOpen = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>`;
    const eyeOff = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.9 17.9A10.1 10.1 0 0 1 12 19c-6.5 0-10-7-10-7a18.5 18.5 0 0 1 5.1-5.9M9.9 5.2A9.7 9.7 0 0 1 12 5c6.5 0 10 7 10 7a18.5 18.5 0 0 1-2.2 3.2M14.1 14.1a3 3 0 0 1-4.2-4.2M3 3l18 18"/></svg>`;

    el.innerHTML = `
      <div class="lg-page">
        <div class="lg-blob tr" aria-hidden="true"></div>
        <div class="lg-blob bl" aria-hidden="true"></div>

        <header class="lg-topbar" id="lgHomeLink" style="cursor:pointer" title="Back to Landing page">
          <div class="lg-brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 3L4 7.5l8 4.5 8-4.5L12 3z"/>
              <path d="M4 12l8 4.5 8-4.5"/>
              <path d="M4 16.5l8 4.5 8-4.5"/>
            </svg>
          </div>
          <span class="lg-brand-text">E-Procurement Portal<span class="lg-brand-sep">/</span></span>
          <span class="lg-brand-org">Akij Venture Ltd (AVL)</span>
        </header>

        <div class="lg-card">
          <div class="lg-left">
            <h1 class="lg-hero-title">Welcome Back to<span class="blue">Smart Sourcing</span></h1>
            <p class="lg-hero-sub">Sign in to manage requisitions, sealed tenders, comparative statements, and purchase order releases in one unified workspace.</p>

            <div class="lg-feat-list">
              <div class="lg-feat">
                <div class="lg-feat-ic blue">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 3v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-3z"/></svg>
                </div>
                <div>
                  <div class="lg-feat-title">Role-Based Workspace (RBAC)</div>
                  <div class="lg-feat-desc">Dynamic access control for Super Admin, Approvers (Admin), and Procurement Officers (Moderator) based on DOFP limits.</div>
                </div>
              </div>

              <div class="lg-feat">
                <div class="lg-feat-ic green">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="9" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>
                </div>
                <div>
                  <div class="lg-feat-title">Cryptographic Sealed Bid Vault</div>
                  <div class="lg-feat-desc">Multi-member TOC quorum unlocking and automated True Landed Cost evaluation across V1/V2 revisions.</div>
                </div>
              </div>

              <div class="lg-feat">
                <div class="lg-feat-ic blue">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17l5-5 4 4 7-8"/></svg>
                </div>
                <div>
                  <div class="lg-feat-title">Dedicated Supplier Bidding Gateway</div>
                  <div class="lg-feat-desc">Real-time RFQ participation, landed cost preview, and direct Purchase Order release tracking.</div>
                </div>
              </div>
            </div>

            <div class="lg-left-foot">Central Procurement Governance • © 2026 · All right reserved by Neoscoder Ltd.</div>
          </div>

          <div class="lg-right">
            <div class="lg-ms-row">
              <div class="lg-ms-logo" aria-hidden="true">
                <span style="background:#F25022"></span>
                <span style="background:#7FBA00"></span>
                <span style="background:#00A4EF"></span>
                <span style="background:#FFB900"></span>
              </div>
              <span class="lg-ms-text">Microsoft</span>
              <span class="lg-ms-div"></span>
              <span class="lg-dir-pill">AVL Directory</span>
            </div>

            <h2 class="lg-signin-title">Sign in</h2>
            <p class="lg-signin-sub">Use your Akij Venture Ltd organizational account</p>

            <form class="lg-form" id="loginForm">
              <div>
                <label class="lg-label" for="lgEmail">Corporate Email or Employee ID</label>
                <input class="lg-input" id="lgEmail" type="text" value="rafi@akijfood.com" placeholder="name@akijfood.com" required autocomplete="username" />
              </div>

              <div>
                <div class="lg-field-head">
                  <label class="lg-label" for="lgPass">Password</label>
                  <button type="button" class="lg-forgot" id="lgForgotBtn">Forgot password?</button>
                </div>
                <div class="lg-input-wrap">
                  <input class="lg-input has-eye" id="lgPass" type="password" value="••••••••••" required autocomplete="current-password" />
                  <button type="button" class="lg-eye-btn" id="lgEyeBtn" aria-label="Toggle password visibility">${eyeOff}</button>
                </div>
              </div>

              <label class="lg-remember">
                <input type="checkbox" id="lgRemChk" checked />
                <span>Remember me</span>
              </label>

              <button class="lg-submit-btn" type="submit">Sign in</button>
            </form>

            <div class="lg-sso-note">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 3v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-3z"/><path d="M9 12l2 2 4-4"/></svg>
              <span>Protected by Enterprise SSO · AVL Directory</span>
            </div>
          </div>
        </div>
      </div>
    `;

    let shown = false;
    el.querySelector('#lgEyeBtn').onclick = () => {
      shown = !shown;
      el.querySelector('#lgPass').type = shown ? 'text' : 'password';
      el.querySelector('#lgEyeBtn').innerHTML = shown ? eyeOpen : eyeOff;
    };
    el.querySelector('#lgForgotBtn').onclick = () => {
      showToast('Password reset link sent to your AVL corporate email.', 'info');
    };
        el.querySelector('#lgHomeLink')?.addEventListener('click', () => navigate('landing'));
    el.querySelector('#loginForm').onsubmit = e => {
      e.preventDefault();
      const email = el.querySelector('#lgEmail').value.trim();
      try { localStorage.setItem('eproc_auth', '1'); } catch (_) {}
      showToast(`Signed in as ${email || 'Nasreen Haque'}`);
      navigate('dashboard');
    };
  }

  return {
    requisitions: renderRequisitions,
    'pr-details': renderPrDetails,
    approvals: renderApprovals,
    rfqs: ctx => renderRfqs(ctx, 'all'),
    'rfqs-live': ctx => renderRfqs(ctx, 'live'),
    'rfqs-ready': ctx => renderRfqs(ctx, 'ready'),
    'rfq-builder': renderRfqBuilder,
    'eval-tech': renderEvalTech,
    'eval-tech-sheet': renderTechSheet,
    'eval-comm': renderEvalComm,
    'eval-comm-sheet': renderCommSheet,
    awards: renderAwards,
    vendors: renderVendors,
    orders: renderOrders,
    complaints: renderComplaints,
    samples: renderSamples,
    'specs-tech': ctx => renderSpecs(ctx, 'tech'),
    'specs-comm': ctx => renderSpecs(ctx, 'comm'),
    'specs-cost': ctx => renderSpecs(ctx, 'cost'),
    'setup-erp': renderSetupErp,
    'setup-checklist': ctx => renderSetupPage(ctx, 'checklist'),
    'setup-templates': ctx => renderSetupPage(ctx, 'templates'),
    'setup-approvals': ctx => renderSetupPage(ctx, 'approvals'),
    'setup-rules': ctx => renderSetupPage(ctx, 'rules'),
    'setup-enlistment': ctx => renderSetupPage(ctx, 'enlistment'),
    'setup-notifications': ctx => renderSetupPage(ctx, 'notifications'),
    settings: renderSettings,
    landing: renderLanding,
    login: renderLogin
  };
})();