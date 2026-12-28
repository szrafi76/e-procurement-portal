<script>
	import { appState, getNow12Hour, openModal, closeModal, showToast, updateBadges } from '$lib/stores/app.svelte.js';

	const vendorOptions = [
		'Delta Agro Foods', 'SafeGuard Facility Services', 'Hygiene Chem Bangladesh',
		'Meghna Oil Refinery', 'Padma Edible Oils', 'Bengal Dairy Ingredients'
	];
	const poOptions = [
		'None / Not linked to PO', 'PO-4500012871', 'PO-4500012870', 'GRN-5000081400', 'GRN-5000081234'
	];

	let activeTab = $state('all');
	let q = $state('');
	let vendorFilter = $state('');

	let drawerOpen = $state(false);
	let form = $state({ vendor: vendorOptions[0], subject: '', po: poOptions[0], message: '' });
	let fileAttached = $state(false);
	let errs = $state({});

	const rows = $derived(appState.complaints || []);
	const vendors = $derived([...new Set(rows.map((c) => c.vendor))]);
	const openCount = $derived(rows.filter((c) => c.status === 'Open').length);
	const resolvedCount = $derived(rows.filter((c) => c.status === 'Resolved').length);

	const list = $derived(
		rows.filter((c) => {
			const mTab = activeTab === 'all' || c.status.toLowerCase() === activeTab;
			const low = q.toLowerCase();
			const mQ = !q || `${c.ref} ${c.po} ${c.vendor} ${c.subject} ${c.sub}`.toLowerCase().includes(low);
			return mTab && mQ && (!vendorFilter || c.vendor === vendorFilter);
		})
	);

	function openDrawer() {
		form = { vendor: vendorOptions[0], subject: '', po: poOptions[0], message: '' };
		fileAttached = false;
		errs = {};
		drawerOpen = true;
	}

	function sendComplaint() {
		errs = { subject: !form.subject.trim(), message: !form.message.trim() };
		if (errs.subject || errs.message) {
			showToast('Please enter both Subject and Message.', 'warn');
			return;
		}
		const maxCm = appState.complaints.reduce((m, x) => Math.max(m, Number(String(x.ref || '').replace(/\D/g, '')) || 0), 101);
		appState.complaints.unshift({
			ref: `CM-${maxCm + 1}`,
			po: form.po.startsWith('None') ? 'Unlinked NCR' : form.po,
			vendor: form.vendor,
			vmeta: 'Approved Supplier',
			subject: form.subject.trim(),
			sub: fileAttached ? 'NCR · QA evidence attached' : 'Quality Non-Conformance Report',
			last: `Today, ${getNow12Hour()}`,
			status: 'Open'
		});
		updateBadges();
		drawerOpen = false;
		showToast(`Complaint sent to ${form.vendor}.`);
	}

	function openThread(item) {
		openModal({
			title: `${item.ref} — NCR Thread`,
			subtitle: `${item.subject} • ${item.vendor}`,
			bodyHtml: `
				<div class="quote-row"><div><div class="cell-primary">QA Team · 7 Dec 2026, 10:00 AM</div><div class="cell-sub">Reported defect in batch. Requested replacement lot and CAPA report.</div></div></div>
				<div class="quote-row winner"><div><div class="cell-primary">${item.vendor} · 7 Dec 2026, 2:15 PM</div><div class="cell-sub">Acknowledged. Replacement dispatch scheduled for 11 Dec 2026.</div></div></div>
			`,
			footerHtml: `
				${item.status === 'Open' ? `<button type="button" class="btn btn-outline btn-sm" id="thResolve">Mark Resolved</button>` : ''}
				<button type="button" class="btn btn-primary btn-sm" id="thClose">Close</button>
			`
		});
		document.getElementById('thClose')?.addEventListener('click', closeModal);
		document.getElementById('thResolve')?.addEventListener('click', () => {
			item.status = 'Resolved';
			updateBadges();
			closeModal();
			showToast(`${item.ref} marked as Resolved.`);
		});
	}
</script>

<svelte:document onkeydown={(e) => { if (e.key === 'Escape' && drawerOpen) drawerOpen = false; }} />

