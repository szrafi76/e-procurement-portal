<script>
	import { EPROC_DATA } from '$lib/data/eprocData.js';
	import { appState, getNow12Hour, openModal, closeModal, showToast } from '$lib/stores/app.svelte.js';

	let q = $state('');
	let vendorFilter = $state('');
	let grnFilter = $state('');

	const parseBdt = (str) => Number(String(str || '').replace(/[^\d.]/g, '')) || 0;
	const formatBdt = (n) => 'BDT ' + Math.round(n).toLocaleString('en-IN');

	const tab = $derived(appState.ordersTab || 'pos');
	const poRows = $derived(appState.orders || []);
	const invRows = EPROC_DATA.invoices || [];
	const vendors = $derived([...new Set([...poRows.map((o) => o.vendor), ...invRows.map((i) => i.vendor)])]);
	const grnStatuses = $derived([...new Set(poRows.map((o) => o.status))]);
	const totalPoVal = $derived(poRows.reduce((s, o) => s + parseBdt(o.value), 0));

	const fPos = $derived(
		poRows.filter((o) => {
			const low = q.toLowerCase();
			const mQ = !q || `${o.po} ${o.vendor} ${o.rfq} ${o.grn} ${o.vmeta}`.toLowerCase().includes(low);
			return mQ && (!vendorFilter || o.vendor === vendorFilter) && (!grnFilter || o.status === grnFilter);
		})
	);
	const fInvs = $derived(
		invRows.filter((i) => {
			const low = q.toLowerCase();
			const mQ = !q || `${i.inv} ${i.po} ${i.vendor} ${i.status} ${i.match}`.toLowerCase().includes(low);
			return mQ && (!vendorFilter || i.vendor === vendorFilter);
		})
	);
	const shownCount = $derived(tab === 'pos' ? fPos.length : fInvs.length);

	function openGrn(grn) {
		openModal({
			title: `Goods Receipt Note — ${grn}`,
			subtitle: '3-Way Match verified in Core ERP',
			bodyHtml: `<div class="info-strip">Received quantity matches Purchase Order &amp; Quality Inspection passed at Gazipur Gate B.</div>`,
			footerHtml: `<button class="btn btn-primary btn-sm" id="grnClose">Close</button>`
		});
		document.getElementById('grnClose')?.addEventListener('click', closeModal);
	}
</script>

