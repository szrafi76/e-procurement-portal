import { EPROC_DATA } from '$lib/data/eprocData.js';

const clone = (v) => JSON.parse(JSON.stringify(v));

export const ROUTE_TO_PATH = {
	landing: '/landing',
	login: '/login',
	dashboard: '/dashboard',
	approvals: '/approvals',
	requisitions: '/requisitions',
	'pr-details': '/requisitions/details',
	rfqs: '/rfqs',
	'rfqs-live': '/rfqs/live',
	'rfqs-ready': '/rfqs/ready',
	'rfq-builder': '/rfqs/new',
	'eval-tech': '/evaluations/technical',
	'eval-tech-sheet': '/evaluations/technical/sheet',
	'eval-comm': '/evaluations/commercial',
	'eval-comm-sheet': '/evaluations/commercial/sheet',
	awards: '/awards',
	vendors: '/vendors',
	orders: '/orders',
	complaints: '/complaints',
	samples: '/samples',
	'specs-tech': '/specifications/technical',
	'specs-comm': '/specifications/commercial',
	'specs-cost': '/specifications/cost-breakdown',
	'setup-erp': '/setup/erp',
	'setup-checklist': '/setup/checklist',
	'setup-templates': '/setup/templates',
	'setup-approvals': '/setup/approvals',
	'setup-rules': '/setup/rules',
	'setup-enlistment': '/setup/enlistment',
	'setup-notifications': '/setup/notifications',
	settings: '/settings'
};

export const PATH_TO_ROUTE = Object.fromEntries(
	Object.entries(ROUTE_TO_PATH).map(([k, v]) => [v, k])
);

export const ROUTE_META = {
	dashboard: { crumb: ['Overview', 'Dashboard'], pill: 'ERP Connected • ', pillTone: 'green', cta: true },
	approvals: { crumb: ['Northwind Foods & Beverages', 'My approvals'], pill: 'Core ERP • 17 Dec 2026', pillTone: 'green' },
	requisitions: { crumb: ['Sourcing', 'Requisitions'], pill: 'Core ERP Synced • 8:30 AM', pillTone: 'green' },
	'pr-details': { crumb: ['Sourcing', 'Requisitions', 'PR Details'], pill: 'Core ERP Synced • 8:30 AM', pillTone: 'green' },
	rfqs: { crumb: ['Northwind Foods & Beverages', 'RFQs', 'All RFQs'], pill: 'Core ERP • 10 Dec 2026', pillTone: 'green' },
	'rfqs-live': { crumb: ['RFQs', 'Live auction'], pill: 'Live Bidding Active', pillTone: 'green' },
	'rfqs-ready': { crumb: ['RFQs', 'Ready to open'], pill: '3 Ready to Open', pillTone: 'amber' },
	'rfq-builder': { crumb: ['RFQs', 'New RFQ Builder'], pill: 'Draft Autosaved', pillTone: 'green' },
	'eval-tech': { crumb: ['Evaluations', 'Technical'], pill: 'Core ERP • 17 Dec 2026', pillTone: 'amber' },
	'eval-tech-sheet': { crumb: ['Evaluations', 'Technical', 'Comparison sheet'], pill: 'Core ERP • 17 Dec 2026', pillTone: 'green' },
	'eval-comm': { crumb: ['Evaluations', 'Commercial'], pill: 'Core ERP • 17 Dec 2026', pillTone: 'amber' },
	'eval-comm-sheet': { crumb: ['Evaluations', 'Commercial', 'Comparison'], pill: 'Core ERP (Oracle / SAP) • 17 Dec 2026', pillTone: 'amber' },
	awards: { crumb: ['Northwind Foods & Beverages', 'Award to ERP'], pill: 'Core ERP • 2:01 PM', pillTone: 'green' },
	vendors: { crumb: ['Northwind Foods & Beverages', 'Vendors'], pill: 'Core ERP • 2:01 PM', pillTone: 'green' },
	orders: { crumb: ['Orders', 'POs and invoices'], pill: 'Core ERP • 2:01 PM', pillTone: 'green' },
	complaints: { crumb: ['Orders', 'Complaints'], pill: 'Core ERP • 2:01 PM', pillTone: 'green' },
	samples: { crumb: ['Orders', 'Samples'], pill: 'Core ERP • 2:01 PM', pillTone: 'green' },
	'specs-tech': { crumb: ['Specifications', 'Technical'], pill: 'Core ERP • 17 Dec 2026', pillTone: 'green' },
	'specs-comm': { crumb: ['Specifications', 'Commercial'], pill: 'Core ERP • 17 Dec 2026', pillTone: 'green' },
	'specs-cost': { crumb: ['Specifications', 'Cost breakdown'], pill: 'Core ERP • 17 Dec 2026', pillTone: 'green' },
	'setup-erp': { crumb: ['Setup', 'ERP master data'], pill: 'Core ERP • 17 Dec 2026', pillTone: 'green' },
	'setup-checklist': { crumb: ['Setup', 'Checklist'], pill: 'Core ERP • 17 Dec 2026', pillTone: 'green' },
	'setup-templates': { crumb: ['Setup', 'RFQ templates'], pill: 'Core ERP • 17 Dec 2026', pillTone: 'green' },
	'setup-approvals': { crumb: ['Setup', 'Approvals'], pill: 'Core ERP • 17 Dec 2026', pillTone: 'green' },
	'setup-rules': { crumb: ['Setup', 'RFQ rules'], pill: 'Core ERP • 17 Dec 2026', pillTone: 'green' },
	'setup-enlistment': { crumb: ['Setup', 'Enlistment checklist'], pill: 'Core ERP • 17 Dec 2026', pillTone: 'green' },
	'setup-notifications': { crumb: ['Setup', 'Notifications'], pill: 'Core ERP • 17 Dec 2026', pillTone: 'green' },
	settings: { crumb: ['Admin', 'Settings'], pill: 'Core ERP • 17 Dec 2026', pillTone: 'green' }
};

