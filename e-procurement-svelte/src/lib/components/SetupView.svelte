<script>
	import { goto } from '$app/navigation';
	import { appState, ROUTE_TO_PATH, showToast } from '$lib/stores/app.svelte.js';

	let { kind = 'checklist' } = $props();

	const navItems = [
		{ key: 'checklist', route: 'setup-checklist', label: 'Checklist' },
		{ key: 'templates', route: 'setup-templates', label: 'RFQ templates' },
		{ key: 'approvals', route: 'setup-approvals', label: 'Approvals' },
		{ key: 'rules', route: 'setup-rules', label: 'RFQ rules' },
		{ key: 'enlistment', route: 'setup-enlistment', label: 'Enlistment checklist' },
		{ key: 'notifications', route: 'setup-notifications', label: 'Notifications' }
	];

	const titles = {
		checklist: ['Checklist', 'Workspace readiness checklist before launching live RFQs.'],
		templates: ['RFQ templates', 'Reusable sourcing blueprints for recurring contracts.'],
		approvals: ['Approvals', 'Configure enlistment approval levels and technical approver sets.'],
		rules: ['RFQ rules', 'Set global bidding thresholds, reminder timelines, and default terms & conditions.'],
		enlistment: ['Enlistment checklist', 'Required and optional documents vendors must upload during onboarding.'],
		notifications: ['Notifications', 'Control email, SMS channels, and message templates for automated procurement alerts.']
	};

	const checklistItems = [
		{ label: 'Workspace and ERP connection', route: 'setup-erp' },
		{ label: 'Users and roles', route: 'settings' },
		{ label: 'Purchase groups and buyers', route: 'setup-erp' },
		{ label: 'RFQ templates', route: 'setup-templates' },
		{ label: 'Specification heads and mappings', route: 'specs-tech' },
		{ label: 'Approvals', route: 'setup-approvals' },
		{ label: 'RFQ rules', route: 'setup-rules' },
		{ label: 'Enlistment checklist', route: 'setup-enlistment' },
		{ label: 'Notifications', route: 'setup-notifications' }
	];

	const peopleOpts = [
		'Farhana Rahman · Buyer',
		'Sadia Karim · QA Lead',
		'Mizanur Rahman · Head of R&D',
		'Tanvir Ahmed · GM Supply Chain',
		'Rehana Akter · Head of Finance',
		'Shahriar Kabir · Director',
		'Nasreen Haque · MD'
	];

	const vars = ['{rfq}', '{title}', '{vendor}', '{due}', '{round}', '{link}'];

	// Seeded reactive state
	let rfqTemplates = $state([
		{ code: 'TP-01', name: 'Full evaluation', cats: 'Raw Material', tech: 'Mandatory', price: 'Mandatory', trend: 'Optional', cost: 'Optional', rfqs: 10, active: true },
		{ code: 'TP-02', name: 'SNIM, standard', cats: 'SNIM', tech: 'Optional', price: 'Mandatory', trend: '—', cost: 'Optional', rfqs: 1, active: true },
		{ code: 'TP-03', name: 'Commercial only', cats: 'Raw Material, SNIM, Capex', tech: '—', price: 'Mandatory', trend: '—', cost: '—', rfqs: 3, active: true },
		{ code: 'TP-04', name: 'Capital equipment', cats: 'Capex', tech: 'Mandatory', price: 'Mandatory', trend: '—', cost: 'Mandatory', rfqs: 0, active: true }
	]);

	let techApproverSets = $state([
		{ id: 'tas-1', name: 'QA, then R&D', members: ['Sadia Karim', 'Mizanur Rahman'] },
		{ id: 'tas-2', name: 'QA only', members: ['Sadia Karim'] }
	]);

	let rfqRules = $state({
		threshold: '5000000',
		offersPerLine: '3',
		reminderDays: '2',
		terms: [
			'1. Prices are firm until the quote validity date, delivered to the named plant.',
			'2. Every lot carries a certificate of analysis, batch number and expiry date.',
			'3. Ingredients must be food grade and halal certified; lubricants and chemicals that may touch food must be food grade.',
			'4. Northwind may split the quantity between vendors.',
			'5. Payment within 45 days of goods receipt and a correct invoice.'
		].join('\n')
	});

	let enlistmentDocs = $state([
		{ id: 'ed-1', name: 'Trade licence', required: true },
		{ id: 'ed-2', name: 'TIN certificate', required: true },
		{ id: 'ed-3', name: 'BIN / VAT registration', required: true },
		{ id: 'ed-4', name: 'Bank certificate', required: true },
		{ id: 'ed-5', name: 'Company profile', required: false }
	]);
	let newDocName = $state('');

	let notifRules = $state([
		{ id: 'n1', name: 'RFQ floated', subject: '{rfq}: request for quotation', recipients: 'Invited vendors', email: true, sms: true, on: true, body: 'Dear {vendor},\nYou are invited to quote for {title}. Submit by {due}.\n{link}' },
		{ id: 'n2', name: 'Portal password link', subject: 'Set your Vendor Portal password', recipients: 'First-time vendors', email: true, sms: true, on: true, body: 'Dear {vendor},\nActivate your Northwind Supplier Portal account using the secure link below:\n{link}' },
		{ id: 'n3', name: 'Reminder before due date', subject: '2 days before · {rfq}: due {due}', recipients: 'Vendors not yet submitted', email: true, sms: true, on: true, body: 'Dear {vendor},\nReminder: {rfq} ({title}) closes on {due}. Please submit your bid before the deadline.\n{link}' },
		{ id: 'n4', name: 'Due date changed', subject: '{rfq}: new due date {due}', recipients: 'Invited vendors', email: true, sms: true, on: true, body: 'Dear {vendor},\nThe submission deadline for {rfq} ({title}) has been updated to {due}.\n{link}' },
		{ id: 'n5', name: 'RFQ canceled', subject: '{rfq}: canceled', recipients: 'Invited vendors, PR creators', email: true, sms: false, on: true, body: 'Dear {vendor},\nPlease note that {rfq} ({title}) has been canceled by Northwind Foods & Beverages.' },
		{ id: 'n6', name: 'Bidding opened', subject: '{rfq}: bidding is open', recipients: 'Compliant vendors', email: true, sms: false, on: true, body: 'Dear {vendor},\nLive reverse auction for {rfq} ({title}) is now open. Join via:\n{link}' },
		{ id: 'n7', name: 'Negotiation round', subject: '{rfq}: round {round}', recipients: 'Shortlisted vendors', email: true, sms: false, on: true, body: 'Dear {vendor},\nNegotiation round {round} is active for {rfq} ({title}). Submit your revised offer by {due}.\n{link}' },
		{ id: 'n8', name: 'Award', subject: '{rfq}: award', recipients: 'Winning vendors', email: true, sms: false, on: true, body: 'Dear {vendor},\nCongratulations! Your offer for {rfq} ({title}) has been selected for award.\n{link}' },
		{ id: 'n9', name: 'Not selected', subject: '{rfq}: result', recipients: 'Other vendors', email: true, sms: false, on: true, body: 'Dear {vendor},\nThank you for quoting on {rfq} ({title}). Unfortunately, your offer was not selected in this round.' },
		{ id: 'n10', name: 'Approval waiting', subject: 'Approval waiting: {rfq}', recipients: 'Approvers', email: true, sms: false, on: true, body: 'Hello,\n{rfq} ({title}) is waiting for your approval in Northwind E-Procurement.\n{link}' },
		{ id: 'n11', name: 'Enlistment invitation', subject: 'Enlistment with {workspace}', recipients: 'Vendor', email: true, sms: false, on: true, body: 'Dear {vendor},\nYou are invited to complete KYC enlistment with {workspace}.\n{link}' },
		{ id: 'n12', name: 'Invoice query', subject: 'Query on invoice {invoice}', recipients: 'Vendor', email: true, sms: false, on: true, body: 'Dear {vendor},\nFinance has raised a query regarding your invoice {invoice}. Please respond via:\n{link}' }
	]);

	// Drawer states
	let tplDrawer = $state(null); // { editRef, name, cats, type, tech, trend, cost, minScore, note }
	let setDrawer = $state(null); // { editRef, name, rows: [] }
	let ntfDrawer = $state(null); // { ruleRef, subject, body }
	let ntfBodyEl = $state(null);

	const header = $derived(titles[kind] || ['Setup', 'Workspace configuration.']);

	function go(route) {
		goto(ROUTE_TO_PATH[route] || '/setup/checklist');
	}

	function openTplDrawer(tp) {
		const defLimits = { techScm: 25, techVendor: 10, commScm: 20, commVendor: 10, costHeads: 12, termsClauses: 15 };
		tplDrawer = tp
			? {
					editRef: tp,
					name: tp.name,
					cats: tp.cats,
					type: 'Material',
					tech: tp.tech === '—' ? 'Off' : tp.tech,
					trend: tp.trend === '—' ? 'Off' : tp.trend,
					cost: tp.cost === '—' ? 'Off' : tp.cost,
					minScore: '70',
					note: '',
					limits: tp.limits ? { ...tp.limits } : { ...defLimits }
				}
			: { editRef: null, name: '', cats: '', type: 'Material', tech: 'Optional', trend: 'Optional', cost: 'Optional', minScore: '70', note: '', limits: { ...defLimits } };
	}

	function saveTplDrawer() {
		if (!tplDrawer || !tplDrawer.name.trim()) {
			showToast('Enter a template name.', 'warn');
			return;
		}
		const name = tplDrawer.name.trim();
		const cats = tplDrawer.cats || 'Raw Material';
		const tech = tplDrawer.tech === 'Off' ? '—' : tplDrawer.tech;
		const trend = tplDrawer.trend === 'Off' ? '—' : tplDrawer.trend;
		const cost = tplDrawer.cost === 'Off' ? '—' : tplDrawer.cost;
		if (tplDrawer.editRef) {
			Object.assign(tplDrawer.editRef, { name, cats, tech, trend, cost, limits: { ...tplDrawer.limits } });
			showToast(`Updated ${name}`);
		} else {
			const maxT = rfqTemplates.reduce((m, x) => Math.max(m, Number(String(x.code || '').replace(/\D/g, '')) || 0), 0);
			rfqTemplates.push({
				code: `TP-${String(maxT + 1).padStart(2, '0')}`,
				name, cats, tech, price: 'Mandatory', trend, cost, rfqs: 0, active: true, limits: { ...tplDrawer.limits }
			});
			showToast(`Created template ${name}`);
		}
		tplDrawer = null;
	}

	function openSetDrawer(s) {
		setDrawer = s
			? { editRef: s, name: s.name, rows: s.members.map((m) => peopleOpts.find((p) => p.startsWith(m)) || peopleOpts[0]) }
			: { editRef: null, name: '', rows: [peopleOpts[0]] };
	}

	function saveSetDrawer() {
		if (!setDrawer || !setDrawer.name.trim()) {
			showToast('Approver set name is required.', 'warn');
			return;
		}
		const cleanNames = setDrawer.rows.map((r) => r.split('·')[0].trim());
		if (setDrawer.editRef) {
			setDrawer.editRef.name = setDrawer.name.trim();
			setDrawer.editRef.members = cleanNames;
			showToast(`Updated ${setDrawer.name.trim()}`);
		} else {
			techApproverSets.push({ id: `tas-${Date.now()}`, name: setDrawer.name.trim(), members: cleanNames });
			showToast(`Added approver set ${setDrawer.name.trim()}`);
		}
		setDrawer = null;
	}

	function saveRules() {
		if (!rfqRules.threshold.trim() || !rfqRules.terms.trim()) {
			showToast('Bidding threshold and default terms are required.', 'warn');
			return;
		}
		showToast('RFQ rules saved.');
	}

	function addDoc() {
		const val = newDocName.trim();
		if (!val) {
			showToast('Enter a document name first.', 'warn');
			return;
		}
		enlistmentDocs.push({ id: `ed-${Date.now()}`, name: val, required: true });
		newDocName = '';
		showToast(`Added "${val}" to enlistment checklist.`);
	}

	function openNtfDrawer(rule) {
		ntfDrawer = { ruleRef: rule, subject: rule.subject, body: rule.body };
	}

	function insertVar(tok) {
		if (!ntfDrawer) return;
		const el = ntfBodyEl;
		const start = el?.selectionStart ?? ntfDrawer.body.length;
		const end = el?.selectionEnd ?? ntfDrawer.body.length;
		ntfDrawer.body = ntfDrawer.body.slice(0, start) + tok + ntfDrawer.body.slice(end);
		setTimeout(() => {
			if (el) {
				el.focus();
				el.setSelectionRange(start + tok.length, start + tok.length);
			}
		}, 0);
	}

	function saveNtfDrawer() {
		if (!ntfDrawer || !ntfDrawer.subject.trim() || !ntfDrawer.body.trim()) {
			showToast('Subject and Message are required.', 'warn');
			return;
		}
		ntfDrawer.ruleRef.subject = ntfDrawer.subject.trim();
		ntfDrawer.ruleRef.body = ntfDrawer.body.trim();
		showToast(`Saved template for "${ntfDrawer.ruleRef.name}".`);
		ntfDrawer = null;
	}

	function onEsc(e) {
		if (e.key === 'Escape') {
			tplDrawer = null;
			setDrawer = null;
			ntfDrawer = null;
		}
	}
