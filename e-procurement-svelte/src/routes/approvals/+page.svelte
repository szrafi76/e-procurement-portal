<script>
	import { goto } from '$app/navigation';
	import Pagination from '$lib/components/Pagination.svelte';
	import { badgeClass } from '$lib/utils/format.js';
	import { appState, ROUTE_TO_PATH, showToast, updateBadges } from '$lib/stores/app.svelte.js';

	const tabTypes = ['All', 'Enlistment', 'Foreclose', 'Prep', 'Commercial', 'Technical'];
	const quickChips = ['RFQ-1040', 'RFQ-1042', 'RFQ-1037', 'EN-32', 'Rafi Zaman', 'Rehana Akter', '90-day'];

	let showHints = $state(false);
	let drawer = $state(null); // { mode: 'decide' | 'review', items: [], preferredDecision: 'approve' }
	let drawerRemarks = $state('');
	let drawerError = $state(false);
	let forceRejectHint = $state(false);

	const all = $derived(appState.approvals);
	const q = $derived((appState.apQuery || '').trim().toLowerCase());

	const filtered = $derived.by(() => {
		const list = all.filter((a) => {
			const mTab = (appState.apTab || 'All') === 'All' || a.type === appState.apTab;
			const hay = `${a.type} ${a.title} ${a.ref} ${a.initiatedBy} ${a.email || ''} ${a.role} ${a.remarkTitle} ${a.remarkSub}`.toLowerCase();
			return mTab && (!q || hay.includes(q));
		});
		return [...list].sort((a, b) => {
			const ta = new Date(a.since.replace(',', '')).getTime();
			const tb = new Date(b.since.replace(',', '')).getTime();
			return appState.apSort === 'newest' ? tb - ta : ta - tb;
		});
	});

	const selected = $derived(all.filter((a) => a.selected));
	const selTypes = $derived([...new Set(selected.map((a) => a.type))].join(', '));
	const allVisibleSelected = $derived(filtered.length > 0 && filtered.every((a) => a.selected));

	function countFor(t) {
		return t === 'All' ? all.length : all.filter((a) => a.type === t).length;
	}

	function pillTone(t) {
		return t === 'Foreclose' ? 'amber' : t === 'Commercial' ? 'green' : t === 'Prep' ? 'purple' : '';
	}

	function toggleAll(checked) {
		filtered.forEach((a) => (a.selected = checked));
	}

	function clearSelection() {
		all.forEach((a) => (a.selected = false));
	}

	function hlParts(text) {
		const s = String(text ?? '');
		if (!q) return [{ text: s, match: false }];
		const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
		const parts = s.split(new RegExp(`(${escaped})`, 'gi'));
		return parts.map((p) => ({ text: p, match: p.toLowerCase() === q }));
	}

	function openDecideDrawer(items, preferredDecision = 'approve') {
		if (!items.length) return;
		drawer = { mode: 'decide', items: [...items], preferredDecision };
		drawerRemarks = '';
		drawerError = false;
		forceRejectHint = preferredDecision === 'reject';
	}

	function openReviewDrawer(item) {
		drawer = { mode: 'review', items: [item], preferredDecision: 'approve' };
		drawerRemarks = '';
		drawerError = false;
		forceRejectHint = false;
	}

	function closeDrawer() {
		drawer = null;
		drawerRemarks = '';
		drawerError = false;
		forceRejectHint = false;
	}

	function confirmDecision(decision) {
		if (!drawer) return;
		const items = drawer.items;
		const isBulk = items.length > 1;
		const first = items[0];
		const comment = drawerRemarks.trim();

		if (decision === 'reject') {
			forceRejectHint = true;
			if (!comment) {
				drawerError = true;
				return;
			}
		}

		const ids = new Set(items.map((i) => i.id));
		appState.approvals = appState.approvals.filter((a) => !ids.has(a.id));
		updateBadges();
		closeDrawer();

		if (decision === 'reject') {
			showToast(
				isBulk ? `Rejected ${items.length} requests with remarks.` : `Rejected: ${first.title}`,
				'warn'
			);
		} else {
			const suffix = comment ? ' (with remarks)' : '';
			showToast(isBulk ? `Approved ${items.length} requests${suffix}.` : `Approved: ${first.title}${suffix}`);
		}
	}

	const reviewDocs = (item) =>
		item.type === 'Enlistment'
			? [
					['Trade licence', 'trade-licence.pdf'],
					['TIN certificate', 'tin-certificate.pdf'],
					['BIN / VAT registration', 'bin-vat-registration.pdf'],
					['Bank certificate', 'bank-certificate.pdf'],
					['Company profile', 'company-profile.pdf']
				]
			: [
					['Commercial comparison', 'cs-rfq-1037.pdf'],
					['Budget verification', 'budget-q1-2027.pdf']
				];

	const reviewLogs = (item) =>
		item.type === 'Enlistment'
			? [
					{ time: '8 Dec 2026, 4:00 PM', actor: 'Farhana Rahman', desc: 'Sent for approval' },
					{ time: '7 Dec 2026, 3:45 PM', actor: 'Padma Flavour House', desc: 'Uploaded 5 documents' },
					{ time: '4 Dec 2026, 10:30 AM', actor: 'Farhana Rahman', desc: 'Enlistment request raised' }
				]
			: [
					{ time: '7 Dec 2026, 9:30 AM', actor: 'Rehana Akter', desc: 'Submitted 70/30 split for approval' },
					{ time: '6 Dec 2026, 4:15 PM', actor: 'Mizanur Rahman', desc: 'Technical check completed (5/5)' },
					{ time: '2 Dec 2026, 11:20 AM', actor: 'Rafi Zaman', desc: 'Sealed bids opened' }
				];

	function onKeydown(e) {
		if (e.key === 'Escape' && drawer) closeDrawer();
	}