const DEFAULT_USER_PROFILES = {
	md: {
		name: 'Nasreen Haque',
		first: 'Nasreen',
		role: 'Managing Director',
		initials: 'NH',
		email: 'nasreen.haque@northwind.eproc.app',
		phone: '+880 1711-002244',
		employeeId: 'AVL-EMP-0012',
		department: 'Executive Management',
		plant: 'Head Office — Dhaka',
		dofpLimit: 'Unlimited (Board Authority)',
		bio: 'Executive approver for strategic sourcing, sealed tenders, and ERP PO releases.'
	},
	buyer: {
		name: 'Rafi Zaman',
		first: 'Rafi',
		role: 'Buyer',
		initials: 'RZ',
		email: 'rafi@akijfood.com',
		phone: '+880 1711-556677',
		employeeId: 'AVL-EMP-0148',
		department: 'Supply Chain & Procurement',
		plant: 'Gazipur Refinery P100',
		dofpLimit: 'Up to BDT 25 Lakh',
		bio: 'Senior procurement specialist managing combined RFQs, specs, and vendor coordination.'
	}
};

const DEFAULT_USER_PREFS = {
	clock12h: true,
	bdtCurrency: true,
	compactRows: false,
	timezone: 'Asia/Dhaka (GMT+6)',
	dualCustody: true,
	autoSync: true,
	twoFactor: true,
	sessionTimeout: '30m',
	notifyApprovals: true,
	notifyBids: true,
	notifyPo: true,
	notifyEmail: true,
	notifySms: false
};

function loadStoredJson(key, fallback) {
	if (typeof localStorage === 'undefined') return clone(fallback);
	try {
		const raw = localStorage.getItem(key);
		if (!raw) return clone(fallback);
		const parsed = JSON.parse(raw);
		return { ...clone(fallback), ...parsed };
	} catch {
		return clone(fallback);
	}
}

