<script>
	import { showToast } from '$lib/stores/app.svelte.js';

	let { specKind = 'tech' } = $props();

	let activeTab = $state('heads'); // 'heads' | 'mapping'
	let headQuery = $state('');
	let mapQuery = $state('');

	let headDrawer = $state(null);
	let mapDrawer = $state(null);
	let mapHeadSearch = $state('');

	// Reset sub-tab when switching between Technical / Commercial / Cost breakdown
	$effect(() => {
		void specKind;
		activeTab = 'heads';
		headQuery = '';
		mapQuery = '';
		headDrawer = null;
		mapDrawer = null;
	});

	let techHeads = $state([
		{ code: 'TH-001', name: 'ICUMSA colour', vendorName: 'ICUMSA colour', type: 'Number', unit: 'IU', wt: 30, wtVis: 'No', exp: '≤ 45', min: '—', max: '—', expVis: 'Yes', active: true },
		{ code: 'TH-002', name: 'Moisture', vendorName: 'Moisture', type: 'Number', unit: '%', wt: 20, wtVis: 'No', exp: '≤ 0.04', min: '—', max: '—', expVis: 'Yes', active: true },
		{ code: 'TH-003', name: 'Polarisation', vendorName: 'Polarisation', type: 'Number', unit: '°Z', wt: 25, wtVis: 'No', exp: '≥ 99.8', min: '—', max: '—', expVis: 'Yes', active: true },
		{ code: 'TH-004', name: 'Halal certificate', vendorName: 'Halal certificate', type: 'Yes / No', unit: '—', wt: 15, wtVis: 'No', exp: 'Yes', min: '—', max: '—', expVis: 'Yes', active: true },
		{ code: 'TH-005', name: 'COA with every lot', vendorName: 'COA with every lot', type: 'Yes / No', unit: '—', wt: 10, wtVis: 'No', exp: 'Yes', min: '—', max: '—', expVis: 'Yes', active: true },
		{ code: 'TH-006', name: 'Fat', vendorName: 'Fat', type: 'Number', unit: '%', wt: 30, wtVis: 'No', exp: '26–28', min: '—', max: '—', expVis: 'Yes', active: true },
		{ code: 'TH-007', name: 'Solubility index', vendorName: 'Solubility index', type: 'Number', unit: 'ml', wt: 15, wtVis: 'No', exp: '≤ 1.0', min: '—', max: '—', expVis: 'Yes', active: true },
		{ code: 'TH-008', name: 'Total plate count', vendorName: 'Total plate count', type: 'Number', unit: 'cfu/g', wt: 25, wtVis: 'No', exp: '≤ 10,000', min: '—', max: '—', expVis: 'Yes', active: true },
		{ code: 'TH-009', name: 'Free fatty acid', vendorName: 'Free fatty acid', type: 'Number', unit: '%', wt: 30, wtVis: 'No', exp: '≤ 0.1', min: '—', max: '—', expVis: 'Yes', active: true },
		{ code: 'TH-010', name: 'Peroxide value', vendorName: 'Peroxide value', type: 'Number', unit: 'meq/kg', wt: 25, wtVis: 'No', exp: '≤ 2', min: '—', max: '—', expVis: 'Yes', active: true },
		{ code: 'TH-011', name: 'Iodine value', vendorName: 'Iodine value', type: 'Number', unit: '—', wt: 20, wtVis: 'No', exp: '56–61', min: '—', max: '—', expVis: 'Yes', active: true },
		{ code: 'TH-012', name: 'Food-grade certificate', vendorName: 'Food-grade certificate', type: 'Yes / No', unit: '—', wt: 20, wtVis: 'No', exp: 'Yes', min: '—', max: '—', expVis: 'Yes', active: true },
		{ code: 'TH-013', name: 'Purity', vendorName: 'Purity', type: 'Number', unit: '%', wt: 30, wtVis: 'No', exp: '≥ 99.9', min: '—', max: '—', expVis: 'Yes', active: true },
		{ code: 'TH-014', name: 'Shelf life', vendorName: 'Shelf life', type: 'Number', unit: 'months', wt: 20, wtVis: 'No', exp: '≥ 6', min: '—', max: '—', expVis: 'Yes', active: true }
	]);

	let techMappings = $state([
		{ code: '100231', item: 'Refined sugar, ICUMSA 45', name: 'Refined sugar', mapId: 'TS-01', desc: '—', heads: ['ICUMSA colour', 'Moisture', 'Polarisation', 'Halal certificate', 'COA with every lot'], rfqs: 3, active: true },
		{ code: '100245', item: 'Full cream milk powder 26%', name: 'Dairy powder', mapId: 'TS-02', desc: '—', heads: ['Fat', 'Moisture', 'Solubility index', 'Total plate count', 'Halal certificate'], rfqs: 2, active: true },
		{ code: '100402', item: 'Palm olein, RBD', name: 'Edible oil', mapId: 'TS-03', desc: '—', heads: ['Free fatty acid', 'Peroxide value', 'Iodine value', 'Food-grade certificate'], rfqs: 2, active: true },
		{ code: '100471', item: 'Orange juice concentrate 65 Bx', name: 'Fruit concentrate', mapId: 'TS-04', desc: '—', heads: ['Brix', 'Acidity', 'Pulp', 'Cold chain delivery'], rfqs: 1, active: true },
		{ code: '100517', item: 'Natural vanilla flavour', name: 'Food ingredient, general', mapId: 'TS-05', desc: '—', heads: ['Food-grade certificate', 'Purity', 'Shelf life', 'COA with every lot'], rfqs: 3, active: true },
		{ code: '300081', item: 'PET blow moulding machine', name: 'Machinery, general', mapId: 'TS-06', desc: '—', heads: ['Rated output', 'Motor power', 'Warranty', 'Installation and commissioning', 'After-sales service in country'], rfqs: 1, active: true },
		{ code: '400105', item: 'Food-grade lubricant, H1, 200 L', name: 'Food-grade lubricant', mapId: 'TS-07', desc: '—', heads: ['ISO viscosity grade', 'NSF H1 registration', 'Pack size'], rfqs: 2, active: true },
		{ code: '400135', item: 'CIP caustic soda 50%', name: 'Cleaning chemical', mapId: 'TS-08', desc: '—', heads: ['Concentration', 'Food-contact approval (NSF or equal)', 'Safety data sheet supplied', 'Shelf life'], rfqs: 1, active: true },
		{ code: '400210', item: 'Pest control service, annual', name: 'Service, general', mapId: 'TS-09', desc: '—', heads: ['Licensed for the work', 'Response time', 'Trained staff on site', 'Insurance cover'], rfqs: 0, active: true }
	]);

	let commHeads = $state([
		{ code: 'CH-001', name: 'Unit price', vendorName: 'Unit price', vReq: 'Yes', inComp: 'Yes', toBdt: 'No', type: 'Price, BDT', active: true },
		{ code: 'CH-002', name: 'VAT', vendorName: 'VAT', vReq: 'Yes', inComp: 'Yes', toBdt: 'No', type: '%', active: true },
		{ code: 'CH-003', name: 'AIT', vendorName: 'AIT', vReq: 'Yes', inComp: 'Yes', toBdt: 'No', type: '%', active: true },
		{ code: 'CH-004', name: 'Delivery lead time', vendorName: 'Delivery lead time', vReq: 'Yes', inComp: 'No', toBdt: 'No', type: 'Days', active: true },
		{ code: 'CH-005', name: 'Payment terms', vendorName: 'Payment terms', vReq: 'Yes', inComp: 'No', toBdt: 'No', type: 'Text', active: true },
		{ code: 'CH-006', name: 'Quote validity', vendorName: 'Quote validity', vReq: 'Yes', inComp: 'No', toBdt: 'No', type: 'Days', active: true },
		{ code: 'CH-007', name: 'Freight', vendorName: 'Freight', vReq: 'Yes', inComp: 'Yes', toBdt: 'Yes', type: 'Price, USD', active: true },
		{ code: 'CH-008', name: 'Incoterm', vendorName: 'Incoterm', vReq: 'Yes', inComp: 'No', toBdt: 'No', type: 'List', active: true },
		{ code: 'CH-009', name: 'Port of loading', vendorName: 'Port of loading', vReq: 'Yes', inComp: 'No', toBdt: 'No', type: 'Text', active: true },
		{ code: 'CH-010', name: 'Shipment lead time', vendorName: 'Shipment lead time', vReq: 'Yes', inComp: 'No', toBdt: 'No', type: 'Days', active: true },
		{ code: 'CH-011', name: 'LC terms', vendorName: 'LC terms', vReq: 'Yes', inComp: 'No', toBdt: 'No', type: 'Text', active: true },
		{ code: 'CH-012', name: 'Installation charge', vendorName: 'Installation charge', vReq: 'Yes', inComp: 'Yes', toBdt: 'No', type: 'Price, BDT', active: true },
		{ code: 'CH-013', name: 'Payment milestones', vendorName: 'Payment milestones', vReq: 'Yes', inComp: 'No', toBdt: 'No', type: 'Text', active: true }
	]);

	let commMappings = $state([
		{ code: '100231', item: 'Refined sugar, ICUMSA 45', name: 'Local supply, standard', mapId: 'CS-01', desc: '—', heads: ['Unit price', 'VAT', 'AIT', 'Delivery lead time', 'Payment terms', 'Quote validity'], rfqs: 1, active: true },
		{ code: '100402', item: 'Palm olein, RBD', name: 'Import, CFR', mapId: 'CS-02', desc: '—', heads: ['Unit price', 'Freight', 'Incoterm', 'Port of loading', 'Shipment lead time', 'LC terms'], rfqs: 1, active: true },
		{ code: '300015', item: 'PET blow moulder, 6-cavity', name: 'Capital equipment', mapId: 'CS-03', desc: '—', heads: ['Unit price', 'Installation charge', 'Delivery lead time', 'Payment milestones', 'Quote validity'], rfqs: 0, active: true }
	]);

	let costHeads = $state(
		[
			'Raw material', 'Processing', 'Packing', 'Freight to plant', 'Overhead and margin',
			'Material', 'Labour', 'Logistics', 'Overhead', 'Margin',
			'Equipment', 'Change parts', 'Installation', 'Training'
		].map((name, i) => ({
			code: `BH-${String(i + 1).padStart(3, '0')}`,
			name, vendorName: name, type: 'Price, BDT', unit: '—',
			exp: '—', min: '—', max: '—', expVis: 'No', active: true
		}))
	);

	let costMappings = $state([
		{ code: '100231', item: 'Refined sugar, ICUMSA 45', name: 'Ingredient breakdown', mapId: 'CB-01', desc: '—', heads: ['Raw material', 'Processing', 'Packing', 'Freight to plant', 'Overhead and margin'], rfqs: 1, active: true },
		{ code: '300015', item: 'PET blow moulder, 6-cavity', name: 'Equipment breakdown', mapId: 'CB-02', desc: '—', heads: ['Equipment', 'Change parts', 'Installation', 'Training', 'Margin'], rfqs: 0, active: true },
		{ code: '400210', item: 'Pest control service, annual', name: 'Service and indirect breakdown', mapId: 'CB-03', desc: '—', heads: ['Material', 'Labour', 'Logistics', 'Overhead', 'Margin'], rfqs: 1, active: true }
	]);

	const meta = $derived(
		specKind === 'tech'
			? {
					title: 'Technical specifications',
					sub: 'Manage reusable technical evaluation criteria and map them to material items.',
					prefix: 'TH',
					mapPrefix: 'TS',
					tplFile: 'Technical_Spec_Heads_Template.xlsx',
					heads: techHeads,
					mappings: techMappings
				}
			: specKind === 'comm'
				? {
						title: 'Commercial specifications',
						sub: 'Define pricing, tax, delivery, and payment heads used across commercial evaluations.',
						prefix: 'CH',
						mapPrefix: 'CS',
						tplFile: 'Commercial_Spec_Heads_Template.xlsx',
						heads: commHeads,
						mappings: commMappings
					}
				: {
						title: 'Cost breakdown',
						sub: 'Configure 5-head landed cost breakdown templates mapped to item categories.',
						prefix: 'BH',
						mapPrefix: 'CB',
						tplFile: 'Cost_Breakdown_Heads_Template.xlsx',
						heads: costHeads,
						mappings: costMappings
					}
	);

	const visHeads = $derived(
		meta.heads.filter((h) => !headQuery || `${h.code} ${h.name} ${h.type}`.toLowerCase().includes(headQuery.toLowerCase()))
	);
	const visMappings = $derived(
		meta.mappings.filter(
			(m) => !mapQuery || `${m.mapId} ${m.name} ${m.code} ${m.item}`.toLowerCase().includes(mapQuery.toLowerCase())
		)
	);

	function openHeadDrawer(editItem) {
		headDrawer = editItem
			? { editRef: editItem, ...editItem }
			: {
					editRef: null,
					name: '',
					vendorName: '',
					type: specKind === 'comm' ? 'Price, BDT' : specKind === 'cost' ? 'Price, BDT' : 'Number',
					unit: '',
					wt: '20',
					wtVis: 'No',
					exp: '',
					expVis: 'Yes',
					vReq: 'Yes',
					inComp: 'Yes',
					toBdt: 'No'
				};
	}

	function saveHead() {
		if (!headDrawer || !headDrawer.name.trim()) {
			showToast('Head name is required.', 'warn');
			return;
		}
		const target = specKind === 'tech' ? techHeads : specKind === 'comm' ? commHeads : costHeads;
		if (headDrawer.editRef) {
			Object.assign(headDrawer.editRef, {
				name: headDrawer.name.trim(),
				vendorName: headDrawer.vendorName.trim() || headDrawer.name.trim(),
				type: headDrawer.type,
				unit: headDrawer.unit || '—',
				wt: Number(headDrawer.wt) || 0,
				exp: headDrawer.exp || '—',
				wtVis: headDrawer.wtVis,
				expVis: headDrawer.expVis,
				vReq: headDrawer.vReq,
				inComp: headDrawer.inComp,
				toBdt: headDrawer.toBdt
			});
			showToast(`Updated ${headDrawer.name.trim()}`);
		} else {
			const maxH = target.reduce((m, x) => Math.max(m, Number(String(x.code || '').replace(/\D/g, '')) || 0), 0);
			target.push({
				code: `${meta.prefix}-${String(maxH + 1).padStart(3, '0')}`,
				name: headDrawer.name.trim(),
				vendorName: headDrawer.vendorName.trim() || headDrawer.name.trim(),
				type: headDrawer.type,
				unit: headDrawer.unit || '—',
				wt: Number(headDrawer.wt) || 10,
				wtVis: headDrawer.wtVis,
				exp: headDrawer.exp || '—',
				min: '—',
				max: '—',
				expVis: headDrawer.expVis,
				vReq: headDrawer.vReq,
				inComp: headDrawer.inComp,
				toBdt: headDrawer.toBdt,
				active: true
			});
			showToast(`Added ${headDrawer.name.trim()}`);
		}
		headDrawer = null;
	}

	function deleteHead(code) {
		if (specKind === 'tech') techHeads = techHeads.filter((x) => x.code !== code);
		else if (specKind === 'comm') commHeads = commHeads.filter((x) => x.code !== code);
		else costHeads = costHeads.filter((x) => x.code !== code);
		showToast(`Deleted ${code}`, 'warn');
	}

	function openMapDrawer(editItem) {
		mapHeadSearch = '';
		mapDrawer = editItem
			? { editRef: editItem, name: editItem.name, code: editItem.code, item: editItem.item, desc: editItem.desc === '—' ? '' : editItem.desc, heads: [...editItem.heads] }
			: { editRef: null, name: '', code: '100231', item: 'Refined sugar, ICUMSA 45', desc: '', heads: meta.heads.slice(0, 3).map((h) => h.name) };
	}

	function toggleMapHead(hName, checked) {
		if (!mapDrawer) return;
		if (checked) {
			if (!mapDrawer.heads.includes(hName)) mapDrawer.heads = [...mapDrawer.heads, hName];
		} else {
			mapDrawer.heads = mapDrawer.heads.filter((x) => x !== hName);
		}
	}

	function saveMap() {
		if (!mapDrawer || !mapDrawer.name.trim()) {
			showToast('Mapping name is required.', 'warn');
			return;
		}
		const target = specKind === 'tech' ? techMappings : specKind === 'comm' ? commMappings : costMappings;
		if (mapDrawer.editRef) {
			Object.assign(mapDrawer.editRef, {
				name: mapDrawer.name.trim(),
				code: mapDrawer.code,
				item: mapDrawer.item,
				desc: mapDrawer.desc.trim() || '—',
				heads: [...mapDrawer.heads]
			});
			showToast(`Updated mapping ${mapDrawer.name.trim()}`);
		} else {
			const maxM = target.reduce((m, x) => Math.max(m, Number(String(x.mapId || '').replace(/\D/g, '')) || 0), 0);
			target.push({
				mapId: `${meta.mapPrefix}-${String(maxM + 1).padStart(2, '0')}`,
				name: mapDrawer.name.trim(),
				code: mapDrawer.code || '100231',
				item: mapDrawer.item || 'Refined sugar, ICUMSA 45',
				desc: mapDrawer.desc.trim() || '—',
				heads: [...mapDrawer.heads],
				rfqs: 0,
				active: true
			});
			showToast(`Created mapping ${mapDrawer.name.trim()}`);
		}
		mapDrawer = null;
	}
