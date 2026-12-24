<script>
	import { appState, getNow12Hour, runSync, showToast } from '$lib/stores/app.svelte.js';

	let itemQuery = $state('');
	let lastErpRunTime = $state('Today, 3:32 PM');

	const tab = $derived(appState.setupErpTab || 'sync');

	const syncRunsData = $derived([
		{ stream: 'Requisitions', lastRun: lastErpRunTime, records: '46', result: 'Partly', note: '2 skipped: category not set' },
		{ stream: 'Items', lastRun: lastErpRunTime, records: '1,284', result: 'OK', note: '' },
		{ stream: 'Plants', lastRun: lastErpRunTime, records: '3', result: 'OK', note: '' },
		{ stream: 'Purchase groups', lastRun: lastErpRunTime, records: '3', result: 'OK', note: '' },
		{ stream: 'Currencies', lastRun: lastErpRunTime, records: '4', result: 'OK', note: '' },
		{ stream: 'Vendors', lastRun: lastErpRunTime, records: '13', result: 'OK', note: '' },
		{ stream: 'PO status', lastRun: lastErpRunTime, records: '9', result: 'OK', note: '' }
	]);

	const itemsData = [
		{ code: '100231', item: 'Refined sugar, ICUMSA 45', group: 'Sweeteners', cat: 'Raw Material', uom: 'KG', price: '128' },
		{ code: '100245', item: 'Full cream milk powder 26%', group: 'Dairy', cat: 'Raw Material', uom: 'KG', price: '520' },
		{ code: '100312', item: 'Wheat flour, biscuit grade', group: 'Flour and grains', cat: 'Raw Material', uom: 'KG', price: '58' },
		{ code: '100318', item: 'Cocoa powder, alkalised', group: 'Cocoa', cat: 'Raw Material', uom: 'KG', price: '690' },
		{ code: '100402', item: 'Palm olein, RBD', group: 'Oils and fats', cat: 'Raw Material', uom: 'L', price: '176' },
		{ code: '100411', item: 'Orange juice concentrate 65 Bx', group: 'Fruit concentrates', cat: 'Raw Material', uom: 'KG', price: '310' },
		{ code: '100503', item: 'Food-grade CO2', group: 'Gases', cat: 'Raw Material', uom: 'KG', price: '22' },
		{ code: '100517', item: 'Natural vanilla flavour', group: 'Flavours', cat: 'Raw Material', uom: 'KG', price: '2,400' },
		{ code: '400105', item: 'Food-grade lubricant, H1, VG 68', group: 'Lubricants', cat: 'SnIM', uom: 'L', price: '1,450' },
		{ code: '400118', item: 'CIP caustic soda 50%', group: 'Cleaning chemicals', cat: 'SnIM', uom: 'KG', price: '95' },
		{ code: '400126', item: 'Lab media and reagent kit', group: 'Lab consumables', cat: 'SnIM', uom: 'EA', price: '18,500' },
		{ code: '400210', item: 'Pest control service, annual', group: 'Facility services', cat: 'SnIM', uom: 'JOB', price: '12,00,000' },
		{ code: '400222', item: 'Boiler maintenance service', group: 'Maintenance services', cat: 'SnIM', uom: 'JOB', price: '6,50,000' },
		{ code: '400305', item: 'Safety shoes and helmet kit', group: 'PPE', cat: 'SnIM', uom: 'PC', price: '1,450' },
		{ code: '300015', item: 'PET blow moulder, 6-cavity', group: 'Machinery', cat: 'Capex', uom: 'EA', price: '48,50,000' },
		{ code: '300022', item: 'Aseptic carton filler', group: 'Machinery', cat: 'Capex', uom: 'EA', price: '2,95,00,000' },
		{ code: '300031', item: 'Cold storage room, 200 m³', group: 'Buildings and utilities', cat: 'Capex', uom: 'EA', price: '1,85,00,000' }
	];

	const plantsData = [
		{ code: 'P100', name: 'Dhaka beverage plant' },
		{ code: 'P200', name: 'Chattogram food plant' },
		{ code: 'P300', name: 'Central warehouse, Gazipur' }
	];

	const pgData = [
		{ code: 'RM', name: 'Raw Material' },
		{ code: 'SNIM', name: 'Service and indirect material' },
		{ code: 'CAPEX', name: 'Capex' }
	];

	const currData = [
		{ code: 'BDT', name: 'Bangladeshi taka', rate: '1.00' },
		{ code: 'USD', name: 'US dollar', rate: '121.40' },
		{ code: 'EUR', name: 'Euro', rate: '131.85' },
		{ code: 'AUD', name: 'Australian dollar', rate: '79.60' }
	];

	const skippedData = [
		{ prNo: '10004575', prItem: '10', item: '100620', desc: 'Stevia extract', reason: 'Category and subcategory not set', at: '10 Dec 2026, 8:30 AM' },
		{ prNo: '10004576', prItem: '10', item: '400340', desc: 'Disposable ear plugs', reason: 'Category and subcategory not set', at: '10 Dec 2026, 8:30 AM' }
	];

	const visItems = $derived(
		itemsData.filter(
			(i) => !itemQuery || `${i.code} ${i.item} ${i.group} ${i.cat}`.toLowerCase().includes(itemQuery.toLowerCase())
		)
	);

	const footText = $derived(
		tab === 'sync'
			? `1–${syncRunsData.length} of ${syncRunsData.length}`
			: tab === 'items'
				? visItems.length
					? `1–${visItems.length} of ${visItems.length}`
					: '0 of 0'
				: tab === 'plants'
					? `1–${plantsData.length} of ${plantsData.length}`
					: tab === 'pg'
						? `1–${pgData.length} of ${pgData.length}`
						: tab === 'curr'
							? `1–${currData.length} of ${currData.length}`
							: `1–${skippedData.length} of ${skippedData.length}`
	);

	function triggerSync() {
		const now = getNow12Hour();
		lastErpRunTime = `Today, ${now}`;
		runSync();
		showToast(`Core ERP sync completed at ${now}.`);
	}
