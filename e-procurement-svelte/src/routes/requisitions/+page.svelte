<script>
	import { goto } from '$app/navigation';
	import Pagination from '$lib/components/Pagination.svelte';
	import { badgeClass } from '$lib/utils/format.js';
	import { appState, showToast, exportCsv } from '$lib/stores/app.svelte.js';

	const all = $derived(appState.requisitions);
	const counts = $derived({
		Open: all.filter((r) => r.status === 'Open').length,
		'In-Progress': 7,
		Processed: 1,
		Cancelled: 1,
		All: 22
	});
	const categories = $derived([...new Set(all.map((r) => r.category))]);

	const filtered = $derived(
		all.filter((r) => {
			const mTab = appState.reqTab === 'All' || r.status === appState.reqTab;
			const mCat = !appState.categoryFilter || r.category === appState.categoryFilter;
			const mPg = appState.reqPg === 'All' || r.pg === appState.reqPg;
			const q = (appState.reqQuery || '').toLowerCase();
			const mQ = !q || `${r.prNo} ${r.title} ${r.code} ${r.category}`.toLowerCase().includes(q);
			return mTab && mCat && mPg && mQ;
		})
	);

	const selected = $derived(all.filter((r) => r.selected));
	const selSum = $derived(selected.reduce((s, r) => s + r.totalNum, 0));
	const allVisibleSelected = $derived(filtered.length > 0 && filtered.every((r) => r.selected));

	function openPr(uid) {
		appState.activePrUid = uid;
		goto('/requisitions/details');
	}

	function newRfq() {
		appState.rfqWiz = null;
		appState.rfqStep = 1;
		goto('/rfqs/new');
	}

	function combineRfq() {
		const nums = appState.rfqs.map((r) => Number(String(r.code || '').replace(/\D/g, '')) || 0);
		appState.rfqStep = 1;
		appState.rfqWiz = {
			code: `RFQ-${Math.max(1047, ...nums) + 1}`,
			title:
				selected.map((s) => s.title).slice(0, 1).join('') +
				(selected.length > 1 ? ` and ${selected.length - 1} more` : ''),
			category: 'Raw Material',
			pg: 'RM · Raw Material',
			sourceMode: 'pr',
			template: 'TP-01',
			optTrend: true,
			optCost: true,
			allowPartial: true,
			items: selected.map((r) => ({
				uid: r.uid,
				pr: r.prNo,
				itemNo: r.itemNo,
				name: r.title,
				code: `${r.code} · ${r.category}`,
				qty: r.qty,
				plant: 'P100',
				totalLakh: +(r.totalNum / 100000).toFixed(2),
				delivery: r.expDelivery,
				specTpl: 'TS-01 · Refined sugar (5 criteria · 100 pts)',
				priceTpl: 'Local supply, standard',
				costTpl: 'Ingredient breakdown'
			})),
			spotItems: [
				{
					code: '100231 · Refined sugar, ICUMSA 45',
					qty: 500,
					uom: 'KG',
					plant: 'P100 · Dhaka beverage plant',
					needBy: '2026-12-22',
					estLakh: 5.15
				}
			],
			vendors: [
				{ id: 'v1', name: 'Delta Agro Foods', erp: '210045', enlisted: true, groups: 'Flour and grains, Oils and fats', contact: 'Rashed Karim', email: 'sales@deltaagro.example', rating: '4.5', invited: true, excludeReason: '' },
				{ id: 'v2', name: 'Meghna Oil Refinery', erp: '210089', enlisted: true, groups: 'Oils and fats', contact: 'Nadia Islam', email: 'nadia@meghnaoil.example', rating: '4.3', invited: true, excludeReason: '' },
				{ id: 'v3', name: 'Rupsha Trading', erp: '210177', enlisted: true, groups: 'Oils and fats, Cocoa', contact: 'Arif Chowdhury', email: 'arif@rupsha.example', rating: 'Paused', invited: false, excludeReason: 'Capacity hold (Q1)' },
				{ id: 'v4', name: 'Padma Edible Oils', erp: '210312', enlisted: true, groups: 'Oils and fats, Flour and grains', contact: 'Jahid Hossain', email: 'jahid@padmaoils.example', rating: '4.1', invited: true, excludeReason: '' },
				{ id: 'v5', name: 'Bengal Cocoa & Ingredients', erp: '', enlisted: false, groups: 'Cocoa', contact: 'Tanvir Ahmed', email: 'tanvir@bengalcocoa.example · +880 1711-009922', rating: 'Pending KYC', invited: true, excludeReason: '' }
			],
			method: 'Sealed Quote',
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
		goto('/rfqs/new');
	}

	function toggleAll(checked) {
		filtered.filter((r) => !r.rfq.startsWith('draft')).forEach((r) => (r.selected = checked));
	}

	function clearAll() {
		all.forEach((r) => (r.selected = false));
	}

	function doExport() {
		exportCsv('requisitions.csv', [
			['PR No', 'Item', 'Title', 'Category', 'Total', 'Delivery', 'Req Time', 'Status'],
			...filtered.map((r) => [r.prNo, r.itemNo, r.title, r.category, r.total, r.expDelivery, r.reqTime, r.status])
		]);
	}

	function resetFilters() {
		appState.reqQuery = '';
		appState.reqPg = 'All';
		appState.categoryFilter = null;
		appState.reqTab = 'Open';
	}
</script>

<div class="page-header">
	<div>
		<div class="page-title-row">
			<h1 class="page-title">Requisitions</h1>
			<div class="tab-row" style="margin:0">
				{#each Object.entries(counts) as [k, disp]}
					<button
						type="button"
						class={['tab-pill', appState.reqTab === k && 'active']}
						onclick={() => (appState.reqTab = k)}
					>
						{k} <span class="tab-count">{disp}</span>
					</button>
				{/each}
			</div>
		</div>
		{#if appState.categoryFilter}
			<p class="page-subtitle">Filtered by category: <strong>{appState.categoryFilter}</strong></p>
		{/if}
	</div>
	<div class="header-actions">
		{#if appState.categoryFilter}
			<button type="button" class="btn btn-outline btn-sm" onclick={() => (appState.categoryFilter = null)}>
				Clear Category
			</button>
		{/if}
		<span class="kpi-chip">ERP Synced</span>
		<button type="button" class="btn btn-primary btn-sm" onclick={newRfq}>
			+ Create RFQ
			{#if selected.length > 0}
				<span class="tab-count" style="background:rgba(255,255,255,.22);color:#fff">{selected.length} PRs</span>
			{/if}
		</button>
	</div>
</div>

<div class="table-card full-height">
	<div class="req-toolbar">
		<div class="req-tb-left">
			<div class="req-tb-search">
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
					<circle cx="11" cy="11" r="8" />
					<path d="M21 21l-4.35-4.35" />
				</svg>
				<input bind:value={appState.reqQuery} placeholder="Search PR, item, IO..." autocomplete="off" />
			</div>
			<div class="req-tb-select-wrap">
				<select class="req-tb-select" bind:value={appState.reqPg} aria-label="Purchase group">
					<option value="All">All purchase groups</option>
					<option value="RM">RM · Raw Material</option>
					<option value="BNDM">BNDM · Service &amp; Indirect</option>
					<option value="SNIM">SNIM · Safety &amp; Indirect</option>
				</select>
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
					<path d="M6 9l6 6 6-6" />
				</svg>
			</div>
			<div class="req-tb-select-wrap">
				<select
					class="req-tb-select"
					value={appState.categoryFilter || ''}
					onchange={(e) => (appState.categoryFilter = e.target.value || null)}
					aria-label="Item group"
				>
					<option value="">All item groups</option>
					{#each categories as c}
						<option value={c}>{c}</option>
					{/each}
				</select>
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
					<path d="M6 9l6 6 6-6" />
				</svg>
			</div>
			<button type="button" class="req-tb-btn" onclick={resetFilters} title="Reset filters">
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
					<line x1="4" y1="7" x2="20" y2="7" />
					<circle cx="9" cy="7" r="2" fill="#fff" />
					<line x1="4" y1="17" x2="20" y2="17" />
					<circle cx="15" cy="17" r="2" fill="#fff" />
				</svg>
				<span>Filters</span>
			</button>
		</div>
		<div class="req-tb-divider"></div>
		<div class="req-tb-right">
			<button type="button" class="req-tb-btn" onclick={() => showToast('Grouped by Purchase Group (RM / BNDM).', 'info')}>
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
					<polygon points="12 2 2 7 12 12 22 7 12 2" />
					<polyline points="2 17 12 22 22 17" />
					<polyline points="2 12 12 17 22 12" />
				</svg>
				<span>Group</span>
				<svg class="req-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
					<path d="M6 9l6 6 6-6" />
				</svg>
			</button>
			<button type="button" class="req-tb-btn">
				<span class="req-muted">Sort:</span>
				<span>Need by ↑</span>
				<svg class="req-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
					<path d="M6 9l6 6 6-6" />
				</svg>
			</button>
			<button type="button" class="req-tb-btn" onclick={() => showToast('All 11 columns visible.', 'info')}>
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
					<rect x="3" y="3" width="18" height="18" rx="2" />
					<line x1="12" y1="3" x2="12" y2="21" />
				</svg>
				<span>Columns</span>
			</button>
			<button type="button" class="req-tb-btn" onclick={() => showToast('Saved view: Default Open PRs.', 'info')}>
				<span>Views</span>
				<svg class="req-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
					<path d="M6 9l6 6 6-6" />
				</svg>
			</button>
			<button type="button" class="req-tb-export" onclick={doExport}>
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
					<path d="M12 3v12" />
					<polyline points="7 10 12 15 17 10" />
					<path d="M5 21h14" />
				</svg>
				<span>Export</span>
			</button>
		</div>
	</div>

	<div class="table-scroll">
		<table class="data-table">
			<thead>
				<tr>
					<th style="width:44px">
						{#if selected.length > 0 && !allVisibleSelected}
							<button type="button" class="indet-check" onclick={clearAll} title="Clear selection">−</button>
						{:else}
							<input
								type="checkbox"
								class="approvals-checkbox"
								checked={allVisibleSelected}
								onchange={(e) => toggleAll(e.target.checked)}
							/>
						{/if}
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
				{#each filtered as r (r.uid)}
					<tr class={r.selected ? 'selected' : ''}>
						<td>
							{#if r.rfq.startsWith('draft')}
								<span class="lock-box" title="Locked in {r.rfq}">
									<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
										<rect x="4" y="11" width="16" height="10" rx="2" />
										<path d="M8 11V7a4 4 0 018 0v4" />
									</svg>
								</span>
							{:else}
								<input type="checkbox" class="approvals-checkbox" bind:checked={r.selected} />
							{/if}
						</td>
						<td>
							<button
								type="button"
								class={r.selected ? 'cell-link' : 'cell-primary'}
								style="background:none;border:none;padding:0;cursor:pointer;text-align:left"
								onclick={() => openPr(r.uid)}
							>
								{r.prNo}
							</button>
							<div class="cell-sub">{r.itemNo}</div>
						</td>
						<td>
							<div class="cell-primary">{r.title}</div>
							<div class="cell-sub">{r.code} · {r.category}</div>
						</td>
						<td>
							<div class="cell-primary" style="font-variant-numeric:tabular-nums">{r.total}</div>
							<div class="cell-sub">{r.qty}</div>
						</td>
						<td>
							<div class="cell-primary">{r.expDelivery}</div>
							<div class={r.dueNote.includes('6') ? 'cell-amber' : 'cell-sub'}>{r.dueNote}</div>
						</td>
						<td>
							<div class="cell-primary">{r.reqTime}</div>
							<div class="cell-sub">{r.reqDate}</div>
						</td>
						<td>
							<span class={['num-pill', r.waitTone === 'red' ? 'red' : r.waitTone === 'amber' ? 'amber' : '']}>
								{r.waiting}
							</span>
						</td>
						<td>
							<div class="cell-primary">{r.pg}</div>
							<div class="cell-sub">{r.pgDesc}</div>
						</td>
						<td>
							<span class={['status-badge', badgeClass(r.status)]}>
								<span class="status-dot"></span>{r.status}
							</span>
						</td>
						<td>
							{#if r.rfq !== '—'}
								<button
									type="button"
									class="cell-blue"
									style="background:none;border:none;padding:0;cursor:pointer"
									onclick={() => goto('/rfqs')}
								>
									{r.rfq}
								</button>
							{:else}
								—
							{/if}
						</td>
						<td>
							<button
								type="button"
								class={['ap-action-btn', r.uid === '10004512-10' && r.selected ? 'ap-btn-approve' : 'ap-btn-review']}
								onclick={() => openPr(r.uid)}
							>
								Details ›
							</button>
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>

	{#if selected.length > 0}
		<div class="selection-bar-wrap">
			<div class="selection-bar">
				<span class="sel-count">{selected.length}</span>
				<div>
					<div class="cell-primary">PR items selected</div>
					<div class="cell-sub">Total Value: BDT {selSum.toLocaleString('en-IN')}</div>
				</div>
				<button type="button" class="btn btn-primary btn-sm" onclick={combineRfq}>+ Create Combined RFQ</button>
				<button type="button" class="btn btn-outline btn-sm" onclick={doExport}>Export CSV</button>
				<button type="button" class="btn btn-outline btn-xs" onclick={clearAll} title="Clear selection" aria-label="Clear selection"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" style="width:12px;height:12px;display:block" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg></button>
			</div>
		</div>
	{/if}

	<Pagination countText="1–{filtered.length} of {filtered.length}" />
</div>
