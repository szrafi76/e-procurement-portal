<script>
	import { appState, openModal, closeModal, showToast, updateBadges } from '$lib/stores/app.svelte.js';

	let activeTab = $state('all');
	let q = $state('');
	let vendorFilter = $state('');

	const rows = $derived(appState.samples || []);
	const vendors = $derived([...new Set(rows.map((s) => s.vendor))]);
	const reqCount = $derived(rows.filter((s) => s.status.toLowerCase().includes('requested')).length);
	const evalCount = $derived(rows.filter((s) => s.status.toLowerCase().includes('evaluation')).length);
	const apprCount = $derived(rows.filter((s) => s.status.toLowerCase().includes('approved')).length);

	const list = $derived(
		rows.filter((s) => {
			const stLow = s.status.toLowerCase();
			const mTab =
				activeTab === 'all' ||
				(activeTab === 'requested' && stLow.includes('requested')) ||
				(activeTab === 'evaluation' && stLow.includes('evaluation')) ||
				(activeTab === 'approved' && stLow.includes('approved'));
			const low = q.toLowerCase();
			const mQ = !q || `${s.id} ${s.item} ${s.code} ${s.vendor} ${s.size}`.toLowerCase().includes(low);
			return mTab && mQ && (!vendorFilter || s.vendor === vendorFilter);
		})
	);

	function openSample(s) {
		const isEval = s.status.toLowerCase().includes('evaluation');
		openModal({
			title: `${s.id} — ${s.item}`,
			subtitle: `${s.vendor} • ${s.size} • Due ${s.due}`,
			bodyHtml: isEval
				? `<div class="form-grid"><div class="form-field full"><label class="form-label">R&amp;D Lab Evaluation Note</label><textarea class="form-textarea" id="smResNote" rows="3" placeholder="Record sensory, solubility, and microbial test results..."></textarea></div></div>`
				: `<div class="info-strip">Sample dispatch request sent to <strong>${s.vendor}</strong>. Awaiting courier tracking update.</div>`,
			footerHtml: isEval
				? `<button type="button" class="btn btn-outline btn-sm" id="smResClose">Cancel</button><button type="button" class="btn btn-primary btn-sm" id="smApproveBtn">Approve Sample</button>`
				: `<button type="button" class="btn btn-primary btn-sm" id="smResClose">Close</button>`
		});
		document.getElementById('smResClose')?.addEventListener('click', closeModal);
		document.getElementById('smApproveBtn')?.addEventListener('click', () => {
			s.status = 'Approved';
			s.action = 'View Report';
			updateBadges();
			closeModal();
			showToast(`${s.id} approved by R&D Lab.`);
		});
	}

	function requestSample() {
		openModal({
			title: 'Request Vendor Sample',
			subtitle: 'Send sample dispatch instruction to a qualified supplier.',
			bodyHtml: `<div class="form-grid"><div class="form-field full"><label class="form-label">Item Name</label><input class="form-input" id="smItem" placeholder="e.g., Mango pulp concentrate 28 Bx" /></div><div class="form-field"><label class="form-label">Vendor</label><input class="form-input" id="smVendor" value="Delta Agro Foods" /></div><div class="form-field"><label class="form-label">Sample Size</label><input class="form-input" id="smSize" value="1 kg Lab Trial" /></div></div>`,
			footerHtml: `<button class="btn btn-outline btn-sm" id="smCancel">Cancel</button><button class="btn btn-primary btn-sm" id="smSave">Send Request</button>`
		});
		document.getElementById('smCancel')?.addEventListener('click', closeModal);
		document.getElementById('smSave')?.addEventListener('click', () => {
			const item = document.getElementById('smItem')?.value.trim();
			if (!item) return;
			const maxSr = appState.samples.reduce((m, x) => Math.max(m, Number(String(x.id || '').replace(/\D/g, '')) || 0), 2042);
			appState.samples.unshift({
				id: `SR-${maxSr + 1}`,
				size: document.getElementById('smSize')?.value || '1 kg Lab Trial',
				item,
				code: 'Raw Material',
				vendor: document.getElementById('smVendor')?.value || 'Delta Agro Foods',
				vmeta: 'Qualified Vendor',
				due: '24 Dec 2026',
				dueNote: 'in 14 days',
				msgs: 0,
				status: 'Sample requested',
				action: 'View Details ›'
			});
			updateBadges();
			closeModal();
			showToast('Sample request sent!');
		});
	}