export const appState = $state({
	route: 'landing',
	userRole: 'md',
	userProfiles: loadStoredJson('pf_user_profiles', DEFAULT_USER_PROFILES),
	userPrefs: loadStoredJson('pf_user_prefs', DEFAULT_USER_PREFS),
	entityId: 'northwind',
	periodId: 'this_month',
	activeBarIndex: 4,
	legendMode: 'current',
	selectedDayKey: '9',
	categoryFilter: null,
	reqTab: 'Open',
	reqPg: 'All',
	reqQuery: '',
	activePrUid: '10004512-10',
	apTab: 'All',
	apQuery: '',
	apSort: 'oldest',
	rfqTab: 'All',
	rfqStep: 1,
	rfqWiz: null,
	rfqMatrixView: 'spec',
	wizDraft: { title: 'Sugar and food-grade CO2' },
	commTab: 'comparison',
	commDec: 2,
	awardTab: 'ready',
	vendorTab: 'all',
	ordersTab: 'pos',
	specTab: 'params',
	setupErpTab: 'sync',
	lastSyncTime: '8:34 AM',
	syncing: false,
	sidebarCollapsed: false,
	mobileSidebarOpen: false,
	badgeTick: 0,

	attentionItems: clone(EPROC_DATA.attentionItems),
	requisitions: clone(EPROC_DATA.requisitions),
	approvals: clone(EPROC_DATA.approvals),
	rfqs: clone(EPROC_DATA.rfqs),
	techEvaluations: clone(EPROC_DATA.techEvaluations),
	commEvaluations: clone(EPROC_DATA.commEvaluations),
	awards: clone(EPROC_DATA.awards),
	vendorRequests: clone(EPROC_DATA.vendorRequests),
	orders: clone(EPROC_DATA.orders),
	complaints: clone(EPROC_DATA.complaints),
	samples: clone(EPROC_DATA.samples),
	schedule: clone(EPROC_DATA.schedule),
	notifications: clone(EPROC_DATA.notifications)
});

export const uiState = $state({
	toasts: []
});

export function getNow12Hour() {
	const d = new Date();
	const h24 = d.getHours();
	const period = h24 >= 12 ? 'PM' : 'AM';
	const h12 = h24 % 12 || 12;
	const mm = String(d.getMinutes()).padStart(2, '0');
	return `${h12}:${mm} ${period}`;
}

export function formatBdtValue(lakh) {
	return lakh >= 100 ? `${(lakh / 100).toFixed(2)} crore` : `${lakh.toFixed(1)} lakh`;
}

export function getPeriod() {
	return EPROC_DATA.periods.find((p) => p.id === appState.periodId) || EPROC_DATA.periods[0];
}

export function getEntity() {
	return EPROC_DATA.entities.find((e) => e.id === appState.entityId) || EPROC_DATA.entities[0];
}

