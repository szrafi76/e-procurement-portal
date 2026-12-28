<script>
	import { goto } from '$app/navigation';
	import { appState, showToast } from '$lib/stores/app.svelte.js';

	const pr = $derived(
		appState.requisitions.find((r) => r.uid === appState.activePrUid) || appState.requisitions[1]
	);
</script>

<div class="pr-header">
	<div class="pr-header-left">
		<button type="button" class="pr-back-btn" onclick={() => goto('/requisitions')}>
			← Back to Requisitions
		</button>
		<div>
			<div class="pr-title-row">
				<h1 class="pr-title">PR {pr.prNo} · {pr.title}</h1>
				<span class="status-badge status-green"><span class="status-dot"></span>{pr.status}</span>
			</div>
			<p class="pr-sub">
				Item 10 &amp; 20 · Material {pr.code} · Purchase Group {pr.pg} ({pr.pgDesc}) · Synced from Core ERP (Oracle / SAP)
			</p>
		</div>
	</div>
	<div class="header-actions">
		<button type="button" class="btn btn-outline btn-sm" onclick={() => showToast(`Exported PR-${pr.prNo}.pdf`, 'info')}>
			Export PR PDF
		</button>
		<button type="button" class="btn btn-primary btn-sm" onclick={() => goto('/rfqs/new')}>
			+ Create Combined RFQ
		</button>
	</div>
</div>

<div class="pr-kpi-grid">
	<div class="pr-kpi-card">
		<div class="pr-kpi-label">Requester</div>
		<div class="pr-kpi-val">{pr.requester || 'Asif Mahmud'}</div>
		<div class="pr-kpi-sub">Supply Chain Planning · Emp #SC-408</div>
	</div>
	<div class="pr-kpi-card">
		<div class="pr-kpi-label">Factory / Plant</div>
		<div class="pr-kpi-val">{pr.plant || 'Gazipur Refinery Plant (P100)'}</div>
		<div class="pr-kpi-sub">Dhaka Division · Storage Loc: RM01</div>
	</div>
	<div class="pr-kpi-card">
		<div class="pr-kpi-label">Requisition Time</div>
		<div class="pr-kpi-val">{pr.reqDate} · {pr.reqTime}</div>
		<div class="pr-kpi-sub red">Waiting {pr.waiting} · Need by {pr.expDelivery}</div>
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
						<tr>
							<th>Item</th>
							<th>Qty</th>
							<th>Est. Rate</th>
							<th>Line Total</th>
							<th>Cost Center</th>
							<th>RFQ</th>
						</tr>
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
			<p class="pr-note-text">
				"Line 1 sugar batch is needed for Q1 beverage bottling run. Food-grade CO2 tanker unloading requires pressure gauge log on arrival."
			</p>
			<div class="pr-note-files">
				<button type="button" class="pr-file-link" onclick={() => showToast('Opening Sugar_ICUMSA45_Spec_Sheet.pdf', 'info')}>
					Sugar_ICUMSA45_Spec_Sheet.pdf
				</button>
				<button type="button" class="pr-file-link" onclick={() => showToast('Opening Gazipur_Plant_Safety_SOP.pdf', 'info')}>
					Gazipur_Plant_Safety_SOP.pdf
				</button>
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
			<div class="pr-kpi-sub" style="margin-top:0">
				asif.mahmud@avl.com · +880 1711-000408<br />
				Shift: Day A · Plant Admin Desk Ext. 412
			</div>
		</div>

		<button type="button" class="pr-proceed-btn" onclick={() => goto('/rfqs/new')}>
			Proceed to RFQ Scope &amp; Items ›
		</button>
	</aside>
</div>
