<script>
	import { goto } from '$app/navigation';
	import Pagination from '$lib/components/Pagination.svelte';
	import { badgeClass } from '$lib/utils/format.js';
	import { appState, showToast, exportCsv } from '$lib/stores/app.svelte.js';

	const all = $derived(appState.requisitions);
	const counts = $derived({
		Open: all.filter((r) => r.status === 'Open').length,
		'In-Progress': 7,
		Processed: 1,
		Cancelled: 1,
		All: 22
	});
	const categories = $derived([...new Set(all.map((r) => r.category))].sort());

	// Filter popover state
	const DEFAULT_NEED_FROM = '2026-11-30';
	const DEFAULT_NEED_TO = '2027-01-30';

	let filtersOpen = $state(false);
	let openMenu = $state(null); // null | 'pg' | 'ig' | 'plant' | 'req'

	let filterPlant = $state('ALL');
	let filterRequester = $state('ALL');
	let needFrom = $state(DEFAULT_NEED_FROM);
	let needTo = $state(DEFAULT_NEED_TO);

	let pgSearch = $state('');
	let igSearch = $state('');
	let plantSearch = $state('');

	const PG_OPTIONS = [
		{ value: 'All', label: 'All purchase groups' },
		{ value: 'RM', label: 'RM · Raw Material' },
		{ value: 'SNIM', label: 'SNIM · Service and indirect material' },
		{ value: 'CAPEX', label: 'CAPEX · Capex' }
	];

	const PLANT_OPTIONS = [
		{ value: 'ALL', label: 'All plants' },
		{ value: 'P100', label: 'P100 · Dhaka beverage plant' },
		{ value: 'P200', label: 'P200 · Chattogram food plant' },
		{ value: 'P300', label: 'P300 · Central warehouse, Gazipur' }
	];

	const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
	const MONTH_MAP = {
		jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
		jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11
	};

	const itemGroupOptions = $derived([
		{ value: '', label: 'All item groups' },
		...categories.map((c) => ({ value: c, label: c }))
	]);

	const requesterOptions = $derived.by(() => {
		const preset = ['Asif Mahmud', 'Engr. Zahid Kabir', 'Nusrat Jahan', 'Rubel Sarker'];
		const set = new Set(preset);
		for (const r of all) {
			if (r.requester) set.add(r.requester);
		}
		return [
			{ value: 'ALL', label: 'Anyone' },
			...Array.from(set).sort().map((name) => ({ value: name, label: name }))
		];
	});

	const filteredPgOptions = $derived.by(() => {
		const s = pgSearch.trim().toLowerCase();
		if (!s) return PG_OPTIONS;
		return PG_OPTIONS.filter((o) => o.label.toLowerCase().includes(s));
	});

	const filteredIgOptions = $derived.by(() => {
		const s = igSearch.trim().toLowerCase();
		if (!s) return itemGroupOptions;
		return itemGroupOptions.filter((o) => o.label.toLowerCase().includes(s));
	});

	const filteredPlantOptions = $derived.by(() => {
		const s = plantSearch.trim().toLowerCase();
		if (!s) return PLANT_OPTIONS;
		return PLANT_OPTIONS.filter((o) => o.label.toLowerCase().includes(s));
	});

	const pgLabel = $derived(
		PG_OPTIONS.find((o) => o.value === appState.reqPg)?.label ||
			(appState.reqPg && appState.reqPg !== 'All' ? appState.reqPg : 'All purchase groups')
	);
	const igLabel = $derived(appState.categoryFilter || 'All item groups');
	const plantLabel = $derived(PLANT_OPTIONS.find((o) => o.value === filterPlant)?.label || 'All plants');
	const requesterLabel = $derived(
		requesterOptions.find((o) => o.value === filterRequester)?.label || 'Anyone'
	);

	const activeFilterCount = $derived.by(() => {
		let count = 0;
		if (appState.reqPg !== 'All') count++;
		if (appState.categoryFilter) count++;
		if (filterPlant !== 'ALL') count++;
		if (filterRequester !== 'ALL') count++;
		if (needFrom !== DEFAULT_NEED_FROM || needTo !== DEFAULT_NEED_TO) count++;
		return count;
	});

	function formatDisplayDate(iso) {
		if (!iso) return '—';
		const [y, m, d] = iso.split('-').map(Number);
		if (!y || !m || !d) return iso;
		return `${String(d).padStart(2, '0')}-${MONTHS[m - 1]}-${y}`;
	}

	function parsePrDate(str) {
		if (!str || str === '—') return null;
		const m = String(str).trim().match(/^(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})$/);
		if (!m) return null;
		const day = Number(m[1]);
		const mon = MONTH_MAP[m[2].toLowerCase()];
		const year = Number(m[3]);
		if (mon === undefined) return null;
		return new Date(year, mon, day);
	}

	function parseIsoDate(iso) {
		if (!iso) return null;
		const [y, m, d] = iso.split('-').map(Number);
		if (!y || !m || !d) return null;
		return new Date(y, m - 1, d);
	}

	function autofocus(node) {
		node.focus();
		return {};
	}

	// Columns popover state
	const COLUMN_DEFS = [
		{ key: 'prNo', label: 'PR no.', always: true, defaultOn: true },
		{ key: 'item', label: 'Item', always: true, defaultOn: true },
		{ key: 'quantity', label: 'Quantity', always: false, defaultOn: false },
		{ key: 'rate', label: 'Rate', always: false, defaultOn: false },
		{ key: 'total', label: 'Total', always: false, defaultOn: true },
		{ key: 'budget', label: 'Budget', always: false, defaultOn: false },
		{ key: 'lastPrice', label: 'Last price', always: false, defaultOn: false },
		{ key: 'needBy', label: 'Need by', always: false, defaultOn: true },
		{ key: 'waiting', label: 'Waiting', always: false, defaultOn: true },
		{ key: 'pg', label: 'Purchase group', always: false, defaultOn: true },
		{ key: 'plant', label: 'Plant', always: false, defaultOn: false },
		{ key: 'io', label: 'IO / cost centre', always: false, defaultOn: false },
		{ key: 'createdAt', label: 'PR creation date', always: false, defaultOn: false },
		{ key: 'approvedAt', label: 'PR approved date', always: false, defaultOn: false },
		{ key: 'requester', label: 'Requested by', always: false, defaultOn: false },
		{ key: 'status', label: 'Status', always: true, defaultOn: true },
		{ key: 'rfq', label: 'RFQ', always: false, defaultOn: true }
	];

	function getDefaultColMap() {
		return Object.fromEntries(COLUMN_DEFS.map((c) => [c.key, c.defaultOn]));
	}

	function loadVisibleCols() {
		const defaults = getDefaultColMap();
		if (typeof localStorage === 'undefined') return defaults;
		try {
			const raw = localStorage.getItem('pf_req_cols');
			if (!raw) return defaults;
			const parsed = JSON.parse(raw);
			const next = { ...defaults, ...parsed };
			for (const c of COLUMN_DEFS) {
				if (c.always) next[c.key] = true;
			}
			return next;
		} catch {
			return defaults;
		}
	}

	let colsOpen = $state(false);
	let viewsOpen = $state(false);
	let sortOpen = $state(false);
	let groupByItem = $state(false);
	let collapsedGroups = $state({});
	let visibleCols = $state(loadVisibleCols());
	let sortKey = $state('needBy');
	let sortDir = $state('asc'); // 'asc' | 'desc'

	// Saved views state
	function loadSavedViews() {
		if (typeof localStorage === 'undefined') return [];
		try {
			const raw = localStorage.getItem('pf_req_views');
			const parsed = raw ? JSON.parse(raw) : [];
			return Array.isArray(parsed) ? parsed : [];
		} catch {
			return [];
		}
	}

	let savedViews = $state(loadSavedViews());
	let newViewName = $state('');
	let activeViewId = $state(null);

	function persistViews() {
		if (typeof localStorage === 'undefined') return;
		try {
			localStorage.setItem('pf_req_views', JSON.stringify(savedViews));
		} catch {}
	}

	function countVisibleCols(colMap) {
		return COLUMN_DEFS.filter((c) => c.always || colMap?.[c.key]).length;
	}

	function saveCurrentView(e) {
		e?.preventDefault();
		const name = newViewName.trim();
		if (!name) {
			showToast('Please enter a name for this view.', 'warn');
			return;
		}
		const snapshot = {
			id: `v-${Date.now()}`,
			name,
			tab: appState.reqTab,
			query: appState.reqQuery || '',
			pg: appState.reqPg,
			category: appState.categoryFilter || null,
			plant: filterPlant,
			requester: filterRequester,
			needFrom,
			needTo,
			sortKey,
			sortDir,
			groupByItem,
			visibleCols: { ...visibleCols }
		};
		savedViews = [snapshot, ...savedViews];
		activeViewId = snapshot.id;
		newViewName = '';
		persistViews();
		showToast(`Saved view "${name}" (${countVisibleCols(snapshot.visibleCols)} columns).`);
	}

	function applyView(v) {
		appState.reqTab = v.tab || 'Open';
		appState.reqQuery = v.query || '';
		appState.reqPg = v.pg || 'All';
		appState.categoryFilter = v.category || null;
		filterPlant = v.plant || 'ALL';
		filterRequester = v.requester || 'ALL';
		needFrom = v.needFrom || DEFAULT_NEED_FROM;
		needTo = v.needTo || DEFAULT_NEED_TO;
		sortKey = v.sortKey || 'needBy';
		sortDir = v.sortDir || 'asc';
		groupByItem = Boolean(v.groupByItem);
		collapsedGroups = {};
		const nextCols = { ...getDefaultColMap(), ...(v.visibleCols || {}) };
		for (const c of COLUMN_DEFS) {
			if (c.always) nextCols[c.key] = true;
		}
		visibleCols = nextCols;
		persistCols();
		activeViewId = v.id;
		viewsOpen = false;
		showToast(`Loaded view "${v.name}".`, 'info');
	}

	function deleteView(id, e) {
		e.stopPropagation();
		const target = savedViews.find((v) => v.id === id);
		savedViews = savedViews.filter((v) => v.id !== id);
		if (activeViewId === id) activeViewId = null;
		persistViews();
		if (target) showToast(`Removed view "${target.name}".`, 'info');
	}

	const activeSortLabel = $derived(
		COLUMN_DEFS.find((c) => c.key === sortKey)?.label || 'Need by'
	);

	const SORT_MENU_KEYS = ['needBy', 'total', 'waiting', 'prNo', 'item', 'quantity', 'pg', 'status'];
	const sortMenuOptions = $derived(
		SORT_MENU_KEYS.map((k) => COLUMN_DEFS.find((c) => c.key === k)).filter(Boolean)
	);

	const activeFilterChips = $derived.by(() => {
		const chips = [];
		if (appState.reqPg !== 'All') {
			chips.push({ id: 'pg', label: `PG: ${pgLabel}`, clear: () => (appState.reqPg = 'All') });
		}
		if (appState.categoryFilter) {
			chips.push({ id: 'ig', label: `Item: ${appState.categoryFilter}`, clear: () => (appState.categoryFilter = null) });
		}
		if (filterPlant !== 'ALL') {
			chips.push({ id: 'plant', label: `Plant: ${filterPlant}`, clear: () => (filterPlant = 'ALL') });
		}
		if (filterRequester !== 'ALL') {
			chips.push({ id: 'req', label: `By: ${filterRequester}`, clear: () => (filterRequester = 'ALL') });
		}
		if (needFrom !== DEFAULT_NEED_FROM || needTo !== DEFAULT_NEED_TO) {
			chips.push({
				id: 'need',
				label: `Need: ${formatDisplayDate(needFrom)} – ${formatDisplayDate(needTo)}`,
				clear: () => {
					needFrom = DEFAULT_NEED_FROM;
					needTo = DEFAULT_NEED_TO;
				}
			});
		}
		return chips;
	});

	function persistCols() {
		if (typeof localStorage === 'undefined') return;
		try {
			localStorage.setItem('pf_req_cols', JSON.stringify(visibleCols));
		} catch {}
	}

	function toggleCol(key, always) {
		if (always) return;
		visibleCols = { ...visibleCols, [key]: !visibleCols[key] };
		persistCols();
	}

	function toggleSort(key) {
		if (sortKey === key) {
			sortDir = sortDir === 'asc' ? 'desc' : 'asc';
		} else {
			sortKey = key;
			sortDir = 'asc';
		}
	}

	function resetColumns() {
		visibleCols = getDefaultColMap();
		sortKey = 'needBy';
		sortDir = 'asc';
		if (typeof localStorage !== 'undefined') {
			try {
				localStorage.removeItem('pf_req_cols');
			} catch {}
		}
		showToast('Columns reset to default.', 'info');
	}

	function parseQtyNum(qtyStr) {
		const m = String(qtyStr || '').replace(/,/g, '').match(/[\d.]+/);
		const n = m ? Number(m[0]) : 1;
		return n > 0 ? n : 1;
	}

	function parseQtyUom(qtyStr) {
		const parts = String(qtyStr || '').trim().split(/\s+/);
		return parts.length > 1 ? parts[parts.length - 1] : 'UNIT';
	}

	function getUnitRate(r) {
		return Math.round((r.totalNum || 0) / parseQtyNum(r.qty));
	}

	function getBudgetNum(r) {
		return Math.round(((r.totalNum || 0) * 1.06) / 1000) * 1000;
	}

	function getLastPrice(r) {
		return Math.round(getUnitRate(r) * 0.96);
	}

	function getIoCode(r) {
		const tail = String(r.prNo || '').slice(-4);
		const cc = r.pg === 'RM' ? 'CC-RM10' : r.pg === 'SNIM' ? 'CC-SN20' : 'CC-BN30';
		return { io: `IO-${tail}`, cc };
	}

	function parseWaitingDays(w) {
		const m = String(w || '').match(/\d+/);
		return m ? Number(m[0]) : -1;
	}

	function getSortValue(r, key) {
		switch (key) {
			case 'prNo': return Number(r.prNo) || 0;
			case 'item': return String(r.title || '').toLowerCase();
			case 'quantity': return parseQtyNum(r.qty);
			case 'rate': return getUnitRate(r);
			case 'total': return r.totalNum || 0;
			case 'budget': return getBudgetNum(r);
			case 'lastPrice': return getLastPrice(r);
			case 'needBy': return parsePrDate(r.expDelivery)?.getTime() || 0;
			case 'waiting': return parseWaitingDays(r.waiting);
			case 'pg': return String(r.pg || '').toLowerCase();
			case 'plant': return String(r.plant || '').toLowerCase();
			case 'io': return getIoCode(r).io;
			case 'createdAt':
			case 'approvedAt': return parsePrDate(r.reqDate)?.getTime() || 0;
			case 'requester': return String(r.requester || '').toLowerCase();
			case 'status': return String(r.status || '').toLowerCase();
			case 'rfq': return String(r.rfq || '').toLowerCase();
			default: return 0;
		}
	}

	function toggleSortPopover(e) {
		e.stopPropagation();
		filtersOpen = false;
		openMenu = null;
		colsOpen = false;
		viewsOpen = false;
		sortOpen = !sortOpen;
	}

	function toggleViewsPopover(e) {
		e.stopPropagation();
		filtersOpen = false;
		openMenu = null;
		colsOpen = false;
		sortOpen = false;
		viewsOpen = !viewsOpen;
	}

	function toggleColsPopover(e) {
		e.stopPropagation();
		filtersOpen = false;
		openMenu = null;
		viewsOpen = false;
		sortOpen = false;
		colsOpen = !colsOpen;
	}

	function toggleFilters(e) {
		e.stopPropagation();
		colsOpen = false;
		viewsOpen = false;
		sortOpen = false;
		filtersOpen = !filtersOpen;
		if (!filtersOpen) openMenu = null;
	}

	function toggleSubMenu(name, e) {
		e.stopPropagation();
		openMenu = openMenu === name ? null : name;
		if (openMenu === 'pg') pgSearch = '';
		if (openMenu === 'ig') igSearch = '';
		if (openMenu === 'plant') plantSearch = '';
	}

	function onDocClick(e) {
		if (!e.target.closest('.req-filter-wrap')) {
			filtersOpen = false;
			openMenu = null;
		} else if (!e.target.closest('.rfq-dd')) {
			openMenu = null;
		}
		if (!e.target.closest('.req-cols-wrap')) {
			colsOpen = false;
		}
		if (!e.target.closest('.req-views-wrap')) {
			viewsOpen = false;
		}
		if (!e.target.closest('.req-sort-wrap')) {
			sortOpen = false;
		}
	}

	function onDocKeydown(e) {
		if (e.key === 'Escape') {
			if (openMenu) openMenu = null;
			else {
				filtersOpen = false;
				colsOpen = false;
				viewsOpen = false;
				sortOpen = false;
			}
		}
	}

	const filtered = $derived.by(() => {
		const rows = all.filter((r) => {
			const mTab = appState.reqTab === 'All' || r.status === appState.reqTab;
			const mCat = !appState.categoryFilter || r.category === appState.categoryFilter;
			const mPg = appState.reqPg === 'All' || r.pg === appState.reqPg;
			const mPlant =
				filterPlant === 'ALL' ||
				(r.plant || '').includes(filterPlant) ||
				(r.plant || '').toLowerCase() === 'all plants';
			const mReq = filterRequester === 'ALL' || r.requester === filterRequester;

			let mDate = true;
			if (needFrom !== DEFAULT_NEED_FROM || needTo !== DEFAULT_NEED_TO) {
				const d = parsePrDate(r.expDelivery);
				const fromDt = parseIsoDate(needFrom);
				const toDt = parseIsoDate(needTo);
				if (d) {
					if (fromDt && d < fromDt) mDate = false;
					if (toDt && d > toDt) mDate = false;
				}
			}

			const q = (appState.reqQuery || '').toLowerCase();
			const mQ =
				!q ||
				`${r.prNo} ${r.title} ${r.code} ${r.category} ${r.requester || ''} ${r.plant || ''}`
					.toLowerCase()
					.includes(q);
			return mTab && mCat && mPg && mPlant && mReq && mDate && mQ;
		});

		const mult = sortDir === 'asc' ? 1 : -1;
		return [...rows].sort((a, b) => {
			const va = getSortValue(a, sortKey);
			const vb = getSortValue(b, sortKey);
			if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * mult;
			return String(va).localeCompare(String(vb)) * mult;
		});
	});

	const visibleColCount = $derived(countVisibleCols(visibleCols) + 1); // +1 for Details column

	const groupedRows = $derived.by(() => {
		const map = new Map();
		for (const r of filtered) {
			const key = r.code || r.title;
			if (!map.has(key)) {
				map.set(key, {
					key,
					title: r.title,
					code: r.code,
					category: r.category,
					items: []
				});
			}
			map.get(key).items.push(r);
		}
		return Array.from(map.values()).map((g) => {
			const prCount = new Set(g.items.map((x) => x.prNo)).size;
			const totalSum = g.items.reduce((s, x) => s + (x.totalNum || 0), 0);
			const uoms = [...new Set(g.items.map((x) => parseQtyUom(x.qty)))];
			const totalQtyLabel =
				uoms.length === 1
					? `${g.items.reduce((s, x) => s + parseQtyNum(x.qty), 0).toLocaleString('en-IN')} ${uoms[0]}`
					: `${g.items.length} units`;
			const sortedDates = g.items
				.map((x) => ({ raw: x.expDelivery, dt: parsePrDate(x.expDelivery) }))
				.filter((x) => x.dt)
				.sort((a, b) => a.dt.getTime() - b.dt.getTime());
			const earliestNeedBy = sortedDates[0]?.raw || g.items[0]?.expDelivery || '—';
			const selectable = g.items.filter((x) => !x.rfq.startsWith('draft'));
			const allSelected = selectable.length > 0 && selectable.every((x) => x.selected);
			const someSelected = selectable.some((x) => x.selected);
			return {
				...g,
				prCount,
				totalSum,
				totalLabel: totalSum.toLocaleString('en-IN'),
				totalQtyLabel,
				earliestNeedBy,
				hasSelectable: selectable.length > 0,
				allSelected,
				someSelected
			};
		});
	});

	function toggleGroupByItem() {
		groupByItem = !groupByItem;
		collapsedGroups = {};
		showToast(groupByItem ? 'Grouped by item.' : 'Ungrouped table view.', 'info');
	}

	function toggleGroupCollapse(key) {
		collapsedGroups = { ...collapsedGroups, [key]: !collapsedGroups[key] };
	}

	function toggleGroupSelect(group, checked) {
		group.items.filter((x) => !x.rfq.startsWith('draft')).forEach((x) => {
			x.selected = checked;
		});
	}

	const selected = $derived(all.filter((r) => r.selected));
	const selSum = $derived(selected.reduce((s, r) => s + r.totalNum, 0));
	const allVisibleSelected = $derived(filtered.length > 0 && filtered.every((r) => r.selected));

	function openPr(uid) {
		appState.activePrUid = uid;
		goto('/requisitions/details');
	}

	function newRfq() {
		appState.rfqWiz = null;
		appState.rfqStep = 1;
		goto('/rfqs/new');
	}

	function combineRfq() {
		const nums = appState.rfqs.map((r) => Number(String(r.code || '').replace(/\D/g, '')) || 0);
		appState.rfqStep = 1;
		appState.rfqWiz = {
			code: `RFQ-${Math.max(1047, ...nums) + 1}`,
			title:
				selected.map((s) => s.title).slice(0, 1).join('') +
				(selected.length > 1 ? ` and ${selected.length - 1} more` : ''),
			category: 'Raw Material',
			pg: 'RM · Raw Material',
			sourceMode: 'pr',
			template: 'TP-01',
			optTrend: true,
			optCost: true,
			allowPartial: true,
			items: selected.map((r) => ({
				uid: r.uid,
				pr: r.prNo,
				itemNo: r.itemNo,
				name: r.title,
				code: `${r.code} · ${r.category}`,
				qty: r.qty,
				plant: 'P100',
				totalLakh: +(r.totalNum / 100000).toFixed(2),
				delivery: r.expDelivery,
				specTpl: 'TS-01 · Refined sugar (5 criteria · 100 pts)',
				priceTpl: 'Local supply, standard',
				costTpl: 'Ingredient breakdown'
			})),
			spotItems: [
				{
					code: '100231 · Refined sugar, ICUMSA 45',
					qty: 500,
					uom: 'KG',
					plant: 'P100 · Dhaka beverage plant',
					needBy: '2026-12-22',
					estLakh: 5.15
				}
			],
			vendors: [
				{ id: 'v1', name: 'Delta Agro Foods', erp: '210045', enlisted: true, groups: 'Flour and grains, Oils and fats', contact: 'Rashed Karim', email: 'sales@deltaagro.example', rating: '4.5', invited: true, excludeReason: '' },
				{ id: 'v2', name: 'Meghna Oil Refinery', erp: '210089', enlisted: true, groups: 'Oils and fats', contact: 'Nadia Islam', email: 'nadia@meghnaoil.example', rating: '4.3', invited: true, excludeReason: '' },
				{ id: 'v3', name: 'Rupsha Trading', erp: '210177', enlisted: true, groups: 'Oils and fats, Cocoa', contact: 'Arif Chowdhury', email: 'arif@rupsha.example', rating: 'Paused', invited: false, excludeReason: 'Capacity hold (Q1)' },
				{ id: 'v4', name: 'Padma Edible Oils', erp: '210312', enlisted: true, groups: 'Oils and fats, Flour and grains', contact: 'Jahid Hossain', email: 'jahid@padmaoils.example', rating: '4.1', invited: true, excludeReason: '' },
				{ id: 'v5', name: 'Bengal Cocoa & Ingredients', erp: '', enlisted: false, groups: 'Cocoa', contact: 'Tanvir Ahmed', email: 'tanvir@bengalcocoa.example · +880 1711-009922', rating: 'Pending KYC', invited: true, excludeReason: '' }
			],
			method: 'Sealed Quote',
			incoterms: 'DDP',
			payment: 'Net 30 days from GRN',
			validity: '30d validity',
			evalMode: 'Open Rank • Technical First',
			minStep: '0.5% min step',
			autoExtend: '+3m auto-extend',
			preset: 'standard',
			publishAt: '10 Dec 2026 · 9:00 AM',
			closeAt: '16 Dec 2026 · 5:00 PM',
			auctionWindow: '23 Dec 2026 · 11:00 AM (45 mins)'
		};
		goto('/rfqs/new');
	}

	function toggleAll(checked) {
		filtered.filter((r) => !r.rfq.startsWith('draft')).forEach((r) => (r.selected = checked));
	}

	function clearAll() {
		all.forEach((r) => (r.selected = false));
	}

	function doExport() {
		exportCsv('requisitions.csv', [
			['PR No', 'Item', 'Title', 'Category', 'Total', 'Delivery', 'Req Time', 'Status'],
			...filtered.map((r) => [r.prNo, r.itemNo, r.title, r.category, r.total, r.expDelivery, r.reqTime, r.status])
		]);
	}

	function resetFilters() {
		appState.reqQuery = '';
		appState.reqPg = 'All';
		appState.categoryFilter = null;
		filterPlant = 'ALL';
		filterRequester = 'ALL';
		needFrom = DEFAULT_NEED_FROM;
		needTo = DEFAULT_NEED_TO;
		pgSearch = '';
		igSearch = '';
		plantSearch = '';
		openMenu = null;
	}