{#snippet chev()}
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6" /></svg>
{/snippet}

<div class="te-page-shell">
	<div class="ve-header-row">
		<div>
			<h1 class="te-title">Complaints</h1>
			<p class="te-subtitle">Log vendor quality non-conformances (NCR), lot defects, and CAPA resolution tracking</p>
		</div>
		<button type="button" class="ve-new-btn" onclick={openDrawer}>+ New complaint</button>
	</div>

	<div class="te-tabs-bar">
		<div class="te-tabs-left" role="tablist">
			<button type="button" class={['te-tab-pill', activeTab === 'all' && 'active']} onclick={() => (activeTab = 'all')}>
				All Complaints <span class="te-tab-count">{rows.length}</span>
			</button>
			<button type="button" class={['te-tab-pill', activeTab === 'open' && 'active']} onclick={() => (activeTab = 'open')}>
				Open <span class="te-tab-count green">{openCount}</span>
			</button>
			<button type="button" class={['te-tab-pill', activeTab === 'resolved' && 'active']} onclick={() => (activeTab = 'resolved')}>
				Resolved <span class="te-tab-count">{resolvedCount}</span>
			</button>
		</div>
	</div>

	<div class="te-card">
		<div class="te-toolbar">
			<div class="te-tb-left">
				<input type="text" class="te-search" bind:value={q} placeholder="Search complaint ref, vendor, subject or lot..." autocomplete="off" style="width:270px" />
				<div class="te-select-wrap">
					<select class="te-select" bind:value={vendorFilter} aria-label="Filter by vendor">
						<option value="">All Vendors</option>
						{#each vendors as v}<option value={v}>{v}</option>{/each}
					</select>
					{@render chev()}
				</div>
			</div>
			<div class="te-tb-right">
				<button type="button" class="aw-export-btn" onclick={() => showToast(`Exported ${list.length} complaint(s) (CSV)`, 'info')}>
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
					<tr><th>Ref</th><th>Vendor</th><th>Subject</th><th>Last</th><th>Status</th><th>Action</th></tr>
				</thead>
				<tbody>
					{#if list.length === 0}
						<tr><td colspan="6" class="te-empty">No complaints match your filter.</td></tr>
					{:else}
						{#each list as c (c.ref)}
							<tr class={c.status === 'Open' ? 'accent-green' : ''}>
								<td>
									<button
										type="button"
										class="cell-link"
										style="background:none;border:none;padding:0;font-weight:700;font-size:12.5px;cursor:pointer"
										onclick={() => openThread(c)}
									>
										{c.ref}
									</button>
									<div class="te-time" style="margin-top:2px">{c.po}</div>
								</td>
								<td>
									<div class="te-row-title" style="font-size:12.5px">{c.vendor}</div>
									<div class="te-time" style="margin-top:2px">{c.vmeta}</div>
								</td>
								<td>
									<div class="te-row-title" style="font-size:12.5px">{c.subject}</div>
									<div class="te-time" style="margin-top:2px">{c.sub}</div>
								</td>
								<td style="color:#334155;white-space:nowrap">{c.last}</td>
								<td><span class={['te-status-pill', c.status === 'Open' ? 'green' : 'gray']}>{c.status}</span></td>
								<td style="text-align:right">
									<button type="button" class="te-btn-outline" onclick={() => openThread(c)}>View Thread ›</button>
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

{#if drawerOpen}
	<div
		class="drawer-backdrop"
		role="presentation"
		onclick={(e) => { if (e.target === e.currentTarget) drawerOpen = false; }}
	>
		<aside class="ve-drawer" role="dialog" aria-modal="true">
			<div class="ve-drawer-head">
				<div>
					<h2 class="ve-drawer-title">New complaint</h2>
					<p class="ve-drawer-sub">Send non-conformance complaint &amp; attach QA evidence</p>
				</div>
				<button type="button" class="ve-drawer-close" aria-label="Close" onclick={() => (drawerOpen = false)}><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" style="width:14px;height:14px" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg></button>
			</div>

			<div class="ve-drawer-body">
				<div class="ve-field">
					<label class="ve-label" for="cmVendor">Vendor<span class="ve-req">*</span></label>
					<div class="te-select-wrap" style="width:100%">
						<select id="cmVendor" class="ve-input" bind:value={form.vendor} style="appearance:none;-webkit-appearance:none;padding-right:30px">
							{#each vendorOptions as v}<option value={v}>{v}</option>{/each}
						</select>
						{@render chev()}
					</div>
				</div>

				<div class="ve-field">
					<label class="ve-label" for="cmSubject">Subject<span class="ve-req">*</span></label>
					<input type="text" id="cmSubject" class={['ve-input', errs.subject && 'error']} bind:value={form.subject} placeholder="e.g. Damaged packaging on delivery batch #42" />
				</div>

				<div class="ve-field">
					<label class="ve-label" for="cmPo">Related PO or GRN <span class="cm-opt">(Optional)</span></label>
					<div class="te-select-wrap" style="width:100%">
						<select id="cmPo" class="ve-input" bind:value={form.po} style="appearance:none;-webkit-appearance:none;padding-right:30px">
							{#each poOptions as p}<option value={p}>{p}</option>{/each}
						</select>
						{@render chev()}
					</div>
				</div>

				<div class="ve-field">
					<label class="ve-label" for="cmMsg">Message<span class="ve-req">*</span></label>
					<textarea id="cmMsg" class={['cm-textarea', errs.message && 'error']} bind:value={form.message} placeholder="Describe the quality issue, affected quantity, lot number, and expected corrective action..."></textarea>
				</div>

				<div class="ve-field">
					<label class="ve-label">Inspection Photos / Lab Report <span class="cm-opt">(Optional)</span></label>
					<button
						type="button"
						class={['cm-upload-zone', fileAttached && 'uploaded']}
						onclick={() => {
							fileAttached = !fileAttached;
							showToast(fileAttached ? 'Attached QA_Defect_Evidence.pdf (simulated)' : 'Attachment removed', 'info');
						}}
					>
						{#if fileAttached}
							<span>QA_Defect_Evidence.pdf · 2.1 MB</span>
							<span style="text-decoration:underline;font-size:11px">Remove</span>
						{:else}
							<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
								<path d="M12 16V4m0 0l-4 4m4-4l4 4M4 20h16" />
							</svg>
							<span><strong>Click to upload</strong> images or PDF (Max 10 MB)</span>
						{/if}
					</button>
				</div>
			</div>

			<div class="ve-drawer-foot">
				<button type="button" class="ve-send-btn" onclick={sendComplaint}>Send</button>
				<button type="button" class="ve-cancel-btn" onclick={() => (drawerOpen = false)}>Cancel</button>
			</div>
		</aside>
	</div>
{/if}