</script>

<svelte:document onkeydown={onEsc} />

{#snippet checkSvg()}
	<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
		<path d="M3.5 8.4L6.6 11.5L12.5 4.8" />
	</svg>
{/snippet}

{#snippet chev()}
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6" /></svg>
{/snippet}

{#snippet trashSvg()}
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
		<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
	</svg>
{/snippet}

{#snippet editSvg()}
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
		<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
	</svg>
{/snippet}

{#snippet secPill(val)}
	{#if val === 'Mandatory'}
		<span class="stp-pill green">Mandatory</span>
	{:else if val === 'Optional'}
		<span class="stp-pill slate">Optional</span>
	{:else}
		<span style="color:#94A3B8">—</span>
	{/if}
{/snippet}

<div class="te-page-shell">
	<div class={kind === 'templates' ? 've-header-row' : 'te-header'}>
		<div>
			<h1 class="te-title">{header[0]}</h1>
			<p class="te-subtitle">{header[1]}</p>
		</div>
		{#if kind === 'templates'}
			<button type="button" class="ve-new-btn" onclick={() => openTplDrawer(null)}>+ New template</button>
		{/if}
	</div>

	<div class="scl-layout">
		<nav class="scl-sidenav" aria-label="Setup navigation">
			{#each navItems as n (n.key)}
				<button type="button" class={['scl-nav-btn', kind === n.key && 'active']} onclick={() => go(n.route)}>
					{#if kind === 'checklist' && n.key === 'checklist'}
						{@render checkSvg()}
					{/if}
					<span>{n.label}</span>
				</button>
			{/each}
		</nav>

		{#if kind === 'checklist'}
			<div class="scl-main">
				<div class="scl-prog-card">
					<div class="scl-prog-top">
						<div class="scl-score">9 <span>/ 9</span></div>
						<span class="scl-ready-pill">Ready</span>
					</div>
					<div class="scl-prog-track"><div class="scl-prog-fill" style="width:100%"></div></div>
				</div>
				{#each checklistItems as it (it.label)}
					<div class="scl-row">
						<div class="scl-row-left">
							<span class="scl-check-box">{@render checkSvg()}</span>
							<span class="scl-row-title">{it.label}</span>
						</div>
						<button type="button" class="scl-review-btn" onclick={() => go(it.route)}>Review</button>
					</div>
				{/each}
			</div>
		{:else if kind === 'templates'}
			<div class="scl-main">
				<div class="te-card">
					<div class="te-table-wrap">
						<table class="spec-table" style="min-width:780px">
							<thead>
								<tr>
									<th>Template</th><th>Categories</th><th>Technical</th><th>Price Lines</th>
									<th>Monthly Trend</th><th>Cost Sheet</th><th style="text-align:center">RFQs</th>
									<th>Active</th><th style="width:42px"></th>
								</tr>
							</thead>
							<tbody>
								{#each rfqTemplates as tp (tp.code)}
									<tr>
										<td>
											<button
												type="button"
												class="spec-link"
												style="background:none;border:none;padding:0;cursor:pointer;text-align:left"
												onclick={() => openTplDrawer(tp)}
											>
												{tp.name}
											</button>
											<div class="spec-code-sub">{tp.code}</div>
										</td>
										<td>{tp.cats}</td>
										<td>{@render secPill(tp.tech)}</td>
										<td>{@render secPill(tp.price)}</td>
										<td>{@render secPill(tp.trend)}</td>
										<td>{@render secPill(tp.cost)}</td>
										<td style="text-align:center;font-weight:800;color:#0F172A">{tp.rfqs}</td>
										<td>
											<label class="switch">
												<input
													type="checkbox"
													bind:checked={tp.active}
													onchange={() => showToast(`${tp.name} ${tp.active ? 'enabled' : 'disabled'}.`, 'info')}
												/>
												<span class="slider"></span>
											</label>
										</td>
										<td>
											<button type="button" class="spec-icon-btn" onclick={() => openTplDrawer(tp)} title="Edit">
												{@render editSvg()}
											</button>
										</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
					<div class="te-footer">
						<span class="te-foot-text">1–{rfqTemplates.length} of {rfqTemplates.length}</span>
						<div class="te-foot-right">
							<div class="te-select-wrap"><select class="te-page-size" aria-label="Rows per page"><option>20</option><option>50</option></select>{@render chev()}</div>
							<div class="te-pager"><button type="button" class="te-pg-btn">‹</button><button type="button" class="te-pg-btn active">1</button><button type="button" class="te-pg-btn">›</button></div>
						</div>
					</div>
				</div>
			</div>
		{:else if kind === 'approvals'}
			<div class="stp-appr-grid">
				<div class="stp-panel">
					<div class="stp-panel-head">
						<h2 class="stp-panel-title">Commercial approval matrix</h2>
						<button type="button" class="stp-mini-btn" onclick={() => showToast('New commercial approval matrix dialog coming soon.', 'info')}>+ New</button>
					</div>

					<div class="stp-matrix-block">
						<div class="stp-mb-head">
							<strong>Default, all purchase groups</strong>
							<div class="stp-mb-right">
								<span>from 10 Dec 2025</span>
								<button type="button" class="stp-mini-btn" onclick={() => showToast('Editing Default matrix.', 'info')}>Edit</button>
							</div>
						</div>
						<div class="stp-inner-tbl">
							<div class="stp-it-head"><span>Up to</span><span>Stages, two approvals each</span></div>
							<div class="stp-it-row"><strong>BDT 1,00,00,000</strong><span>Tanvir Ahmed + Rehana Akter</span></div>
							<div class="stp-it-row"><strong>Any value</strong><span>Tanvir Ahmed + Rehana Akter → Shahriar Kabir + Nasreen Haque</span></div>
							<div class="stp-it-foot">1–2 of 2</div>
						</div>
					</div>

					<div class="stp-matrix-block" style="margin-bottom:0">
						<div class="stp-mb-head">
							<strong>CAPEX · Capex</strong>
							<div class="stp-mb-right">
								<span>from 11 Sep 2026</span>
								<button type="button" class="stp-mini-btn" onclick={() => showToast('Editing CAPEX matrix.', 'info')}>Edit</button>
								<button type="button" class="spec-icon-btn danger" onclick={() => showToast('Cannot delete active CAPEX rule while RFQs reference it.', 'warn')} title="Delete">
									{@render trashSvg()}
								</button>
							</div>
						</div>
						<div class="stp-inner-tbl">
							<div class="stp-it-head"><span>Up to</span><span>Stages, two approvals each</span></div>
							<div class="stp-it-row"><strong>BDT 1,00,00,000</strong><span>Tanvir Ahmed + Shahriar Kabir</span></div>
							<div class="stp-it-row"><strong>Any value</strong><span>Tanvir Ahmed + Shahriar Kabir → Rehana Akter + Nasreen Haque</span></div>
							<div class="stp-it-foot">1–2 of 2</div>
						</div>
					</div>
				</div>

				<div class="stp-right-stack">
					<div class="stp-panel">
						<div class="stp-panel-head">
							<h2 class="stp-panel-title">Technical approver sets</h2>
							<button type="button" class="stp-mini-btn" onclick={() => openSetDrawer(null)}>+ New</button>
						</div>
						<div class="stp-inner-tbl">
							<div class="stp-it-head stp-3"><span>Set</span><span>In order</span><span></span></div>
							{#each techApproverSets as s (s.id)}
								<div class="stp-it-row stp-3">
									<strong>{s.name}</strong>
									<span>{s.members.join(' → ')}</span>
									<button type="button" class="stp-mini-btn" onclick={() => openSetDrawer(s)}>Edit</button>
								</div>
							{/each}
							<div class="stp-it-foot">1–{techApproverSets.length} of {techApproverSets.length}</div>
						</div>
					</div>

					<div class="stp-panel">
						<div class="stp-panel-head" style="margin-bottom:10px">
							<h2 class="stp-panel-title">Enlistment approval levels</h2>
							<button type="button" class="stp-mini-btn" onclick={() => showToast('Editing Enlistment levels.', 'info')}>Edit</button>
						</div>
						<div class="stp-order-line"><strong>1. Tanvir Ahmed</strong> · GM Supply Chain</div>
						<div class="stp-order-line"><strong>2. Rehana Akter</strong> · Head of Finance</div>
					</div>

					<div class="stp-panel">
						<div class="stp-panel-head" style="margin-bottom:10px">
							<h2 class="stp-panel-title">Invoice approvers</h2>
							<button type="button" class="stp-mini-btn" onclick={() => showToast('Editing Invoice approvers.', 'info')}>Edit</button>
						</div>
						<div class="stp-order-line"><strong>1. Rehana Akter</strong> · Head of Finance</div>
					</div>
				</div>
			</div>
		{:else if kind === 'rules'}
			<div class="stp-panel" style="padding:22px 24px">
				<div class="rr-3col">
					<div>
						<label class="ve-label" for="rrThresh">Bidding threshold<span class="ve-req">*</span></label>
						<div class="rr-affix-wrap">
							<span class="rr-prefix">BDT</span>
							<input type="text" id="rrThresh" class="ve-input has-prefix" bind:value={rfqRules.threshold} />
						</div>
					</div>
					<div>
						<label class="ve-label" for="rrOffers">Offers per line</label>
						<div class="te-select-wrap" style="width:100%">
							<select id="rrOffers" class="ve-input" bind:value={rfqRules.offersPerLine} style="appearance:none;-webkit-appearance:none;padding-right:28px;font-weight:700">
								{#each ['1', '2', '3', '4', '5'] as n}<option value={n}>{n}</option>{/each}
							</select>
							{@render chev()}
						</div>
					</div>
					<div>
						<label class="ve-label" for="rrRem">Reminder before due date</label>
						<div class="rr-affix-wrap">
							<input type="number" min="0" id="rrRem" class="ve-input has-suffix" bind:value={rfqRules.reminderDays} />
							<span class="rr-suffix">days</span>
						</div>
					</div>
				</div>

				<div class="ve-field">
					<label class="ve-label" for="rrTerms">Default terms and conditions<span class="ve-req">*</span></label>
					<textarea id="rrTerms" class="rr-textarea" bind:value={rfqRules.terms}></textarea>
				</div>

				<button type="button" class="ve-send-btn" onclick={saveRules}>Save</button>
			</div>
		{:else if kind === 'enlistment'}
			<div class="te-card">
				{#each enlistmentDocs as d (d.id)}
					<div class="ec-row">
						<span class="ec-row-title">{d.name}</span>
						<div class="ec-row-right">
							<span class="ec-toggle-wrap">
								<label class="switch">
									<input
										type="checkbox"
										bind:checked={d.required}
										onchange={() => showToast(`${d.name} set to ${d.required ? 'Required' : 'Optional'}.`, 'info')}
									/>
									<span class="slider"></span>
								</label>
								<span>Required</span>
							</span>
							<button
								type="button"
								class="spec-icon-btn danger"
								title="Delete"
								onclick={() => {
									enlistmentDocs = enlistmentDocs.filter((x) => x.id !== d.id);
									showToast('Document removed from checklist.', 'warn');
								}}
							>
								{@render trashSvg()}
							</button>
						</div>
					</div>
				{/each}
				<div class="ec-add-area">
					<label class="ve-label" for="edNewInp">Document</label>
					<div class="ec-add-row">
						<input
							type="text"
							id="edNewInp"
							class="ve-input"
							bind:value={newDocName}
							placeholder="For example: Food safety certificate (ISO 22000)"
							style="flex:1"
							onkeydown={(e) => { if (e.key === 'Enter') addDoc(); }}
						/>
						<button type="button" class="ve-new-btn" onclick={addDoc}>+ Add</button>
					</div>
				</div>
			</div>
		{:else if kind === 'notifications'}
			<div class="te-card">
				<div class="te-table-wrap">
					<table class="spec-table" style="min-width:760px">
						<thead>
							<tr>
								<th style="min-width:210px">Event</th>
								<th style="min-width:170px">Recipients</th>
								<th>Email</th><th>SMS</th><th>On</th>
								<th style="width:104px"></th>
							</tr>
						</thead>
						<tbody>
							{#each notifRules as r (r.id)}
								<tr>
									<td>
										<div style="font-weight:700;color:#0F172A;font-size:12.5px">{r.name}</div>
										<div class="spec-code-sub" style="color:#64748B">{r.subject}</div>
									</td>
									<td style="color:#475569">{r.recipients}</td>
									<td>
										<label class="switch">
											<input type="checkbox" bind:checked={r.email} onchange={() => showToast(`${r.name} · EMAIL ${r.email ? 'enabled' : 'disabled'}.`, 'info')} />
											<span class="slider"></span>
										</label>
									</td>
									<td>
										<label class="switch">
											<input type="checkbox" bind:checked={r.sms} onchange={() => showToast(`${r.name} · SMS ${r.sms ? 'enabled' : 'disabled'}.`, 'info')} />
											<span class="slider"></span>
										</label>
									</td>
									<td>
										<label class="switch">
											<input type="checkbox" bind:checked={r.on} onchange={() => showToast(`${r.name} · ${r.on ? 'enabled' : 'disabled'}.`, 'info')} />
											<span class="slider"></span>
										</label>
									</td>
									<td style="text-align:right">
										<button type="button" class="stp-mini-btn" onclick={() => openNtfDrawer(r)}>Template</button>
									</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
				<div class="te-footer">
					<span class="te-foot-text">1–{notifRules.length} of {notifRules.length}</span>
					<div class="te-foot-right">
						<div class="te-select-wrap"><select class="te-page-size" aria-label="Rows per page"><option>20</option><option>50</option></select>{@render chev()}</div>
						<div class="te-pager"><button type="button" class="te-pg-btn">‹</button><button type="button" class="te-pg-btn active">1</button><button type="button" class="te-pg-btn">›</button></div>
					</div>
				</div>
			</div>
		{/if}
	</div>
</div>

<!-- Template Drawer -->
{#if tplDrawer}
	<div class="drawer-backdrop" role="presentation" onclick={(e) => { if (e.target === e.currentTarget) tplDrawer = null; }}>
		<aside class="ve-drawer wide" role="dialog" aria-modal="true">
			<div class="ve-drawer-head">
				<div><h2 class="ve-drawer-title">{tplDrawer.editRef ? 'Edit template' : 'New template'}</h2></div>
				<button type="button" class="ve-drawer-close" aria-label="Close" onclick={() => (tplDrawer = null)}><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" style="width:14px;height:14px" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg></button>
			</div>
			<div class="ve-drawer-body">
				<div class="spec-form-2col ve-field">
					<div>
						<label class="ve-label" for="ntName">Name</label>
						<input type="text" id="ntName" class="ve-input" bind:value={tplDrawer.name} placeholder="e.g. Packaging standard" />
					</div>
					<div>
						<label class="ve-label" for="ntPg">Procurement group</label>
						<div class="te-select-wrap" style="width:100%">
							<select id="ntPg" class="ve-input" bind:value={tplDrawer.cats} style="appearance:none;-webkit-appearance:none;padding-right:28px">
								<option value="">Choose a procurement group</option>
								<option value="Raw Material">Raw Material</option>
								<option value="SNIM">SNIM</option>
								<option value="Capex">Capex</option>
								<option value="Raw Material, SNIM, Capex">Raw Material, SNIM, Capex</option>
							</select>
							{@render chev()}
						</div>
					</div>
				</div>
				<div class="ve-field" style="max-width:210px">
					<label class="ve-label" for="ntType">Type</label>
					<div class="te-select-wrap" style="width:100%">
						<select id="ntType" class="ve-input" bind:value={tplDrawer.type} style="appearance:none;-webkit-appearance:none;padding-right:28px">
							<option>Material</option><option>Service</option><option>Capex</option>
						</select>
						{@render chev()}
					</div>
				</div>
				<div class="stp-sec-h">Sections</div>
				<p class="stp-sec-sub">Mandatory sections must be filled in every RFQ; optional ones may be left out.</p>
				<div class="stp-radio-tbl">
					<div class="stp-rt-head"><span></span><span>Mandatory</span><span>Optional</span><span>Off</span></div>
					{#each [['tech', 'Technical specification'], ['trend', 'Monthly trend'], ['cost', 'Cost sheet']] as [k, lbl]}
						<div class="stp-rt-row">
							<span class="stp-rt-label">{lbl}</span>
							{#each ['Mandatory', 'Optional', 'Off'] as opt}
								<span class="stp-rt-cell">
									<input type="radio" name="nt_{k}" value={opt} bind:group={tplDrawer[k]} />
								</span>
							{/each}
						</div>
					{/each}
				</div>
				<div class="stp-sec-h" style="margin-top:18px">Line limits</div>
				<p class="stp-sec-sub">The most lines an RFQ may carry. A limit is not used while its section is Off.</p>
				<div class="stp-3col">
					<div><label class="stp-mini-lbl" for="limTechScm">Technical lines by SCM</label><input id="limTechScm" type="number" class="ve-input" bind:value={tplDrawer.limits.techScm} /></div>
					<div><label class="stp-mini-lbl" for="limTechV">Technical lines by vendor</label><input id="limTechV" type="number" class="ve-input" bind:value={tplDrawer.limits.techVendor} /></div>
					<div><label class="stp-mini-lbl" for="limCommScm">Commercial lines by SCM</label><input id="limCommScm" type="number" class="ve-input" bind:value={tplDrawer.limits.commScm} /></div>
					<div><label class="stp-mini-lbl" for="limCommV">Commercial lines by vendor</label><input id="limCommV" type="number" class="ve-input" bind:value={tplDrawer.limits.commVendor} /></div>
					<div><label class="stp-mini-lbl" for="limCost">Cost sheet heads</label><input id="limCost" type="number" class="ve-input" bind:value={tplDrawer.limits.costHeads} /></div>
					<div><label class="stp-mini-lbl" for="limTerms">Terms &amp; conditions clauses</label><input id="limTerms" type="number" class="ve-input" bind:value={tplDrawer.limits.termsClauses} /></div>
				</div>

				<div class="spec-form-2col" style="margin-top:18px">
					<div>
						<label class="ve-label" for="ntScore">Minimum technical score</label>
						<input type="number" id="ntScore" class="ve-input" bind:value={tplDrawer.minScore} />
						<div class="stp-field-hint">Out of 100. Vendors below won't pass technical stage.</div>
					</div>
					<div>
						<label class="ve-label" for="ntNote">Change note</label>
						<input type="text" id="ntNote" class="ve-input" bind:value={tplDrawer.note} placeholder="Optional note" />
					</div>
				</div>
			</div>
			<div class="ve-drawer-foot" style="justify-content:flex-end">
				<button type="button" class="ve-cancel-btn" onclick={() => (tplDrawer = null)}>Cancel</button>
				<button type="button" class="ve-send-btn" onclick={saveTplDrawer}>
					{tplDrawer.editRef ? 'Save changes' : 'Create template'}
				</button>
			</div>
		</aside>
	</div>
{/if}

<!-- Approver Set Drawer -->
{#if setDrawer}
	<div class="drawer-backdrop" role="presentation" onclick={(e) => { if (e.target === e.currentTarget) setDrawer = null; }}>
		<aside class="ve-drawer" role="dialog" aria-modal="true">
			<div class="ve-drawer-head">
				<div><h2 class="ve-drawer-title">{setDrawer.editRef ? 'Edit technical approver set' : 'New technical approver set'}</h2></div>
				<button type="button" class="ve-drawer-close" aria-label="Close" onclick={() => (setDrawer = null)}><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" style="width:14px;height:14px" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg></button>
			</div>
			<div class="ve-drawer-body">
				<div class="ve-field">
					<label class="ve-label" for="tasName">Name<span class="ve-req">*</span></label>
					<input type="text" id="tasName" class="ve-input" bind:value={setDrawer.name} placeholder="e.g. QA + Plant Head" />
				</div>
				<label class="ve-label">Approvers, in order</label>
				<div class="stp-appr-list">
					{#each setDrawer.rows as _, idx}
						<div class="stp-appr-row">
							<div class="te-select-wrap" style="flex:1">
								<select class="ve-input" bind:value={setDrawer.rows[idx]} style="appearance:none;-webkit-appearance:none;padding-right:28px">
									{#each peopleOpts as p}<option value={p}>{p}</option>{/each}
								</select>
								{@render chev()}
							</div>
							<button
								type="button"
								class="spec-icon-btn danger"
								disabled={setDrawer.rows.length === 1}
								onclick={() => { if (setDrawer.rows.length > 1) setDrawer.rows.splice(idx, 1); }}
								title="Remove"
								aria-label="Remove approver"
							>
								<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" style="width:13px;height:13px" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg>
							</button>
						</div>
					{/each}
				</div>
				<button
					type="button"
					class="stp-add-appr-btn"
					onclick={() => setDrawer.rows.push(peopleOpts.find((p) => !setDrawer.rows.includes(p)) || peopleOpts[0])}
				>
					+ Add approver
				</button>
				<div class="stp-inline-actions">
					<button type="button" class="ve-send-btn" onclick={saveSetDrawer}>Save</button>
					<button type="button" class="ve-cancel-btn" onclick={() => (setDrawer = null)}>Cancel</button>
				</div>
			</div>
		</aside>
	</div>
{/if}

<!-- Notification Template Drawer -->
{#if ntfDrawer}
	<div class="drawer-backdrop" role="presentation" onclick={(e) => { if (e.target === e.currentTarget) ntfDrawer = null; }}>
		<aside class="ve-drawer" role="dialog" aria-modal="true">
			<div class="ve-drawer-head">
				<div><h2 class="ve-drawer-title">{ntfDrawer.ruleRef.name}</h2></div>
				<button type="button" class="ve-drawer-close" aria-label="Close" onclick={() => (ntfDrawer = null)}><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" style="width:14px;height:14px" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg></button>
			</div>
			<div class="ve-drawer-body">
				<div class="ve-field">
					<label class="ve-label" for="nfSubj">Subject<span class="ve-req">*</span></label>
					<input type="text" id="nfSubj" class="ve-input" bind:value={ntfDrawer.subject} />
				</div>
				<div class="ve-field">
					<label class="ve-label" for="nfBody">Message<span class="ve-req">*</span></label>
					<textarea id="nfBody" class="cm-textarea" style="min-height:150px" bind:this={ntfBodyEl} bind:value={ntfDrawer.body}></textarea>
				</div>
				<div class="ntf-vars-row">
					{#each vars as v}
						<button type="button" class="ntf-var-chip" onclick={() => insertVar(v)}>{v}</button>
					{/each}
				</div>
				<div class="stp-inline-actions" style="margin-top:18px">
					<button type="button" class="ve-send-btn" onclick={saveNtfDrawer}>Save</button>
					<button type="button" class="ve-cancel-btn" onclick={() => (ntfDrawer = null)}>Cancel</button>
				</div>
			</div>
		</aside>
	</div>
{/if}
