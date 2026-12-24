<script>
	import { goto } from '$app/navigation';
	import { appState, showToast } from '$lib/stores/app.svelte.js';

	const allRows = $derived(appState.commEvaluations || []);
	const categories = $derived([...new Set(allRows.map((e) => e.category))]);

	let activeTab = $state('All');
	let q = $state('');
	let catFilter = $state('');
	let budgetFilter = $state('');
	let sortBy = $state('recent');

	const inApprovalCount = $derived(allRows.filter((e) => e.status === 'In Approval').length);
	const approvedCount = $derived(allRows.filter((e) => e.status === 'Approved').length);
	const waitingCount = $derived(allRows.filter((e) => e.status === 'Waiting').length);

	const filtered = $derived(
		allRows
			.filter((e) => {
				const mTab = activeTab === 'All' || e.status === activeTab;
				const low = q.toLowerCase();
				const mQ = !q || `${e.title} ${e.rfq} ${e.creator} ${e.category} ${e.sub} ${e.l1}`.toLowerCase().includes(low);
				const mCat = !catFilter || e.category === catFilter;
				const l1Low = String(e.l1 || '').toLowerCase();
				const mBud =
					!budgetFilter ||
					(budgetFilter === 'under' && l1Low.includes('under')) ||
					(budgetFilter === 'over' && l1Low.includes('over')) ||
					(budgetFilter === 'at' && !l1Low.includes('under') && !l1Low.includes('over'));
				return mTab && mQ && mCat && mBud;
			})
			.sort((a, b) =>
				sortBy === 'oldest'
					? a.rfq.localeCompare(b.rfq)
					: sortBy === 'name'
						? a.title.localeCompare(b.title)
						: b.rfq.localeCompare(a.rfq)
			)
	);
</script>

{#snippet chev()}
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6" /></svg>
{/snippet}

<div class="te-page-shell">
	<div class="te-header">
		<h1 class="te-title">Commercial Evaluation</h1>
		<p class="te-subtitle">Compare L1/L2 commercial bids, budget variance, and commercial sign-off status.</p>
	</div>

	<div class="te-tabs-bar">
		<div class="te-tabs-left" role="tablist">
			<button type="button" class={['te-tab-pill', activeTab === 'All' && 'active']} onclick={() => (activeTab = 'All')}>
				All RFQs <span class="te-tab-count">{allRows.length}</span>
			</button>
			<button type="button" class={['te-tab-pill', activeTab === 'In Approval' && 'active']} onclick={() => (activeTab = 'In Approval')}>
				In Approval <span class="te-tab-count amber">{inApprovalCount}</span>
			</button>
			<button type="button" class={['te-tab-pill', activeTab === 'Approved' && 'active']} onclick={() => (activeTab = 'Approved')}>
				Approved <span class="te-tab-count green">{approvedCount}</span>
			</button>
			<button type="button" class={['te-tab-pill', activeTab === 'Waiting' && 'active']} onclick={() => (activeTab = 'Waiting')}>
				Waiting <span class="te-tab-count">{waitingCount}</span>
			</button>
		</div>
		<div class="te-status-chips">
			<span class="te-summary-chip"><span class="te-dot amber"></span>{inApprovalCount} Sheet in Approval</span>
			<span class="te-summary-chip"><span class="te-dot green"></span>{approvedCount} Ready for Award to ERP</span>
		</div>
	</div>

	<div class="te-card">
		<div class="te-toolbar">
			<div class="te-tb-left">
				<input type="text" class="te-search" bind:value={q} placeholder="Search RFQ name, ID, creator, or category..." autocomplete="off" />
				<div class="te-select-wrap">
					<select class="te-select" bind:value={catFilter} aria-label="Filter by category">
						<option value="">All Categories</option>
						{#each categories as c}<option value={c}>{c}</option>{/each}
					</select>
					{@render chev()}
				</div>
				<div class="te-select-wrap">
					<select class="te-select" bind:value={budgetFilter} aria-label="Filter by budget status">
						<option value="">All Budget Status</option>
						<option value="under">Under budget</option>
						<option value="at">At budget</option>
						<option value="over">Over budget</option>
					</select>
					{@render chev()}
				</div>
			</div>
			<div class="te-tb-right">
				<div class="te-select-wrap">
					<select class="te-select sort" bind:value={sortBy} aria-label="Sort commercial evaluations">
						<option value="recent">Sort: Recent</option>
						<option value="oldest">Sort: Oldest</option>
						<option value="name">Sort: Name (A–Z)</option>
					</select>
					{@render chev()}
				</div>
				<button type="button" class="te-export-btn" onclick={() => showToast(`Exported ${filtered.length} commercial evaluations (CSV)`, 'info')}>
					Export
				</button>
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
					{#if filtered.length === 0}
						<tr><td colspan="6" class="te-empty">No commercial evaluations match your filter.</td></tr>
					{:else}
						{#each filtered as e (e.rfq)}
							<tr class={e.status === 'Approved' ? 'accent-green' : e.status === 'Waiting' ? '' : 'accent-amber'}>
								<td>
									<div class="te-row-title">{e.title}</div>
									<div class="te-row-sub">
										<button type="button" class="te-rfq-pill" onclick={() => goto('/evaluations/commercial/sheet')}>{e.rfq}</button>
										<span>· {e.sub}</span>
									</div>
								</td>
								<td>
									<div class="te-cat-title">{e.category}</div>
									<div class="te-cat-sub green">{e.l1}</div>
								</td>
								<td>
									<div class="te-date">{e.date}</div>
									<div class="te-time">{e.time}</div>
								</td>
								<td>
									<div class="te-user">
										<span class={['te-avatar', e.status === 'Approved' && 'green']}>{e.initials}</span>
										<div>
											<div class="te-user-name">{e.creator}</div>
											<div class="te-user-role">{e.role}</div>
										</div>
									</div>
								</td>
								<td>
									<span class={['te-status-pill', e.status === 'Approved' ? 'green' : e.status === 'Waiting' ? 'gray' : 'amber']}>
										{e.status}
									</span>
								</td>
								<td style="text-align:right">
									<button
										type="button"
										class={e.status === 'Approved' ? 'te-btn-outline' : 'te-btn-primary'}
										onclick={() => goto('/evaluations/commercial/sheet')}
									>
										{e.action}
									</button>
								</td>
							</tr>
						{/each}
					{/if}
				</tbody>
			</table>
		</div>

		<div class="te-footer">
			<span class="te-foot-text">
				{filtered.length === 0 ? '0 commercial evaluations' : `1–${filtered.length} of ${filtered.length} commercial evaluations`}
			</span>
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
