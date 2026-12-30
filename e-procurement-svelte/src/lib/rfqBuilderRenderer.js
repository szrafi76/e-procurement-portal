import { EPROC_DATA } from './data/eprocData.js';
import { esc, fmtMoney, badgeClass } from './utils/format.js';

export function mountRfqBuilder(ctx) {

    const { state, el, navigate, openModal, closeModal, showToast, updateBadges } = ctx;
    // Start fresh in exact Figma Empty State (457:1967)
    if (!state.rfqWiz) {
      state.rfqWiz = {
        code: 'RFQ-' + (Math.max(1051, ...state.rfqs.map(x => Number(String(x.code||'').replace(/\D/g,''))||0)) + 1),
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
            <button type="button" class="pr-picker-close" id="prPickClose" aria-label="Close"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" style="width:14px;height:14px;display:block" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg></button>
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
          mountRfqBuilder(ctx);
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
      document.getElementById('exCancel').onclick = () => { vendor.invited = true; closeModal(); mountRfqBuilder(ctx); };
      document.getElementById('exConfirm').onclick = () => {
        const picked = document.querySelector('input[name="exclReason"]:checked')?.value || 'Capacity hold (Q1)';
        vendor.invited = false;
        vendor.excludeReason = picked;
        closeModal();
        showToast(`${vendor.name} excluded (${picked})`, 'warn');
        mountRfqBuilder(ctx);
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
                        <td style="text-align:right"><button type="button" class="btn btn-outline btn-xs" data-rm-pr="${idx}" aria-label="Remove PR"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" style="width:12px;height:12px;display:block" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg></button></td>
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
                        <td style="text-align:right"><button type="button" class="btn btn-outline btn-xs" data-rm-spot="${idx}" title="Remove line" aria-label="Remove line"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" style="width:12px;height:12px;display:block" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg></button></td>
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
                <button type="button" class="pv-close-btn" id="pvCloseBtn" aria-label="Close preview"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" style="width:14px;height:14px;display:block" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg></button>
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
                <button type="button" class="pv-close-btn" id="pvCloseBtn" aria-label="Close preview"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" style="width:14px;height:14px;display:block" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg></button>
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
                <button type="button" class="pv-close-btn" id="pvCloseBtn" aria-label="Close preview"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" style="width:14px;height:14px;display:block" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg></button>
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
    el.querySelectorAll('[data-step]').forEach(b => b.onclick = () => { state.rfqStep = Number(b.dataset.step); mountRfqBuilder(ctx); });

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
      mountRfqBuilder(ctx);
    });
    el.querySelectorAll('[data-tpl]').forEach(b => b.onclick = () => { w.template = b.dataset.tpl; state.rfqMatrixView = w.template === 'TP-03' ? 'price' : 'spec'; mountRfqBuilder(ctx); });
    if (el.querySelector('#optTrendCb')) el.querySelector('#optTrendCb').onchange = e => { w.optTrend = e.target.checked; };
    if (el.querySelector('#optCostCb')) el.querySelector('#optCostCb').onchange = e => { w.optCost = e.target.checked; };
    if (el.querySelector('#addPrItemsBtn')) el.querySelector('#addPrItemsBtn').onclick = openAddPrModal;
    if (el.querySelector('#addPrEmptyBtn')) el.querySelector('#addPrEmptyBtn').onclick = openAddPrModal;
    el.querySelectorAll('[data-rm-pr]').forEach(b => b.onclick = () => { w.items.splice(Number(b.dataset.rmPr), 1); mountRfqBuilder(ctx); });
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
        mountRfqBuilder(ctx);
      };
    }
    el.querySelectorAll('[data-rm-spot]').forEach(b => b.onclick = () => {
      w.spotItems.splice(Number(b.dataset.rmSpot), 1);
      mountRfqBuilder(ctx);
    });

    // Step 2 controls (Eye buttons switch between Technical / Price Lines / Cost Sheet Preview!)
    el.querySelectorAll('[data-eye-kind]').forEach(btn => {
      btn.onclick = () => {
        state.rfqMatrixView = btn.dataset.eyeKind;
        state.rfqPreviewRow = Number(btn.dataset.eyeIdx);
        state.rfqShowPreview = true;
        mountRfqBuilder(ctx);
      };
    });
    if (el.querySelector('#pvCloseBtn')) {
      el.querySelector('#pvCloseBtn').onclick = () => { state.rfqShowPreview = false; mountRfqBuilder(ctx); };
    }
    if (el.querySelector('#switchBackTp01')) {
      el.querySelector('#switchBackTp01').onclick = () => {
        w.template = 'TP-01';
        state.rfqMatrixView = 'spec';
        state.rfqStep = 1;
        mountRfqBuilder(ctx);
      };
    }
    el.querySelectorAll('[data-pv-nav]').forEach(b => b.onclick = () => navigate(b.dataset.pvNav));
    el.querySelectorAll('[data-sel-field]').forEach(sel => {
      sel.onchange = () => {
        const idx = Number(sel.dataset.selIdx);
        if (w.items[idx]) w.items[idx][sel.dataset.selField] = sel.value;
        state.rfqPreviewRow = idx;
        mountRfqBuilder(ctx);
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
        mountRfqBuilder(ctx);
      };
    }

    // Step 3 controls (Filter, Search, Exclusion Audit Popup/Inline Dropdown, Remove, Invite Unregistered Vendor)
    if (el.querySelector('#wizVendorGroup')) {
      el.querySelector('#wizVendorGroup').onchange = e => { state.rfqVendorGroup = e.target.value; mountRfqBuilder(ctx); };
    }
    if (el.querySelector('#wizVendorSearch')) {
      el.querySelector('#wizVendorSearch').oninput = e => {
        state.rfqVendorQuery = e.target.value;
        const pos = e.target.selectionStart;
        mountRfqBuilder(ctx);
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
        mountRfqBuilder(ctx);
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
        mountRfqBuilder(ctx);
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
        mountRfqBuilder(ctx);
      };
    }

    // Step 4 controls
    el.querySelectorAll('[data-method]').forEach(b => b.onclick = () => { w.method = b.dataset.method; mountRfqBuilder(ctx); });
    el.querySelectorAll('[data-vis]').forEach(b => b.onclick = () => { w.visibility = b.dataset.vis; mountRfqBuilder(ctx); });
    el.querySelectorAll('[data-order]').forEach(b => b.onclick = () => { w.techOrder = b.dataset.order; mountRfqBuilder(ctx); });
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
        mountRfqBuilder(ctx);
      };
    }
    if (el.querySelector('#addAttachBtn')) el.querySelector('#addAttachBtn').onclick = () => showToast('File attachment dialog ready.', 'info');
    if (el.querySelector('#rmAttachBtn')) el.querySelector('#rmAttachBtn').onclick = () => showToast('Attachment removed.', 'info');
    if (el.querySelector('#goLiveAuctionLink')) el.querySelector('#goLiveAuctionLink').onclick = () => navigate('rfqs-live');

    // Step 5 controls
    el.querySelectorAll('[data-jump-step]').forEach(b => b.onclick = () => { state.rfqStep = Number(b.dataset.jumpStep); mountRfqBuilder(ctx); });
    if (el.querySelector('#spPreviewFormBtn')) el.querySelector('#spPreviewFormBtn').onclick = openVendorPreview;
    el.querySelectorAll('[data-preset]').forEach(b => b.onclick = () => {
      w.preset = b.dataset.preset;
      if (w.preset === 'urgent') { w.publishAt = '15 Dec 2026 · 9:00 AM'; w.closeAt = '18 Dec 2026 · 3:00 PM'; w.auctionWindow = '20 Dec 2026 · 11:00 AM (45 mins)'; }
      else if (w.preset === 'extended') { w.publishAt = '15 Dec 2026 · 9:00 AM'; w.closeAt = '25 Dec 2026 · 3:00 PM'; w.auctionWindow = '28 Dec 2026 · 11:00 AM (45 mins)'; }
      else { w.publishAt = '15 Dec 2026 · 9:00 AM'; w.closeAt = '21 Dec 2026 · 3:00 PM'; w.auctionWindow = '23 Dec 2026 · 11:00 AM (45 mins)'; }
      mountRfqBuilder(ctx);
    });

    // Footer Navigation & Published Success Modal (763:1557)
    if (el.querySelector('#wizCancelLeft')) el.querySelector('#wizCancelLeft').onclick = () => navigate('rfqs');
    if (el.querySelector('#wizPrev')) el.querySelector('#wizPrev').onclick = () => {
      if (step === 1) { navigate('rfqs'); return; }
      state.rfqStep = step - 1; mountRfqBuilder(ctx);
    };
    if (el.querySelector('#wizNext')) el.querySelector('#wizNext').onclick = () => {
      if (step < 5) { state.rfqStep = step + 1; mountRfqBuilder(ctx); return; }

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
        variant: 'success',
        title: `${newCode} Published`,
        subtitle: `${w.method} is scheduled and ${invitedVendors.length} vendors have been notified via Email & SMS.`,
        bodyHtml: `
          <div class="confirm-hero">
            <div class="confirm-icon-wrap" aria-hidden="true">
              <div class="confirm-icon-ripple"></div>
              <div class="confirm-icon-ring"></div>
              <div class="confirm-icon-core">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round">
                  <path class="confirm-check-path" d="M5 12.5l4.2 4.2L19 7" />
                </svg>
              </div>
            </div>
            <div class="confirm-pill">
              <span class="confirm-pill-dot" aria-hidden="true"></span>
              Published &amp; Live
            </div>
            <h3 class="confirm-title">${esc(newCode)} Published</h3>
            <p class="confirm-item-name">${esc(w.title || 'New RFQ Event')}</p>
            <p class="confirm-desc">${esc(w.method)} scheduled · ${invitedVendors.length} vendors notified via Email &amp; SMS.</p>
          </div>

          <div class="confirm-receipt">
            <div class="confirm-kv">
              <span class="confirm-k">Notified Vendors</span>
              <span class="confirm-v">
                <span class="confirm-chip emerald">${invitedVendors.length} Enlisted</span>
              </span>
            </div>
            ${excludedWithReason.length ? `
              <div class="confirm-kv">
                <span class="confirm-k">Excluded (Audit Log)</span>
                <span class="confirm-v">
                  <span class="confirm-chip amber">${esc(excludedWithReason[0].name)} · ${esc(excludedWithReason[0].excludeReason)}</span>
                </span>
              </div>
            ` : ''}
            <div class="confirm-kv last">
              <span class="confirm-k">Auction Window</span>
              <span class="confirm-v mono">${esc(w.auctionWindow)}</span>
            </div>
          </div>

          ${!isSpot && w.items.length ? `
            <div class="confirm-lock-note">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="4" y="11" width="16" height="10" rx="2" />
                <path d="M8 11V7a4 4 0 0 1 8 0v4" />
              </svg>
              <span>PR ${w.items.length === 1 ? 'line' : 'lines'} <strong>${esc([...new Set(w.items.map(i => i.pr))].join(', '))}</strong> ${w.items.length === 1 ? 'is' : 'are'} allocated &amp; locked to <strong>${esc(newCode)}</strong>.</span>
            </div>
          ` : ''}
        `,
        footerHtml: `
          <button type="button" class="btn btn-outline btn-sm confirm-btn-sec" id="pubStayBtn">Close</button>
          <button type="button" class="btn btn-primary btn-sm confirm-btn-pri" id="pubDoneBtn">Go to All RFQs →</button>
        `
      });
      document.getElementById('pubStayBtn')?.addEventListener('click', () => {
        state.rfqWiz = null;
        state.rfqStep = 1;
        closeModal();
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
