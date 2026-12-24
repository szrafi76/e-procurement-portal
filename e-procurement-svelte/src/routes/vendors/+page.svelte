<script>
	import { appState, getNow12Hour, openModal, closeModal, showToast } from '$lib/stores/app.svelte.js';

	const allGroups = [
		'Buildings and utilities', 'Cleaning chemicals', 'Cocoa', 'Dairy',
		'Facility services', 'Flavours', 'Flour and grains', 'Fruit concentrates',
		'Gases', 'Lab consumables', 'Lubricants', 'Machinery',
		'Maintenance services', 'Oils and fats', 'PPE', 'Sweeteners'
	];

	let q = $state('');
	let groupFilter = $state('');
	let levelFilter = $state('');

	let drawerOpen = $state(false);
	let gQuery = $state('');
	let picked = $state([]);
	let form = $state({ name: '', contact: '', email: '', phone: '' });
	let errs = $state({});

	const rows = $derived(appState.vendorRequests || []);
	const rowGroups = $derived([...new Set(rows.map((v) => v.group))]);
	const levels = $derived([...new Set(rows.map((v) => v.level).filter(Boolean))]);
	const countInApproval = $derived(rows.filter((v) => v.status.toLowerCase().includes('approval')).length);
	const countInvited = $derived(rows.filter((v) => v.status.toLowerCase().includes('invited')).length);
	const countApproved = $derived(rows.filter((v) => v.status.toLowerCase().includes('approved')).length);
	const tab = $derived(appState.vendorTab || 'all');

	const list = $derived(
		rows.filter((v) => {
			const mTab = tab === 'all' || v.status.toLowerCase().includes(tab);
			const low = q.toLowerCase();
			const mQ = !q || `${v.id} ${v.name} ${v.email} ${v.group} ${v.erp}`.toLowerCase().includes(low);
			const mGrp = !groupFilter || v.group === groupFilter;
			const mLvl = !levelFilter || v.level === levelFilter;
			return mTab && mQ && mGrp && mLvl;
		})
	);

	const visibleGroups = $derived(
		allGroups.filter((g) => !gQuery || g.toLowerCase().includes(gQuery.toLowerCase()))
	);

	function openDrawer() {
		form = { name: '', contact: '', email: '', phone: '' };
		gQuery = '';
		picked = [];
		errs = {};
		drawerOpen = true;
	}

	function toggleGroup(g, checked) {
		if (checked) {
			if (!picked.includes(g)) picked = [...picked, g];
		} else {
			picked = picked.filter((x) => x !== g);
		}
	}

	function toggleAllGroups() {
		picked = picked.length === allGroups.length ? [] : [...allGroups];
	}

	function sendInvite() {
		errs = {
			name: !form.name.trim(),
			contact: !form.contact.trim(),
			email: !form.email.trim(),
			phone: !form.phone.trim()
		};
		if (errs.name || errs.contact || errs.email || errs.phone) {
			showToast('Please fill all required fields marked with *.', 'warn');
			return;
		}
		const grpLabel = picked.length > 0 ? picked[0] + (picked.length > 1 ? ` +${picked.length - 1}` : '') : 'General';
		const maxEn = appState.vendorRequests.reduce((m, x) => Math.max(m, Number(String(x.id || '').replace(/\D/g, '')) || 0), 32);
		appState.vendorRequests.unshift({
			id: `EN-${maxEn + 1}`,
			time: getNow12Hour(),
			name: form.name.trim(),
			email: form.email.trim(),
			group: grpLabel,
			level: '—',
			erp: '—',
			status: 'Invited'
		});
		drawerOpen = false;
		showToast(`Invitation sent to ${form.name.trim()}!`);
	}

	function openKyc(v) {
		openModal({
			title: `KYC Review — ${v.name} (${v.id})`,
			subtitle: `Category: ${v.group} • Submitted ${v.time}`,
			bodyHtml: `<div class="info-strip">Trade license, TIN, Bank Solvency, and Food Safety / Halal certificates uploaded.</div><p style="font-size:12.5px;margin:0;color:var(--text-secondary)">Approving completes Level 2 sign-off and syncs a new Vendor Code in Core ERP.</p>`,
			footerHtml: `<button class="btn btn-outline btn-sm" id="mkCancel">Close</button><button class="btn btn-primary btn-sm" id="mkApprove">Approve &amp; Sync ERP</button>`
		});
		document.getElementById('mkCancel')?.addEventListener('click', closeModal);
		document.getElementById('mkApprove')?.addEventListener('click', () => {
			v.status = 'Approved';
			v.level = '2/2';
			v.erp = 'V-10104';
			closeModal();
			showToast(`${v.name} approved and assigned ERP code V-10104.`);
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
			<h1 class="te-title">Vendor enlistment</h1>
			<p class="te-subtitle">Manage supplier onboarding invitations, KYC verification levels, and Core ERP vendor code sync.</p>
		</div>
		<button type="button" class="ve-new-btn" onclick={openDrawer}>+ New request</button>
	</div>

	<div class="te-tabs-bar">
		<div class="te-tabs-left" role="tablist">
			<button type="button" class={['te-tab-pill', tab === 'all' && 'active']} onclick={() => (appState.vendorTab = 'all')}>
				All Requests <span class="te-tab-count">{rows.length}</span>
			</button>
			<button type="button" class={['te-tab-pill', tab === 'approval' && 'active']} onclick={() => (appState.vendorTab = 'approval')}>
				In Approval <span class="te-tab-count amber">{countInApproval}</span>
			</button>
			<button type="button" class={['te-tab-pill', tab === 'invited' && 'active']} onclick={() => (appState.vendorTab = 'invited')}>
				Invited <span class="te-tab-count blue">{countInvited}</span>
			</button>
			<button type="button" class={['te-tab-pill', tab === 'approved' && 'active']} onclick={() => (appState.vendorTab = 'approved')}>
				Approved <span class="te-tab-count">{countApproved}</span>
			</button>
		</div>
	</div>

	<div class="te-card">
		<div class="te-toolbar">
			<div class="te-tb-left">
				<input type="text" class="te-search" bind:value={q} placeholder="Search request ID, vendor name, email or group..." autocomplete="off" />
				<div class="te-select-wrap">
					<select class="te-select" bind:value={groupFilter} aria-label="Filter by item group">
						<option value="">All Item Groups</option>
						{#each rowGroups as g}<option value={g}>{g}</option>{/each}
					</select>
					{@render chev()}
				</div>
				<div class="te-select-wrap">
					<select class="te-select" bind:value={levelFilter} aria-label="Filter by approval level">
						<option value="">All Approval Levels</option>
						{#each levels as l}<option value={l}>{l}</option>{/each}
					</select>
					{@render chev()}
				</div>
			</div>
			<div class="te-tb-right">
				<button type="button" class="te-export-btn" onclick={() => showToast(`Exported ${list.length} vendor requests (CSV)`, 'info')}>
					Export
				</button>
			</div>
		</div>

		<div class="te-table-wrap">
			<table class="te-table">
				<thead>
					<tr>
						<th>Request</th>
						<th>Vendor</th>
						<th>Groups</th>
						<th>Level</th>
						<th>ERP Code</th>
						<th>Status</th>
						<th>Action</th>
					</tr>
				</thead>
				<tbody>
					{#if list.length === 0}
						<tr><td colspan="7" class="te-empty">No enlistment requests match your filter.</td></tr>
					{:else}
						{#each list as v (v.id)}
							<tr class={v.status.toLowerCase().includes('approval') ? 'accent-amber' : v.status.toLowerCase().includes('approved') ? 'accent-green' : 'accent-slate'}>
								<td>
									<div class="cell-link" style="font-weight:700;font-size:12.5px">{v.id}</div>
									<div class="te-time" style="margin-top:2px">{v.time}</div>
								</td>
								<td>
									<div class="te-row-title" style="font-size:12.5px">{v.name}</div>
									<div class="te-time" style="margin-top:2px">{v.email}</div>
								</td>
								<td><span class="ve-group-pill">{v.group}</span></td>
								<td>
									{#if v.level && v.level !== '—'}
										<span class="ve-level-pill">{v.level}</span>
									{:else}
										<span style="color:#94A3B8">—</span>
									{/if}
								</td>
								<td style="color:{v.erp && v.erp !== '—' ? '#0F172A' : '#94A3B8'};font-weight:{v.erp && v.erp !== '—' ? '700' : '500'}">
									{v.erp}
								</td>
								<td>
									<span class={['te-status-pill', v.status.toLowerCase().includes('approval') ? 'amber' : v.status.toLowerCase().includes('approved') ? 'green' : 'gray']}>
										{v.status}
									</span>
								</td>
								<td style="text-align:right;white-space:nowrap">
									<button
										type="button"
										class="te-btn-outline"
										style="margin-right:6px"
										onclick={() => showToast(`Onboarding invitation link resent to ${v.name}.`, 'info')}
									>
										Resend Link
									</button>
									{#if v.status.toLowerCase().includes('approval')}
										<button type="button" class="te-btn-primary" onclick={() => openKyc(v)}>Review KYC ›</button>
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

{#if drawerOpen}
	<div
		class="drawer-backdrop"
		role="presentation"
		onclick={(e) => { if (e.target === e.currentTarget) drawerOpen = false; }}
	>
		<aside class="ve-drawer" role="dialog" aria-modal="true">
			<div class="ve-drawer-head">
				<div>
					<h2 class="ve-drawer-title">New enlistment request</h2>
					<p class="ve-drawer-sub">Send onboarding invitation &amp; KYC compliance portal link</p>
				</div>
				<button type="button" class="ve-drawer-close" aria-label="Close" onclick={() => (drawerOpen = false)}>✕</button>
			</div>

			<div class="ve-drawer-body">
				<div class="ve-field">
					<label class="ve-label" for="veName">Vendor name<span class="ve-req">*</span></label>
					<input type="text" id="veName" class={['ve-input', errs.name && 'error']} bind:value={form.name} placeholder="e.g. Bengal Aroma & Extracts Ltd." />
				</div>
				<div class="ve-field">
					<label class="ve-label" for="veContact">Contact person<span class="ve-req">*</span></label>
					<input type="text" id="veContact" class={['ve-input', errs.contact && 'error']} bind:value={form.contact} placeholder="Full name of primary account manager" />
				</div>
				<div class="ve-field">
					<label class="ve-label" for="veEmail">Email<span class="ve-req">*</span></label>
					<input type="email" id="veEmail" class={['ve-input', errs.email && 'error']} bind:value={form.email} placeholder="bids@vendorcompany.com" />
				</div>
				<div class="ve-field">
					<label class="ve-label" for="vePhone">Phone<span class="ve-req">*</span></label>
					<input type="tel" id="vePhone" class={['ve-input', errs.phone && 'error']} bind:value={form.phone} placeholder="+880 17XX-XXXXXX" />
				</div>

				<div class="ve-groups-head">
					<label class="ve-label" style="margin:0">Item groups</label>
					<button type="button" class="ve-selall-link" onclick={toggleAllGroups}>
						{picked.length === allGroups.length ? 'Clear all' : 'Select all'}
					</button>
				</div>
				<div class="ve-group-search-wrap">
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<circle cx="11" cy="11" r="7" />
						<path d="M20 20l-3.5-3.5" />
					</svg>
					<input type="text" class="ve-group-search" bind:value={gQuery} placeholder="Filter item groups..." autocomplete="off" />
				</div>
				<div class="ve-groups-grid">
					{#if visibleGroups.length > 0}
						{#each visibleGroups as g (g)}
							<label class="ve-group-opt">
								<input type="checkbox" checked={picked.includes(g)} onchange={(e) => toggleGroup(g, e.target.checked)} />
								<span>{g}</span>
							</label>
						{/each}
					{:else}
						<div style="grid-column:1/-1;font-size:12px;color:#94A3B8;padding:8px 0">
							No item groups match "{gQuery}"
						</div>
					{/if}
				</div>
			</div>

			<div class="ve-drawer-foot">
				<button type="button" class="ve-send-btn" onclick={sendInvite}>Send invitation</button>
				<button type="button" class="ve-cancel-btn" onclick={() => (drawerOpen = false)}>Cancel</button>
			</div>
		</aside>
	</div>
{/if}
