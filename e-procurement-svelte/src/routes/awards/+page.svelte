<script>
	import { goto } from '$app/navigation';
	import { appState, showToast, updateBadges } from '$lib/stores/app.svelte.js';

	let q = $state('');
	let pgFilter = $state('');
	let selected = $state([]);

	const allRows = $derived(appState.awards || []);
	const pgList = $derived([...new Set(allRows.map((a) => a.pg))]);
	const readyRows = $derived(allRows.filter((a) => a.state === 'ready'));
	const procRows = $derived(allRows.filter((a) => a.state === 'processed'));

	const parseBdt = (str) => Number(String(str || '').replace(/[^\d.]/g, '')) || 0;
	const readyValue = $derived(readyRows.reduce((s, a) => s + parseBdt(a.value), 0));
	const readyValueLabel = $derived(
		readyValue <= 0 ? 'BDT 0' : 'BDT ' + Math.round(readyValue).toLocaleString('en-IN')
	);

	const tab = $derived(appState.awardTab || 'ready');
	const list = $derived(
		allRows.filter((a) => {
			const mTab = a.state === tab;
			const low = q.toLowerCase();
			const mQ = !q || `${a.rfq} ${a.item} ${a.code} ${a.winner} ${a.erpRfq} ${a.pg}`.toLowerCase().includes(low);
			const mPg = !pgFilter || a.pg === pgFilter;
			return mTab && mQ && mPg;
		})
	);

	const allChecked = $derived(list.length > 0 && list.every((a) => selected.includes(a.rfq)));

	function toggleAll(checked) {
		selected = checked ? list.map((a) => a.rfq) : [];
	}

	function toggleOne(rfq, checked) {
		if (checked) {
			if (!selected.includes(rfq)) selected = [...selected, rfq];
		} else {
			selected = selected.filter((id) => id !== rfq);
		}
	}

	function pushOne(rfq) {
		const a = appState.awards.find((x) => x.rfq === rfq);
		if (a) {
			a.state = 'processed';
			a.status = 'Posted to ERP';
			a.erpRfq = '4500012875';
		}
		selected = selected.filter((id) => id !== rfq);
		updateBadges();
		showToast(`Award ${rfq} pushed to Core ERP! PO ref 4500012875 generated.`);
	}

	function pushSelected() {
		const count = selected.length;
		selected.forEach((rfq) => {
			const a = appState.awards.find((x) => x.rfq === rfq);
			if (a && a.state === 'ready') {
				a.state = 'processed';
				a.status = 'Posted to ERP';
				a.erpRfq = '4500012875';
			}
		});
		selected = [];
		updateBadges();
		showToast(`Pushed ${count} award(s) to Core ERP.`);
	}
</script>