export function getInitials(name = '') {
	const parts = String(name).trim().split(/\s+/).filter(Boolean);
	if (parts.length === 0) return 'U';
	if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
	return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function getActiveUser() {
	const roleKey = appState.userRole || 'md';
	const base = DEFAULT_USER_PROFILES[roleKey] || EPROC_DATA.users[roleKey] || DEFAULT_USER_PROFILES.md;
	const saved = appState.userProfiles?.[roleKey] || {};
	const merged = { ...base, ...saved };
	if (!merged.first && merged.name) merged.first = merged.name.trim().split(/\s+/)[0];
	if (!merged.initials && merged.name) merged.initials = getInitials(merged.name);
	return merged;
}

export function saveUserProfile(patch) {
	const roleKey = appState.userRole || 'md';
	const current = getActiveUser();
	const nextName = (patch.name ?? current.name).trim() || current.name;
	const next = {
		...current,
		...patch,
		name: nextName,
		first: (patch.first ?? nextName.split(/\s+/)[0]).trim() || nextName.split(/\s+/)[0],
		initials: getInitials(nextName)
	};
	appState.userProfiles = {
		...appState.userProfiles,
		[roleKey]: next
	};
	if (typeof localStorage !== 'undefined') {
		try {
			localStorage.setItem('pf_user_profiles', JSON.stringify(appState.userProfiles));
		} catch {}
	}
	return next;
}

export function saveUserPrefs(patch) {
	appState.userPrefs = { ...appState.userPrefs, ...patch };
	if (typeof localStorage !== 'undefined') {
		try {
			localStorage.setItem('pf_user_prefs', JSON.stringify(appState.userPrefs));
		} catch {}
	}
	return appState.userPrefs;
}

export function showToast(msg, type = 'success') {
	const id = Date.now() + Math.random();
	uiState.toasts.push({ id, msg: String(msg), type });
	setTimeout(() => {
		const idx = uiState.toasts.findIndex((t) => t.id === id);
		if (idx !== -1) uiState.toasts.splice(idx, 1);
	}, 3200);
}

export function exportCsv(filename, rows) {
	const csv = rows
		.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
		.join('\n');
	const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
	const a = document.createElement('a');
	a.href = URL.createObjectURL(blob);
	a.download = filename;
	a.click();
	showToast(`Downloaded ${filename}`, 'info');
}

let lastModalTrigger = null;

export function openModal({ title = '', subtitle = '', bodyHtml = '', footerHtml = '', variant = '' }) {
	if (typeof document === 'undefined') return;
	lastModalTrigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
	const c = document.getElementById('modalContainer');
	const t = document.getElementById('modalTitle');
	const s = document.getElementById('modalSubtitle');
	const b = document.getElementById('modalBody');
	const f = document.getElementById('modalFooter');
	const back = document.getElementById('modalBackdrop');
	if (c) {
		if (variant) c.dataset.variant = variant;
		else delete c.dataset.variant;
	}
	if (t) t.textContent = title;
	if (s) s.textContent = subtitle;
	if (b) b.innerHTML = bodyHtml;
	if (f) f.innerHTML = footerHtml;
	if (back) {
		back.classList.remove('hidden');
		back.setAttribute('aria-hidden', 'false');
	}
	setTimeout(() => {
		const focusTarget =
			c?.querySelector('.modal-footer .btn-primary, .modal-body button, .modal-body input, .modal-close') ||
			c;
		focusTarget?.focus?.();
	}, 20);
}

export function closeModal() {
	if (typeof document === 'undefined') return;
	const back = document.getElementById('modalBackdrop');
	const c = document.getElementById('modalContainer');
	if (back) {
		back.classList.add('hidden');
		back.setAttribute('aria-hidden', 'true');
	}
	if (c) delete c.dataset.variant;
	if (lastModalTrigger && document.contains(lastModalTrigger)) {
		lastModalTrigger.focus();
		lastModalTrigger = null;
	}
}

export function updateBadges() {
	appState.badgeTick += 1;
}

export function runSync() {
	if (appState.syncing) return;
	appState.syncing = true;
	setTimeout(() => {
		appState.lastSyncTime = getNow12Hour();
		appState.syncing = false;
		showToast(`Core ERP synced at ${appState.lastSyncTime} (7/7 modules healthy).`);
	}, 900);
}

export function isAuthenticated() {
	if (typeof localStorage === 'undefined') return false;
	try {
		return localStorage.getItem('eproc_auth') === '1';
	} catch {
		return false;
	}
}

export function setAuthenticated(val) {
	if (typeof localStorage === 'undefined') return;
	try {
		if (val) localStorage.setItem('eproc_auth', '1');
		else localStorage.removeItem('eproc_auth');
	} catch {
		// ignore storage errors
	}
}