</script>

<svelte:document onkeydown={(e) => { if (e.key === 'Escape') { headDrawer = null; mapDrawer = null; } }} />

{#snippet chev()}
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6" /></svg>
{/snippet}

{#snippet editSvg()}
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
		<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
	</svg>
{/snippet}

{#snippet trashSvg()}
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
		<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
	</svg>
{/snippet}

<div class="te-page-shell">
	<div class="ve-header-row">
		<div>
			<h1 class="te-title">{meta.title}</h1>
			<p class="te-subtitle">{meta.sub}</p>
		</div>
		<div class="spec-head-btns">
			{#if activeTab === 'heads'}
				<button type="button" class="spec-btn-outline" onclick={() => showToast(`Downloaded ${meta.tplFile}`, 'info')}>
					Template
				</button>
				<button type="button" class="spec-btn-outline" onclick={() => showToast('Bulk upload ready — select an Excel template.', 'info')}>
					Bulk upload
				</button>
				<button type="button" class="ve-new-btn" onclick={() => openHeadDrawer(null)}>+ Add head</button>
			{:else}
				<button type="button" class="ve-new-btn" onclick={() => openMapDrawer(null)}>+ New mapping</button>
			{/if}
		</div>
	</div>

	<div class="te-tabs-bar">
		<div class="te-tabs-left" role="tablist">
			<button type="button" class={['te-tab-pill', activeTab === 'heads' && 'active']} onclick={() => (activeTab = 'heads')}>
				Heads <span class="te-tab-count">{meta.heads.length}</span>
			</button>
			<button type="button" class={['te-tab-pill', activeTab === 'mapping' && 'active']} onclick={() => (activeTab = 'mapping')}>
				Mapping <span class="te-tab-count">{meta.mappings.length}</span>
			</button>
		</div>
	</div>

	<div class="te-card">
		<div class="te-toolbar">
			<div class="te-tb-left">
				{#if activeTab === 'heads'}
					<input type="text" class="te-search" bind:value={headQuery} placeholder="Search code, head name or type..." autocomplete="off" />
				{:else}
					<input type="text" class="te-search" bind:value={mapQuery} placeholder="Search mapping, item code or name..." autocomplete="off" />
				{/if}
			</div>
		</div>

		<div class="te-table-wrap">
			{#if activeTab === 'heads'}
				{#if specKind === 'tech'}
					<table class="spec-table" style="min-width:860px">
						<thead>
							<tr>
								<th>Head</th><th>Type</th><th>Unit</th><th>Weight</th>
								<th>Expected</th><th>Show Exp.</th><th>Active</th><th style="width:76px"></th>
							</tr>
						</thead>
						<tbody>
							{#each visHeads as h (h.code)}
								<tr>
									<td>
										<button type="button" class="spec-link" style="background:none;border:none;padding:0;cursor:pointer;text-align:left" onclick={() => openHeadDrawer(h)}>{h.name}</button>
										<div class="spec-code-sub">{h.code}</div>
									</td>
									<td>{h.type}</td>
									<td>{h.unit}</td>
									<td style="font-weight:700;color:#0F172A">{h.wt}</td>
									<td>{h.exp}</td>
									<td><span class={h.expVis === 'Yes' ? 'spec-yes-pill' : 'spec-no-pill'}>{h.expVis}</span></td>
									<td><label class="switch"><input type="checkbox" bind:checked={h.active} onchange={() => showToast(`${h.name} ${h.active ? 'activated' : 'deactivated'}.`, 'info')} /><span class="slider"></span></label></td>
									<td>
										<div style="display:flex;gap:4px">
											<button type="button" class="spec-icon-btn" onclick={() => openHeadDrawer(h)} title="Edit">{@render editSvg()}</button>
											<button type="button" class="spec-icon-btn danger" onclick={() => deleteHead(h.code)} title="Delete">{@render trashSvg()}</button>
										</div>
									</td>
								</tr>
							{/each}
						</tbody>
					</table>
				{:else if specKind === 'comm'}
					<table class="spec-table" style="min-width:820px">
						<thead>
							<tr>
								<th>Head</th><th>Type</th><th>Vendor req.</th><th>In comparison</th>
								<th>Convert to BDT</th><th>Active</th><th style="width:76px"></th>
							</tr>
						</thead>
						<tbody>
							{#each visHeads as h (h.code)}
								<tr>
									<td>
										<button type="button" class="spec-link" style="background:none;border:none;padding:0;cursor:pointer;text-align:left" onclick={() => openHeadDrawer(h)}>{h.name}</button>
										<div class="spec-code-sub">{h.code}</div>
									</td>
									<td>{h.type}</td>
									<td><span class={h.vReq === 'Yes' ? 'spec-yes-pill' : 'spec-no-pill'}>{h.vReq}</span></td>
									<td><span class={h.inComp === 'Yes' ? 'spec-yes-pill' : 'spec-no-pill'}>{h.inComp}</span></td>
									<td><span class={h.toBdt === 'Yes' ? 'spec-yes-pill' : 'spec-no-pill'}>{h.toBdt}</span></td>
									<td><label class="switch"><input type="checkbox" bind:checked={h.active} onchange={() => showToast(`${h.name} ${h.active ? 'activated' : 'deactivated'}.`, 'info')} /><span class="slider"></span></label></td>
									<td>
										<div style="display:flex;gap:4px">
											<button type="button" class="spec-icon-btn" onclick={() => openHeadDrawer(h)} title="Edit">{@render editSvg()}</button>
											<button type="button" class="spec-icon-btn danger" onclick={() => deleteHead(h.code)} title="Delete">{@render trashSvg()}</button>
										</div>
									</td>
								</tr>
							{/each}
						</tbody>
					</table>
				{:else}
					<table class="spec-table" style="min-width:740px">
						<thead>
							<tr>
								<th>Head</th><th>Type</th><th>Unit</th><th>Expected</th>
								<th>Active</th><th style="width:76px"></th>
							</tr>
						</thead>
						<tbody>
							{#each visHeads as h (h.code)}
								<tr>
									<td>
										<button type="button" class="spec-link" style="background:none;border:none;padding:0;cursor:pointer;text-align:left" onclick={() => openHeadDrawer(h)}>{h.name}</button>
										<div class="spec-code-sub">{h.code}</div>
									</td>
									<td>{h.type}</td>
									<td>{h.unit}</td>
									<td>{h.exp}</td>
									<td><label class="switch"><input type="checkbox" bind:checked={h.active} onchange={() => showToast(`${h.name} ${h.active ? 'activated' : 'deactivated'}.`, 'info')} /><span class="slider"></span></label></td>
									<td>
										<div style="display:flex;gap:4px">
											<button type="button" class="spec-icon-btn" onclick={() => openHeadDrawer(h)} title="Edit">{@render editSvg()}</button>
											<button type="button" class="spec-icon-btn danger" onclick={() => deleteHead(h.code)} title="Delete">{@render trashSvg()}</button>
										</div>
									</td>
								</tr>
							{/each}
						</tbody>
					</table>
				{/if}
			{:else}
				<table class="spec-table" style="min-width:860px">
					<thead>
						<tr>
							<th>Item</th><th>Mapping Name</th><th>Description</th>
							<th>Mapped Heads</th><th style="text-align:center">RFQs</th><th>Active</th><th style="width:42px"></th>
						</tr>
					</thead>
					<tbody>
						{#each visMappings as m (m.mapId)}
							<tr>
								<td>
									<div style="font-weight:700;color:#0F172A;font-size:12.5px">{m.item}</div>
									<div class="spec-code-sub">{m.code}</div>
								</td>
								<td>
									<button type="button" class="spec-link" style="background:none;border:none;padding:0;cursor:pointer;text-align:left" onclick={() => openMapDrawer(m)}>{m.name}</button>
									<div class="spec-code-sub">{m.mapId}</div>
								</td>
								<td style="color:#94A3B8">{m.desc}</td>
								<td>
									<div class="spec-chip-list">
										{#each m.heads as h}<span class="spec-head-tag">{h}</span>{/each}
									</div>
								</td>
								<td style="text-align:center;font-weight:800;color:#0F172A">{m.rfqs}</td>
								<td><label class="switch"><input type="checkbox" bind:checked={m.active} onchange={() => showToast(`${m.name} mapping ${m.active ? 'activated' : 'deactivated'}.`, 'info')} /><span class="slider"></span></label></td>
								<td><button type="button" class="spec-icon-btn" onclick={() => openMapDrawer(m)} title="Edit">{@render editSvg()}</button></td>
							</tr>
						{/each}
					</tbody>
				</table>
			{/if}
		</div>

		<div class="te-footer">
			<span class="te-foot-text">
				{#if activeTab === 'heads'}
					{visHeads.length ? `1–${visHeads.length} of ${visHeads.length}` : '0 of 0'}
				{:else}
					{visMappings.length ? `1–${visMappings.length} of ${visMappings.length}` : '0 of 0'}
				{/if}
			</span>
			<div class="te-foot-right">
				<div class="te-select-wrap"><select class="te-page-size" aria-label="Rows per page"><option>20</option><option>50</option></select>{@render chev()}</div>
				<div class="te-pager"><button type="button" class="te-pg-btn">‹</button><button type="button" class="te-pg-btn active">1</button><button type="button" class="te-pg-btn">›</button></div>
			</div>
		</div>
	</div>
</div>

<!-- Head Drawer -->
{#if headDrawer}
	<div class="drawer-backdrop" role="presentation" onclick={(e) => { if (e.target === e.currentTarget) headDrawer = null; }}>
		<aside class="ve-drawer" role="dialog" aria-modal="true">
			<div class="ve-drawer-head">
				<div><h2 class="ve-drawer-title">{headDrawer.editRef ? 'Edit head' : 'New head'}</h2></div>
				<button type="button" class="ve-drawer-close" aria-label="Close" onclick={() => (headDrawer = null)}><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" style="width:14px;height:14px" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg></button>
			</div>
			<div class="ve-drawer-body">
				<div class="ve-field">
					<label class="ve-label" for="shName">Head name<span class="ve-req">*</span></label>
					<input type="text" id="shName" class="ve-input" bind:value={headDrawer.name} placeholder="e.g. Moisture content" />
				</div>
				<div class="ve-field">
					<label class="ve-label" for="shVendor">Vendor-facing label</label>
					<input type="text" id="shVendor" class="ve-input" bind:value={headDrawer.vendorName} placeholder="Same as head name" />
				</div>
				<div class="spec-form-2col ve-field">
					<div>
						<label class="ve-label" for="shType">Input type</label>
						<select id="shType" class="ve-input" bind:value={headDrawer.type}>
							<option>Number</option><option>Yes / No</option><option>Text</option>
							<option>Price, BDT</option><option>Price, USD</option><option>%</option><option>Days</option><option>List</option>
						</select>
					</div>
					<div>
						<label class="ve-label" for="shUnit">Unit</label>
						<input type="text" id="shUnit" class="ve-input" bind:value={headDrawer.unit} placeholder="e.g. %, KG, IU" />
					</div>
				</div>
				{#if specKind === 'tech'}
					<div class="spec-form-2col ve-field">
						<div>
							<label class="ve-label" for="shWt">Weight</label>
							<input type="number" id="shWt" class="ve-input" bind:value={headDrawer.wt} />
						</div>
						<div>
							<label class="ve-label" for="shExp">Expected value</label>
							<input type="text" id="shExp" class="ve-input" bind:value={headDrawer.exp} placeholder="e.g. ≤ 0.04" />
						</div>
					</div>
					<div class="spec-form-2col ve-field">
						<div>
							<label class="ve-label" for="shWtVis">Show weight to vendor</label>
							<select id="shWtVis" class="ve-input" bind:value={headDrawer.wtVis}>
								<option value="No">No</option>
								<option value="Yes">Yes</option>
							</select>
						</div>
						<div>
							<label class="ve-label" for="shExpVis">Show expected value</label>
							<select id="shExpVis" class="ve-input" bind:value={headDrawer.expVis}>
								<option value="Yes">Yes</option>
								<option value="No">No</option>
							</select>
						</div>
					</div>
				{:else if specKind === 'comm'}
					<div class="spec-form-2col ve-field">
						<div>
							<label class="ve-label" for="shVReq">Vendor required</label>
							<select id="shVReq" class="ve-input" bind:value={headDrawer.vReq}>
								<option value="Yes">Yes</option>
								<option value="No">No</option>
							</select>
						</div>
						<div>
							<label class="ve-label" for="shInComp">In comparison</label>
							<select id="shInComp" class="ve-input" bind:value={headDrawer.inComp}>
								<option value="Yes">Yes</option>
								<option value="No">No</option>
							</select>
						</div>
					</div>
					<div class="ve-field" style="max-width:220px">
						<label class="ve-label" for="shToBdt">Convert to BDT</label>
						<select id="shToBdt" class="ve-input" bind:value={headDrawer.toBdt}>
							<option value="No">No</option>
							<option value="Yes">Yes</option>
						</select>
					</div>
				{/if}
			</div>
			<div class="ve-drawer-foot">
				<button type="button" class="ve-send-btn" onclick={saveHead}>{headDrawer.editRef ? 'Save changes' : 'Create head'}</button>
				<button type="button" class="ve-cancel-btn" onclick={() => (headDrawer = null)}>Cancel</button>
			</div>
		</aside>
	</div>
{/if}

<!-- Mapping Drawer -->
{#if mapDrawer}
	<div class="drawer-backdrop" role="presentation" onclick={(e) => { if (e.target === e.currentTarget) mapDrawer = null; }}>
		<aside class="ve-drawer" role="dialog" aria-modal="true">
			<div class="ve-drawer-head">
				<div><h2 class="ve-drawer-title">{mapDrawer.editRef ? 'Edit mapping' : 'New mapping'}</h2></div>
				<button type="button" class="ve-drawer-close" aria-label="Close" onclick={() => (mapDrawer = null)}><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" style="width:14px;height:14px" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg></button>
			</div>
			<div class="ve-drawer-body">
				<div class="ve-field">
					<label class="ve-label" for="smMapName">Mapping name<span class="ve-req">*</span></label>
					<input type="text" id="smMapName" class="ve-input" bind:value={mapDrawer.name} placeholder="e.g. Refined sugar" />
				</div>
				<div class="spec-form-2col ve-field">
					<div>
						<label class="ve-label" for="smMapCode">Item code</label>
						<input type="text" id="smMapCode" class="ve-input" bind:value={mapDrawer.code} />
					</div>
					<div>
						<label class="ve-label" for="smMapItem">Item label</label>
						<input type="text" id="smMapItem" class="ve-input" bind:value={mapDrawer.item} />
					</div>
				</div>
				<div class="ve-field">
					<span class="ve-label" style="font-size:10.5px;letter-spacing:.05em;text-transform:uppercase;color:#64748B">Heads</span>
					<div class="ve-group-search-wrap" style="margin-bottom:8px">
						<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
						<input type="text" class="ve-group-search" bind:value={mapHeadSearch} placeholder="Search heads" autocomplete="off" />
					</div>
					<div class="spec-heads-box">
						{#each meta.heads.filter((h) => !mapHeadSearch || h.name.toLowerCase().includes(mapHeadSearch.toLowerCase())) as h (h.code)}
							<label class="spec-head-opt">
								<span class="spec-head-opt-left">
									<input type="checkbox" checked={mapDrawer.heads.includes(h.name)} onchange={(e) => toggleMapHead(h.name, e.target.checked)} />
									<span>{h.name}</span>
								</span>
								<span class="spec-head-opt-meta">
									{h.type}{h.unit && h.unit !== '—' ? ` · ${h.unit}` : ''}{specKind === 'tech' ? ` · wt ${h.wt}` : ''}
								</span>
							</label>
						{/each}
					</div>
				</div>
			</div>
			<div class="ve-drawer-foot">
				<button type="button" class="ve-send-btn" onclick={saveMap}>{mapDrawer.editRef ? 'Save changes' : 'Save mapping'}</button>
				<button type="button" class="ve-cancel-btn" onclick={() => (mapDrawer = null)}>Cancel</button>
			</div>
		</aside>
	</div>
{/if}