</script>

<svelte:document onclick={onDocClick} onkeydown={onDocKeydown} />

<div class="page-header">
	<div>
		<div class="page-title-row">
			<h1 class="page-title">Requisitions</h1>
			<div class="tab-row" style="margin:0">
				{#each Object.entries(counts) as [k, disp]}
					<button
						type="button"
						class={['tab-pill', appState.reqTab === k && 'active']}
						onclick={() => (appState.reqTab = k)}
					>
						{k} <span class="tab-count">{disp}</span>
					</button>
				{/each}
			</div>
		</div>
		{#if appState.categoryFilter}
			<p class="page-subtitle">Filtered by category: <strong>{appState.categoryFilter}</strong></p>
		{/if}
	</div>
	<div class="header-actions">
		{#if appState.categoryFilter}
			<button type="button" class="btn btn-outline btn-sm" onclick={() => (appState.categoryFilter = null)}>
				Clear Category
			</button>
		{/if}
		<span class="kpi-chip">ERP Synced</span>
		<button type="button" class="btn btn-primary btn-sm" onclick={newRfq}>
			+ Create RFQ
			{#if selected.length > 0}
				<span class="tab-count" style="background:rgba(255,255,255,.22);color:#fff">{selected.length} PRs</span>
			{/if}
		</button>
	</div>
</div>

<div class="table-card full-height req-table-card">
	<div class="req-toolbar req-toolbar-overflow">
		<div class="req-tb-left">
			<div class="req-tb-search">
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
					<circle cx="11" cy="11" r="8" />
					<path d="M21 21l-4.35-4.35" />
				</svg>
				<input bind:value={appState.reqQuery} placeholder="Search PR, item, IO..." autocomplete="off" />
			</div>
			<div class="rfq-filter-wrap req-filter-wrap">
				<button
					type="button"
					class="req-tb-btn"
					class:req-filter-active={filtersOpen || activeFilterCount > 0}
					aria-expanded={filtersOpen}
					aria-haspopup="dialog"
					onclick={toggleFilters}
				>
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
						<line x1="4" y1="7" x2="20" y2="7" />
						<circle cx="9" cy="7" r="2" fill="#fff" />
						<line x1="4" y1="17" x2="20" y2="17" />
						<circle cx="15" cy="17" r="2" fill="#fff" />
					</svg>
					<span>Filters</span>
					{#if activeFilterCount > 0}
						<span class="rfq-filter-count">{activeFilterCount}</span>
					{/if}
				</button>

				{#if filtersOpen}
					<div class="rfq-filter-popover req-filter-popover" role="dialog" aria-label="Requisition filters">
						<!-- Purchase group -->
						<div class="rfq-f-field">
							<span class="rfq-f-label">Purchase group</span>
							<div class="rfq-dd">
								{#if openMenu === 'pg'}
									<button
										type="button"
										class="rfq-dd-trigger open"
										onclick={(e) => toggleSubMenu('pg', e)}
									>
										<span>{pgLabel}</span>
										<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
											<path d="M6 9l6 6 6-6" />
										</svg>
									</button>
									<div class="rfq-dd-panel" role="listbox">
										<input
											class="rfq-dd-search"
											type="text"
											placeholder="Search"
											use:autofocus
											bind:value={pgSearch}
											autocomplete="off"
										/>
										<div class="rfq-dd-scroll">
											{#each filteredPgOptions as opt (opt.value)}
												<button
													type="button"
													role="option"
													aria-selected={appState.reqPg === opt.value}
													class="rfq-dd-opt"
													class:selected={appState.reqPg === opt.value}
													onclick={(e) => {
														e.stopPropagation();
														appState.reqPg = opt.value;
														openMenu = null;
													}}
												>
													{opt.label}
												</button>
											{:else}
												<div class="rfq-dd-empty">No matches</div>
											{/each}
										</div>
									</div>
								{:else}
									<button
										type="button"
										class="rfq-dd-trigger"
										class:focused={appState.reqPg !== 'All'}
										onclick={(e) => toggleSubMenu('pg', e)}
									>
										<span>{pgLabel}</span>
										<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
											<path d="M6 9l6 6 6-6" />
										</svg>
									</button>
								{/if}
							</div>
						</div>

						<!-- Item group -->
						<div class="rfq-f-field">
							<span class="rfq-f-label">Item group</span>
							<div class="rfq-dd">
								{#if openMenu === 'ig'}
									<button
										type="button"
										class="rfq-dd-trigger open"
										onclick={(e) => toggleSubMenu('ig', e)}
									>
										<span>{igLabel}</span>
										<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
											<path d="M6 9l6 6 6-6" />
										</svg>
									</button>
									<div class="rfq-dd-panel" role="listbox">
										<input
											class="rfq-dd-search"
											type="text"
											placeholder="Search"
											use:autofocus
											bind:value={igSearch}
											autocomplete="off"
										/>
										<div class="rfq-dd-scroll">
											{#each filteredIgOptions as opt (opt.value)}
												<button
													type="button"
													role="option"
													aria-selected={(appState.categoryFilter || '') === opt.value}
													class="rfq-dd-opt"
													class:selected={(appState.categoryFilter || '') === opt.value}
													onclick={(e) => {
														e.stopPropagation();
														appState.categoryFilter = opt.value || null;
														openMenu = null;
													}}
												>
													{opt.label}
												</button>
											{:else}
												<div class="rfq-dd-empty">No matches</div>
											{/each}
										</div>
									</div>
								{:else}
									<button
										type="button"
										class="rfq-dd-trigger"
										class:focused={Boolean(appState.categoryFilter)}
										onclick={(e) => toggleSubMenu('ig', e)}
									>
										<span>{igLabel}</span>
										<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
											<path d="M6 9l6 6 6-6" />
										</svg>
									</button>
								{/if}
							</div>
						</div>

						<!-- Plant -->
						<div class="rfq-f-field">
							<span class="rfq-f-label">Plant</span>
							<div class="rfq-dd">
								{#if openMenu === 'plant'}
									<button
										type="button"
										class="rfq-dd-trigger open"
										onclick={(e) => toggleSubMenu('plant', e)}
									>
										<span>{plantLabel}</span>
										<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
											<path d="M6 9l6 6 6-6" />
										</svg>
									</button>
									<div class="rfq-dd-panel" role="listbox">
										<input
											class="rfq-dd-search"
											type="text"
											placeholder="Search"
											use:autofocus
											bind:value={plantSearch}
											autocomplete="off"
										/>
										<div class="rfq-dd-scroll">
											{#each filteredPlantOptions as opt (opt.value)}
												<button
													type="button"
													role="option"
													aria-selected={filterPlant === opt.value}
													class="rfq-dd-opt"
													class:selected={filterPlant === opt.value}
													onclick={(e) => {
														e.stopPropagation();
														filterPlant = opt.value;
														openMenu = null;
													}}
												>
													{opt.label}
												</button>
											{:else}
												<div class="rfq-dd-empty">No matches</div>
											{/each}
										</div>
									</div>
								{:else}
									<button
										type="button"
										class="rfq-dd-trigger"
										class:focused={filterPlant !== 'ALL'}
										onclick={(e) => toggleSubMenu('plant', e)}
									>
										<span>{plantLabel}</span>
										<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
											<path d="M6 9l6 6 6-6" />
										</svg>
									</button>
								{/if}
							</div>
						</div>

						<!-- Requested by -->
						<div class="rfq-f-field">
							<span class="rfq-f-label">Requested by</span>
							<div class="rfq-dd">
								<button
									type="button"
									class="rfq-dd-trigger"
									class:open={openMenu === 'req'}
									class:focused={filterRequester !== 'ALL' && openMenu !== 'req'}
									onclick={(e) => toggleSubMenu('req', e)}
								>
									<span>{requesterLabel}</span>
									<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
										<path d="M6 9l6 6 6-6" />
									</svg>
								</button>
								{#if openMenu === 'req'}
									<div class="rfq-dd-list rfq-dd-up" role="listbox">
										{#each requesterOptions as opt (opt.value)}
											<button
												type="button"
												role="option"
												aria-selected={filterRequester === opt.value}
												class="rfq-dd-opt"
												class:selected={filterRequester === opt.value}
												onclick={(e) => {
													e.stopPropagation();
													filterRequester = opt.value;
													openMenu = null;
												}}
											>
												{opt.label}
											</button>
										{/each}
									</div>
								{/if}
							</div>
						</div>

						<!-- Need by -->
						<div class="rfq-f-field">
							<span class="rfq-f-label">Need by</span>
							<div class="rfq-date-row">
								<label class="rfq-date-box">
									<span class="rfq-date-txt">{formatDisplayDate(needFrom)}</span>
									<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
										<rect x="3" y="4" width="18" height="18" rx="2" />
										<path d="M16 2v4M8 2v4M3 10h18" />
									</svg>
									<input type="date" class="rfq-date-native" bind:value={needFrom} aria-label="Need by from" />
								</label>
								<span class="rfq-date-to">to</span>
								<label class="rfq-date-box">
									<span class="rfq-date-txt">{formatDisplayDate(needTo)}</span>
									<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
										<rect x="3" y="4" width="18" height="18" rx="2" />
										<path d="M16 2v4M8 2v4M3 10h18" />
									</svg>
									<input type="date" class="rfq-date-native" bind:value={needTo} aria-label="Need by to" />
								</label>
							</div>
						</div>

						<div class="rfq-f-foot">
							<button type="button" class="rfq-clear-btn" onclick={resetFilters}>
								Clear filters
							</button>
						</div>
					</div>
				{/if}
			</div>
		</div>
		<div class="req-tb-divider"></div>
		<div class="req-tb-right">
			<button
				type="button"
				class="req-tb-btn"
				class:req-filter-active={groupByItem}
				aria-pressed={groupByItem}
				onclick={toggleGroupByItem}
			>
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
					<polygon points="12 2 2 7 12 12 22 7 12 2" />
					<polyline points="2 17 12 22 22 17" />
					<polyline points="2 12 12 17 22 12" />
				</svg>
				<span>Group</span>
			</button>
			<div class="req-sort-wrap">
				<button
					type="button"
					class="req-tb-btn"
					class:req-filter-active={sortOpen}
					aria-expanded={sortOpen}
					aria-haspopup="menu"
					onclick={toggleSortPopover}
				>
					<span class="req-muted">Sort:</span>
					<span>{activeSortLabel} {sortDir === 'asc' ? '↑' : '↓'}</span>
					<svg class="req-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
						<path d="M6 9l6 6 6-6" />
					</svg>
				</button>

				{#if sortOpen}
					<div class="req-sort-popover" role="menu" aria-label="Sort requisitions">
						<div class="req-sort-head">Sort by</div>
						{#each sortMenuOptions as opt (opt.key)}
							{@const active = sortKey === opt.key}
							<button
								type="button"
								role="menuitem"
								class="req-sort-opt"
								class:active
								onclick={(e) => {
									e.stopPropagation();
									toggleSort(opt.key);
									sortOpen = false;
								}}
							>
								<span>{opt.label}</span>
								{#if active}
									<span class="req-sort-dir">{sortDir === 'asc' ? '↑ Asc' : '↓ Desc'}</span>
								{/if}
							</button>
						{/each}
					</div>
				{/if}
			</div>
			<div class="req-cols-wrap">
				<button
					type="button"
					class="req-tb-btn"
					class:req-filter-active={colsOpen}
					aria-expanded={colsOpen}
					aria-haspopup="dialog"
					onclick={toggleColsPopover}
				>
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
						<rect x="3" y="3" width="18" height="18" rx="2" />
						<line x1="12" y1="3" x2="12" y2="21" />
					</svg>
					<span>Columns</span>
				</button>

				{#if colsOpen}
					<div class="req-cols-popover" role="dialog" aria-label="Customize columns">
						<div class="req-cols-list">
							{#each COLUMN_DEFS as col (col.key)}
								{@const isChecked = col.always || Boolean(visibleCols[col.key])}
								{@const isSorted = sortKey === col.key}
								<div class="req-col-row">
									<button
										type="button"
										class="req-col-toggle"
										class:locked={col.always}
										aria-pressed={isChecked}
										disabled={col.always}
										onclick={(e) => {
											e.stopPropagation();
											toggleCol(col.key, col.always);
										}}
									>
										<span
											class="req-col-box"
											class:checked={isChecked && !col.always}
											class:locked={col.always}
											aria-hidden="true"
										>
											{#if isChecked}
												<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
													<path d="M3.2 8.4L6.4 11.6L12.8 4.6" />
												</svg>
											{/if}
										</span>
										<span class="req-col-label">
											{col.label}{#if col.always}<span class="req-col-always"> · always</span>{/if}
										</span>
									</button>
									<button
										type="button"
										class="req-col-sort"
										class:active={isSorted}
										title="Sort by {col.label}"
										aria-label="Sort by {col.label}"
										onclick={(e) => {
											e.stopPropagation();
											toggleSort(col.key);
										}}
									>
										{#if isSorted}
											{#if sortDir === 'asc'}
												<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
													<path d="M8 13V3M4.5 6.5L8 3l3.5 3.5" />
												</svg>
											{:else}
												<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
													<path d="M8 3v10M4.5 9.5L8 13l3.5-3.5" />
												</svg>
											{/if}
										{:else}
											<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
												<path d="M8 2.5v11M5.5 5L8 2.5 10.5 5M5.5 11L8 13.5 10.5 11" />
											</svg>
										{/if}
									</button>
								</div>
							{/each}
						</div>

						<div class="req-cols-foot">
							<p class="req-cols-hint">Tick to show a column, arrow to sort by it. Row click shows every field.</p>
							<button type="button" class="req-clear-btn" onclick={resetColumns}>
								Reset to default
							</button>
						</div>
					</div>
				{/if}
			</div>
			<div class="req-views-wrap">
				<button
					type="button"
					class="req-tb-btn"
					class:req-filter-active={viewsOpen || Boolean(activeViewId)}
					aria-expanded={viewsOpen}
					aria-haspopup="dialog"
					onclick={toggleViewsPopover}
				>
					<span>Views</span>
					{#if savedViews.length > 0}
						<span class="rfq-filter-count">{savedViews.length}</span>
					{/if}
					<svg class="req-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
						<path d="M6 9l6 6 6-6" />
					</svg>
				</button>

				{#if viewsOpen}
					<div class="req-views-popover" role="dialog" aria-label="Saved views">
						<button type="button" class="req-views-back" onclick={() => (viewsOpen = false)}>
							<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
								<path d="M10 3.5L5.5 8 10 12.5M6 8h7" />
							</svg>
							<span>Back</span>
						</button>

						<div class="req-views-sep"></div>

						<div class="req-views-list">
							{#if savedViews.length === 0}
								<div class="req-views-empty">No saved views yet.</div>
							{:else}
								{#each savedViews as v (v.id)}
									<div class="req-view-item" class:active={activeViewId === v.id}>
										<button
											type="button"
											class="req-view-load"
											onclick={() => applyView(v)}
										>
											<span class="req-view-name">{v.name}</span>
											<span class="req-view-meta">{countVisibleCols(v.visibleCols)} cols · {v.tab}</span>
										</button>
										<button
											type="button"
											class="req-view-del"
											title="Delete view"
											aria-label="Delete view {v.name}"
											onclick={(e) => deleteView(v.id, e)}
										>
											<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
												<path d="M4.5 4.5l7 7M11.5 4.5l-7 7" />
											</svg>
										</button>
									</div>
								{/each}
							{/if}
						</div>

						<div class="req-views-sep"></div>

						<form class="req-views-form" onsubmit={saveCurrentView}>
							<input
								class="req-views-input"
								type="text"
								placeholder="Name this view"
								bind:value={newViewName}
								autocomplete="off"
							/>
							<button type="submit" class="req-views-save">Save</button>
						</form>

						<div class="req-views-sep"></div>

						<p class="req-views-hint">
							A view keeps the tab, filters, sort, grouping and columns.
						</p>
					</div>
				{/if}
			</div>
			<button type="button" class="req-tb-export" onclick={doExport}>
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
					<path d="M12 3v12" />
					<polyline points="7 10 12 15 17 10" />
					<path d="M5 21h14" />
				</svg>
				<span>Export</span>
			</button>
		</div>
	</div>

	{#if activeFilterChips.length > 0}
		<div class="req-active-chips" aria-label="Active filters">
			{#each activeFilterChips as chip (chip.id)}
				<span class="req-chip">
					<span>{chip.label}</span>
					<button
						type="button"
						class="req-chip-x"
						aria-label="Remove filter {chip.label}"
						onclick={chip.clear}
					>
						<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
							<path d="M3 3l6 6M9 3l-6 6" />
						</svg>
					</button>
				</span>
			{/each}
			<button type="button" class="req-chip-clear" onclick={resetFilters}>Clear all</button>
		</div>
	{/if}

	<div class="table-scroll">
		<table class="data-table">
			<thead>
				<tr>
					<th style="width:44px">
						{#if selected.length > 0 && !allVisibleSelected}
							<button type="button" class="indet-check" onclick={clearAll} title="Clear selection">−</button>
						{:else}
							<input
								type="checkbox"
								class="approvals-checkbox"
								checked={allVisibleSelected}
								onchange={(e) => toggleAll(e.target.checked)}
							/>
						{/if}
					</th>
					{#each COLUMN_DEFS as col (col.key)}
						{#if col.always || visibleCols[col.key]}
							<th>
								{col.label}{#if sortKey === col.key} {sortDir === 'asc' ? '↑' : '↓'}{/if}
							</th>
						{/if}
					{/each}
					<th>Details</th>
				</tr>
			</thead>
			{#snippet reqRow(r, ioInfo)}
				<tr class={[r.selected && 'selected', groupByItem && 'req-grouped-child']}>
					<td>
						{#if r.rfq.startsWith('draft')}
							<span class="lock-box" title="Locked in {r.rfq}">
								<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
									<rect x="4" y="11" width="16" height="10" rx="2" />
									<path d="M8 11V7a4 4 0 018 0v4" />
								</svg>
							</span>
						{:else}
							<input type="checkbox" class="approvals-checkbox" bind:checked={r.selected} />
						{/if}
					</td>
					<td>
						<button
							type="button"
							class={r.selected ? 'cell-link' : 'cell-primary'}
							style="background:none;border:none;padding:0;cursor:pointer;text-align:left"
							onclick={() => openPr(r.uid)}
						>
							{r.prNo}
						</button>
						<div class="cell-sub">{r.itemNo}</div>
					</td>
					<td>
						<div class="cell-primary">{r.title}</div>
						<div class="cell-sub">{r.code} · {r.category}</div>
					</td>
					{#if visibleCols.quantity}
						<td style="font-variant-numeric:tabular-nums">{r.qty}</td>
					{/if}
					{#if visibleCols.rate}
						<td style="font-variant-numeric:tabular-nums">
							<div class="cell-primary">BDT {getUnitRate(r).toLocaleString('en-IN')}</div>
							<div class="cell-sub">per {parseQtyUom(r.qty)}</div>
						</td>
					{/if}
					{#if visibleCols.total}
						<td>
							<div class="cell-primary" style="font-variant-numeric:tabular-nums">{r.total}</div>
							{#if !visibleCols.quantity}
								<div class="cell-sub">{r.qty}</div>
							{/if}
						</td>
					{/if}
					{#if visibleCols.budget}
						<td style="font-variant-numeric:tabular-nums">
							<div class="cell-primary">BDT {getBudgetNum(r).toLocaleString('en-IN')}</div>
							<div class="cell-sub" style="color:var(--green-text)">Within budget</div>
						</td>
					{/if}
					{#if visibleCols.lastPrice}
						<td style="font-variant-numeric:tabular-nums">
							<div class="cell-primary">BDT {getLastPrice(r).toLocaleString('en-IN')}</div>
							<div class="cell-sub">per {parseQtyUom(r.qty)}</div>
						</td>
					{/if}
					{#if visibleCols.needBy}
						<td>
							<div class="cell-primary">{r.expDelivery}</div>
							<div class={r.dueNote.includes('6') ? 'cell-amber' : 'cell-sub'}>{r.dueNote}</div>
						</td>
					{/if}
					{#if visibleCols.waiting}
						<td>
							<span class={['num-pill', r.waitTone === 'red' ? 'red' : r.waitTone === 'amber' ? 'amber' : '']}>
								{r.waiting}
							</span>
						</td>
					{/if}
					{#if visibleCols.pg}
						<td>
							<div class="cell-primary">{r.pg}</div>
							<div class="cell-sub">{r.pgDesc}</div>
						</td>
					{/if}
					{#if visibleCols.plant}
						<td>{r.plant || '—'}</td>
					{/if}
					{#if visibleCols.io}
						<td>
							<div class="cell-primary">{ioInfo.io}</div>
							<div class="cell-sub">{ioInfo.cc}</div>
						</td>
					{/if}
					{#if visibleCols.createdAt}
						<td>
							<div class="cell-primary">{r.reqDate}</div>
							<div class="cell-sub">{r.reqTime}</div>
						</td>
					{/if}
					{#if visibleCols.approvedAt}
						<td>
							<div class="cell-primary">{r.reqDate}</div>
							<div class="cell-sub" style="color:var(--green-text)">Approved</div>
						</td>
					{/if}
					{#if visibleCols.requester}
						<td>{r.requester || '—'}</td>
					{/if}
					<td>
						<span class={['status-badge', badgeClass(r.status)]}>
							<span class="status-dot"></span>{r.status}
						</span>
					</td>
					{#if visibleCols.rfq}
						<td>
							{#if r.rfq !== '—'}
								<button
									type="button"
									class="cell-blue"
									style="background:none;border:none;padding:0;cursor:pointer"
									onclick={() => goto('/rfqs')}
								>
									{r.rfq}
								</button>
							{:else}
								—
							{/if}
						</td>
					{/if}
					<td>
						<button
							type="button"
							class={['ap-action-btn', r.uid === '10004512-10' && r.selected ? 'ap-btn-approve' : 'ap-btn-review']}
							onclick={() => openPr(r.uid)}
						>
							Details ›
						</button>
					</td>
				</tr>
			{/snippet}
			<tbody>
				{#if groupByItem}
					{#each groupedRows as g (g.key)}
						{@const isCollapsed = Boolean(collapsedGroups[g.key])}
						<tr class="req-group-hdr-row">
							<td>
								{#if g.hasSelectable}
									<input
										type="checkbox"
										class="approvals-checkbox"
										checked={g.allSelected}
										onchange={(e) => toggleGroupSelect(g, e.target.checked)}
										aria-label="Select group {g.title}"
									/>
								{/if}
							</td>
							<td colspan={visibleColCount}>
								<button
									type="button"
									class="req-group-hdr-btn"
									onclick={() => toggleGroupCollapse(g.key)}
									aria-expanded={!isCollapsed}
								>
									<span class="req-group-caret" class:collapsed={isCollapsed} aria-hidden="true">▾</span>
									<span class="req-group-title">{g.title}</span>
									<span class="req-group-muted">{g.code} · {g.category}</span>
									<span class="req-group-muted">{g.items.length} {g.items.length === 1 ? 'line' : 'lines'} · {g.prCount} {g.prCount === 1 ? 'PR' : 'PRs'}</span>
									<span class="req-group-qty">{g.totalQtyLabel}</span>
									<span class="req-group-val">{g.totalLabel}</span>
									<span class="req-group-need">earliest need by {g.earliestNeedBy}</span>
								</button>
							</td>
						</tr>
						{#if !isCollapsed}
							{#each g.items as r (r.uid)}
								{@render reqRow(r, getIoCode(r))}
							{/each}
						{/if}
					{/each}
				{:else}
					{#each filtered as r (r.uid)}
						{@render reqRow(r, getIoCode(r))}
					{/each}
				{/if}
			</tbody>
		</table>
	</div>

	{#if selected.length > 0}
		<div class="selection-bar-wrap">
			<div class="selection-bar">
				<span class="sel-count">{selected.length}</span>
				<div>
					<div class="cell-primary">PR items selected</div>
					<div class="cell-sub">Total Value: BDT {selSum.toLocaleString('en-IN')}</div>
				</div>
				<button type="button" class="btn btn-primary btn-sm" onclick={combineRfq}>+ Create Combined RFQ</button>
				<button type="button" class="btn btn-outline btn-sm" onclick={doExport}>Export CSV</button>
				<button type="button" class="btn btn-outline btn-xs" onclick={clearAll} title="Clear selection" aria-label="Clear selection"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" style="width:12px;height:12px;display:block" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg></button>
			</div>
		</div>
	{/if}

	<Pagination countText="1–{filtered.length} of {filtered.length}" />
</div>