{#snippet chev()}
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6" /></svg>
{/snippet}

<div class="te-page-shell">
	<div class="te-header">
		<h1 class="te-title">Award to ERP</h1>
		<p class="te-subtitle">Core ERP Integration • Release commercially approved awards to generate Purchase Orders</p>
	</div>

	<div class="te-tabs-bar">
		<div class="te-tabs-left" role="tablist">
			<button
				type="button"
				class={['te-tab-pill', tab === 'ready' && 'active']}
				onclick={() => {
					appState.awardTab = 'ready';
					selected = [];
				}}
			>
				Ready <span class="te-tab-count">{readyRows.length}</span>
			</button>
			<button
				type="button"
				class={['te-tab-pill', tab === 'processed' && 'active']}
				onclick={() => {
					appState.awardTab = 'processed';
					selected = [];
				}}
			>
				Processed <span class="te-tab-count">{procRows.length}</span>
			</button>
		</div>
		<div class="te-status-chips">
			<span class="aw-ready-chip">Ready Value: <strong>{readyValueLabel}</strong></span>
			<span class="aw-gw-pill">ERP Gateway Online</span>
		</div>
	</div>

	<div class="te-card">
		<div class="te-toolbar">
			<div class="te-tb-left">
				<input
					type="text"
					class="te-search"
					bind:value={q}
					placeholder="Search RFQ, item, winning vendor or ERP ref..."
					autocomplete="off"
					style="width:270px"
				/>
				<div class="te-select-wrap">
					<select class="te-select" bind:value={pgFilter} aria-label="Filter by purchase group">
						<option value="">All Purchase Groups</option>
						{#each pgList as pg}<option value={pg}>{pg}</option>{/each}
					</select>
					{@render chev()}
				</div>
			</div>
			<div class="te-tb-right">
				{#if selected.length > 0 && tab === 'ready'}
					<button type="button" class="te-btn-primary" onclick={pushSelected}>
						Push {selected.length} to ERP ›
					</button>
				{/if}
				<button type="button" class="aw-export-btn" onclick={() => showToast(`Exported ${list.length} award records (CSV)`, 'info')}>
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
						<path d="M12 3v12m0 0l-4-4m4 4l4-4M4 19h16" />
					</svg>
					Export
				</button>
			</div>
		</div>

		<div class="te-table-wrap">
			<table class="te-table">
				<thead>
					<tr>
						<th style="width:44px;padding-right:6px">
							<input
								type="checkbox"
								class="vp-chk"
								checked={allChecked}
								onchange={(e) => toggleAll(e.target.checked)}
								aria-label="Select all"
							/>
						</th>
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
					{#if list.length === 0}
						<tr>
							<td colspan="10" class="te-empty">
								{tab === 'ready' ? 'All awards have been pushed to Core ERP.' : 'No processed ERP awards match your filter.'}
							</td>
						</tr>
					{:else}
						{#each list as a (a.rfq)}
							<tr class={a.state === 'ready' ? 'accent-green' : ''} style={selected.includes(a.rfq) ? 'background:#F0F7FF' : ''}>
								<td style="padding-right:6px">
									<input
										type="checkbox"
										class="vp-chk"
										checked={selected.includes(a.rfq)}
										onchange={(e) => toggleOne(a.rfq, e.target.checked)}
										aria-label="Select {a.rfq}"
									/>
								</td>
								<td>
									<button
										type="button"
										class="cell-link"
										style="background:none;border:none;padding:0;font-weight:700;font-size:12.5px;cursor:pointer"
										onclick={() => goto('/evaluations/commercial/sheet')}
									>
										{a.rfq}
									</button>
									<div class="te-time" style="margin-top:2px">{a.line}</div>
								</td>
								<td>
									<span class="aw-pg-chip">{a.pg}</span>
									<div class="te-time" style="margin-top:3px">{a.pgDesc}</div>
								</td>
								<td>
									<div class="te-row-title" style="font-size:12.5px">{a.item}</div>
									<div class="te-time" style="margin-top:2px">{a.code}</div>
								</td>
								<td style="font-weight:700;color:#0F172A;white-space:nowrap">{a.qty}</td>
								<td>
									<div style="font-size:12.5px;font-weight:700;color:#0F172A;white-space:nowrap">
										{a.winner}<span class="aw-alloc-pill">{a.alloc}</span>
									</div>
									<div class="te-time" style="margin-top:2px">Single Award Allocation</div>
								</td>
								<td style="text-align:right;font-weight:800;color:#0F172A;font-variant-numeric:tabular-nums;white-space:nowrap">
									{a.value}
								</td>
								<td style="color:{a.erpRfq && a.erpRfq !== '—' ? '#0F172A' : '#94A3B8'};font-weight:{a.erpRfq && a.erpRfq !== '—' ? '700' : '500'};font-variant-numeric:tabular-nums">
									{a.erpRfq}
								</td>
								<td><span class="te-status-pill green">{a.status}</span></td>
								<td style="text-align:right">
									{#if a.state === 'ready'}
										<button type="button" class="te-btn-primary" onclick={() => pushOne(a.rfq)}>Push to ERP ›</button>
									{:else}
										<span class="te-btn-outline" style="display:inline-flex;align-items:center;height:32px;cursor:default;color:#15803D;border-color:#BBF7D0;background:#F0FDF4">
											Synced
										</span>
									{/if}
								</td>
							</tr>
						{/each}
					{/if}
				</tbody>
			</table>
		</div>

		<div class="te-footer">
			<span class="te-foot-text">{list.length === 0 ? '0 of 0' : `1–${list.length} of ${list.length}`}</span>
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