</script>

<svelte:document onkeydown={onKeydown} />

{#snippet highlighted(val)}
	{#each hlParts(val) as part}
		{#if part.match}<mark class="search-hl">{part.text}</mark>{:else}{part.text}{/if}
	{/each}
{/snippet}

<div class="page-header">
	<div>
		<div class="page-title-row">
			<h1 class="page-title">My approvals</h1>
		</div>
	</div>
</div>

<div class="tab-row">
	{#each tabTypes as t (t)}
		<button
			type="button"
			class={['tab-pill', (appState.apTab || 'All') === t && 'active']}
			onclick={() => (appState.apTab = t)}
		>
			{t}
			<span class={['tab-count', (appState.apTab || 'All') !== t && pillTone(t)]}>{countFor(t)}</span>
		</button>
	{/each}
</div>

<div class="table-card full-height">
	<div class="table-toolbar">
		<div class="toolbar-left" style="flex:1">
			<div class={['smart-search-wrap', showHints && !appState.apQuery && 'show-hints']}>
				<svg class="smart-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
					<circle cx="11" cy="11" r="8" />
					<path d="M21 21l-4.35-4.35" />
				</svg>
				<input
					type="text"
					class="smart-search-input"
					bind:value={appState.apQuery}
					placeholder="Search by RFQ, vendor, initiator, or remark..."
					autocomplete="off"
					onfocus={() => (showHints = true)}
					onblur={() => setTimeout(() => (showHints = false), 150)}
				/>
				<div class="smart-search-right">
					{#if appState.apQuery}
						<span class="smart-search-count">{filtered.length} {filtered.length === 1 ? 'match' : 'matches'}</span>
						<button type="button" class="smart-search-clear" title="Clear search" aria-label="Clear search" onclick={() => (appState.apQuery = '')}><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" style="width:12px;height:12px;display:block" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg></button>
					{:else}
						<span class="smart-search-kbd">Ctrl K</span>
					{/if}
				</div>
				<div class="smart-search-hints">
					<div class="hints-label">Quick search suggestions</div>
					<div class="hints-chips">
						{#each quickChips as chip}
							<button
								type="button"
								class="hint-chip"
								onmousedown={(e) => {
									e.preventDefault();
									appState.apQuery = chip;
								}}
							>
								{chip}
							</button>
						{/each}
					</div>
				</div>
			</div>
		</div>
		<div class="toolbar-right">
			<select class="filter-select" bind:value={appState.apSort}>
				<option value="oldest">Sort: Oldest First</option>
				<option value="newest">Sort: Newest First</option>
			</select>
		</div>
	</div>

	<div class="table-scroll">
		<table class="data-table approvals-table">
			<thead>
				<tr>
					<th style="width:46px">
						<input
							type="checkbox"
							class="approvals-checkbox"
							aria-label="Select all approvals"
							checked={allVisibleSelected}
							onchange={(e) => toggleAll(e.target.checked)}
						/>
					</th>
					<th style="width:136px">Type</th>
					<th>Reference</th>
					<th>Initiated By</th>
					<th>Remarks</th>
					<th>Since</th>
					<th style="text-align:right;width:210px">Action</th>
				</tr>
			</thead>
			<tbody>
				{#if filtered.length > 0}
					{#each filtered as a (a.id)}
						<tr class={['row-accent-' + a.accent, a.selected && 'selected']}>
							<td>
								<input
									type="checkbox"
									class="approvals-checkbox"
									bind:checked={a.selected}
									aria-label="Select {a.title}"
								/>
							</td>
							<td><span class={['ap-type-pill', badgeClass(a.type)]}>{@render highlighted(a.type)}</span></td>
							<td>
								<div class="ap-title">{@render highlighted(a.title)}</div>
								<div class="ap-sub">{@render highlighted(a.ref)}</div>
							</td>
							<td>
								<div class="ap-initiator">{@render highlighted(a.initiatedBy)}</div>
								<div class="ap-sub">{@render highlighted(a.email || a.role)}</div>
							</td>
							<td>
								<div class={a.mode === 'decide' ? 'ap-remark-bold' : 'ap-remark-calm'}>
									{@render highlighted(a.remarkTitle)}
								</div>
								<div class={a.remarkTone === 'amber' ? 'cell-amber' : a.remarkTone === 'purple' ? 'cell-blue' : 'ap-sub'}>
									{@render highlighted(a.remarkSub)}
								</div>
							</td>
							<td class="ap-since">{a.since}</td>
							<td style="text-align:right;white-space:nowrap">
								{#if a.mode === 'decide'}
									<button
										type="button"
										class="ap-action-btn ap-btn-reject"
										style="margin-right:8px"
										onclick={() => openDecideDrawer([a], 'reject')}
									>
										Reject
									</button>
									<button
										type="button"
										class="ap-action-btn ap-btn-approve"
										onclick={() => openDecideDrawer([a], 'approve')}
									>
										Approve
									</button>
								{:else}
									<button type="button" class="ap-action-btn ap-btn-review" onclick={() => openReviewDrawer(a)}>
										Review ›
									</button>
								{/if}
							</td>
						</tr>
					{/each}
				{:else}
					<tr>
						<td colspan="7" style="text-align:center;padding:48px;color:#64748B;font-size:13.5px">
							{all.length > 0 ? 'No approvals match this filter.' : 'All approvals completed!'}
						</td>
					</tr>
				{/if}
			</tbody>
		</table>
	</div>

	{#if selected.length > 0}
		<div class="selection-bar-wrap">
			<div class="selection-bar">
				<span class="sel-count">{selected.length}</span>
				<div>
					<div class="cell-primary">{selected.length} {selected.length === 1 ? 'approval' : 'approvals'} selected</div>
					<div class="cell-sub">Types: {selTypes}</div>
				</div>
				<button type="button" class="btn btn-primary btn-sm" onclick={() => openDecideDrawer(selected, 'approve')}>
					Approve Selected
				</button>
				<button type="button" class="btn btn-danger-soft btn-sm" onclick={() => openDecideDrawer(selected, 'reject')}>
					Reject Selected
				</button>
				<button type="button" class="btn btn-outline btn-xs" onclick={clearSelection} title="Clear selection" aria-label="Clear selection"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" style="width:12px;height:12px;display:block" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg></button>
			</div>
		</div>
	{/if}

	<Pagination countText={filtered.length ? `1–${filtered.length} of ${filtered.length}` : '0 of 0'} />
</div>

{#if drawer}
	{@const first = drawer.items[0]}
	{@const isBulk = drawer.items.length > 1}
	{@const isEnlist = first.type === 'Enlistment'}
	<div
		class="drawer-backdrop"
		role="presentation"
		onclick={(e) => {
			if (e.target === e.currentTarget) closeDrawer();
		}}
	>
		<aside class={['review-drawer', drawer.mode === 'review' && 'wide']} role="dialog" aria-modal="true">
			<div class="drawer-header">
				<h3 class="drawer-title">
					{#if drawer.mode === 'review'}
						{first.ref.split('•')[0].trim()} · {first.title}
					{:else if isBulk}
						Review {drawer.items.length} Selected Requests
					{:else}
						Review {first.type} Request
					{/if}
				</h3>
				<button type="button" class="modal-close" aria-label="Close drawer" onclick={closeDrawer}>
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
						<path d="M18 6L6 18M6 6l12 12" />
					</svg>
				</button>
			</div>

			{#if drawer.mode === 'decide'}
				<div class="drawer-body">
					{#if isBulk}
						<div class="drawer-summary-card">
							<div class="drawer-summary-top">
								<span class="status-badge status-blue">{drawer.items.length} Selected</span>
								<span class="drawer-summary-ref">{[...new Set(drawer.items.map((i) => i.type))].join(', ')}</span>
							</div>
							<div class="drawer-summary-line">
								{#each drawer.items as i}
									<div><strong>{i.ref.split('•')[0].trim()}</strong> · {i.title}</div>
								{/each}
							</div>
						</div>
					{:else}
						<div class="drawer-summary-card">
							<div class="drawer-summary-top">
								<span class={['status-badge', badgeClass(first.type)]}>{first.type}</span>
								<span class="drawer-summary-ref">{first.ref.split('•')[0].trim()} · {first.title}</span>
							</div>
							<div class="drawer-summary-line">Initiated by: <strong>{first.initiatedBy}</strong> ({first.role})</div>
							<div class="drawer-summary-line">Initiator remarks: {first.remarkTitle}. {first.remarkSub}.</div>
						</div>
					{/if}

					<div>
						<label class="drawer-field-label" for="drawerRemarks">
							Approver remarks
							{#if forceRejectHint}<span class="drawer-req-star" title="Required for rejection">*</span>{/if}
							<span class="drawer-opt-tag">
								{forceRejectHint ? '(required for rejection)' : '(optional)'}
							</span>
						</label>
						<textarea
							id="drawerRemarks"
							class={['drawer-textarea', drawerError && 'error']}
							bind:value={drawerRemarks}
							oninput={() => (drawerError = false)}
							placeholder={forceRejectHint
								? 'Add mandatory reason for rejection...'
								: 'Add optional remarks for approval...'}
						></textarea>
						{#if drawerError}
							<p class="drawer-error-msg">Comment is required when rejecting a request.</p>
						{/if}
					</div>

					<div class="drawer-decision-label">Decision</div>
					<div class="drawer-decision-row">
						<button
							type="button"
							class={['drawer-btn-reject', forceRejectHint && 'active']}
							onclick={() => confirmDecision('reject')}
						>
							Reject
						</button>
						<button
							type="button"
							class={['drawer-btn-approve', !forceRejectHint && 'active']}
							onclick={() => confirmDecision('approve')}
						>
							Approve
						</button>
					</div>
				</div>
			{:else}
				<div class="drawer-body-clean">
					<div class={['drawer-status-inline', isEnlist ? 'amber' : 'green']}>
						<span class="dot"></span>
						{isEnlist ? 'In approval · Level 1 of 2' : 'Commercial approval · Stage 1 of 2'}
					</div>

					<div class="clean-section">
						<div class="clean-kv">
							{#if isEnlist}
								<div class="clean-kv-row"><span class="clean-kv-k">Contact</span><span class="clean-kv-v">Nusrat Jahan</span></div>
								<div class="clean-kv-row">
									<span class="clean-kv-k">Email</span>
									<span class="clean-kv-v"><a href="mailto:enlist@padmaflavour.example">enlist@padmaflavour.example</a></span>
								</div>
								<div class="clean-kv-row"><span class="clean-kv-k">Phone</span><span class="clean-kv-v">+880 1700-000195</span></div>
								<div class="clean-kv-row"><span class="clean-kv-k">Group</span><span class="clean-kv-v">Flavours</span></div>
								<div class="clean-kv-row">
									<span class="clean-kv-k">Approvers</span>
									<span class="clean-kv-v">
										<span class="clean-approver-cur">Tanvir Ahmed</span>
										<span style="color:#94A3B8;margin:0 4px">→</span> Rehana Akter
									</span>
								</div>
								<div class="clean-kv-row"><span class="clean-kv-k">ERP code</span><span class="clean-kv-v" style="color:#94A3B8">—</span></div>
							{:else}
								<div class="clean-kv-row">
									<span class="clean-kv-k">Initiated by</span>
									<span class="clean-kv-v">{first.initiatedBy} <span style="color:#64748B">({first.role})</span></span>
								</div>
								<div class="clean-kv-row"><span class="clean-kv-k">Split</span><span class="clean-kv-v">70% Eastern Sugar · 30% Delta Agro</span></div>
								<div class="clean-kv-row">
									<span class="clean-kv-k">Total</span>
									<span class="clean-kv-v"><strong>BDT 1.08 Cr</strong> <span style="color:#15803D;font-size:12px;margin-left:4px">-2.0% vs PR</span></span>
								</div>
								<div class="clean-kv-row">
									<span class="clean-kv-k">Approvers</span>
									<span class="clean-kv-v">
										<span class="clean-approver-cur">Rehana Akter</span>
										<span style="color:#94A3B8;margin:0 4px">→</span> Nasreen Haque
									</span>
								</div>
							{/if}
						</div>
					</div>

					<div class="clean-section">
						<div class="clean-section-title">Documents ({reviewDocs(first).length})</div>
						<div class="clean-doc-list">
							{#each reviewDocs(first) as [n, f]}
								<button type="button" class="clean-doc-row" onclick={() => showToast(`Opening ${f}`, 'info')}>
									<span class="clean-doc-title">{n}</span>
									<span class="clean-doc-meta">{f} ↗</span>
								</button>
							{/each}
						</div>
					</div>

					<div class="clean-section">
						<label class="clean-section-title" for="revComment" style="display:block;margin-bottom:8px">
							Comment
							<span style="text-transform:none;letter-spacing:0;font-weight:500;color:{forceRejectHint ? '#DC2626' : '#94A3B8'}">
								{forceRejectHint ? '* required' : '(optional)'}
							</span>
						</label>
						<textarea
							id="revComment"
							class={['clean-comment', drawerError && 'error']}
							bind:value={drawerRemarks}
							oninput={() => (drawerError = false)}
							placeholder="Write a comment..."
						></textarea>
						{#if drawerError}
							<p class="drawer-error-msg">Please add a comment before rejecting.</p>
						{/if}
						<div class="clean-actions">
							<button type="button" class="clean-btn-approve" onclick={() => confirmDecision('approve')}>Approve</button>
							<button type="button" class="clean-btn-reject" onclick={() => confirmDecision('reject')}>Reject</button>
							{#if first.route && !isEnlist}
								<button
									type="button"
									class="clean-link-right"
									onclick={() => {
										const r = first.route;
										closeDrawer();
										goto(ROUTE_TO_PATH[r] || '/dashboard');
									}}
								>
									Full sheet ›
								</button>
							{/if}
						</div>
					</div>

					<div class="clean-section">
						<div class="clean-section-title">Activity</div>
						<div class="clean-log">
							{#each reviewLogs(first) as l}
								<div class="clean-log-item">
									<span class="clean-log-dot"></span>
									<div class="clean-log-main"><strong>{l.actor}</strong> — {l.desc}</div>
									<div class="clean-log-time">{l.time}</div>
								</div>
							{/each}
						</div>
					</div>
				</div>
			{/if}
		</aside>
	</div>
{/if}
