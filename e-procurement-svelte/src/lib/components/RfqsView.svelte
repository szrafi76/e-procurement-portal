<script>
	import { goto } from '$app/navigation';
	import Pagination from '$lib/components/Pagination.svelte';
	import { badgeClass } from '$lib/utils/format.js';
	import { appState, showToast } from '$lib/stores/app.svelte.js';

	let { mode = 'all' } = $props();
	let query = $state('');

	const heading = $derived(
		mode === 'live' ? 'Live Auctions' : mode === 'ready' ? 'Ready to Open' : 'RFQs'
	);

	const tabs = $derived([
		['All', appState.rfqs.length],
		['Draft', 4],
		['In Progress', 3],
		['Open', 3],
		['Canceled', 1]
	]);

	const list = $derived.by(() => {
		let items = appState.rfqs;
		if (mode === 'live') items = items.filter((r) => r.status === 'Bidding');
		else if (mode === 'ready') items = items.filter((r) => ['In Progress', 'Bidding'].includes(r.status));
		else if (appState.rfqTab !== 'All') items = items.filter((r) => r.status === appState.rfqTab);
		const q = query.trim().toLowerCase();
		if (!q) return items;
		return items.filter((r) => `${r.code} ${r.title} ${r.fromPr} ${r.pg}`.toLowerCase().includes(q));
	});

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

<div class="table-card full-height">
	<div class="table-toolbar">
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
			<button type="button" class="btn btn-outline btn-sm" onclick={() => showToast('All filters active.', 'info')}>
				Filters
			</button>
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
				{/each}
			</tbody>
		</table>
	</div>

	<Pagination countText="1–{list.length} of {list.length}" />
</div>