{#snippet chev()}
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6" /></svg>
{/snippet}

<div class="te-page-shell">
	<div class="te-header">
		<h1 class="te-title">POs and invoices</h1>
		<p class="te-subtitle">Track released Purchase Orders, Goods Receipt Notes (GRN), and 3-way invoice matching</p>
	</div>

	<div class="te-tabs-bar">
		<div class="te-tabs-left" role="tablist">
			<button type="button" class={['te-tab-pill', tab === 'pos' && 'active']} onclick={() => (appState.ordersTab = 'pos')}>
				POs <span class="te-tab-count">{poRows.length}</span>
			</button>
			<button type="button" class={['te-tab-pill', tab === 'invoices' && 'active']} onclick={() => (appState.ordersTab = 'invoices')}>
				Invoices <span class="te-tab-count blue">{invRows.length}</span>
			</button>
		</div>
		<div class="te-status-chips">
			<span class="aw-ready-chip">Active PO Value: <strong>{formatBdt(totalPoVal)}</strong></span>
			<button type="button" class="po-sync-btn" onclick={() => showToast(`PO & GRN status refreshed at ${getNow12Hour()}.`)}>
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
					<path d="M21 12a9 9 0 0 1-15.4 6.4M3 12a9 9 0 0 1 15.4-6.4" />
					<path d="M18 2v4h-4M6 22v-4h4" />
				</svg>
				Sync PO status
			</button>
		</div>
	</div>

	<div class="te-card">
		<div class="te-toolbar">
			<div class="te-tb-left">
				<input type="text" class="te-search" bind:value={q} placeholder="Search PO number, vendor, RFQ or GRN..." autocomplete="off" style="width:270px" />
				<div class="te-select-wrap">
					<select class="te-select" bind:value={vendorFilter} aria-label="Filter by vendor">
						<option value="">All Vendors</option>
						{#each vendors as v}<option value={v}>{v}</option>{/each}
					</select>
					{@render chev()}
				</div>
				{#if tab === 'pos'}
					<div class="te-select-wrap">
						<select class="te-select" bind:value={grnFilter} aria-label="Filter by GRN status">
							<option value="">All GRN Status</option>
							{#each grnStatuses as g}<option value={g}>{g}</option>{/each}
						</select>
						{@render chev()}
					</div>
				{/if}
			</div>
			<div class="te-tb-right">
				<button
					type="button"
					class="aw-export-btn"
					onclick={() => showToast(`Exported ${shownCount} ${tab === 'pos' ? 'PO' : 'invoice'} record(s) (CSV)`, 'info')}
				>
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
						<path d="M12 3v12m0 0l-4-4m4 4l4-4M4 19h16" />
					</svg>
					Export
				</button>
			</div>
		</div>

		<div class="te-table-wrap">
			{#if tab === 'pos'}
				<table class="te-table">
					<thead>
						<tr>
							<th>PO</th><th>Date</th><th>Vendor</th><th>RFQ</th><th>Qty</th>
							<th style="text-align:right;color:#2563EB">Value</th>
							<th>GRN</th><th>Status</th><th>Action</th>
						</tr>
					</thead>
					<tbody>
						{#if fPos.length === 0}
							<tr><td colspan="9" class="te-empty">No purchase orders match your filter.</td></tr>
						{:else}
							{#each fPos as o (o.po)}
								<tr class="accent-green">
									<td>
										<div class="te-row-title" style="font-size:12.5px;font-variant-numeric:tabular-nums">{o.po}</div>
										<div class="te-time" style="margin-top:2px">{o.type}</div>
									</td>
									<td style="color:#334155;white-space:nowrap">{o.date}</td>
									<td>
										<div class="te-row-title" style="font-size:12.5px">{o.vendor}</div>
										<div class="te-time" style="margin-top:2px">{o.vmeta}</div>
									</td>
									<td><span class="te-rfq-pill">{o.rfq}</span></td>
									<td style="font-weight:700;color:#0F172A;font-variant-numeric:tabular-nums">{o.qty}</td>
									<td style="text-align:right;font-weight:800;color:#0F172A;font-variant-numeric:tabular-nums;white-space:nowrap">{o.value}</td>
									<td style="font-weight:600;color:#334155;font-variant-numeric:tabular-nums">{o.grn}</td>
									<td><span class="te-status-pill green">{o.status}</span></td>
									<td style="text-align:right">
										<button type="button" class="te-btn-outline" onclick={() => openGrn(o.grn)}>View GRN ›</button>
									</td>
								</tr>
							{/each}
						{/if}
					</tbody>
				</table>
			{:else}
				<table class="te-table">
					<thead>
						<tr>
							<th>Invoice</th><th>PO Ref</th><th>Vendor</th><th>Date</th>
							<th style="text-align:right;color:#2563EB">Amount</th>
							<th>Match</th><th>Status</th>
						</tr>
					</thead>
					<tbody>
						{#if fInvs.length === 0}
							<tr><td colspan="7" class="te-empty">No invoices match your filter.</td></tr>
						{:else}
							{#each fInvs as i (i.inv)}
								<tr class="accent-green">
									<td class="te-row-title" style="font-size:12.5px">{i.inv}</td>
									<td style="font-weight:600;color:#334155;font-variant-numeric:tabular-nums">{i.po}</td>
									<td class="te-row-title" style="font-size:12.5px">{i.vendor}</td>
									<td style="color:#334155;white-space:nowrap">{i.date}</td>
									<td style="text-align:right;font-weight:800;color:#0F172A;font-variant-numeric:tabular-nums;white-space:nowrap">{i.amount}</td>
									<td><span class="ve-group-pill">{i.match}</span></td>
									<td><span class="te-status-pill green">{i.status}</span></td>
								</tr>
							{/each}
						{/if}
					</tbody>
				</table>
			{/if}
		</div>

		<div class="te-footer">
			<span class="te-foot-text">{shownCount === 0 ? '0 of 0' : `1–${shownCount} of ${shownCount}`}</span>
			<div class="te-foot-right">
				<div class="te-select-wrap">
					<select class="te-page-size" aria-label="Rows per page"><option>20</option><option>50</option></select>
					{@render chev()}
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
