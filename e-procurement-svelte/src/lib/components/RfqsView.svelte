<script>
	import { goto } from '$app/navigation';
	import Pagination from '$lib/components/Pagination.svelte';
	import { badgeClass } from '$lib/utils/format.js';
	import { appState } from '$lib/stores/app.svelte.js';

	let { mode = 'all' } = $props();
	let query = $state('');

	// Filter popover & dropdown state
	const DEFAULT_FROM = '2026-11-29';
	const DEFAULT_TO = '2027-01-29';

	let filtersOpen = $state(false);
	let openMenu = $state(null); // null | 'pg' | 'cat' | 'method' | 'pr'

	let filterPg = $state('ALL');
	let filterCat = $state('ALL');
	let filterMethod = $state('ALL');
	let filterPr = $state('ALL');
	let deadlineFrom = $state(DEFAULT_FROM);
	let deadlineTo = $state(DEFAULT_TO);

	let pgSearch = $state('');
	let catSearch = $state('');
	let prSearch = $state('');

	const PG_OPTIONS = [
		{ value: 'ALL', label: 'All purchase groups' },
		{ value: 'RM', label: 'RM · Raw Material' },
		{ value: 'SNIM', label: 'SNIM · Service and indirect material' },
		{ value: 'CAPEX', label: 'CAPEX · Capex' }
	];

	const METHOD_OPTIONS = [
		{ value: 'ALL', label: 'Any method' },
		{ value: 'Sealed quotation', label: 'Sealed quotation' },
		{ value: 'Bidding', label: 'Bidding' }
	];

	const PR_OPTIONS = [
		{ value: 'ALL', label: 'With or without PR' },
		{ value: 'Yes', label: 'From PR' },
		{ value: 'No', label: 'Without PR' }
	];

	const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
	const MONTH_MAP = {
		jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
		jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11
	};

	const categoryOptions = $derived.by(() => {
		const uniq = new Set();
		for (const r of appState.rfqs) {
			if (r.category) uniq.add(r.category);
		}
		return [
			{ value: 'ALL', label: 'All categories' },
			...Array.from(uniq).sort().map((c) => ({ value: c, label: c }))
		];
	});

	const filteredPgOptions = $derived.by(() => {
		const s = pgSearch.trim().toLowerCase();
		if (!s) return PG_OPTIONS;
		return PG_OPTIONS.filter((o) => o.label.toLowerCase().includes(s));
	});

	const filteredCatOptions = $derived.by(() => {
		const s = catSearch.trim().toLowerCase();
		if (!s) return categoryOptions;
		return categoryOptions.filter((o) => o.label.toLowerCase().includes(s));
	});

	const filteredPrOptions = $derived.by(() => {
		const s = prSearch.trim().toLowerCase();
		if (!s) return PR_OPTIONS;
		return PR_OPTIONS.filter((o) => o.label.toLowerCase().includes(s));
	});

	const pgLabel = $derived(PG_OPTIONS.find((o) => o.value === filterPg)?.label || 'All purchase groups');
	const catLabel = $derived(categoryOptions.find((o) => o.value === filterCat)?.label || 'All categories');
	const methodLabel = $derived(METHOD_OPTIONS.find((o) => o.value === filterMethod)?.label || 'Any method');
	const prLabel = $derived(PR_OPTIONS.find((o) => o.value === filterPr)?.label || 'With or without PR');

	const activeFilterCount = $derived.by(() => {
		let count = 0;
		if (filterPg !== 'ALL') count++;
		if (filterCat !== 'ALL') count++;
		if (filterMethod !== 'ALL') count++;
		if (filterPr !== 'ALL') count++;
		if (deadlineFrom !== DEFAULT_FROM || deadlineTo !== DEFAULT_TO) count++;
		return count;
	});

	const heading = $derived(
		mode === 'live' ? 'Live Auctions' : mode === 'ready' ? 'Ready to Open' : 'RFQs'
	);

	const tabs = $derived([
		['All', appState.rfqs.length],
		['Draft', appState.rfqs.filter((r) => r.status === 'Draft').length],
		['In Progress', appState.rfqs.filter((r) => r.status === 'In Progress').length],
		['Open', appState.rfqs.filter((r) => r.status === 'Open').length],
		['Canceled', appState.rfqs.filter((r) => r.status === 'Canceled').length]
	]);

	function formatDisplayDate(iso) {
		if (!iso) return '—';
		const [y, m, d] = iso.split('-').map(Number);
		if (!y || !m || !d) return iso;
		return `${String(d).padStart(2, '0')}-${MONTHS[m - 1]}-${y}`;
	}

	function parseDeadline(str) {
		if (!str || str === '—') return null;
		const m = String(str).trim().match(/^(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})$/);
		if (!m) return null;
		const day = Number(m[1]);
		const mon = MONTH_MAP[m[2].toLowerCase()];
		const year = Number(m[3]);
		if (mon === undefined) return null;
		return new Date(year, mon, day);
	}

	function parseIsoDate(iso) {
		if (!iso) return null;
		const [y, m, d] = iso.split('-').map(Number);
		if (!y || !m || !d) return null;
		return new Date(y, m - 1, d);
	}

	const list = $derived.by(() => {
		let items = appState.rfqs;
		if (mode === 'live') items = items.filter((r) => r.status === 'Bidding');
		else if (mode === 'ready') items = items.filter((r) => ['In Progress', 'Bidding'].includes(r.status));
		else if (appState.rfqTab !== 'All') items = items.filter((r) => r.status === appState.rfqTab);

		if (filterPg !== 'ALL') items = items.filter((r) => r.pg === filterPg);
		if (filterCat !== 'ALL') items = items.filter((r) => r.category === filterCat);
		if (filterMethod !== 'ALL') {
			items = items.filter((r) => (r.method || 'Sealed quotation') === filterMethod);
		}
		if (filterPr !== 'ALL') items = items.filter((r) => r.fromPr === filterPr);

		const datesChanged = deadlineFrom !== DEFAULT_FROM || deadlineTo !== DEFAULT_TO;
		if (datesChanged) {
			const fromDt = parseIsoDate(deadlineFrom);
			const toDt = parseIsoDate(deadlineTo);
			items = items.filter((r) => {
				if (r.status === 'Draft' || !r.deadline || r.deadline === '—') return true;
				const dl = parseDeadline(r.deadline);
				if (!dl) return true;
				if (fromDt && dl < fromDt) return false;
				if (toDt && dl > toDt) return false;
				return true;
			});
		}

		const q = query.trim().toLowerCase();
		if (!q) return items;
		return items.filter((r) =>
			`${r.code} ${r.title} ${r.fromPr} ${r.pg} ${r.category || ''} ${r.method || ''}`
				.toLowerCase()
				.includes(q)
		);
	});

	function autofocus(node) {
		node.focus();
		return {};
	}

	function toggleFilters(e) {
		e.stopPropagation();
		filtersOpen = !filtersOpen;
		if (!filtersOpen) openMenu = null;
	}

	function toggleSubMenu(name, e) {
		e.stopPropagation();
		openMenu = openMenu === name ? null : name;
		if (openMenu === 'pg') pgSearch = '';
		if (openMenu === 'cat') catSearch = '';
		if (openMenu === 'pr') prSearch = '';
	}

	function clearFilters() {
		filterPg = 'ALL';
		filterCat = 'ALL';
		filterMethod = 'ALL';
		filterPr = 'ALL';
		deadlineFrom = DEFAULT_FROM;
		deadlineTo = DEFAULT_TO;
		pgSearch = '';
		catSearch = '';
		prSearch = '';
		openMenu = null;
	}

	function onDocClick(e) {
		if (!e.target.closest('.rfq-filter-wrap')) {
			filtersOpen = false;
			openMenu = null;
		} else if (!e.target.closest('.rfq-dd')) {
			openMenu = null;
		}
	}

	function onDocKeydown(e) {
		if (e.key === 'Escape') {
			if (openMenu) openMenu = null;
			else filtersOpen = false;
		}
	}

	function openRfq(code) {
		if (code === 'RFQ-1039') goto('/evaluations/technical/sheet');
		else if (code === 'RFQ-1037') goto('/evaluations/commercial/sheet');
		else goto('/rfqs/new');
	}

	function newRfq() {
		appState.rfqWiz = null;
		appState.rfqStep = 1;
		goto('/rfqs/new');
	}