</script>

{#snippet chev()}
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6" /></svg>
{/snippet}

<div class="te-page-shell">
	<div class="ve-header-row">
		<div>
			<h1 class="te-title">ERP master data</h1>
			<p class="te-subtitle">Core ERP · read-only</p>
		</div>
		<button type="button" class="po-sync-btn" onclick={triggerSync}>
			<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
				<path d="M21 12a9 9 0 0 1-15.4 6.4M3 12a9 9 0 0 1 15.4-6.4" />
				<path d="M18 2v4h-4M6 22v-4h4" />
			</svg>
			Run sync now
		</button>
	</div>

	<div class="te-tabs-bar">
		<div class="te-tabs-left" role="tablist">
			<button type="button" class={['te-tab-pill', tab === 'sync' && 'active']} onclick={() => (appState.setupErpTab = 'sync')}>
				Sync runs <span class="te-tab-count">{syncRunsData.length}</span>
			</button>
			<button type="button" class={['te-tab-pill', tab === 'items' && 'active']} onclick={() => (appState.setupErpTab = 'items')}>
				Items <span class="te-tab-count">{itemsData.length}</span>
			</button>
			<button type="button" class={['te-tab-pill', tab === 'plants' && 'active']} onclick={() => (appState.setupErpTab = 'plants')}>
				Plants <span class="te-tab-count">{plantsData.length}</span>
			</button>
			<button type="button" class={['te-tab-pill', tab === 'pg' && 'active']} onclick={() => (appState.setupErpTab = 'pg')}>
				Purchase groups <span class="te-tab-count">{pgData.length}</span>
			</button>
			<button type="button" class={['te-tab-pill', tab === 'curr' && 'active']} onclick={() => (appState.setupErpTab = 'curr')}>
				Currencies <span class="te-tab-count">{currData.length}</span>
			</button>
			<button type="button" class={['te-tab-pill', tab === 'skip' && 'active']} onclick={() => (appState.setupErpTab = 'skip')}>
				Skipped items <span class="te-tab-count red">{skippedData.length}</span>
			</button>
		</div>
	</div>

	{#if tab === 'items'}
		<div style="margin-bottom:12px">
			<input
				type="text"
				class="te-search"
				bind:value={itemQuery}
				placeholder="Search code, name or group"
				autocomplete="off"
				style="width:240px;height:36px"
			/>
		</div>
	{/if}

	<div class="te-card" style={tab === 'sync' || tab === 'items' ? '' : 'flex:0 0 auto'}>
		<div class="te-table-wrap">
			{#if tab === 'sync'}
				<table class="spec-table" style="min-width:740px">
					<thead>
						<tr>
							<th style="width:36%">Stream from Core ERP</th>
							<th style="width:22%">Last Run</th>
							<th style="width:12%;text-align:right">Records</th>
							<th>Result</th>
						</tr>
					</thead>
					<tbody>
						{#each syncRunsData as s (s.stream)}
							<tr>
								<td style="font-weight:700;color:#0F172A;font-size:12.5px">{s.stream}</td>
								<td style="color:#64748B">{s.lastRun}</td>
								<td style="text-align:right;font-weight:800;color:#0F172A;font-variant-numeric:tabular-nums">{s.records}</td>
								<td>
									{#if s.result === 'Partly'}
										<span class="erp-partly-pill">Partly</span>
										<span style="margin-left:10px;font-weight:700;color:#0F172A;font-size:12px">{s.note}</span>
									{:else}
										<span class="te-status-pill green" style="padding:3px 10px">OK</span>
									{/if}
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			{:else if tab === 'items'}
				<table class="spec-table" style="min-width:860px">
					<thead>
						<tr>
							<th style="width:110px">Code</th>
							<th>Item</th>
							<th>Group</th>
							<th>Service Category</th>
							<th style="width:90px">UOM</th>
							<th style="text-align:right;width:140px">Last Price</th>
						</tr>
					</thead>
					<tbody>
						{#if visItems.length === 0}
							<tr><td colspan="6" class="te-empty">No items match "{itemQuery}"</td></tr>
						{:else}
							{#each visItems as i (i.code)}
								<tr>
									<td style="font-weight:700;color:#0F172A;font-variant-numeric:tabular-nums">{i.code}</td>
									<td style="color:#334155">{i.item}</td>
									<td style="color:#475569">{i.group}</td>
									<td style="color:#475569">{i.cat}</td>
									<td style="color:#475569">{i.uom}</td>
									<td style="text-align:right;font-weight:700;color:#0F172A;font-variant-numeric:tabular-nums">{i.price}</td>
								</tr>
							{/each}
						{/if}
					</tbody>
				</table>
			{:else if tab === 'plants'}
				<table class="spec-table" style="min-width:520px">
					<thead><tr><th style="width:240px">Plant</th><th>Name</th></tr></thead>
					<tbody>
						{#each plantsData as p (p.code)}
							<tr>
								<td style="font-weight:700;color:#0F172A">{p.code}</td>
								<td style="color:#334155">{p.name}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			{:else if tab === 'pg'}
				<table class="spec-table" style="min-width:520px">
					<thead><tr><th style="width:260px">Purchase Group</th><th>Name</th></tr></thead>
					<tbody>
						{#each pgData as p (p.code)}
							<tr>
								<td style="font-weight:700;color:#0F172A">{p.code}</td>
								<td style="color:#334155">{p.name}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			{:else if tab === 'curr'}
				<table class="spec-table" style="min-width:560px">
					<thead><tr><th style="width:220px">Currency</th><th>Name</th><th style="text-align:right;width:180px">Rate to BDT</th></tr></thead>
					<tbody>
						{#each currData as c (c.code)}
							<tr>
								<td style="font-weight:700;color:#0F172A">{c.code}</td>
								<td style="color:#334155">{c.name}</td>
								<td style="text-align:right;font-weight:800;color:#0F172A;font-variant-numeric:tabular-nums">{c.rate}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			{:else}
				<table class="spec-table" style="min-width:820px">
					<thead>
						<tr>
							<th style="width:130px">PR No.</th>
							<th style="width:90px">PR Item</th>
							<th style="width:110px">Item</th>
							<th>Description</th>
							<th>Reason</th>
							<th style="text-align:right;width:180px">Skipped At</th>
						</tr>
					</thead>
					<tbody>
						{#each skippedData as s (s.prNo)}
							<tr>
								<td style="font-weight:700;color:#0F172A;font-variant-numeric:tabular-nums">{s.prNo}</td>
								<td style="color:#475569">{s.prItem}</td>
								<td style="color:#475569;font-variant-numeric:tabular-nums">{s.item}</td>
								<td style="color:#334155">{s.desc}</td>
								<td style="color:#DC2626;font-weight:500">{s.reason}</td>
								<td style="text-align:right;color:#64748B;white-space:nowrap">{s.at}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			{/if}
		</div>

		<div class="te-footer">
			<span class="te-foot-text">{footText}</span>
			<div class="te-foot-right">
				<div class="te-select-wrap">
					<select class="te-page-size" aria-label="Rows per page"><option>20</option><option>50</option></select>
					{@render chev()}
				</div>
				<div class="te-pager">
					<button type="button" class="te-pg-btn" aria-label="Previous page">‹</button>
					<button type="button" class="te-pg-btn active">1</button>
					<button type="button" class="te-pg-btn" aria-label="Next page">›</button>
				</div>
			</div>
		</div>
	</div>
</div>