</script>

{#snippet chev()}
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6" /></svg>
{/snippet}

<div class="te-page-shell">
	<div class="ve-header-row">
		<div>
			<h1 class="te-title">Samples</h1>
			<p class="te-subtitle">Request vendor product samples, track courier dispatch, and record R&amp;D lab evaluation results</p>
		</div>
		<button type="button" class="ve-new-btn" onclick={requestSample}>+ Request sample</button>
	</div>

	<div class="te-tabs-bar">
		<div class="te-tabs-left" role="tablist">
			<button type="button" class={['te-tab-pill', activeTab === 'all' && 'active']} onclick={() => (activeTab = 'all')}>
				All Samples <span class="te-tab-count">{rows.length}</span>
			</button>
			<button type="button" class={['te-tab-pill', activeTab === 'requested' && 'active']} onclick={() => (activeTab = 'requested')}>
				Sample Requested <span class="te-tab-count blue">{reqCount}</span>
			</button>
			<button type="button" class={['te-tab-pill', activeTab === 'evaluation' && 'active']} onclick={() => (activeTab = 'evaluation')}>
				Under Evaluation <span class="te-tab-count amber">{evalCount}</span>
			</button>
			<button type="button" class={['te-tab-pill', activeTab === 'approved' && 'active']} onclick={() => (activeTab = 'approved')}>
				Approved <span class="te-tab-count">{apprCount}</span>
			</button>
		</div>
	</div>

	<div class="te-card">
		<div class="te-toolbar">
			<div class="te-tb-left">
				<input type="text" class="te-search" bind:value={q} placeholder="Search request ID, item name or vendor..." autocomplete="off" style="width:270px" />
				<div class="te-select-wrap">
					<select class="te-select" bind:value={vendorFilter} aria-label="Filter by vendor">
						<option value="">All Vendors</option>
						{#each vendors as v}<option value={v}>{v}</option>{/each}
					</select>
					{@render chev()}
				</div>
			</div>
			<div class="te-tb-right">
				<button type="button" class="aw-export-btn" onclick={() => showToast(`Exported ${list.length} sample request(s) (CSV)`, 'info')}>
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
						<th>Request</th><th>Item</th><th>Vendor</th>
						<th style="color:#2563EB">Due</th>
						<th style="text-align:center">Messages</th>
						<th>Status</th><th>Action</th>
					</tr>
				</thead>
				<tbody>
					{#if list.length === 0}
						<tr><td colspan="7" class="te-empty">No sample requests match your filter.</td></tr>
					{:else}
						{#each list as s (s.id)}
							<tr class={s.status.toLowerCase().includes('approved') ? 'accent-green' : s.status.toLowerCase().includes('evaluation') ? 'accent-amber' : 'accent-blue'}>
								<td>
									<button
										type="button"
										class="cell-link"
										style="background:none;border:none;padding:0;font-weight:700;font-size:12.5px;cursor:pointer"
										onclick={() => openSample(s)}
									>
										{s.id}
									</button>
									<div class="te-time" style="margin-top:2px">{s.size}</div>
								</td>
								<td>
									<div class="te-row-title" style="font-size:12.5px">{s.item}</div>
									<div class="te-time" style="margin-top:2px">{s.code}</div>
								</td>
								<td>
									<div class="te-row-title" style="font-size:12.5px">{s.vendor}</div>
									<div class="te-time" style="margin-top:2px">{s.vmeta}</div>
								</td>
								<td>
									<div class="te-date">{s.due}</div>
									<div class={['te-time', (String(s.dueNote || '').includes('5 day') || s.status.toLowerCase().includes('evaluation')) && !s.status.toLowerCase().includes('approved') && 'sm-due-amber']} style="margin-top:2px">
										{s.dueNote}
									</div>
								</td>
								<td style="text-align:center"><span class={['sm-msg-pill', s.msgs > 0 && 'blue']}>{s.msgs}</span></td>
								<td>
									<span class={['te-status-pill', s.status.toLowerCase().includes('approved') ? 'green' : s.status.toLowerCase().includes('evaluation') ? 'amber' : 'blue']}>
										{s.status}
									</span>
								</td>
								<td style="text-align:right">
									<button
										type="button"
										class={s.status.toLowerCase().includes('evaluation') ? 'te-btn-primary' : 'te-btn-outline'}
										onclick={() => openSample(s)}
									>
										{s.action}
									</button>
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