</script>

<svelte:document onclick={onDocClick} onkeydown={onDocKeydown} />

<div class="page-header">
	<div class="page-title-row">
		<h1 class="page-title">{heading}</h1>
		{#if mode === 'all'}
			<div class="tab-row" style="margin:0">
				{#each tabs as [t, n]}
					<button
						type="button"
						class={['tab-pill', appState.rfqTab === t && 'active']}
						onclick={() => (appState.rfqTab = t)}
					>
						{t} <span class="tab-count">{n}</span>
					</button>
				{/each}
			</div>
		{/if}
	</div>
	<button type="button" class="btn btn-primary btn-sm" onclick={newRfq}>+ New RFQ</button>
</div>

<div class="table-card full-height rfq-table-card">
	<div class="table-toolbar rfq-toolbar">
		<div class="toolbar-left">
			<div class="smart-search-wrap" style="max-width:340px">
				<svg class="smart-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
					<circle cx="11" cy="11" r="8" />
					<path d="M21 21l-4.35-4.35" />
				</svg>
				<input class="smart-search-input" bind:value={query} placeholder="Search RFQ, name, item, PR no." autocomplete="off" />
				{#if query}
					<div class="smart-search-right">
						<span class="smart-search-count">{list.length}</span>
						<button type="button" class="smart-search-clear" onclick={() => (query = '')} title="Clear">
							<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" style="width:12px;height:12px">
								<path d="M4 4l8 8M12 4l-8 8" />
							</svg>
						</button>
					</div>
				{/if}
			</div>

			<div class="rfq-filter-wrap">
				<button
					type="button"
					class="btn btn-outline btn-sm rfq-filter-btn"
					class:active={filtersOpen || activeFilterCount > 0}
					aria-expanded={filtersOpen}
					aria-haspopup="dialog"
					onclick={toggleFilters}
				>
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:14px;height:14px" aria-hidden="true">
						<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
					</svg>
					<span>Filters</span>
					{#if activeFilterCount > 0}
						<span class="rfq-filter-count">{activeFilterCount}</span>
					{/if}
				</button>

				{#if filtersOpen}
					<div class="rfq-filter-popover" role="dialog" aria-label="RFQ filters">
						<!-- Purchase group -->
						<div class="rfq-f-field">
							<span class="rfq-f-label">Purchase group</span>
							<div class="rfq-dd">
								{#if openMenu === 'pg'}
									<input
										class="rfq-dd-search"
										type="text"
										placeholder="Search"
										use:autofocus
										bind:value={pgSearch}
										autocomplete="off"
									/>
									<div class="rfq-dd-list" role="listbox">
										{#each filteredPgOptions as opt (opt.value)}
											<button
												type="button"
												role="option"
												aria-selected={filterPg === opt.value}
												class="rfq-dd-opt"
												class:selected={filterPg === opt.value}
												onclick={(e) => {
													e.stopPropagation();
													filterPg = opt.value;
													openMenu = null;
												}}
											>
												{opt.label}
											</button>
										{:else}
											<div class="rfq-dd-empty">No matches</div>
										{/each}
									</div>
								{:else}
									<button
										type="button"
										class="rfq-dd-trigger"
										class:focused={filterPg !== 'ALL'}
										onclick={(e) => toggleSubMenu('pg', e)}
									>
										<span>{pgLabel}</span>
										<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
											<path d="M6 9l6 6 6-6" />
										</svg>
									</button>
								{/if}
							</div>
						</div>

						<!-- Category -->
						<div class="rfq-f-field">
							<span class="rfq-f-label">Category</span>
							<div class="rfq-dd">
								{#if openMenu === 'cat'}
									<input
										class="rfq-dd-search"
										type="text"
										placeholder="Search"
										use:autofocus
										bind:value={catSearch}
										autocomplete="off"
									/>
									<div class="rfq-dd-list" role="listbox">
										{#each filteredCatOptions as opt (opt.value)}
											<button
												type="button"
												role="option"
												aria-selected={filterCat === opt.value}
												class="rfq-dd-opt"
												class:selected={filterCat === opt.value}
												onclick={(e) => {
													e.stopPropagation();
													filterCat = opt.value;
													openMenu = null;
												}}
											>
												{opt.label}
											</button>
										{:else}
											<div class="rfq-dd-empty">No matches</div>
										{/each}
									</div>
								{:else}
									<button
										type="button"
										class="rfq-dd-trigger"
										class:focused={filterCat !== 'ALL'}
										onclick={(e) => toggleSubMenu('cat', e)}
									>
										<span>{catLabel}</span>
										<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
											<path d="M6 9l6 6 6-6" />
										</svg>
									</button>
								{/if}
							</div>
						</div>

						<!-- Method -->
						<div class="rfq-f-field">
							<span class="rfq-f-label">Method</span>
							<div class="rfq-dd">
								<button
									type="button"
									class="rfq-dd-trigger"
									class:open={openMenu === 'method'}
									onclick={(e) => toggleSubMenu('method', e)}
								>
									<span>{methodLabel}</span>
									<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
										<path d="M6 9l6 6 6-6" />
									</svg>
								</button>
								{#if openMenu === 'method'}
									<div class="rfq-dd-list" role="listbox">
										{#each METHOD_OPTIONS as opt (opt.value)}
											<button
												type="button"
												role="option"
												aria-selected={filterMethod === opt.value}
												class="rfq-dd-opt"
												class:selected={filterMethod === opt.value}
												onclick={(e) => {
													e.stopPropagation();
													filterMethod = opt.value;
													openMenu = null;
												}}
											>
												{opt.label}
											</button>
										{/each}
									</div>
								{/if}
							</div>
						</div>

						<!-- From PR -->
						<div class="rfq-f-field">
							<span class="rfq-f-label">From PR</span>
							<div class="rfq-dd">
								{#if openMenu === 'pr'}
									<input
										class="rfq-dd-search"
										type="text"
										placeholder="Search"
										use:autofocus
										bind:value={prSearch}
										autocomplete="off"
									/>
									<div class="rfq-dd-list" role="listbox">
										{#each filteredPrOptions as opt (opt.value)}
											<button
												type="button"
												role="option"
												aria-selected={filterPr === opt.value}
												class="rfq-dd-opt"
												class:selected={filterPr === opt.value}
												onclick={(e) => {
													e.stopPropagation();
													filterPr = opt.value;
													openMenu = null;
												}}
											>
												{opt.label}
											</button>
										{:else}
											<div class="rfq-dd-empty">No matches</div>
										{/each}
									</div>
								{:else}
									<button
										type="button"
										class="rfq-dd-trigger"
										class:focused={filterPr !== 'ALL'}
										onclick={(e) => toggleSubMenu('pr', e)}
									>
										<span>{prLabel}</span>
										<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
											<path d="M6 9l6 6 6-6" />
										</svg>
									</button>
								{/if}
							</div>
						</div>

						<!-- Deadline -->
						<div class="rfq-f-field">
							<span class="rfq-f-label">
								Deadline <span class="rfq-f-hint">· drafts always shown</span>
							</span>
							<div class="rfq-date-row">
								<label class="rfq-date-box">
									<span class="rfq-date-txt">{formatDisplayDate(deadlineFrom)}</span>
									<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
										<rect x="3" y="4" width="18" height="18" rx="2" />
										<path d="M16 2v4M8 2v4M3 10h18" />
									</svg>
									<input type="date" class="rfq-date-native" bind:value={deadlineFrom} aria-label="Deadline from" />
								</label>
								<span class="rfq-date-to">to</span>
								<label class="rfq-date-box">
									<span class="rfq-date-txt">{formatDisplayDate(deadlineTo)}</span>
									<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
										<rect x="3" y="4" width="18" height="18" rx="2" />
										<path d="M16 2v4M8 2v4M3 10h18" />
									</svg>
									<input type="date" class="rfq-date-native" bind:value={deadlineTo} aria-label="Deadline to" />
								</label>
							</div>
						</div>

						<div class="rfq-f-foot">
							<button type="button" class="rfq-clear-btn" onclick={clearFilters}>
								Clear filters
							</button>
						</div>
					</div>
				{/if}
			</div>
		</div>
	</div>

	<div class="table-scroll">
		<table class="data-table">
			<thead>
				<tr>
					<th>RFQ ↓</th>
					<th>Purchase Group</th>
					<th>Floating</th>
					<th>Deadline</th>
					<th>Opened</th>
					<th>From PR</th>
					<th>Status</th>
					<th>Line Item Status</th>
					<th>Lines</th>
					<th>Actions</th>
				</tr>
			</thead>
			<tbody>
				{#each list as r (r.code)}
					<tr>
						<td>
							<div class="cell-primary">{r.title}</div>
							<div class="cell-sub">{r.code}</div>
						</td>
						<td>
							<div class="cell-primary">{r.pg}</div>
							<div class="cell-sub">{r.pgDesc}</div>
						</td>
						<td>{r.floating}</td>
						<td>
							<div class="cell-primary">{r.deadline}</div>
							{#if r.deadlineNote}
								<div class="cell-red">{r.deadlineNote}</div>
							{/if}
						</td>
						<td>{r.opened}</td>
						<td>{r.fromPr}</td>
						<td>
							<span class={['status-badge', badgeClass(r.status)]}>
								<span class="status-dot"></span>{r.status}
							</span>
						</td>
						<td style="font-size:11px;max-width:210px">
							{#if r.lineStatus === 'Processed'}
								<span style="color:var(--green-text);font-weight:600">{r.lineStatus}</span>
							{:else}
								{r.lineStatus}
							{/if}
						</td>
						<td>
							<button
								type="button"
								class="cell-link"
								style="background:none;border:none;padding:0;cursor:pointer"
								onclick={() => openRfq(r.code)}
							>
								{r.lines}
							</button>
						</td>
						<td>
							<button type="button" class="btn btn-outline btn-xs" onclick={() => openRfq(r.code)}>
								Open ›
							</button>
						</td>
					</tr>
				{:else}
					<tr>
						<td colspan="10" style="text-align:center;padding:34px 16px;color:#64748B;font-size:13px">
							No RFQs match the selected filters.
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>

	<Pagination countText="1–{list.length} of {list.length}" />
</div>
