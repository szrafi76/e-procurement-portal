<script>
	import { goto } from '$app/navigation';
	import { appState, showToast } from '$lib/stores/app.svelte.js';

	const allRows = $derived(appState.techEvaluations || []);
	const categories = $derived([...new Set(allRows.map((e) => e.category))]);
	const evaluators = $derived([...new Set(allRows.map((e) => e.creator))]);

	let activeTab = $state('All');
	let q = $state('');
	let catFilter = $state('');
	let evalFilter = $state('');
	let sortBy = $state('recent');

	const inApprovalCount = $derived(allRows.filter((e) => e.status === 'In Approval').length);
	const approvedCount = $derived(allRows.filter((e) => e.status === 'Approved').length);
	const waitingCount = $derived(allRows.filter((e) => e.status === 'Waiting').length);

	const filtered = $derived(
		allRows
			.filter((e) => {
				const mTab = activeTab === 'All' || e.status === activeTab;
				const low = q.toLowerCase();
				const mQ = !q || `${e.title} ${e.rfq} ${e.creator} ${e.category} ${e.sub}`.toLowerCase().includes(low);
				const mCat = !catFilter || e.category === catFilter;
				const mEval = !evalFilter || e.creator === evalFilter;
				return mTab && mQ && mCat && mEval;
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
		<h1 class="te-title">Technical Evaluation</h1>
		<p class="te-subtitle">Review vendor technical compliance, lab certificates, and engineering approvals.</p>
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
			<span class="te-summary-chip"><span class="te-dot amber"></span>{inApprovalCount} Matrix in Approval</span>
			<span class="te-summary-chip"><span class="te-dot green"></span>{approvedCount} Cleared for Commercial</span>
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
					<select class="te-select" bind:value={evalFilter} aria-label="Filter by evaluator">
						<option value="">All Evaluators</option>
						{#each evaluators as ev}<option value={ev}>{ev}</option>{/each}
					</select>
					{@render chev()}
				</div>
			</div>
			<div class="te-tb-right">
				<div class="te-select-wrap">
					<select class="te-select sort" bind:value={sortBy} aria-label="Sort evaluations">
						<option value="recent">Sort: Recent</option>
						<option value="oldest">Sort: Oldest</option>
						<option value="name">Sort: Name (A–Z)</option>
					</select>
					{@render chev()}
				</div>
				<button type="button" class="te-export-btn" onclick={() => showToast(`Exported ${filtered.length} technical evaluations (CSV)`, 'info')}>
					Export
				</button>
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
					{#if filtered.length === 0}
						<tr><td colspan="6" class="te-empty">No technical evaluations match your filter.</td></tr>
					{:else}
						{#each filtered as e (e.rfq)}
							<tr class={e.status === 'Approved' ? 'accent-green' : e.status === 'Waiting' ? '' : 'accent-amber'}>
								<td>
									<div class="te-row-title">{e.title}</div>
									<div class="te-row-sub">
										<button type="button" class="te-rfq-pill" onclick={() => goto('/evaluations/technical/sheet')}>{e.rfq}</button>
										<span>· {e.sub}</span>
									</div>
								</td>
								<td>
									<div class="te-cat-title">{e.category}</div>
									<div class={['te-cat-sub', e.status === 'Approved' && 'green']}>{e.bidders}</div>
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
										onclick={() => goto('/evaluations/technical/sheet')}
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
				{filtered.length === 0 ? '0 technical evaluations' : `1–${filtered.length} of ${filtered.length} technical evaluations`}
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
