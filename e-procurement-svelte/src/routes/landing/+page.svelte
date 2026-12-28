<script>
	import { onMount } from 'svelte';
	import { fly } from 'svelte/transition';
	import { goto } from '$app/navigation';
	import { setAuthenticated, showToast } from '$lib/stores/app.svelte.js';

	let scrolled = $state(false);
	let mobileMenuOpen = $state(false);
	let activeRole = $state('scm');
	let heroTab = $state('matrix'); // 'activity' | 'vault' | 'matrix'
	let heroMockActive = $state('Dashboard');
	let vaultUnlocked = $state(false);
	let openFaq = $state(0);
	let theme = $state('dark'); // default dark; switches to 'light' on toggle
	let activeSection = $state('lx-cockpit');

	// Modals: null | 'signin' | 'signup' | 'demo'
	let activeModal = $state(null);
	let signInForm = $state({ email: 'rafi@akijfood.com', password: '' });
	let signUpForm = $state({ name: '', company: '', email: '', size: '50–250 employees' });
	let demoForm = $state({ name: '', company: '', email: '', slot: '10:30 AM (GMT+6)' });

	// Animated Telemetry Counters
	let kpiCr = $state(0);
	let kpiSave = $state(0);
	let kpiScore = $state(0);
	let kpiRfqs = $state(0);

	// 3D Stage Tilt (Command Center only)
	let tiltX = $state(1.5);
	let tiltY = $state(0);

	const heroMockNav = [
		{ label: 'Dashboard', icon: 'home' },
		{ label: 'My approvals', icon: 'check' },
		{ label: 'Requisitions', icon: 'file' },
		{ label: 'RFQs', icon: 'layers' },
		{ label: 'Evaluations', icon: 'scale' },
		{ label: 'Award to ERP', icon: 'send' },
		{ label: 'Vendors', icon: 'users' },
		{ label: 'Orders', icon: 'box' }
	];

	const approvalActivity = [
		{ init: 'FC', tone: 'cyan', title: 'Farhana Chowdhury cleared QA specs', meta: 'RFQ-1039 · 11:45 AM', badge: 'Approved', bTone: 'emerald' },
		{ init: 'MR', tone: 'violet', title: 'Mizanur Rahman unlocked Commercial CS', meta: 'RFQ-1037 · 2:05 PM', badge: 'Quorum 3/3', bTone: 'cyan' },
		{ init: 'RA', tone: 'blue', title: 'Rehana Akter proposed 70/30 award split', meta: 'PR-FB-8812 · 4:20 PM', badge: 'Ready for PO', bTone: 'violet' },
		{ init: 'NH', tone: 'emerald', title: 'Nasreen Haque posted PO-2026-0881', meta: 'Core ERP Ledger · 5:10 PM', badge: 'Synced', bTone: 'emerald' }
	];

	const navLinks = [
		{ label: 'Tour', id: 'lx-cockpit' },
		{ label: 'Workflow', id: 'lx-workflow' },
		{ label: 'Compare', id: 'lx-compare' },
		{ label: 'Platform', id: 'lx-bento' },
		{ label: 'Pricing', id: 'lx-pricing' },
		{ label: 'FAQ', id: 'lx-faq' }
	];

	const roiMetrics = [
		{ val: '3.5%–8%', label: 'Avg. Cost Savings', sub: 'vs Last Purchase Price (LPP)', tone: 'emerald' },
		{ val: '3× Faster', label: 'RFQ-to-PO Cycle', sub: 'Down from 14 days to <5 days', tone: 'cyan' },
		{ val: '0 Leaks', label: 'Pre-Opening Breaches', sub: 'AES-256 quorum-locked vault', tone: 'violet' },
		{ val: '99.98%', label: 'Platform Uptime SLA', sub: 'Monitored 24/7 with <15m response', tone: 'blue' }
	];

	const ecosystemItems = [
		{ name: 'Oracle ERP', tag: 'PR / PO Sync' },
		{ name: 'SAP S/4HANA', tag: 'Core Ledger' },
		{ name: 'Microsoft Entra ID', tag: 'Enterprise SSO' },
		{ name: 'Excel Bulk Upload', tag: 'Spec & Cost Sheets' },
		{ name: 'Email & SMS Alerts', tag: 'Instant OTP & Bids' }
	];

	const compareBefore = [
		'Scattered vendor quotes in email threads & Excel sheets',
		'Manual price leakage risk before bid-opening deadline',
		'Days spent normalizing VAT, freight & FX rates manually',
		'Zero tamper-proof audit trail for committee sign-offs',
		'Re-typing approved L1 POs into Core ERP one by one'
	];

	const compareAfter = [
		'Unified multi-PR combined RFQ with automated rule checks',
		'Cryptographically sealed vault unlocked only by 3/3 quorum',
		'Instant Offer 1 / Offer 2 landed-cost CS matrix in BDT',
		'Immutable audit log with identity & 12-hour AM/PM timestamps',
		'One-click split L1 award sync straight to Oracle / SAP ERP'
	];

	const marqueeClients = [
		{ code: 'NF', name: 'Northwind Foods & Beverage', tag: 'FMCG' },
		{ code: 'AF', name: 'Akij Food & Beverage Ltd.', tag: 'ENTERPRISE' },
		{ code: 'MG', name: 'Meghna Group of Industries', tag: 'INDUSTRIAL' },
		{ code: 'SQ', name: 'Square Pharma PLC', tag: 'HEALTHCARE' },
		{ code: 'BP', name: 'Bengal Polymers & Pack', tag: 'PACKAGING' },
		{ code: 'PR', name: 'PRAN-RFL Supply Chain', tag: 'LOGISTICS' }
	];

	const workflowSteps = [
		{
			num: '01',
			tone: 'cyan',
			title: 'PR Intake & Budget Guard',
			meta: 'Core ERP Synced',
			desc: 'Plant-wise indents pull IO, GL, cost-center budgets, and gate instructions automatically with zero re-entry.'
		},
		{
			num: '02',
			tone: 'blue',
			title: 'Dynamic RFQ Orchestration',
			meta: '9-Step Builder',
			desc: 'Combine multi-PR lines, enforce mandatory/optional section rules, set head limits, and invite ranked vendors.'
		},
		{
			num: '03',
			tone: 'violet',
			title: 'Weighted QA & Sealed Bidding',
			meta: 'SHA-256 Encrypted',
			desc: 'Bids stay sealed until closing. Score technical COAs first, then unlock Offer 1 / Offer 2 landed matrices.'
		},
		{
			num: '04',
			tone: 'emerald',
			title: 'Quorum Sign-Off & ERP PO',
			meta: '1-Click Posting',
			desc: 'Route up to 5 approval stages with immutable audit timestamps and release split L1 awards straight to Core ERP.'
		}
	];

	const roleData = {
		requesters: {
			id: '01',
			label: 'Requesters',
			eyebrow: 'PLANT & DEPARTMENT INDENTS',
			title: 'Submit clean requisitions without spreadsheet back-and-forth',
			desc: 'Track every PR item from draft to PO release with real-time SLA aging, spec attachments, and instant status alerts.',
			bullets: ['Real-time cost-center budget checks', 'Multi-plant delivery gate routing', 'Live PR-to-RFQ lock visibility'],
			cta: 'Explore Requisitions →',
			route: '/requisitions',
			statLabel: 'Avg. Intake Time',
			statVal: '2.4 min',
			badge: '13 Open Indents'
		},
		scm: {
			id: '02',
			label: 'SCM & Approvers',
			eyebrow: 'CORE COMMAND ENGINE',
			title: 'Run sealed sourcing, CS matrices & committee approvals at 3x speed',
			desc: 'Convert approved PRs into combined RFQs, enforce dual-custody bid opening, and approve split L1 awards in one executive inbox.',
			bullets: ['Side-by-side Offer 1 / Offer 2 comparison', 'Weighted technical COA scoring matrix', 'Automated FX to BDT landed cost'],
			cta: 'Open Commercial CS Matrix →',
			route: '/evaluations/commercial/sheet',
			statLabel: 'Avg. Cost Saved',
			statVal: '+4.2%',
			badge: 'Quorum 3/3 Active'
		},
		suppliers: {
			id: '03',
			label: 'Suppliers',
			eyebrow: 'ENCRYPTED SUPPLIER GATEWAY',
			title: 'Submit sealed bids and download ERP Purchase Orders',
			desc: 'Dedicated supplier onboarding with KYC verification, pre-deadline quote revisions, and clear award notices.',
			bullets: ['Sealed bid submission until closing', 'COA, Halal & lab document uploads', 'Instant PO dispatch & GRN visibility'],
			cta: 'Open Supplier Directory →',
			route: '/vendors',
			statLabel: 'Active Suppliers',
			statVal: '318',
			badge: 'KYC Enforced'
		}
	};

	const matrixRows = [
		{ vendor: 'Meghna Foil & Packaging', tech: '105/105', offer1: '128.40', offer2: '125.43', total: 'BDT 7.84 Cr', share: '70% Split', win: true },
		{ vendor: 'Delta Agro Foods Ltd.', tech: '105/105', offer1: '130.64', offer2: '128.68', total: 'BDT 8.04 Cr', share: '30% Split', win: true },
		{ vendor: 'Eastern Sugar Refinery', tech: '85/105', offer1: '126.40', offer2: '—', total: 'BDT 7.92 Cr', share: 'Standby', win: false },
		{ vendor: 'Coastal Milk Products', tech: '65/105', offer1: '—', offer2: '—', total: '—', share: 'Tech Hold', win: false }
	];

	const vaultRows = [
		{ vendor: 'Apex Industrial Pack Ltd.', tech: '98/100', offer1: '214.80', offer2: '208.15', total: 'BDT 4.16 Cr', share: '65% Split', win: true },
		{ vendor: 'Bengal Polymers PLC', tech: '94/100', offer1: '219.40', offer2: '212.50', total: 'BDT 4.25 Cr', share: '35% Split', win: true },
		{ vendor: 'Karnafuli Chem Ltd.', tech: '82/100', offer1: '221.00', offer2: '—', total: 'BDT 4.42 Cr', share: 'Standby', win: false },
		{ vendor: 'Padma Glass Works', tech: '64/100', offer1: '—', offer2: '—', total: '—', share: 'Tech Hold', win: false }
	];

	const faqs = [
		{
			q: 'How does the Sealed Quotation Vault guarantee zero price leakage?',
			a: 'Every supplier submission is encrypted on entry and remains completely invisible until the RFQ deadline passes. Only authorized committee members verifying quorum together can decrypt the comparative statement.'
		},
		{
			q: 'Does ProcureFlow integrate directly with Oracle and SAP Core ERP?',
			a: 'Yes. Purchase Requisitions, Material Masters, Vendor Codes, Plants, Currencies, and Purchase Groups synchronize automatically — and approved L1 awards post back as official ERP Purchase Orders in one click.'
		},
		{
			q: 'Can we run multi-round negotiations and split awards?',
			a: 'Yes. Track Offer 1 / Offer 2 revisions side by side, lock FX conversion rates on bid-opening date, and assign 70/30 or custom percentage splits with full audit remarks.'
		},
		{
			q: 'How fast can our procurement team go live?',
			a: 'Enterprise workspaces launch in days with pre-built Excel upload templates for Technical Spec Heads, Commercial Heads, Cost Sheets, and approval matrices.'
		},
		{
			q: 'Are timestamps and audit logs tamper-proof?',
			a: 'Every bid unlock, vendor exclusion reason code, QA recheck comment, approval sign-off, and PO release is stored with identity attribution and 12-hour AM/PM timestamps.'
		}
	];

	onMount(() => {
		let dead = false;
		const start = performance.now();
		let raf;
		const tick = (now) => {
			if (dead) return;
			const p = Math.min(1, (now - start) / 1150);
			const e = 1 - Math.pow(1 - p, 3);
			kpiCr = +(7.64 * e).toFixed(2);
			kpiSave = +(4.2 * e).toFixed(1);
			kpiScore = Math.round(105 * e);
			kpiRfqs = Math.round(12 * e);
			if (p < 1) raf = requestAnimationFrame(tick);
		};
		raf = requestAnimationFrame(tick);

		try {
			const saved = localStorage.getItem('pf_theme');
			if (saved === 'light' || saved === 'dark') theme = saved;
		} catch {}

		// Scroll-spy for active nav pill
		const spy = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) activeSection = entry.target.id;
				}
			},
			{ rootMargin: '-32% 0px -56% 0px', threshold: 0.01 }
		);
		for (const l of navLinks) {
			const el = document.getElementById(l.id);
			if (el) spy.observe(el);
		}

		return () => {
			dead = true;
			cancelAnimationFrame(raf);
			spy.disconnect();
		};
	});

	function focusFirst(node) {
		const el = node.querySelector('input, select, button');
		setTimeout(() => el?.focus?.(), 40);
		return {};
	}

	function toggleTheme() {
		theme = theme === 'dark' ? 'light' : 'dark';
		try {
			localStorage.setItem('pf_theme', theme);
		} catch {}
	}

	function reveal(node, opts = {}) {
		const delay = opts.delay ?? 0;
		node.style.setProperty('--rv-d', `${delay}ms`);
		node.classList.add('lx-rv');
		const io = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) {
						node.classList.add('in');
						io.unobserve(node);
					}
				}
			},
			{ threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
		);
		io.observe(node);
		return { destroy: () => io.disconnect() };
	}

	function spot(e) {
		const r = e.currentTarget.getBoundingClientRect();
		e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
		e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
	}

	function onHeroMove(e) {
		const r = e.currentTarget.getBoundingClientRect();
		const nx = (e.clientX - r.left) / r.width - 0.5;
		const ny = (e.clientY - r.top) / r.height - 0.5;
		tiltY = nx * 5.5;
		tiltX = 1.5 - ny * 4;
	}

	function onScroll() {
		scrolled = window.scrollY > 16;
	}

	function scrollToSection(id) {
		mobileMenuOpen = false;
		document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
	}

	function openModal(type, email = '') {
		mobileMenuOpen = false;
		if (type === 'demo' && email) demoForm.email = email;
		if (type === 'signup' && email) signUpForm.email = email;
		activeModal = type;
	}

	function goToLogin() {
		activeModal = null;
		mobileMenuOpen = false;
		goto('/login');
	}

	function submitSignIn(e) {
		e.preventDefault();
		setAuthenticated(true);
		activeModal = null;
		showToast(`Signed in as ${signInForm.email.trim() || 'Nasreen Haque'}`);
		goto('/dashboard');
	}

	function submitSignUp(e) {
		e.preventDefault();
		if (!signUpForm.name.trim() || !signUpForm.email.trim()) {
			showToast('Please enter your name and work email.', 'warn');
			return;
		}
		setAuthenticated(true);
		activeModal = null;
		showToast(`Workspace ready for ${signUpForm.company.trim() || signUpForm.name.trim()}!`);
		goto('/dashboard');
	}

	function submitDemo(e) {
		e.preventDefault();
		if (!demoForm.email.trim()) {
			showToast('Please enter your work email.', 'warn');
			return;
		}
		activeModal = null;
		showToast(`Live demo booked for ${demoForm.email.trim()} (${demoForm.slot}).`);
	}

	const currRole = $derived(roleData[activeRole]);
</script>

<svelte:head>
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
	<link
		href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

<svelte:window
	onscroll={onScroll}
	onkeydown={(e) => {
		if (e.key === 'Escape') {
			activeModal = null;
			mobileMenuOpen = false;
		}
	}}
/>

{#snippet checkSvg(cls = 'lx-ic')}
	<svg class={cls} viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
		<path d="M3.2 8.4L6.4 11.6L12.8 4.6" />
	</svg>
{/snippet}

{#snippet closeSvg()}
	<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
		<path d="M4 4l8 8M12 4l-8 8" />
	</svg>
{/snippet}

{#snippet lockSvg(open = false)}
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
		<rect x="4" y="11" width="16" height="10" rx="2.5" />
		{#if open}
			<path d="M8 11V7a4 4 0 0 1 7.6-1.7" />
		{:else}
			<path d="M8 11V7a4 4 0 0 1 8 0v4" />
		{/if}
		<circle cx="12" cy="16" r="1.4" fill="currentColor" stroke="none" />
	</svg>
{/snippet}

{#snippet brandMark()}
	<svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
		<rect width="32" height="32" rx="9" fill="url(#lxLogoG)" />
		<path d="M16 7.5L8.5 12L16 16.5L23.5 12L16 7.5Z" stroke="#fff" stroke-width="2" stroke-linejoin="round" />
		<path d="M8.5 16.5L16 21L23.5 16.5" stroke="#67E8F9" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
		<path d="M8.5 21L16 25L23.5 21" stroke="rgba(255,255,255,0.5)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
		<defs>
			<linearGradient id="lxLogoG" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
				<stop stop-color="#06B6D4" />
				<stop offset="0.52" stop-color="#2563EB" />
				<stop offset="1" stop-color="#7C3AED" />
			</linearGradient>
		</defs>
	</svg>
{/snippet}

<div class="lx-root" data-theme={theme}>
	<!-- Ambient fixed noise + subtle grid texture -->
	<div class="lx-noise" aria-hidden="true"></div>

	<!-- 1. Floating Centered Pill Navbar -->
	<header class={['lx-nav-outer', scrolled && 'scrolled']}>
		<div class="lx-nav-capsule">
			<button type="button" class="lx-brand" onclick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
				<span class="lx-logo">{@render brandMark()}</span>
				<span class="lx-brand-copy">
					<strong>ProcureFlow</strong>
				</span>
			</button>

			<nav class="lx-nav-pill" aria-label="Primary">
				{#each navLinks as l (l.id)}
					<button
						type="button"
						class={activeSection === l.id ? 'on' : ''}
						aria-current={activeSection === l.id ? 'true' : undefined}
						onclick={() => scrollToSection(l.id)}
					>{l.label}</button>
				{/each}
			</nav>

			<div class="lx-nav-right">
				<button
					type="button"
					class={['lx-theme-btn', theme === 'light' && 'is-light']}
					onclick={toggleTheme}
					aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
					title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
				>
					<span class="lx-th-ic lx-th-sun" aria-hidden="true">
						<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
							<circle cx="12" cy="12" r="4" />
							<path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
						</svg>
					</span>
					<span class="lx-th-ic lx-th-moon" aria-hidden="true">
						<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
							<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
						</svg>
					</span>
				</button>
				<button type="button" class="lx-btn-link" onclick={goToLogin}>Sign In</button>
				<button type="button" class="lx-btn-neon" onclick={() => openModal('signup')}>Sign Up</button>
				<button
					type="button"
					class="lx-burger"
					aria-label="Toggle menu"
					onclick={() => (mobileMenuOpen = !mobileMenuOpen)}
				>
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
						<path d="M4 7h16M4 12h16M4 17h16" />
					</svg>
				</button>
			</div>
		</div>

		{#if mobileMenuOpen}
			<div class="lx-mobile-drawer">
				{#each navLinks as l (l.id)}
					<button type="button" onclick={() => scrollToSection(l.id)}>{l.label}</button>
				{/each}
				<div class="lx-md-actions">
					<button type="button" class="lx-btn-outline" onclick={toggleTheme}>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</button>
					<button type="button" class="lx-btn-outline" onclick={goToLogin}>Sign In</button>
					<button type="button" class="lx-btn-neon" onclick={() => openModal('demo')}>Book Demo</button>
				</div>
			</div>
		{/if}
	</header>

	<!-- 1. Hero Section — Current Dark Obsidian Aurora BG + Centered App Preview Showcase -->
	<section class="lx-hero" id="lx-showcase">
		<div class="lx-grid-bg" aria-hidden="true"></div>
		<div class="lx-spotlight-cone" aria-hidden="true"></div>
		<div class="lx-orb o-cyan" aria-hidden="true"></div>
		<div class="lx-orb o-violet" aria-hidden="true"></div>
		<div class="lx-orb o-blue" aria-hidden="true"></div>

		<div class="lx-wrap lx-hero-center">
			<div class="lx-eyebrow lx-eyebrow-pill">
				<span class="lx-pulse"></span>
				<span>ENTERPRISE E-PROCUREMENT</span>
			</div>

			<h1 class="lx-h1 lx-h1-center">
				Sealed RFQs, Evaluated<br />
				<span class="lx-aurora-text">and Awarded in Days</span>
			</h1>

			<p class="lx-hero-sub lx-sub-center">
				Run requisitions, combined RFQs, weighted QA scoring, and committee approvals in one workspace synced with Core ERP.
			</p>

			<button type="button" class="lx-demo-pill" onclick={() => openModal('demo')}>
				<span>Book a demo</span>
				<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
					<path d="M4.5 11.5L11.5 4.5M6 4.5h5.5V10" />
				</svg>
			</button>

			<!-- Full-App Dashboard Preview Window (Flush bottom edge) -->
			<div class="lx-app-shot">
				<div class="lx-as-glow" aria-hidden="true"></div>
				<aside class="lx-as-side" aria-label="Preview navigation">
					<div class="lx-as-brand">
						<span class="lx-as-logo">{@render brandMark()}</span>
						<strong>ProcureFlow</strong>
					</div>
					<div class="lx-as-nav-lbl">NAVIGATION</div>
					<ul>
						{#each heroMockNav as item (item.label)}
							<li>
								<button
									type="button"
									class={heroMockActive === item.label ? 'on' : ''}
									onclick={() => (heroMockActive = item.label)}
								>
									<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
										{#if item.icon === 'home'}<path d="M2.5 7L8 2.5 13.5 7v6a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1V7z" />
										{:else if item.icon === 'check'}<circle cx="8" cy="8" r="5.5" /><path d="M5.5 8l1.8 1.8 3.2-3.4" />
										{:else if item.icon === 'file'}<rect x="3" y="2.5" width="10" height="11" rx="1.6" /><path d="M5.5 6h5M5.5 9h3.5" />
										{:else if item.icon === 'layers'}<path d="M8 2.5L2.5 5.5 8 8.5l5.5-3L8 2.5zM2.5 8.5L8 11.5l5.5-3M2.5 11.5L8 14.5l5.5-3" />
										{:else if item.icon === 'scale'}<path d="M8 2.5v11M3.5 6h9M3.5 6L2 9.5h3L3.5 6zM12.5 6L11 9.5h3L12.5 6z" />
										{:else if item.icon === 'send'}<path d="M13.5 2.5L7.5 8.5M13.5 2.5L9.5 13.5 7.5 8.5 2.5 6.5l11-4z" />
										{:else if item.icon === 'users'}<circle cx="6.2" cy="5.5" r="2.2" /><path d="M2.5 13a3.7 3.7 0 0 1 7.4 0M10.5 3.8a2 2 0 0 1 0 3.8M11.5 9.8a3 3 0 0 1 2.2 3" />
										{:else}<rect x="2.5" y="4.5" width="11" height="8" rx="1.5" /><path d="M2.5 7.5h11" />{/if}
									</svg>
									<span>{item.label}</span>
								</button>
							</li>
						{/each}
					</ul>
				</aside>

				<div class="lx-as-main">
					<div class="lx-as-top">
						<div class="lx-as-search" aria-hidden="true">
							<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="7" cy="7" r="4.5" /><path d="M10.5 10.5L14 14" /></svg>
							<span>Search RFQ, PR or vendor</span>
						</div>
						<div class="lx-as-top-r" aria-hidden="true">
							<span class="lx-as-pill-sync"><i class="lx-pulse sm"></i> Core ERP · 10:00 AM</span>
							<span class="lx-as-bell">
								<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 6.5a4 4 0 0 1 8 0v2.5l1.2 2H2.8L4 9V6.5zM6.5 13a1.5 1.5 0 0 0 3 0" /></svg>
							</span>
							<span class="lx-av cyan sm">NH</span>
						</div>
					</div>

					<div class="lx-as-kpis">
						<div class="lx-as-kpi">
							<div class="lx-ak-head">
								<span>Evaluated Value</span>
								<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2.5" y="3.5" width="11" height="9" rx="2" /><path d="M2.5 7h11" /></svg>
							</div>
							<strong class="lx-mono">BDT {kpiCr.toFixed(2)} Cr</strong>
							<small class="up">+{kpiSave.toFixed(1)}% Under budget</small>
						</div>

						<div class="lx-as-kpi">
							<div class="lx-ak-head">
								<span>Tech QA Score</span>
								<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 8.5l3 3 7-7" /></svg>
							</div>
							<strong class="lx-mono">{kpiScore} / 105</strong>
							<small class="up">100% Specs complied</small>
						</div>

						<div class="lx-as-kpi">
							<div class="lx-ak-head">
								<span>Active RFQs</span>
								<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="2.5" width="10" height="11" rx="1.8" /><path d="M5.5 6h5M5.5 9h3.5" /></svg>
							</div>
							<strong class="lx-mono">{kpiRfqs} Live</strong>
							<small class="cy">3/3 Quorum verified</small>
						</div>

						<div class="lx-as-kpi">
							<div class="lx-ak-head">
								<span>Avg. Cycle Time</span>
								<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="8" cy="8" r="5.5" /><path d="M8 5v3l2 1.2" /></svg>
							</div>
							<strong class="lx-mono">4.2 days</strong>
							<small class="vi">70% faster vs manual</small>
						</div>
					</div>

					<div class="lx-as-charts">
						<div class="lx-as-card wide">
							<div class="lx-ac-head">
								<div class="lx-ac-title"><i class="lx-dot-vi"></i><strong>Savings &amp; Bid Overview</strong></div>
								<div class="lx-ac-legend">
									<span><i style="background:#22D3EE"></i>Offer 1</span>
									<span><i style="background:#A855F7"></i>Offer 2</span>
									<span><i style="background:#34D399"></i>Target</span>
									<span class="lx-ac-sel">FY 2026</span>
								</div>
							</div>
							<div class="lx-ac-plot">
								<div class="lx-ac-tip lx-mono">BDT 7.64 Cr <small>L1</small></div>
								<svg viewBox="0 0 540 120" class="lx-as-svg" role="img" aria-label="Savings and bid trend">
									<defs>
										<linearGradient id="lxAsFill" x1="0" y1="0" x2="0" y2="1">
											<stop offset="0%" stop-color="#22D3EE" stop-opacity="0.28" />
											<stop offset="65%" stop-color="#6366F1" stop-opacity="0.08" />
											<stop offset="100%" stop-color="#030612" stop-opacity="0" />
										</linearGradient>
										<linearGradient id="lxAsLine" x1="0" y1="0" x2="1" y2="0">
											<stop offset="0%" stop-color="#22D3EE" />
											<stop offset="52%" stop-color="#3B82F6" />
											<stop offset="100%" stop-color="#A855F7" />
										</linearGradient>
									</defs>
									<line x1="0" y1="28" x2="540" y2="28" stroke="rgba(148,163,184,0.12)" stroke-dasharray="4 6" />
									<line x1="0" y1="64" x2="540" y2="64" stroke="rgba(148,163,184,0.12)" stroke-dasharray="4 6" />
									<line x1="0" y1="100" x2="540" y2="100" stroke="rgba(148,163,184,0.14)" />
									<path d="M8,96 C64,84 114,54 176,68 C236,80 282,42 342,50 C406,58 456,28 532,20 L532,114 L8,114 Z" fill="url(#lxAsFill)" class="lx-area-in" />
									<path d="M8,96 C64,84 114,54 176,68 C236,80 282,42 342,50 C406,58 456,28 532,20" fill="none" stroke="url(#lxAsLine)" stroke-width="2.6" stroke-linecap="round" class="lx-ec-line" />
									<path d="M8,102 C78,94 148,78 214,82 C288,86 352,66 426,64 C478,63 506,54 532,48" fill="none" stroke="rgba(52,211,153,0.5)" stroke-width="1.8" stroke-dasharray="5 5" stroke-linecap="round" />
									<circle cx="342" cy="50" r="4.5" fill="#0B1120" stroke="#22D3EE" stroke-width="2.2" />
									<circle cx="532" cy="20" r="8" fill="rgba(168,85,247,0.3)" class="lx-beacon" />
									<circle cx="532" cy="20" r="4.2" fill="#FFFFFF" stroke="#A855F7" stroke-width="2" />
								</svg>
							</div>
						</div>

						<div class="lx-as-card">
							<div class="lx-ac-head">
								<div class="lx-ac-title"><i class="lx-dot-cy"></i><strong>Award Allocation</strong></div>
								<span class="lx-ac-sel">L1 Split</span>
							</div>
							<div class="lx-ac-donut-wrap">
								<svg viewBox="0 0 120 120" class="lx-as-donut" role="img" aria-label="70 30 split award">
									<circle cx="60" cy="60" r="42" fill="none" stroke="rgba(148,163,184,0.14)" stroke-width="16" />
									<circle cx="60" cy="60" r="42" fill="none" stroke="#6366F1" stroke-width="16" stroke-dasharray="185 264" stroke-dashoffset="0" stroke-linecap="round" transform="rotate(-90 60 60)" />
									<circle cx="60" cy="60" r="42" fill="none" stroke="#22D3EE" stroke-width="16" stroke-dasharray="72 264" stroke-dashoffset="-190" stroke-linecap="round" transform="rotate(-90 60 60)" />
								</svg>
								<div class="lx-as-donut-mid">
									<strong class="lx-mono">70%</strong>
									<small>L1 Split</small>
								</div>
								<div class="lx-as-donut-tag lx-mono"><i style="background:#6366F1"></i> Primary · 70%</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	</section>

	<!-- 2. Clean Minimal Horizontal Client Logo Strip -->
	<section class="lx-logos-sec" aria-label="Trusted enterprise groups">
		<div class="lx-wrap">
			<div class="lx-logos-row">
				{#each marqueeClients as c (c.code)}
					<div class="lx-logo-item">
						<span class="lx-li-mark">{c.code}</span>
						<span class="lx-li-name">{c.name.replace(' Ltd.', '').replace(' PLC', '').replace(' Supply Chain', '').replace(' & Beverage', '').replace(' of Industries', '').replace(' & Pack', '')}</span>
					</div>
				{/each}
			</div>
		</div>
	</section>

	<!-- 2b. Executive ROI Impact Metrics & ERP Ecosystem Bar -->
	<section class="lx-roi-sec" aria-label="Impact metrics">
		<div class="lx-wrap">
			<div class="lx-roi-grid" use:reveal>
				{#each roiMetrics as m (m.label)}
					<div class={['lx-roi-card', m.tone]}>
						<strong class="lx-mono">{m.val}</strong>
						<span class="lx-roi-lbl">{m.label}</span>
						<small>{m.sub}</small>
					</div>
				{/each}
			</div>

			<div class="lx-eco-bar" use:reveal={{ delay: 90 }}>
				<span class="lx-eco-kicker">WORKS WITH YOUR STACK</span>
				<div class="lx-eco-list">
					{#each ecosystemItems as e (e.name)}
						<div class="lx-eco-chip">
							<strong>{e.name}</strong>
							<small>{e.tag}</small>
						</div>
					{/each}
				</div>
			</div>
		</div>
	</section>

	<!-- 3. Dedicated Interactive Product Cockpit Section -->
	<section class="lx-sec lx-cockpit-sec" id="lx-cockpit">
		<div class="lx-orb o-cockpit" aria-hidden="true"></div>
		<div class="lx-wrap">
			<div class="lx-sec-head" use:reveal>
				<span class="lx-tag cyan">LIVE PRODUCT TOUR</span>
				<h2 class="lx-h2">Explore the Live <span class="lx-aurora-text">Sourcing Workspace</span></h2>
				<p class="lx-sec-p">Inspect Comparative Statements, sealed bid vaults, and real-time committee approval activity.</p>
			</div>

			<div class="lx-stage-perspective" use:reveal={{ delay: 100 }} onmousemove={onHeroMove} onmouseleave={() => { tiltX = 1.5; tiltY = 0; }}>
				<div class="lx-stage-frame" style="transform: perspective(1600px) rotateX({tiltX * 0.45}deg) rotateY({tiltY * 0.45}deg)">
					<div class="lx-stage-glow" aria-hidden="true"></div>
					<div class="lx-win-bar">
						<div class="lx-win-dots" aria-hidden="true">
							<span></span><span></span><span></span>
						</div>
						<div class="lx-win-tabs" role="tablist">
							<button type="button" role="tab" aria-selected={heroTab === 'matrix'} class={heroTab === 'matrix' ? 'on' : ''} onclick={() => (heroTab = 'matrix')}>
								CS Matrix
							</button>
							<button type="button" role="tab" aria-selected={heroTab === 'vault'} class={heroTab === 'vault' ? 'on' : ''} onclick={() => (heroTab = 'vault')}>
								Sealed Bid Vault
							</button>
							<button type="button" role="tab" aria-selected={heroTab === 'activity'} class={heroTab === 'activity' ? 'on' : ''} onclick={() => (heroTab = 'activity')}>
								Approval Activity
							</button>
						</div>
						<div class="lx-win-status">
							<span class="lx-pulse sm"></span> Live · RFQ-1037
						</div>
					</div>

					<div class="lx-win-body">
						{#key heroTab}
						<div in:fly={{ y: 8, duration: 220 }}>
						{#if heroTab === 'activity'}
							<div class="lx-act-grid">
								{#each approvalActivity as a (a.title)}
									<div class="lx-df-item">
										<span class={['lx-av', a.tone]}>{a.init}</span>
										<div><strong>{a.title}</strong><small>{a.meta}</small></div>
										<span class={['lx-badge', a.bTone]}>{a.badge}</span>
									</div>
								{/each}
							</div>
						{:else if heroTab === 'vault'}
							<div class="lx-preview-vault">
								<div class="lx-pv-lock">
									<span class="lx-pv-icon">{@render lockSvg(false)}</span>
									<div>
										<strong>RFQ-1037 · Sealed Bid Vault</strong>
										<small>4 supplier quotations encrypted with AES-256-GCM until the closing deadline.</small>
									</div>
								</div>
								<div class="lx-pv-keys">
									<div class="lx-key ok">{@render checkSvg('lx-ic sm')} Key 1 · GM Supply Chain</div>
									<div class="lx-key ok">{@render checkSvg('lx-ic sm')} Key 2 · Head of Finance</div>
									<div class="lx-key ok">{@render checkSvg('lx-ic sm')} Key 3 · Committee Chair</div>
								</div>
								<div class="lx-pv-bars">
									<div><span>Meghna Foil &amp; Packaging</span><span class="lx-redact-wrap"><i class="lx-redact-bar"></i><small class="lx-mono">SEALED</small></span></div>
									<div><span>Delta Agro Foods Ltd.</span><span class="lx-redact-wrap"><i class="lx-redact-bar w2"></i><small class="lx-mono">SEALED</small></span></div>
									<div><span>Eastern Sugar Refinery</span><span class="lx-redact-wrap"><i class="lx-redact-bar w3"></i><small class="lx-mono">SEALED</small></span></div>
								</div>
							</div>
						{:else}
							<div class="lx-mini-mx">
								<table>
									<thead>
										<tr><th>Supplier</th><th>Tech</th><th>Offer 1</th><th>Offer 2</th><th>Total</th><th>Allocation</th></tr>
									</thead>
									<tbody>
										{#each matrixRows as r (r.vendor)}
											<tr class={r.win ? 'win' : ''}>
												<td><strong>{r.vendor}</strong></td>
												<td class="lx-mono">{r.tech}</td>
												<td class="lx-mono">{r.offer1}</td>
												<td class="lx-mono">{r.offer2}</td>
												<td class="lx-mono"><strong>{r.total}</strong></td>
												<td><span class={['lx-badge', r.win ? 'emerald' : 'slate']}>{r.share}</span></td>
											</tr>
										{/each}
									</tbody>
								</table>
							</div>
						{/if}
						</div>
						{/key}
					</div>
				</div>
			</div>
		</div>
	</section>

	<!-- 4. Horizontal Process Timeline -->
	<section class="lx-sec" id="lx-workflow">
		<div class="lx-wrap">
			<div class="lx-sec-head" use:reveal>
				<span class="lx-tag cyan">END-TO-END AUTOMATION</span>
				<h2 class="lx-h2">From Requisition to ERP PO in <span class="lx-aurora-text">4 Auditable Steps</span></h2>
				<p class="lx-sec-p">Every indent, sealed quote, technical COA, and committee approval moves through one connected workflow.</p>
			</div>

			<div class="lx-rail-wrap">
				<div class="lx-rail-line" aria-hidden="true">
					<span class="lx-rail-beam"></span>
				</div>
				<div class="lx-steps-grid">
					{#each workflowSteps as s, i (s.num)}
						<article class={['lx-spot-card lx-step', s.tone]} use:reveal={{ delay: i * 95 }} onmousemove={spot}>
							<div class="lx-step-top">
								<span class="lx-step-num lx-mono">{s.num}</span>
								<span class={['lx-badge', s.tone]}>{s.meta}</span>
							</div>
							<h3>{s.title}</h3>
							<p>{s.desc}</p>
						</article>
					{/each}
				</div>
			</div>
		</div>
	</section>

	<!-- 4b. Before vs After Comparison -->
	<section class="lx-sec" id="lx-compare">
		<div class="lx-wrap">
			<div class="lx-sec-head" use:reveal>
				<span class="lx-tag emerald">WHY SWITCH</span>
				<h2 class="lx-h2">Manual Tenders vs <span class="lx-aurora-text">ProcureFlow S2P</span></h2>
				<p class="lx-sec-p">Replace spreadsheet chaos and leaky email threads with an auditable, quorum-sealed procurement engine.</p>
			</div>

			<div class="lx-cmp-grid" use:reveal={{ delay: 80 }}>
				<article class="lx-cmp-card before">
					<div class="lx-cmp-head">
						<span class="lx-badge rose">Legacy Process</span>
						<h3>Manual Email &amp; Excel</h3>
					</div>
					<ul>
						{#each compareBefore as item (item)}
							<li><span class="lx-cmp-ic bad" aria-hidden="true">{@render closeSvg()}</span><span>{item}</span></li>
						{/each}
					</ul>
				</article>

				<article class="lx-cmp-card after">
					<div class="lx-cmp-head">
						<span class="lx-badge emerald">ProcureFlow Standard</span>
						<h3>Sealed Digital Source-to-Pay</h3>
					</div>
					<ul>
						{#each compareAfter as item (item)}
							<li><span class="lx-cmp-ic good" aria-hidden="true">{@render checkSvg('lx-ic sm')}</span><span>{item}</span></li>
						{/each}
					</ul>
				</article>
			</div>
		</div>
	</section>

	<!-- 5. Asymmetric Bento Grid (Linear / Apple Flagship Style) -->
	<section class="lx-sec" id="lx-bento">
		<div class="lx-wrap">
			<div class="lx-sec-head" use:reveal>
				<span class="lx-tag violet">PLATFORM ARCHITECTURE</span>
				<h2 class="lx-h2">Built for Procurement Teams. Ready for <span class="lx-aurora-text">Audit.</span></h2>
			</div>

			<div class="lx-bento">
				<article class="lx-spot-card lx-b-span2" use:reveal={{ delay: 0 }} onmousemove={spot}>
					<div class="lx-b-copy">
						<span class="lx-tag emerald">WEIGHTED QA MATRIX</span>
						<h3>Technical Evaluation Before Price Ever Opens</h3>
						<p>Attach lab COAs, Halal certifications, and vendor-mapped spec heads. Stage 1 QA &amp; Stage 2 R&amp;D approve compliance with full recheck loops.</p>
					</div>
					<div class="lx-b-visual">
						{#each [['Fat Content (%)', '26–28', '100%'], ['Moisture (%)', '≤ 4.0', '100%'], ['Total Plate Count', '≤ 10,000', '96%']] as [lbl, req, pct]}
							<div class="lx-spec-row">
								<div class="lx-sr-top"><span>{lbl}</span><code class="lx-mono">{req}</code></div>
								<div class="lx-bar"><i style="width:{pct}"></i></div>
							</div>
						{/each}
					</div>
				</article>

				<article class="lx-spot-card" use:reveal={{ delay: 80 }} onmousemove={spot}>
					<span class="lx-tag cyan">MULTI-ROUND BIDDING</span>
					<h3>Offer 1 / Offer 2 Revisions</h3>
					<p>Compare unit rates, VAT/AIT, freight &amp; FX-locked BDT landed cost side by side with instant L1 highlighting.</p>
					<div class="lx-b-stat lx-mono">
						<span>-4.2%</span>
						<small>Avg. negotiation savings</small>
					</div>
				</article>

				<article class="lx-spot-card" use:reveal={{ delay: 140 }} onmousemove={spot}>
					<span class="lx-tag blue">DYNAMIC TEMPLATES</span>
					<h3>Custom RFQ Rule Engine</h3>
					<p>Configure Mandatory, Optional, or Off sections, head line limits, minimum pass scores, and locked T&amp;Cs per category.</p>
					<div class="lx-rule-pills">
						<span>Tech: Mandatory</span><span>Cost: Optional</span><span>Min: 70 pts</span>
					</div>
				</article>

				<article class="lx-spot-card lx-b-span2" use:reveal={{ delay: 200 }} onmousemove={spot}>
					<div class="lx-b-copy">
						<span class="lx-tag cyan">DIRECT ERP INTEGRATION</span>
						<h3>Post Approved Orders Within Seconds</h3>
						<p>Eliminate manual double-entry. Sync PRs, Material Masters, Vendor Codes, Plants &amp; FX rates automatically and push L1 POs to Oracle / SAP in one click.</p>
					</div>
					<div class="lx-erp-mini">
						<div class="lx-em-top">
							<span class="lx-mono">PO-2026-0881</span>
							<span class="lx-badge emerald">{@render checkSvg('lx-ic sm')} Synced</span>
						</div>
						<div class="lx-em-vendor">
							<strong>Meghna Foil &amp; Packaging Ltd.</strong>
							<small>Posted to Core ERP Ledger · 10:15 AM</small>
						</div>
						<div class="lx-em-pills">
							<span>Items</span><span>Plants</span><span>Purchase Groups</span><span>Currencies</span>
						</div>
					</div>
				</article>
			</div>
		</div>
	</section>

	<!-- 5b. Full-Width Hub-and-Spoke Architecture Diagram -->
	<section class="lx-sec lx-hub-sec" id="lx-security">
		<div class="lx-orb o-hub" aria-hidden="true"></div>
		<div class="lx-wrap">
			<div class="lx-sec-head" use:reveal>
				<span class="lx-tag violet">MULTI-LEVEL APPROVALS &amp; SSO</span>
				<h2 class="lx-h2">Keep Your Procurement <span class="lx-aurora-text">Auditable Always</span></h2>
				<p class="lx-sec-p">Unified My Approvals inbox for PRs, RFQ Awards, and POs with AD / Entra SSO, 2FA OTP, and complete audit lifecycle.</p>
			</div>

			<div class="lx-full-hub" use:reveal={{ delay: 110 }}>
				<svg class="lx-fh-svg" viewBox="0 0 1000 260" preserveAspectRatio="none" aria-hidden="true">
					<path d="M250,58 L355,58 L355,116 L395,116" stroke="rgba(34,211,238,0.38)" stroke-width="2" fill="none" />
					<path d="M250,202 L355,202 L355,144 L395,144" stroke="rgba(168,85,247,0.38)" stroke-width="2" fill="none" />
					<path d="M750,58 L645,58 L645,116 L605,116" stroke="rgba(16,185,129,0.38)" stroke-width="2" fill="none" />
					<path d="M750,202 L645,202 L645,144 L605,144" stroke="rgba(59,130,246,0.38)" stroke-width="2" fill="none" />
					<path d="M250,58 L355,58 L355,116 L395,116" stroke="#22D3EE" stroke-width="2.6" stroke-dasharray="12 36" fill="none" class="lx-flow" />
					<path d="M250,202 L355,202 L355,144 L395,144" stroke="#A855F7" stroke-width="2.6" stroke-dasharray="12 36" fill="none" class="lx-flow d1" />
					<path d="M750,58 L645,58 L645,116 L605,116" stroke="#34D399" stroke-width="2.6" stroke-dasharray="12 36" fill="none" class="lx-flow d2" />
					<path d="M750,202 L645,202 L645,144 L605,144" stroke="#60A5FA" stroke-width="2.6" stroke-dasharray="12 36" fill="none" class="lx-flow d3" />
				</svg>

				<div class="lx-fh-col">
					<div class="lx-fh-node"><span class="lx-nd cyan"></span>AD / Entra SSO</div>
					<div class="lx-fh-node"><span class="lx-nd violet"></span>2FA (OTP) Auth</div>
				</div>

				<div class="lx-fh-center">
					<span class="lx-tag blue" style="margin-bottom:14px">My Approvals Inbox</span>
					<div class="lx-fh-big">100% Auditable</div>
					<div class="lx-fh-sub">PRs · RFQ Awards · POs</div>
					<span class="lx-badge emerald">{@render checkSvg('lx-ic sm')} Core ERP Synced</span>
				</div>

				<div class="lx-fh-col">
					<div class="lx-fh-node"><span class="lx-nd emerald"></span>Audit Trail Logs</div>
					<div class="lx-fh-node"><span class="lx-nd blue"></span>Role Permissions</div>
				</div>
			</div>
		</div>
	</section>

	<!-- 6. Interactive Sealed Quotation Vault Demo -->
	<section class="lx-sec lx-vault-sec" id="lx-vault">
		<div class="lx-orb o-vault" aria-hidden="true"></div>
		<div class="lx-wrap">
			<div class="lx-vault-shell" use:reveal>
				<div class="lx-vault-head">
					<div>
						<span class="lx-tag cyan">INTERACTIVE VAULT DEMO</span>
						<h2 class="lx-h2 left" style="margin-bottom:8px">Test the Sealed Bid Vault</h2>
						<p class="lx-sec-p left" style="margin:0">Try unlocking committee quorum below to reveal the real-time Comparative Statement Matrix for <strong>TND-IND-089</strong>.</p>
					</div>
					<button type="button" class={['lx-unlock-btn', vaultUnlocked && 'unlocked']} onclick={() => (vaultUnlocked = !vaultUnlocked)}>
						<span class="lx-ub-ic">{@render lockSvg(vaultUnlocked)}</span>
						<span>{vaultUnlocked ? 'Re-Seal Vault' : 'Unlock Quorum (3/3 Keys)'}</span>
					</button>
				</div>

				<div class={['lx-vault-stage', vaultUnlocked && 'open']}>
					<div class="lx-vs-bar">
						<span class="lx-mono">RFQ: TND-IND-089 · Source: PR-FB-9104</span>
						<span class={['lx-badge', vaultUnlocked ? 'emerald' : 'violet']}>
							{#if vaultUnlocked}{@render checkSvg('lx-ic sm')} Quorum Decrypted · 10:15 AM{:else}AES-256 Encrypted · Sealed{/if}
						</span>
					</div>

					<div class="lx-vs-table">
						<table>
							<thead>
								<tr><th>Supplier</th><th>Tech Score</th><th>Offer 1</th><th>Offer 2</th><th>Total Value</th><th>Status</th></tr>
							</thead>
							<tbody>
								{#each vaultRows as r (r.vendor)}
									<tr class={vaultUnlocked && r.win ? 'win' : ''}>
										<td><strong>{r.vendor}</strong></td>
										<td class="lx-mono">{r.tech}</td>
										<td class={['lx-mono', !vaultUnlocked && 'blurred']}>{vaultUnlocked ? `BDT ${r.offer1}` : 'BDT ••••'}</td>
										<td class={['lx-mono', !vaultUnlocked && 'blurred']}>{vaultUnlocked ? (r.offer2 === '—' ? '—' : `BDT ${r.offer2}`) : 'BDT ••••'}</td>
										<td class={['lx-mono', !vaultUnlocked && 'blurred']}><strong>{vaultUnlocked ? r.total : 'BDT ••• Cr'}</strong></td>
										<td>
											<span class={['lx-badge', !vaultUnlocked ? 'slate' : r.win ? 'emerald' : 'slate']}>
												{vaultUnlocked ? r.share : 'Sealed'}
											</span>
										</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>

					{#if vaultUnlocked}
						<div class="lx-vs-foot">
							<span>65/35 Split Award ready for Core ERP PO release.</span>
							<button type="button" class="lx-btn-neon" onclick={() => goto('/evaluations/commercial/sheet')}>
								Open Live CS Sheet →
							</button>
						</div>
					{/if}
				</div>
			</div>
		</div>
	</section>

	<!-- 7. Role-Tailored Workspaces (Interactive Spotlight) -->
	<section class="lx-sec">
		<div class="lx-wrap">
			<div class="lx-sec-head" use:reveal>
				<span class="lx-tag blue">ROLE-TAILORED WORKSPACES</span>
				<h2 class="lx-h2">One Platform. Three <span class="lx-aurora-text">Role-Based Workspaces.</span></h2>
				<div class="lx-role-switch" role="tablist">
					{#each Object.entries(roleData) as [k, rd] (k)}
						<button type="button" role="tab" aria-selected={activeRole === k} class={activeRole === k ? 'on' : ''} onclick={() => (activeRole = k)}>
							{rd.label}
						</button>
					{/each}
				</div>
			</div>

			<div class="lx-role-panel lx-spot-card" use:reveal={{ delay: 80 }} onmousemove={spot}>
				{#key activeRole}
					<div class="lx-rp-left" in:fly={{ y: 8, duration: 220 }}>
						<span class="lx-tag cyan">{currRole.id} · {currRole.eyebrow}</span>
						<h3>{currRole.title}</h3>
						<p>{currRole.desc}</p>
						<ul>
							{#each currRole.bullets as b (b)}
								<li>{@render checkSvg('lx-ic emerald')} {b}</li>
							{/each}
						</ul>
						<button type="button" class="lx-btn-neon lg" onclick={() => goto(currRole.route)}>{currRole.cta}</button>
					</div>
					<div class="lx-rp-right" in:fly={{ y: 8, duration: 260 }}>
						<div class="lx-rp-metric">
							<span class="lx-badge emerald">{currRole.badge}</span>
							<div class="lx-rpm-val lx-mono">{currRole.statVal}</div>
							<div class="lx-rpm-lbl">{currRole.statLabel}</div>
						</div>
					</div>
				{/key}
			</div>
		</div>
	</section>

	<!-- 7b. Customer Case Study -->
	<section class="lx-sec lx-trust-sec">
		<div class="lx-wrap">
			<div class="lx-quote-card" use:reveal={{ delay: 80 }}>
				<div class="lx-qc-mark" aria-hidden="true">“</div>
				<blockquote>
					We cut our packaging and raw-material tender cycle from 14 days down to 4 days, with clean audit logs ready for board review and Core ERP posting.
				</blockquote>
				<div class="lx-qc-foot">
					<div class="lx-ec-user">
						<span class="lx-av cyan">TH</span>
						<div>
							<strong>Tariqul Hasan</strong>
							<small>Head of Supply Chain · Northwind Foods (Sample Case Study)</small>
						</div>
					</div>
					<div class="lx-qc-stat">
						<strong class="lx-mono">BDT 2.4 Cr</strong>
						<small>Annualized Sourcing Savings</small>
					</div>
				</div>
			</div>
		</div>
	</section>

	<!-- 8. Pricing Plans -->
	<section class="lx-sec" id="lx-pricing">
		<div class="lx-wrap">
			<div class="lx-sec-head" use:reveal>
				<span class="lx-tag emerald">TRANSPARENT PRICING</span>
				<h2 class="lx-h2">Scale Procurement Without <span class="lx-aurora-text">Hidden Fees</span></h2>
			</div>

			<div class="lx-price-grid">
				<article class="lx-spot-card lx-p-card" use:reveal={{ delay: 0 }} onmousemove={spot}>
					<div class="lx-ph"><strong>Starter</strong><span class="lx-badge cyan">Monthly</span></div>
					<div class="lx-pa lx-mono">BDT 18,000<small>/mo</small></div>
					<p class="lx-pd">For growing sourcing teams launching digital PR &amp; RFQ workflows.</p>
					<ul>
						<li>{@render checkSvg('lx-ic cyan')} Up to 15 System Users</li>
						<li>{@render checkSvg('lx-ic cyan')} PR, RFQ &amp; Sealed Vault</li>
						<li>{@render checkSvg('lx-ic cyan')} 2FA OTP &amp; Email Alerts</li>
						<li>{@render checkSvg('lx-ic cyan')} 24/7 Standard Support</li>
					</ul>
					<button type="button" class="lx-btn-outline full" onclick={() => openModal('signup')}>Start Free Trial</button>
				</article>

				<article class="lx-spot-card lx-p-card featured" use:reveal={{ delay: 90 }} onmousemove={spot}>
					<div class="lx-ph"><strong>Growth Suite</strong><span class="lx-badge emerald">Save BDT 36K</span></div>
					<div class="lx-pa lx-mono">BDT 180,000<small>/yr</small></div>
					<p class="lx-pd">Full Source-to-Pay cockpit with custom approval matrices &amp; CS sheets.</p>
					<ul>
						<li>{@render checkSvg('lx-ic emerald')} Up to 50 System Users</li>
						<li>{@render checkSvg('lx-ic emerald')} Unlimited RFQs &amp; Bidding</li>
						<li>{@render checkSvg('lx-ic emerald')} Supplier Onboarding &amp; KYC</li>
						<li>{@render checkSvg('lx-ic emerald')} Priority Phone &amp; WhatsApp SLA</li>
					</ul>
					<button type="button" class="lx-btn-neon full" onclick={() => openModal('demo')}>Choose Growth Suite →</button>
				</article>

				<article class="lx-spot-card lx-p-card" use:reveal={{ delay: 180 }} onmousemove={spot}>
					<div class="lx-ph"><strong>Corporate</strong><span class="lx-badge violet">Enterprise</span></div>
					<div class="lx-pa lx-mono">BDT 480,000<small>/yr</small></div>
					<p class="lx-pd">Dedicated instance with Entra SSO, direct ERP PO sync &amp; custom domain.</p>
					<ul>
						<li>{@render checkSvg('lx-ic violet')} 100+ Users &amp; Unlimited RFQs</li>
						<li>{@render checkSvg('lx-ic violet')} AD / Microsoft Entra SSO</li>
						<li>{@render checkSvg('lx-ic violet')} Direct Oracle / SAP Sync</li>
						<li>{@render checkSvg('lx-ic violet')} Dedicated Engineer (&lt;15m SLA)</li>
					</ul>
					<button type="button" class="lx-btn-outline full" onclick={() => openModal('demo')}>Contact Enterprise Sales</button>
				</article>
			</div>
		</div>
	</section>

	<!-- 9. Interactive FAQ -->
	<section class="lx-sec" id="lx-faq">
		<div class="lx-wrap" style="max-width:960px">
			<div class="lx-sec-head" use:reveal>
				<span class="lx-tag blue">FAQ</span>
				<h2 class="lx-h2">Common Questions</h2>
			</div>
			<div class="lx-faq-list">
				{#each faqs as f, i (f.q)}
					<div class={['lx-faq', openFaq === i && 'open']}>
						<button
							type="button"
							class="lx-faq-btn"
							aria-expanded={openFaq === i}
							aria-controls={`faq-ans-${i}`}
							onclick={() => (openFaq = openFaq === i ? -1 : i)}
						>
							<span>{f.q}</span>
							<span class="lx-faq-ic" aria-hidden="true">
								<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 3.5v9M3.5 8h9" /></svg>
							</span>
						</button>
						<div class="lx-faq-panel" id={`faq-ans-${i}`} aria-hidden={openFaq !== i}>
							<div class="lx-faq-inner">
								<div class="lx-faq-ans">{f.a}</div>
							</div>
						</div>
					</div>
				{/each}
			</div>
		</div>
	</section>

	<!-- 10. Aurora Final CTA -->
	<section class="lx-sec lx-final-sec">
		<div class="lx-wrap">
			<div class="lx-final" use:reveal>
				<div class="lx-f-orb a" aria-hidden="true"></div>
				<div class="lx-f-orb b" aria-hidden="true"></div>
				<span class="lx-tag cyan">READY TO UPGRADE?</span>
				<h2>Bring audit-ready clarity to every RFQ you run.</h2>
				<p>Launch your ProcureFlow workspace in minutes with sealed bidding and full Core ERP sync.</p>
				<div class="lx-final-btns">
					<button type="button" class="lx-btn-neon lg" onclick={() => openModal('signup')}>Create Free Account →</button>
					<button type="button" class="lx-btn-outline lg" onclick={goToLogin}>Sign In to Portal</button>
				</div>
			</div>
		</div>
	</section>

	<!-- 11. Minimal Dark Footer -->
	<footer class="lx-footer">
		<div class="lx-wrap">
			<div class="lx-ft-grid">
				<div>
					<div class="lx-brand">
						<span class="lx-logo">{@render brandMark()}</span>
						<span class="lx-brand-copy"><strong>ProcureFlow</strong><small>ENTERPRISE E-PROCUREMENT</small></span>
					</div>
					<p class="lx-ft-p">Enterprise e-procurement for sealed RFQs, weighted QA evaluations, and direct Core ERP purchase order sync.</p>
				</div>
				<div>
					<h4>Platform</h4>
					<button type="button" onclick={() => scrollToSection('lx-workflow')}>S2P Workflow</button>
					<button type="button" onclick={() => scrollToSection('lx-bento')}>Platform Bento</button>
					<button type="button" onclick={() => scrollToSection('lx-vault')}>Sealed Vault Demo</button>
					<button type="button" onclick={() => goto('/dashboard')}>Dashboard</button>
				</div>
				<div>
					<h4>Access</h4>
					<button type="button" onclick={goToLogin}>Sign In</button>
					<button type="button" onclick={() => openModal('signup')}>Start Free Trial</button>
					<button type="button" onclick={() => scrollToSection('lx-pricing')}>Pricing</button>
					<button type="button" onclick={() => openModal('demo')}>Book Demo</button>
				</div>
				<div>
					<h4>Trust</h4>
					<span>AES-256 Sealed Vault</span>
					<span>AD / Entra SSO Ready</span>
					<span>Immutable Audit Trail</span>
					<span>99.98% Uptime SLA</span>
				</div>
			</div>
			<div class="lx-ft-bot">
				<span>© 2026 Neoscoder Ltd. All rights reserved.</span>
			</div>
		</div>
	</footer>
</div>

<!-- Dark Glass Modals -->
{#if activeModal}
	<div class="lx-m-back" role="presentation" onclick={(e) => { if (e.target === e.currentTarget) activeModal = null; }}>
		<div class="lx-m-box" role="dialog" aria-modal="true" aria-labelledby="lx-modal-title" use:focusFirst>
			<div class="lx-m-head">
				<div>
					{#if activeModal === 'signin'}
						<h3 id="lx-modal-title">Sign in to ProcureFlow</h3>
						<p>Access your enterprise sourcing workspace.</p>
					{:else if activeModal === 'signup'}
						<h3 id="lx-modal-title">Create Free Workspace</h3>
						<p>14-day full access · No card required.</p>
					{:else}
						<h3 id="lx-modal-title">Book a Live Demo</h3>
						<p>Walk through sealed RFQs, CS matrices &amp; ERP sync.</p>
					{/if}
				</div>
				<button type="button" class="lx-m-close" aria-label="Close" onclick={() => (activeModal = null)}>
					{@render closeSvg()}
				</button>
			</div>

			{#if activeModal === 'signin'}
				<form class="lx-m-form" onsubmit={submitSignIn}>
					<label><span>Corporate Email</span><input type="email" bind:value={signInForm.email} placeholder="name@company.com" /></label>
					<label><span>Password</span><input type="password" bind:value={signInForm.password} placeholder="Optional for now" /></label>
					<button type="submit" class="lx-btn-neon full">Sign In →</button>
					<button type="button" class="lx-m-alt" onclick={() => { activeModal = null; goto('/login'); }}>Open full Organization SSO Login →</button>
				</form>
			{:else if activeModal === 'signup'}
				<form class="lx-m-form" onsubmit={submitSignUp}>
					<div class="lx-m-2c">
						<label><span>Full Name</span><input type="text" bind:value={signUpForm.name} required placeholder="Rafi Zaman" /></label>
						<label><span>Company</span><input type="text" bind:value={signUpForm.company} required placeholder="Northwind Foods" /></label>
					</div>
					<label><span>Work Email</span><input type="email" bind:value={signUpForm.email} required placeholder="name@company.com" /></label>
					<label>
						<span>Team Size</span>
						<select bind:value={signUpForm.size}>
							<option>1–50 employees</option>
							<option>50–250 employees</option>
							<option>250–1,000 employees</option>
							<option>1,000+ employees</option>
						</select>
					</label>
					<button type="submit" class="lx-btn-neon full">Launch Trial Workspace →</button>
				</form>
			{:else}
				<form class="lx-m-form" onsubmit={submitDemo}>
					<div class="lx-m-2c">
						<label><span>Your Name</span><input type="text" bind:value={demoForm.name} placeholder="Nasreen Haque" /></label>
						<label><span>Company</span><input type="text" bind:value={demoForm.company} placeholder="Akij Venture Ltd" /></label>
					</div>
					<label><span>Work Email</span><input type="email" bind:value={demoForm.email} required placeholder="name@company.com" /></label>
					<label>
						<span>Preferred Slot</span>
						<select bind:value={demoForm.slot}>
							<option>10:30 AM (GMT+6)</option>
							<option>12:00 PM (GMT+6)</option>
							<option>3:00 PM (GMT+6)</option>
							<option>4:30 PM (GMT+6)</option>
						</select>
					</label>
					<button type="submit" class="lx-btn-neon full">Confirm Demo Slot →</button>
				</form>
			{/if}
		</div>
	</div>
{/if}

<style>
	.lx-root {
		--bg: #030612;
		--surface: rgba(13, 19, 36, 0.72);
		--border: rgba(255, 255, 255, 0.09);
		--border-hi: rgba(56, 189, 248, 0.35);
		--text: #F8FAFC;
		--muted: #94A3B8;
		--cyan: #22D3EE;
		--blue: #3B82F6;
		--violet: #A855F7;
		--emerald: #34D399;

		position: relative;
		min-height: 100vh;
		background: var(--bg);
		color: var(--text);
		font-family: 'DM Sans', 'Plus Jakarta Sans', system-ui, sans-serif;
		overflow-x: clip;
	}
	.lx-mono { font-family: 'JetBrains Mono', ui-monospace, monospace; font-variant-numeric: tabular-nums; }
	.lx-wrap { position: relative; z-index: 2; max-width: 1380px; margin: 0 auto; padding: 0 clamp(16px, 2.2vw, 28px); }
	.lx-center { text-align: center; }

	.lx-noise {
		position: fixed; inset: 0; pointer-events: none; z-index: 1; opacity: 0.028;
		background-image: radial-gradient(rgba(255,255,255,0.8) 0.7px, transparent 0.7px);
		background-size: 20px 20px;
	}

	.lx-ic { width: 14px; height: 14px; flex-shrink: 0; display: inline-block; }
	.lx-ic.sm { width: 12px; height: 12px; }
	.lx-ic.emerald { color: #34D399; }
	.lx-ic.cyan { color: #22D3EE; }
	.lx-ic.violet { color: #C084FC; }

	.lx-aurora-text {
		background: linear-gradient(100deg, #67E8F9 0%, #60A5FA 42%, #C084FC 82%, #F472B6 100%);
		background-size: 220% 220%;
		-webkit-background-clip: text;
		background-clip: text;
		color: transparent;
		animation: lxShift 7s ease infinite alternate;
	}
	@keyframes lxShift {
		0% { background-position: 0% 50%; }
		100% { background-position: 100% 50%; }
	}

	/* Buttons */
	.lx-btn-link { padding: 8px 14px; font-size: 13px; font-weight: 600; color: #CBD5E1; transition: color .15s; }
	.lx-btn-link:hover { color: #FFFFFF; }
	.lx-btn-outline {
		height: 38px; padding: 0 18px; border-radius: 999px;
		border: 1px solid rgba(255, 255, 255, 0.16);
		background: rgba(255, 255, 255, 0.04);
		color: #F8FAFC; font-size: 13px; font-weight: 600;
		transition: all .18s ease; white-space: nowrap;
	}
	.lx-btn-outline:hover { background: rgba(255, 255, 255, 0.1); border-color: rgba(255, 255, 255, 0.34); transform: translateY(-1px); }
	.lx-btn-outline:active, .lx-btn-neon:active, .lx-unlock-btn:active { transform: scale(0.98); }
	.lx-btn-outline.lg { height: 48px; padding: 0 26px; font-size: 14px; }
	.lx-btn-outline.full { width: 100%; border-radius: 12px; height: 44px; }

	.lx-btn-neon {
		position: relative; overflow: hidden;
		height: 38px; padding: 0 20px; border-radius: 999px;
		background: linear-gradient(115deg, #06B6D4 0%, #2563EB 50%, #7C3AED 100%);
		color: #FFFFFF; font-size: 13px; font-weight: 700;
		box-shadow: 0 0 24px -4px rgba(59, 130, 246, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.28);
		transition: transform .18s ease, box-shadow .18s ease;
		display: inline-flex; align-items: center; justify-content: center; gap: 6px; white-space: nowrap;
	}
	.lx-btn-neon::after {
		content: ''; position: absolute; top: 0; left: -120%; width: 60%; height: 100%;
		background: linear-gradient(105deg, transparent, rgba(255,255,255,0.4), transparent);
		transform: skewX(-20deg); transition: left .55s ease;
	}
	.lx-btn-neon:hover::after { left: 140%; }
	.lx-btn-neon:hover { transform: translateY(-2px); box-shadow: 0 0 34px -2px rgba(99, 102, 241, 0.78); }
	.lx-btn-neon.lg { height: 48px; padding: 0 28px; font-size: 14px; }
	.lx-btn-neon.full { width: 100%; border-radius: 12px; height: 44px; }

	/* Badges / Tags */
	.lx-tag {
		display: inline-flex; align-items: center; gap: 6px;
		padding: 4px 11px; border-radius: 999px; font-size: 10.5px; font-weight: 700;
		letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 14px;
		border: 1px solid rgba(255,255,255,0.12); background: rgba(255,255,255,0.04); color: #CBD5E1;
	}
	.lx-tag.cyan { color: #67E8F9; border-color: rgba(34,211,238,0.3); background: rgba(6,182,212,0.1); }
	.lx-tag.blue { color: #93C5FD; border-color: rgba(59,130,246,0.3); background: rgba(37,99,235,0.12); }
	.lx-tag.violet { color: #D8B4FE; border-color: rgba(168,85,247,0.32); background: rgba(124,58,237,0.12); }
	.lx-tag.emerald { color: #6EE7B7; border-color: rgba(16,185,129,0.3); background: rgba(16,185,129,0.1); }

	.lx-badge {
		display: inline-flex; align-items: center; gap: 4px;
		padding: 4px 10px; border-radius: 999px; font-size: 10.5px; font-weight: 700; white-space: nowrap;
	}
	.lx-badge.emerald { background: rgba(16,185,129,0.15); color: #6EE7B7; border: 1px solid rgba(16,185,129,0.28); }
	.lx-badge.cyan { background: rgba(6,182,212,0.15); color: #67E8F9; border: 1px solid rgba(34,211,238,0.28); }
	.lx-badge.violet { background: rgba(124,58,237,0.18); color: #D8B4FE; border: 1px solid rgba(168,85,247,0.3); }
	.lx-badge.blue { background: rgba(37,99,235,0.18); color: #93C5FD; border: 1px solid rgba(59,130,246,0.3); }
	.lx-badge.slate { background: rgba(148,163,184,0.12); color: #CBD5E1; border: 1px solid rgba(148,163,184,0.2); }
	.lx-badge.rose { background: rgba(244,63,94,0.14); color: #FDA4AF; border: 1px solid rgba(244,63,94,0.3); }

	/* 1. Floating Centered Pill Navbar */
	.lx-nav-outer {
		position: sticky; top: 0; z-index: 60;
		padding: 14px clamp(14px, 2.6vw, 32px) 0;
		background: transparent;
		transition: padding .2s ease;
	}
	.lx-nav-outer.scrolled { padding-top: 10px; }
	.lx-nav-capsule {
		max-width: 1140px; margin: 0 auto; height: 60px; padding: 0 10px 0 18px;
		border-radius: 999px;
		display: flex; align-items: center; justify-content: space-between; gap: 16px;
		background: rgba(9, 14, 29, 0.72);
		border: 1px solid rgba(255,255,255,0.12);
		backdrop-filter: blur(22px); -webkit-backdrop-filter: blur(22px);
		box-shadow: 0 16px 40px -18px rgba(0, 0, 0, 0.75);
		transition: background .2s ease, border-color .2s ease, box-shadow .2s ease;
	}
	.lx-nav-outer.scrolled .lx-nav-capsule {
		background: rgba(7, 11, 24, 0.92);
		border-color: rgba(56,189,248,0.22);
		box-shadow: 0 20px 46px -18px rgba(0, 0, 0, 0.88);
	}
	.lx-brand { display: inline-flex; align-items: center; gap: 10px; padding: 0; text-align: left; }
	.lx-logo { width: 30px; height: 30px; display: block; flex-shrink: 0; }
	.lx-logo svg { width: 100%; height: 100%; }
	.lx-brand-copy strong { display: block; font-family: 'Space Grotesk', sans-serif; font-size: 16px; font-weight: 700; color: #FFFFFF; letter-spacing: -0.02em; line-height: 1.1; }

	.lx-nav-pill {
		display: inline-flex; align-items: center; gap: 4px;
	}
	.lx-nav-pill button {
		padding: 7px 14px; border-radius: 999px; font-size: 13px; font-weight: 500; color: #CBD5E1;
		transition: color .15s, background .15s;
	}
	.lx-nav-pill button:hover { color: #FFFFFF; background: rgba(255,255,255,0.08); }
	.lx-nav-pill button.on { color: #FFFFFF; background: rgba(56,189,248,0.16); box-shadow: inset 0 0 0 1px rgba(56,189,248,0.38); }
	.lx-nav-right { display: flex; align-items: center; gap: 8px; }
	.lx-burger { display: none; width: 36px; height: 36px; border-radius: 999px; border: 1px solid var(--border); color: #F8FAFC; place-items: center; }
	.lx-burger svg { width: 18px; height: 18px; }
	.lx-mobile-drawer { max-width: 1140px; margin: 10px auto 0; display: flex; flex-direction: column; gap: 6px; padding: 14px 20px 20px; border-radius: 20px; border: 1px solid var(--border); background: #070C1A; box-shadow: 0 24px 60px -18px rgba(0,0,0,0.85); }
	.lx-mobile-drawer button { text-align: left; padding: 10px 12px; border-radius: 8px; color: #E2E8F0; font-weight: 600; }
	.lx-md-actions { display: flex; gap: 8px; margin-top: 6px; }

	/* 1. Centered Hero + Full-App Dashboard Mockup (Current Obsidian Aurora BG) */
	.lx-hero { position: relative; padding: 48px 0 0; margin-top: -74px; padding-top: 120px; text-align: center; overflow: hidden; scroll-margin-top: 78px; }
	.lx-cockpit-sec { overflow: hidden; }
	.o-cockpit { width: 640px; height: 320px; left: 50%; top: 24%; background: rgba(37, 99, 235, 0.16); animation: lxOrbCenterX 14s ease-in-out infinite alternate; }
	.lx-hero-center { position: relative; z-index: 2; max-width: 1180px; margin: 0 auto; padding: 0 clamp(16px, 2.5vw, 32px); display: flex; flex-direction: column; align-items: center; }
	.lx-sec { position: relative; padding: 86px 0; scroll-margin-top: 84px; }
	.lx-root button:focus-visible, .lx-root input:focus-visible, .lx-root select:focus-visible {
		outline: 2px solid #22D3EE; outline-offset: 2px;
	}

	.lx-theme-btn {
		position: relative;
		width: 36px; height: 36px; padding: 0; border-radius: 999px;
		display: grid; place-items: center; overflow: hidden;
		color: #FBBF24;
		background: rgba(255,255,255,0.06);
		border: 1px solid rgba(255,255,255,0.14);
		transition: background .25s ease, border-color .25s ease, box-shadow .25s ease, transform .2s ease;
	}
	.lx-theme-btn:hover {
		background: rgba(255,255,255,0.12); border-color: rgba(251,191,36,0.45);
		box-shadow: 0 0 18px -4px rgba(251,191,36,0.5); transform: translateY(-1px);
	}
	.lx-theme-btn.is-light:hover {
		border-color: rgba(79,70,229,0.45);
		box-shadow: 0 0 18px -4px rgba(79,70,229,0.35);
	}
	.lx-th-ic {
		position: absolute; inset: 0; display: grid; place-items: center;
		transition: transform .48s cubic-bezier(.34, 1.56, .64, 1), opacity .32s ease;
	}
	.lx-th-ic svg { width: 16px; height: 16px; }
	.lx-th-sun { color: #FBBF24; opacity: 1; transform: rotate(0deg) scale(1); }
	.lx-th-moon { color: #6366F1; opacity: 0; transform: rotate(90deg) scale(0.35); }
	.lx-theme-btn.is-light .lx-th-sun { opacity: 0; transform: rotate(-90deg) scale(0.35); }
	.lx-theme-btn.is-light .lx-th-moon { opacity: 1; transform: rotate(0deg) scale(1); }

	.lx-spotlight-cone {
		position: absolute; top: -180px; left: 50%; transform: translateX(-50%);
		width: 1100px; height: 560px; pointer-events: none; z-index: 0;
		background: radial-gradient(ellipse 52% 60% at 50% 20%, rgba(56,189,248,0.22) 0%, rgba(99,102,241,0.14) 40%, transparent 76%);
		animation: lxCone 7s ease-in-out infinite alternate;
	}
	@keyframes lxCone {
		0% { opacity: 0.72; transform: translateX(-50%) scale(0.96); }
		100% { opacity: 1; transform: translateX(-50%) scale(1.06); }
	}

	.lx-eyebrow-pill { margin-bottom: 20px; }
	.lx-h1-center {
		margin: 0 auto 16px; max-width: 820px;
		font-size: clamp(38px, 4.9vw, 66px);
		line-height: 1.07; letter-spacing: -0.04em;
	}
	.lx-sub-center { margin: 0 auto 24px; max-width: 560px; font-size: 15.5px; line-height: 1.6; }

	.lx-demo-pill {
		display: inline-flex; align-items: center; gap: 8px;
		height: 44px; padding: 0 24px; border-radius: 999px; margin-bottom: 42px;
		font-size: 14px; font-weight: 700; color: #FFFFFF;
		background: rgba(11, 17, 32, 0.72);
		border: 1.5px solid rgba(56, 189, 248, 0.52);
		backdrop-filter: blur(14px);
		box-shadow: 0 0 28px -8px rgba(56, 189, 248, 0.55);
		transition: transform .18s ease, box-shadow .18s ease, border-color .18s ease, background .18s ease;
	}
	.lx-demo-pill:hover {
		transform: translateY(-2px);
		border-color: #22D3EE;
		background: rgba(37, 99, 235, 0.28);
		box-shadow: 0 0 36px -6px rgba(124, 58, 237, 0.7);
	}
	.lx-demo-pill:active { transform: scale(0.98); }
	.lx-demo-pill svg { width: 15px; height: 15px; color: #67E8F9; }

	/* Full-App Dashboard Preview Window (Flush bottom edge) */
	.lx-app-shot {
		position: relative; width: 100%; max-width: 1040px; text-align: left;
		display: grid; grid-template-columns: 186px 1fr;
		border-radius: 22px 22px 0 0; overflow: hidden;
		background: rgba(8, 13, 28, 0.92);
		border: 1px solid rgba(255, 255, 255, 0.14); border-bottom: none;
		backdrop-filter: blur(22px); -webkit-backdrop-filter: blur(22px);
		box-shadow: 0 -8px 60px -22px rgba(37, 99, 235, 0.5), 0 0 0 6px rgba(255, 255, 255, 0.03);
	}
	.lx-as-glow { position: absolute; inset: 0 0 auto; height: 1px; background: linear-gradient(90deg, transparent, #22D3EE, #A855F7, transparent); z-index: 2; }
	.lx-as-side {
		padding: 18px 14px 20px; border-right: 1px solid rgba(255,255,255,0.08);
		background: rgba(255,255,255,0.02);
	}
	.lx-as-brand { display: flex; align-items: center; gap: 8px; padding: 0 6px 18px; }
	.lx-as-logo { width: 24px; height: 24px; display: block; flex-shrink: 0; }
	.lx-as-logo svg { width: 100%; height: 100%; }
	.lx-as-brand strong { font-family: 'Space Grotesk', sans-serif; font-size: 13.5px; color: #FFFFFF; }
	.lx-as-nav-lbl { padding: 0 8px 8px; font-size: 9px; font-weight: 700; letter-spacing: .12em; color: #94A3B8; }
	.lx-as-side ul { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 2px; }
	.lx-as-side li button {
		width: 100%; display: flex; align-items: center; gap: 9px; padding: 7px 10px; border-radius: 8px;
		font-size: 11.5px; font-weight: 500; color: #94A3B8; text-align: left;
		border: 1px solid transparent; transition: color .14s, background .14s, border-color .14s;
	}
	.lx-as-side li button:hover { color: #F1F5F9; background: rgba(255,255,255,0.04); }
	.lx-as-side li button.on { background: rgba(56,189,248,0.14); color: #67E8F9; font-weight: 700; border-color: rgba(56,189,248,0.28); }
	.lx-as-side li button svg { width: 13px; height: 13px; flex-shrink: 0; opacity: 0.85; }

	.lx-as-main { padding: 16px 20px 22px; min-width: 0; }
	.lx-as-top { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 16px; }
	.lx-as-search {
		flex: 1; max-width: 310px; height: 34px; padding: 0 10px; border-radius: 9px;
		display: flex; align-items: center; gap: 8px;
		background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.09);
		font-size: 11px; color: #94A3B8;
	}
	.lx-as-search svg { width: 13px; height: 13px; flex-shrink: 0; }
	.lx-as-search span { flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
	.lx-as-search kbd { font-family: inherit; font-size: 9.5px; padding: 2px 5px; border-radius: 4px; background: rgba(255,255,255,0.08); color: #CBD5E1; }
	.lx-as-top-r { display: flex; align-items: center; gap: 10px; }
	.lx-as-pill-sync {
		display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 999px;
		background: rgba(16,185,129,0.12); border: 1px solid rgba(16,185,129,0.28);
		font-size: 10px; font-weight: 700; color: #6EE7B7; white-space: nowrap;
	}
	.lx-as-bell { width: 30px; height: 30px; border-radius: 99px; display: grid; place-items: center; border: 1px solid rgba(255,255,255,0.1); color: #CBD5E1; }
	.lx-as-bell svg { width: 14px; height: 14px; }

	.lx-as-kpis { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; margin-bottom: 12px; }
	.lx-as-kpi {
		padding: 13px 14px; border-radius: 13px;
		background: rgba(255,255,255,0.035); border: 1px solid rgba(255,255,255,0.08);
	}
	.lx-ak-head { display: flex; justify-content: space-between; align-items: center; font-size: 10.5px; font-weight: 600; color: #94A3B8; margin-bottom: 8px; }
	.lx-ak-head svg { width: 13px; height: 13px; color: #94A3B8; flex-shrink: 0; }
	.lx-as-kpi strong { display: block; font-size: clamp(16px, 1.45vw, 20px); font-weight: 700; color: #FFFFFF; letter-spacing: -0.02em; margin-bottom: 4px; }
	.lx-as-kpi small { font-size: 10px; font-weight: 600; }
	.lx-as-kpi small.up { color: #6EE7B7; }
	.lx-as-kpi small.cy { color: #67E8F9; }
	.lx-as-kpi small.vi { color: #D8B4FE; }

	.lx-as-charts { display: grid; grid-template-columns: 1.75fr 1fr; gap: 12px; }
	.lx-as-card {
		padding: 14px 16px; border-radius: 14px;
		background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08);
		min-width: 0;
	}
	.lx-ac-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 10px; }
	.lx-ac-title { display: inline-flex; align-items: center; gap: 7px; }
	.lx-ac-title strong { font-size: 12px; color: #F1F5F9; }
	.lx-dot-vi, .lx-dot-cy { width: 7px; height: 7px; border-radius: 99px; display: inline-block; }
	.lx-dot-vi { background: #A855F7; }
	.lx-dot-cy { background: #22D3EE; }
	.lx-ac-legend { display: inline-flex; align-items: center; gap: 10px; font-size: 9.5px; color: #94A3B8; }
	.lx-ac-legend span { display: inline-flex; align-items: center; gap: 4px; }
	.lx-ac-legend i { width: 6px; height: 6px; border-radius: 99px; display: inline-block; }
	.lx-ac-sel { padding: 3px 8px; border-radius: 6px; border: 1px solid rgba(255,255,255,0.12); background: rgba(255,255,255,0.04); font-size: 9.5px; color: #CBD5E1; }
	.lx-ac-plot { position: relative; }
	.lx-ac-tip {
		position: absolute; top: 10px; left: 54%; transform: translateX(-50%);
		padding: 4px 10px; border-radius: 8px; font-size: 10px; font-weight: 700; color: #FFFFFF;
		background: rgba(15, 23, 42, 0.94); border: 1px solid rgba(56,189,248,0.38);
		box-shadow: 0 8px 20px rgba(0,0,0,0.45); white-space: nowrap;
	}
	.lx-ac-tip small { color: #6EE7B7; margin-left: 3px; }
	.lx-as-svg { width: 100%; height: 112px; display: block; }
	.lx-ec-line { stroke-dasharray: 560; stroke-dashoffset: 560; animation: lxDraw 1.35s cubic-bezier(.22,1,.36,1) .15s forwards; }
	.lx-as-svg .lx-beacon { transform-origin: 532px 20px; }

	.lx-ac-donut-wrap { position: relative; display: grid; place-items: center; height: 112px; }
	.lx-as-donut { width: 104px; height: 104px; }
	.lx-as-donut-mid { position: absolute; text-align: center; pointer-events: none; }
	.lx-as-donut-mid strong { display: block; font-size: 16px; color: #FFFFFF; line-height: 1.05; }
	.lx-as-donut-mid small { font-size: 9px; color: #94A3B8; }
	.lx-as-donut-tag {
		position: absolute; right: 2px; top: 12px;
		display: inline-flex; align-items: center; gap: 5px;
		padding: 4px 9px; border-radius: 999px; font-size: 9.5px; font-weight: 700; color: #E2E8F0;
		background: rgba(15,23,42,0.92); border: 1px solid rgba(255,255,255,0.14);
	}
	.lx-as-donut-tag i { width: 6px; height: 6px; border-radius: 99px; }

	/* 2. Clean Minimal Client Logo Strip */
	.lx-logos-sec {
		padding: 36px 0;
		border-top: 1px solid rgba(255,255,255,0.08);
		border-bottom: 1px solid rgba(255,255,255,0.07);
		background: rgba(255,255,255,0.015);
	}
	.lx-logos-row {
		max-width: 1080px; margin: 0 auto;
		display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 18px;
		align-items: center; justify-items: center;
	}
	.lx-logo-item {
		display: inline-flex; align-items: center; gap: 8px;
		color: #CBD5E1; opacity: 0.78; transition: opacity .18s ease, transform .18s ease, color .18s ease;
	}
	.lx-logo-item:hover { opacity: 1; color: #FFFFFF; transform: translateY(-1px); }
	.lx-li-mark {
		width: 24px; height: 24px; border-radius: 6px; display: grid; place-items: center;
		font-size: 9.5px; font-weight: 800; color: #FFFFFF;
		background: linear-gradient(135deg, rgba(34,211,238,0.28), rgba(124,58,237,0.34));
		border: 1px solid rgba(255,255,255,0.16); flex-shrink: 0;
	}
	.lx-li-name { font-family: 'Space Grotesk', sans-serif; font-size: 14px; font-weight: 700; letter-spacing: -0.02em; white-space: nowrap; }
	.lx-av.sm { width: 30px; height: 30px; font-size: 10px; }

	.lx-grid-bg {
		position: absolute; inset: 0; pointer-events: none; z-index: 0;
		background-image: linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px);
		background-size: 56px 56px;
		mask-image: radial-gradient(ellipse 80% 62% at 50% 25%, #000 35%, transparent 100%);
	}
	.lx-orb { position: absolute; border-radius: 999px; filter: blur(95px); pointer-events: none; z-index: 0; animation: lxOrb 12s ease-in-out infinite alternate; }
	.o-cyan { width: 520px; height: 360px; top: -120px; left: 10%; background: rgba(6, 182, 212, 0.24); }
	.o-violet { width: 560px; height: 420px; top: -90px; right: 8%; background: rgba(124, 58, 237, 0.28); animation-direction: alternate-reverse; animation-duration: 15s; }
	.o-blue { width: 640px; height: 260px; top: 38%; left: 50%; background: rgba(37, 99, 235, 0.2); animation: lxOrbCenterX 14s ease-in-out infinite alternate; }
	.o-vault { width: 560px; height: 320px; left: 50%; top: 10%; background: rgba(16, 185, 129, 0.16); animation: lxOrbCenterX 14s ease-in-out infinite alternate; }
	@keyframes lxOrb {
		0% { transform: translate(0, 0) scale(1); }
		100% { transform: translate(24px, -18px) scale(1.08); }
	}
	@keyframes lxOrbCenterX {
		0% { transform: translateX(-50%) scale(0.96); }
		100% { transform: translateX(-50%) scale(1.08); }
	}
	@keyframes lxOrbCenterXY {
		0% { transform: translate(-50%, -50%) scale(0.96); }
		100% { transform: translate(-50%, -50%) scale(1.08); }
	}

	.lx-eyebrow {
		display: inline-flex; align-items: center; gap: 10px;
		padding: 7px 16px; border-radius: 999px;
		border: 1px solid rgba(255,255,255,0.14); background: rgba(255,255,255,0.05);
		backdrop-filter: blur(12px);
		font-size: 11px; font-weight: 700; letter-spacing: .07em; color: #E2E8F0;
		margin-bottom: 26px;
	}
	.lx-eb-sep { width: 1px; height: 12px; background: rgba(255,255,255,0.2); }
	.lx-eb-muted { color: #94A3B8; font-weight: 500; letter-spacing: .02em; }
	.lx-pulse {
		width: 8px; height: 8px; border-radius: 999px; background: #34D399; flex-shrink: 0;
		box-shadow: 0 0 0 0 rgba(52,211,153,0.65); animation: lxPulse 2s infinite;
	}
	.lx-pulse.sm { width: 6px; height: 6px; }
	@keyframes lxPulse {
		0% { box-shadow: 0 0 0 0 rgba(52,211,153,0.6); }
		70% { box-shadow: 0 0 0 9px rgba(52,211,153,0); }
		100% { box-shadow: 0 0 0 0 rgba(52,211,153,0); }
	}

	.lx-h1 {
		margin: 0 auto 22px; max-width: 1080px;
		font-family: 'Space Grotesk', sans-serif;
		font-size: clamp(42px, 5.4vw, 78px);
		font-weight: 700; line-height: 1.04; letter-spacing: -0.04em;
		color: #FFFFFF;
	}

	.lx-hero-sub {
		margin: 0 auto 34px; max-width: 680px;
		font-size: 16.5px; line-height: 1.65; color: #A8B7CC;
	}

	/* Interactive Command Stage */
	.lx-stage-perspective { max-width: 1180px; margin: 0 auto; padding: 0 clamp(16px, 3vw, 40px); text-align: left; }
	.lx-stage-frame {
		position: relative; border-radius: 22px; overflow: hidden;
		background: linear-gradient(180deg, rgba(15, 23, 42, 0.88) 0%, rgba(7, 11, 24, 0.96) 100%);
		border: 1px solid rgba(255, 255, 255, 0.14);
		box-shadow: 0 40px 100px -24px rgba(0, 0, 0, 0.85), 0 0 80px -30px rgba(37, 99, 235, 0.55);
		transition: transform .25s ease-out;
	}
	.lx-stage-glow { position: absolute; inset: 0 0 auto; height: 1px; background: linear-gradient(90deg, transparent, #22D3EE, #A855F7, transparent); }
	.lx-win-bar {
		display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap;
		padding: 13px 18px; border-bottom: 1px solid rgba(255,255,255,0.08);
		background: rgba(255,255,255,0.025);
	}
	.lx-win-dots { display: flex; gap: 7px; }
	.lx-win-dots span { width: 10px; height: 10px; border-radius: 99px; background: rgba(255,255,255,0.16); }
	.lx-win-tabs { display: flex; gap: 4px; background: rgba(0,0,0,0.3); padding: 3px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.08); }
	.lx-win-tabs button { padding: 5px 14px; border-radius: 999px; font-size: 11.5px; font-weight: 600; color: #94A3B8; transition: all .16s; }
	.lx-win-tabs button.on { background: rgba(255,255,255,0.12); color: #FFFFFF; }
	.lx-win-status { display: inline-flex; align-items: center; gap: 7px; font-size: 11px; font-weight: 600; color: #94A3B8; }
	.lx-win-body { padding: 22px; min-height: 290px; }

	.lx-dash-grid { display: grid; grid-template-columns: 1fr 1.65fr; gap: 16px; }
	.lx-dash-kpis { grid-column: 1 / -1; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
	.lx-dk {
		padding: 16px 18px; border-radius: 14px;
		background: rgba(255,255,255,0.035); border: 1px solid rgba(255,255,255,0.08);
	}
	.lx-dk-lbl { display: block; font-size: 10px; font-weight: 700; letter-spacing: .08em; color: #94A3B8; margin-bottom: 6px; }
	.lx-dk strong { display: block; font-size: 24px; color: #FFFFFF; margin-bottom: 8px; }

	.lx-dash-chart {
		grid-column: 2; padding: 18px; border-radius: 16px;
		background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08);
	}
	.lx-dc-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; margin-bottom: 10px; }
	.lx-dc-head strong { display: block; font-size: 13.5px; color: #FFFFFF; }
	.lx-dc-head small { display: block; font-size: 11px; color: #94A3B8; }
	.lx-chart-svg { width: 100%; height: 158px; display: block; }
	.lx-line-in { stroke-dasharray: 720; stroke-dashoffset: 720; animation: lxDraw 1.6s cubic-bezier(.22,1,.36,1) .2s forwards; }
	@keyframes lxDraw { to { stroke-dashoffset: 0; } }
	.lx-area-in { opacity: 0; animation: lxFade .9s ease .7s forwards; }
	@keyframes lxFade { to { opacity: 1; } }
	.lx-beacon { transform-origin: 630px 22px; animation: lxBeacon 2.2s infinite; }
	@keyframes lxBeacon { 0%, 100% { transform: scale(.85); opacity: .75; } 50% { transform: scale(1.6); opacity: .1; } }
	.lx-axis { display: flex; justify-content: space-between; font-size: 10px; color: #94A3B8; margin-top: 6px; }

	.lx-dash-feed { grid-column: 1; grid-row: 2; display: flex; flex-direction: column; gap: 10px; }
	.lx-df-item {
		display: flex; align-items: center; gap: 11px; padding: 14px; border-radius: 14px;
		background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07);
	}
	.lx-df-item div { flex: 1; min-width: 0; }
	.lx-df-item strong { display: block; font-size: 12px; color: #F1F5F9; line-height: 1.3; }
	.lx-df-item small { display: block; font-size: 10.5px; color: #94A3B8; margin-top: 2px; }
	.lx-av { width: 32px; height: 32px; border-radius: 99px; display: grid; place-items: center; font-size: 10.5px; font-weight: 800; color: #FFFFFF; flex-shrink: 0; }
	.lx-av.cyan { background: linear-gradient(135deg, #06B6D4, #0284C7); }
	.lx-av.violet { background: linear-gradient(135deg, #8B5CF6, #6D28D9); }
	.lx-av.blue { background: linear-gradient(135deg, #3B82F6, #1D4ED8); }

	.lx-preview-vault { display: flex; flex-direction: column; gap: 18px; }
	.lx-pv-lock { display: flex; align-items: center; gap: 14px; padding: 18px; border-radius: 14px; background: rgba(124,58,237,0.1); border: 1px solid rgba(168,85,247,0.28); }
	.lx-pv-icon { width: 42px; height: 42px; border-radius: 12px; background: rgba(168,85,247,0.2); color: #D8B4FE; display: grid; place-items: center; flex-shrink: 0; }
	.lx-pv-icon svg { width: 22px; height: 22px; }
	.lx-pv-lock strong { display: block; color: #FFFFFF; font-size: 14.5px; }
	.lx-pv-lock small { color: #CBD5E1; font-size: 12px; }
	.lx-pv-keys { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
	.lx-key { display: inline-flex; align-items: center; justify-content: center; gap: 6px; padding: 10px; border-radius: 10px; background: rgba(16,185,129,0.1); border: 1px solid rgba(16,185,129,0.25); color: #6EE7B7; font-size: 11.5px; font-weight: 700; }
	.lx-pv-bars { display: flex; flex-direction: column; gap: 10px; }
	.lx-pv-bars > div { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 12px 16px; border-radius: 11px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07); font-size: 12.5px; color: #CBD5E1; }
	.lx-redact-wrap { display: inline-flex; align-items: center; gap: 10px; }
	.lx-redact-bar { width: 108px; height: 10px; border-radius: 99px; background: linear-gradient(90deg, rgba(148,163,184,0.28), rgba(168,85,247,0.34), rgba(148,163,184,0.24)); filter: blur(1px); }
	.lx-redact-bar.w2 { width: 92px; }
	.lx-redact-bar.w3 { width: 116px; }
	.lx-redact-wrap small { font-size: 10.5px; font-weight: 700; color: #D8B4FE; letter-spacing: .06em; }
	.lx-act-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }

	.lx-mini-mx { overflow-x: auto; }
	.lx-mini-mx table, .lx-vs-table table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
	.lx-mini-mx th, .lx-vs-table th { text-align: left; padding: 11px 14px; font-size: 11px; text-transform: uppercase; letter-spacing: .06em; color: #94A3B8; border-bottom: 1px solid rgba(255,255,255,0.08); }
	.lx-mini-mx td, .lx-vs-table td { padding: 13px 14px; border-bottom: 1px solid rgba(255,255,255,0.05); color: #CBD5E1; }
	.lx-mini-mx tr.win, .lx-vs-table tr.win { background: rgba(16,185,129,0.08); }

	/* 2. Infinite Marquee removed — replaced by crisp .lx-logos-sec above */

	/* 2b. ROI Impact & Ecosystem Strip */
	.lx-roi-sec { padding: 56px 0 18px; }
	.lx-roi-grid { max-width: 1180px; margin: 0 auto 24px; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
	.lx-roi-card {
		padding: 22px 20px; border-radius: 18px; text-align: center;
		background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.09);
		transition: transform .2s ease, border-color .2s ease;
	}
	.lx-roi-card:hover { transform: translateY(-3px); border-color: rgba(56,189,248,0.34); }
	.lx-roi-card strong { display: block; font-size: clamp(24px, 2.2vw, 30px); font-weight: 700; color: #FFFFFF; margin-bottom: 4px; letter-spacing: -0.02em; }
	.lx-roi-card.emerald strong { color: #6EE7B7; }
	.lx-roi-card.cyan strong { color: #67E8F9; }
	.lx-roi-card.violet strong { color: #D8B4FE; }
	.lx-roi-card.blue strong { color: #93C5FD; }
	.lx-roi-lbl { display: block; font-size: 13px; font-weight: 700; color: #F1F5F9; margin-bottom: 3px; }
	.lx-roi-card small { display: block; font-size: 11.5px; color: #94A3B8; }

	.lx-eco-bar {
		max-width: 1180px; margin: 0 auto; padding: 14px 20px; border-radius: 16px;
		display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;
		background: rgba(255,255,255,0.025); border: 1px solid rgba(255,255,255,0.08);
	}
	.lx-eco-kicker { font-size: 10.5px; font-weight: 700; letter-spacing: .12em; color: #94A3B8; white-space: nowrap; }
	.lx-eco-list { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
	.lx-eco-chip {
		padding: 7px 14px; border-radius: 999px;
		background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.1);
		display: inline-flex; align-items: center; gap: 8px;
	}
	.lx-eco-chip strong { font-size: 12px; color: #F1F5F9; }
	.lx-eco-chip small { font-size: 10.5px; color: #94A3B8; }

	/* 4b. Before vs After */
	.lx-cmp-grid { max-width: 1120px; margin: 0 auto; display: grid; grid-template-columns: 1fr 1fr; gap: 22px; }
	.lx-cmp-card { padding: 30px; border-radius: 22px; border: 1px solid rgba(255,255,255,0.1); background: rgba(11,17,32,0.82); }
	.lx-cmp-card.after { border-color: rgba(52,211,153,0.42); background: linear-gradient(160deg, rgba(16,185,129,0.08) 0%, rgba(11,17,32,0.92) 55%); box-shadow: 0 24px 60px -24px rgba(16,185,129,0.3); }
	.lx-cmp-head { margin-bottom: 20px; }
	.lx-cmp-head h3 { margin: 0; font-family: 'Space Grotesk', sans-serif; font-size: 22px; color: #FFFFFF; letter-spacing: -0.02em; }
	.lx-cmp-card ul { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 13px; }
	.lx-cmp-card li { display: flex; align-items: flex-start; gap: 11px; font-size: 13.5px; line-height: 1.5; color: #CBD5E1; }
	.lx-cmp-ic { width: 22px; height: 22px; border-radius: 99px; display: grid; place-items: center; flex-shrink: 0; margin-top: 1px; }
	.lx-cmp-ic svg { width: 12px; height: 12px; }
	.lx-cmp-ic.bad { background: rgba(244,63,94,0.16); color: #FB7185; border: 1px solid rgba(244,63,94,0.28); }
	.lx-cmp-ic.good { background: rgba(16,185,129,0.16); color: #34D399; border: 1px solid rgba(16,185,129,0.3); }

	/* 7b. Case Study Quote */
	.lx-quote-card {
		max-width: 1120px; margin: 0 auto; padding: 34px 38px; border-radius: 24px;
		background: linear-gradient(135deg, rgba(6,182,212,0.1), rgba(15,23,42,0.92) 52%, rgba(124,58,237,0.14));
		border: 1px solid rgba(255,255,255,0.12);
	}
	.lx-qc-mark { font-family: 'Space Grotesk', sans-serif; font-size: 48px; line-height: 0.7; color: #67E8F9; margin-bottom: 10px; }
	.lx-quote-card blockquote { margin: 0 0 22px; font-family: 'Space Grotesk', sans-serif; font-size: clamp(18px, 2vw, 23px); line-height: 1.45; color: #F8FAFC; font-weight: 500; }
	.lx-qc-foot { display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; padding-top: 18px; border-top: 1px solid rgba(255,255,255,0.09); }
	.lx-qc-stat { text-align: right; }
	.lx-qc-stat strong { display: block; font-size: 24px; color: #6EE7B7; }
	.lx-qc-stat small { display: block; font-size: 11.5px; color: #94A3B8; }

	/* Shared Sections */
	.lx-sec { position: relative; padding: 86px 0; }
	.lx-sec-head { text-align: center; max-width: 780px; margin: 0 auto 50px; }
	.lx-h2 {
		margin: 0 0 14px; font-family: 'Space Grotesk', sans-serif;
		font-size: clamp(30px, 3.6vw, 48px); font-weight: 700; line-height: 1.1; letter-spacing: -0.035em; color: #FFFFFF;
	}
	.lx-h2.left { text-align: left; }
	.lx-sec-p { margin: 0 auto; max-width: 600px; font-size: 15px; line-height: 1.65; color: #94A3B8; }
	.lx-sec-p.left { margin: 0; text-align: left; }

	/* Cursor Spotlight Glass Card */
	.lx-spot-card {
		position: relative; overflow: hidden;
		background: linear-gradient(180deg, rgba(15, 23, 42, 0.72) 0%, rgba(9, 13, 28, 0.85) 100%);
		border: 1px solid rgba(255, 255, 255, 0.09);
		border-radius: 22px; padding: 28px;
		transition: border-color .22s ease, transform .22s ease;
	}
	.lx-spot-card::before {
		content: ''; position: absolute; inset: 0; pointer-events: none; opacity: 0; transition: opacity .25s ease;
		background: radial-gradient(420px circle at var(--mx, 50%) var(--my, 50%), rgba(34, 211, 238, 0.14), transparent 46%);
	}
	.lx-spot-card:hover { border-color: rgba(56, 189, 248, 0.34); transform: translateY(-4px); }
	.lx-spot-card:hover::before { opacity: 1; }
	.lx-spot-card > * { position: relative; z-index: 1; }

	/* 4. Neon Workflow Rail */
	.lx-rail-wrap { position: relative; max-width: 1200px; margin: 0 auto; }
	.lx-rail-line {
		position: relative; height: 2px; margin: 0 24px 28px;
		background: rgba(255,255,255,0.08); border-radius: 99px; overflow: hidden;
	}
	.lx-rail-beam {
		position: absolute; top: 0; left: -30%; width: 32%; height: 100%;
		background: linear-gradient(90deg, transparent, #22D3EE, #A855F7, transparent);
		animation: lxBeam 3.6s ease-in-out infinite;
	}
	@keyframes lxBeam { to { left: 110%; } }
	.lx-steps-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 18px; }
	.lx-step { padding: 24px 22px; }
	.lx-step-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px; }
	.lx-step-num { font-size: 28px; font-weight: 700; color: #94A3B8; }
	.lx-step h3 { margin: 0 0 8px; font-family: 'Space Grotesk', sans-serif; font-size: 18px; color: #FFFFFF; }
	.lx-step p { margin: 0; font-size: 13px; line-height: 1.6; color: #94A3B8; }

	/* 5. Asymmetric Bento */
	.lx-bento { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; max-width: 1180px; margin: 0 auto; }
	.lx-b-span2 { grid-column: span 2; display: grid; grid-template-columns: 1.05fr 1fr; gap: 26px; align-items: center; }
	.lx-bento h3 { margin: 0 0 10px; font-family: 'Space Grotesk', sans-serif; font-size: 22px; color: #FFFFFF; letter-spacing: -0.02em; }
	.lx-bento p { margin: 0; font-size: 13.5px; line-height: 1.6; color: #94A3B8; }
	.lx-b-visual { display: flex; flex-direction: column; gap: 14px; padding: 18px; border-radius: 16px; background: rgba(0,0,0,0.28); border: 1px solid rgba(255,255,255,0.06); }
	.lx-sr-top { display: flex; justify-content: space-between; font-size: 12px; color: #E2E8F0; margin-bottom: 6px; }
	.lx-sr-top code { color: #67E8F9; }
	.lx-bar { height: 7px; border-radius: 99px; background: rgba(255,255,255,0.08); overflow: hidden; }
	.lx-bar i { display: block; height: 100%; border-radius: 99px; background: linear-gradient(90deg, #06B6D4, #3B82F6, #34D399); }
	.lx-b-stat { margin-top: 26px; padding-top: 18px; border-top: 1px solid rgba(255,255,255,0.08); }
	.lx-b-stat span { display: block; font-size: 38px; font-weight: 700; color: #67E8F9; }
	.lx-b-stat small { font-family: 'DM Sans', sans-serif; font-size: 12px; color: #94A3B8; }
	.lx-rule-pills { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 24px; }
	.lx-rule-pills span { padding: 6px 12px; border-radius: 999px; font-size: 11px; font-weight: 700; color: #93C5FD; background: rgba(37,99,235,0.12); border: 1px solid rgba(59,130,246,0.25); }

	.lx-erp-mini {
		padding: 18px 20px; border-radius: 16px;
		background: rgba(0, 0, 0, 0.3); border: 1px solid rgba(255, 255, 255, 0.08);
		display: flex; flex-direction: column; gap: 12px;
	}
	.lx-em-top { display: flex; justify-content: space-between; align-items: center; font-size: 16px; font-weight: 700; color: #FFFFFF; }
	.lx-em-vendor strong { display: block; font-size: 13px; color: #F1F5F9; }
	.lx-em-vendor small { display: block; font-size: 11px; color: #94A3B8; margin-top: 2px; }
	.lx-em-pills { display: flex; flex-wrap: wrap; gap: 7px; }
	.lx-em-pills span { padding: 4px 10px; border-radius: 999px; font-size: 10.5px; font-weight: 700; color: #67E8F9; background: rgba(6,182,212,0.1); border: 1px solid rgba(34,211,238,0.22); }

	/* 5b. Full-Width Hub-and-Spoke Architecture Diagram */
	.lx-hub-sec { overflow: hidden; }
	.o-hub { width: 560px; height: 320px; left: 50%; top: 50%; background: rgba(99, 102, 241, 0.16); animation: lxOrbCenterXY 13s ease-in-out infinite alternate; }
	.lx-full-hub {
		position: relative; max-width: 1000px; margin: 16px auto 0;
		display: grid; grid-template-columns: 250px 230px 250px;
		justify-content: space-between; align-items: center; min-height: 260px;
	}
	.lx-fh-svg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 0; }
	.lx-fh-col { position: relative; z-index: 2; display: flex; flex-direction: column; justify-content: space-between; height: 204px; }
	.lx-fh-node {
		height: 56px; padding: 0 22px; border-radius: 999px;
		background: linear-gradient(180deg, rgba(15, 23, 42, 0.9), rgba(9, 13, 28, 0.96));
		border: 1px solid rgba(255, 255, 255, 0.12);
		display: flex; align-items: center; gap: 12px;
		font-size: 13.5px; font-weight: 700; color: #F1F5F9;
		box-shadow: 0 14px 36px -12px rgba(0, 0, 0, 0.65);
		transition: transform .18s ease, border-color .18s ease;
	}
	.lx-fh-node:hover { transform: translateY(-2px); border-color: rgba(56, 189, 248, 0.45); }
	.lx-nd { width: 12px; height: 12px; border-radius: 999px; flex-shrink: 0; }
	.lx-nd.cyan { background: #22D3EE; box-shadow: 0 0 12px rgba(34,211,238,0.8); }
	.lx-nd.violet { background: #A855F7; box-shadow: 0 0 12px rgba(168,85,247,0.8); }
	.lx-nd.emerald { background: #34D399; box-shadow: 0 0 12px rgba(52,211,153,0.8); }
	.lx-nd.blue { background: #60A5FA; box-shadow: 0 0 12px rgba(96,165,250,0.8); }
	.lx-fh-center {
		position: relative; z-index: 2;
		padding: 28px 22px; border-radius: 24px; text-align: center;
		background: linear-gradient(160deg, rgba(37, 99, 235, 0.22), rgba(13, 19, 36, 0.96) 65%);
		border: 1.5px solid rgba(59, 130, 246, 0.62);
		box-shadow: 0 0 60px -12px rgba(59, 130, 246, 0.48), 0 24px 60px -18px rgba(0, 0, 0, 0.8);
	}
	.lx-fh-big { font-family: 'Space Grotesk', sans-serif; font-size: 24px; font-weight: 700; color: #FFFFFF; letter-spacing: -0.02em; }
	.lx-fh-sub { font-size: 12px; color: #94A3B8; margin: 5px 0 16px; }

	.lx-flow { animation: lxHub 2s linear infinite; }
	.lx-flow.d1 { animation-delay: .5s; }
	.lx-flow.d2 { animation-delay: 1s; }
	.lx-flow.d3 { animation-delay: 1.5s; }
	@keyframes lxHub { to { stroke-dashoffset: -48; } }

	/* 6. Interactive Sealed Vault Demo */
	.lx-vault-sec { overflow: hidden; }
	.lx-vault-shell {
		max-width: 1060px; margin: 0 auto;
		border-radius: 26px; padding: 38px;
		background: linear-gradient(180deg, rgba(13,19,36,0.9), rgba(6,10,22,0.95));
		border: 1px solid rgba(255,255,255,0.12);
		box-shadow: 0 30px 90px -24px rgba(0,0,0,0.8);
	}
	.lx-vault-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 20px; flex-wrap: wrap; margin-bottom: 26px; }
	.lx-unlock-btn {
		display: inline-flex; align-items: center; gap: 10px;
		height: 48px; padding: 0 22px; border-radius: 999px;
		background: linear-gradient(115deg, #06B6D4, #2563EB, #7C3AED);
		color: #FFFFFF; font-size: 13.5px; font-weight: 700;
		box-shadow: 0 0 28px -4px rgba(56,189,248,0.55);
		transition: transform .18s, box-shadow .18s;
	}
	.lx-unlock-btn.unlocked { background: linear-gradient(115deg, #059669, #10B981); box-shadow: 0 0 28px -4px rgba(16,185,129,0.55); }
	.lx-unlock-btn:hover { transform: translateY(-2px); }
	.lx-ub-ic { width: 18px; height: 18px; display: block; }
	.lx-ub-ic svg { width: 100%; height: 100%; }

	.lx-vault-stage { border-radius: 16px; border: 1px solid rgba(255,255,255,0.08); background: rgba(0,0,0,0.28); overflow: hidden; transition: border-color .25s; }
	.lx-vault-stage.open { border-color: rgba(16,185,129,0.4); }
	.lx-vs-bar { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; padding: 14px 18px; border-bottom: 1px solid rgba(255,255,255,0.07); font-size: 12px; color: #94A3B8; }
	.lx-vs-table { overflow-x: auto; }
	.blurred { filter: blur(6px); user-select: none; transition: filter .35s ease; }
	.lx-vs-foot { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; padding: 14px 18px; border-top: 1px solid rgba(16,185,129,0.2); background: rgba(16,185,129,0.06); font-size: 13px; color: #A7F3D0; }

	/* 7. Role Workspaces */
	.lx-role-switch {
		display: inline-flex; gap: 4px; padding: 4px; margin-top: 24px; border-radius: 999px;
		background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
	}
	.lx-role-switch button { padding: 9px 22px; border-radius: 999px; font-size: 13px; font-weight: 600; color: #94A3B8; transition: all .18s; }
	.lx-role-switch button.on { background: linear-gradient(115deg, #2563EB, #7C3AED); color: #FFFFFF; box-shadow: 0 4px 16px rgba(99,102,241,0.4); }
	.lx-role-panel { max-width: 1080px; margin: 0 auto; display: grid; grid-template-columns: 1.4fr 0.8fr; gap: 36px; align-items: center; padding: 40px; }
	.lx-rp-left h3 { margin: 0 0 12px; font-family: 'Space Grotesk', sans-serif; font-size: clamp(24px, 2.5vw, 32px); color: #FFFFFF; letter-spacing: -0.02em; }
	.lx-rp-left p { margin: 0 0 20px; font-size: 14.5px; color: #94A3B8; line-height: 1.65; max-width: 580px; }
	.lx-rp-left ul { list-style: none; padding: 0; margin: 0 0 26px; display: flex; flex-direction: column; gap: 10px; }
	.lx-rp-left li { display: flex; align-items: center; gap: 9px; font-size: 13.5px; font-weight: 600; color: #E2E8F0; }
	.lx-rp-right { display: grid; place-items: center; }
	.lx-rp-metric {
		width: 100%; max-width: 280px; padding: 34px 28px; border-radius: 20px; text-align: center;
		background: linear-gradient(160deg, rgba(34,211,238,0.12), rgba(124,58,237,0.16));
		border: 1px solid rgba(255,255,255,0.14);
	}
	.lx-rpm-val { font-size: 48px; font-weight: 700; color: #FFFFFF; margin: 18px 0 6px; letter-spacing: -0.03em; }
	.lx-rpm-lbl { font-size: 12.5px; color: #CBD5E1; font-weight: 600; }

	/* 8. Pricing */
	.lx-price-grid { max-width: 1120px; margin: 0 auto; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 22px; }
	.lx-p-card { display: flex; flex-direction: column; }
	.lx-p-card.featured { border-color: rgba(52,211,153,0.45); background: linear-gradient(180deg, rgba(16,185,129,0.09) 0%, rgba(11,17,32,0.92) 50%); box-shadow: 0 0 50px -18px rgba(16,185,129,0.35); }
	.lx-ph { display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px; }
	.lx-ph strong { font-family: 'Space Grotesk', sans-serif; font-size: 20px; color: #FFFFFF; }
	.lx-pa { font-size: 32px; font-weight: 700; color: #FFFFFF; margin-bottom: 8px; }
	.lx-pa small { font-family: 'DM Sans', sans-serif; font-size: 13px; color: #94A3B8; margin-left: 4px; }
	.lx-pd { margin: 0 0 22px; font-size: 13px; color: #94A3B8; line-height: 1.55; }
	.lx-p-card ul { list-style: none; padding: 18px 0 0; margin: 0 0 26px; border-top: 1px solid rgba(255,255,255,0.08); display: flex; flex-direction: column; gap: 11px; flex: 1; }
	.lx-p-card li { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #CBD5E1; }

	/* 9. FAQ — smooth CSS grid accordion */
	.lx-faq-list { max-width: 820px; margin: 0 auto; display: flex; flex-direction: column; gap: 12px; }
	.lx-faq { border-radius: 16px; border: 1px solid rgba(255,255,255,0.09); background: rgba(255,255,255,0.025); transition: border-color .18s; }
	.lx-faq.open { border-color: rgba(56,189,248,0.4); background: rgba(255,255,255,0.04); }
	.lx-faq-btn { width: 100%; padding: 18px 22px; display: flex; justify-content: space-between; align-items: center; gap: 14px; font-size: 15px; font-weight: 600; color: #FFFFFF; text-align: left; }
	.lx-faq-ic { width: 28px; height: 28px; border-radius: 99px; background: rgba(255,255,255,0.06); color: #94A3B8; display: grid; place-items: center; flex-shrink: 0; transition: transform .22s ease, color .2s; }
	.lx-faq-ic svg { width: 13px; height: 13px; }
	.lx-faq.open .lx-faq-ic { transform: rotate(45deg); color: #67E8F9; }
	.lx-faq-panel { display: grid; grid-template-rows: 0fr; transition: grid-template-rows .26s cubic-bezier(.22,1,.36,1); }
	.lx-faq.open .lx-faq-panel { grid-template-rows: 1fr; }
	.lx-faq-inner { overflow: hidden; }
	.lx-faq-ans { padding: 0 22px 20px; font-size: 13.5px; color: #A8B7CC; line-height: 1.65; }

	/* 10. Final CTA & Footer */
	.lx-final-sec { padding-top: 24px; }
	.lx-final {
		max-width: 1120px; margin: 0 auto;
		position: relative; overflow: hidden; border-radius: 28px; padding: 72px 32px; text-align: center;
		border: 1px solid rgba(255,255,255,0.14);
		background: linear-gradient(135deg, rgba(6,182,212,0.16) 0%, rgba(15,23,42,0.92) 48%, rgba(124,58,237,0.22) 100%);
	}
	.lx-f-orb { position: absolute; width: 320px; height: 320px; border-radius: 99px; filter: blur(80px); pointer-events: none; }
	.lx-f-orb.a { left: -80px; top: -80px; background: rgba(34,211,238,0.25); }
	.lx-f-orb.b { right: -80px; bottom: -80px; background: rgba(168,85,247,0.3); }
	.lx-final h2 { position: relative; z-index: 2; margin: 0 auto 14px; max-width: 720px; font-family: 'Space Grotesk', sans-serif; font-size: clamp(28px, 3.8vw, 50px); font-weight: 700; letter-spacing: -0.03em; color: #FFFFFF; line-height: 1.08; }
	.lx-final p { position: relative; z-index: 2; margin: 0 auto 28px; max-width: 560px; font-size: 15px; color: #CBD5E1; }
	.lx-final-btns { position: relative; z-index: 2; display: inline-flex; gap: 12px; flex-wrap: wrap; justify-content: center; }

	.lx-footer { border-top: 1px solid rgba(255,255,255,0.08); padding: 56px 0 32px; background: #02050E; }
	.lx-ft-grid { display: grid; grid-template-columns: 1.6fr 1fr 1fr 1fr; gap: 36px; margin-bottom: 36px; }
	.lx-ft-p { margin: 14px 0 0; max-width: 320px; font-size: 13px; color: #94A3B8; line-height: 1.6; }
	.lx-footer h4 { margin: 0 0 14px; font-size: 13px; font-weight: 700; color: #FFFFFF; }
	.lx-ft-grid button, .lx-ft-grid > div > span { display: block; margin-bottom: 10px; padding: 0; font-size: 13px; color: #94A3B8; text-align: left; transition: color .15s; }
	.lx-ft-grid button:hover { color: #FFFFFF; }
	.lx-ft-bot { padding-top: 22px; border-top: 1px solid rgba(255,255,255,0.06); display: flex; justify-content: center; gap: 12px; flex-wrap: wrap; font-size: 12px; color: #94A3B8; text-align: center; }

	/* Dark Glass Modals */
	.lx-m-back { position: fixed; inset: 0; z-index: 95; background: rgba(2, 5, 14, 0.72); backdrop-filter: blur(10px); display: grid; place-items: center; padding: 20px; }
	.lx-m-box {
		width: 100%; max-width: 470px; padding: 26px; border-radius: 22px;
		background: #0B1120; border: 1px solid rgba(255,255,255,0.14);
		box-shadow: 0 32px 90px -16px rgba(0,0,0,0.85);
		animation: lxPop .2s cubic-bezier(.22,1,.36,1);
	}
	@keyframes lxPop { from { opacity: 0; transform: translateY(12px) scale(.96); } to { opacity: 1; transform: translateY(0) scale(1); } }
	.lx-m-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 20px; }
	.lx-m-head h3 { margin: 0 0 4px; font-family: 'Space Grotesk', sans-serif; font-size: 20px; color: #FFFFFF; }
	.lx-m-head p { margin: 0; font-size: 12.5px; color: #94A3B8; }
	.lx-m-close { width: 32px; height: 32px; border-radius: 9px; border: 1px solid rgba(255,255,255,0.12); color: #CBD5E1; display: grid; place-items: center; flex-shrink: 0; }
	.lx-m-close:hover { background: rgba(255,255,255,0.08); color: #FFFFFF; }
	.lx-m-close svg { width: 14px; height: 14px; }
	.lx-m-form { display: flex; flex-direction: column; gap: 14px; }
	.lx-m-2c { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
	.lx-m-form label { display: flex; flex-direction: column; gap: 6px; }
	.lx-m-form label span { font-size: 12px; font-weight: 600; color: #CBD5E1; }
	.lx-m-form input, .lx-m-form select {
		height: 42px; padding: 0 13px; border-radius: 10px;
		background: #060A16; border: 1px solid rgba(255,255,255,0.14);
		color: #FFFFFF; font-size: 13px; outline: none;
	}
	.lx-m-form input:focus, .lx-m-form select:focus { border-color: #22D3EE; box-shadow: 0 0 0 3px rgba(34,211,238,0.16); }
	.lx-m-alt { font-size: 12px; font-weight: 600; color: #67E8F9; padding-top: 2px; }

	/* Scroll Reveals */
	:global(.lx-rv) {
		opacity: 0; transform: translateY(24px) scale(0.985);
		transition: opacity .65s cubic-bezier(.22,1,.36,1) var(--rv-d, 0ms), transform .65s cubic-bezier(.22,1,.36,1) var(--rv-d, 0ms);
	}
	:global(.lx-rv.in) { opacity: 1; transform: translateY(0) scale(1); }

	/* ============================================================================
	   Crisp Flagship Light Mode ([data-theme="light"]) — High Contrast 4.5:1+
	   ============================================================================ */
	.lx-root { transition: background-color .35s ease, color .3s ease; }
	.lx-root[data-theme='light'] {
		--bg: #F8FAFF;
		--surface: rgba(255, 255, 255, 0.9);
		--border: rgba(15, 23, 42, 0.09);
		--text: #0F172A;
		--muted: #475569;
		background: #F8FAFF;
		color: #0F172A;
	}
	.lx-root[data-theme='light'] .lx-noise { opacity: 0.015; background-image: radial-gradient(rgba(15,23,42,0.5) 0.7px, transparent 0.7px); }
	.lx-root[data-theme='light'] .lx-nav-outer { background: transparent; border-bottom-color: transparent; }
	.lx-root[data-theme='light'] .lx-nav-capsule { background: rgba(255, 255, 255, 0.88); border-color: rgba(15, 23, 42, 0.08); box-shadow: 0 12px 32px -14px rgba(15, 23, 42, 0.14); }
	.lx-root[data-theme='light'] .lx-nav-outer.scrolled .lx-nav-capsule { background: rgba(255, 255, 255, 0.96); border-color: #DCE5F2; }
	.lx-root[data-theme='light'] .lx-brand-copy strong,
	.lx-root[data-theme='light'] .lx-h1,
	.lx-root[data-theme='light'] .lx-h2,
	.lx-root[data-theme='light'] .lx-step h3,
	.lx-root[data-theme='light'] .lx-bento h3,
	.lx-root[data-theme='light'] .lx-rp-left h3,
	.lx-root[data-theme='light'] .lx-ph strong,
	.lx-root[data-theme='light'] .lx-pa,
	.lx-root[data-theme='light'] .lx-faq-btn,
	.lx-root[data-theme='light'] .lx-final h2,
	.lx-root[data-theme='light'] .lx-footer h4,
	.lx-root[data-theme='light'] .lx-dk strong,
	.lx-root[data-theme='light'] .lx-dc-head strong,
	.lx-root[data-theme='light'] .lx-df-item strong,
	.lx-root[data-theme='light'] .lx-pv-lock strong,
	.lx-root[data-theme='light'] .lx-fh-big,
	.lx-root[data-theme='light'] .lx-fh-node,
	.lx-root[data-theme='light'] .lx-rpm-val,
	.lx-root[data-theme='light'] .lx-em-top,
	.lx-root[data-theme='light'] .lx-em-vendor strong,
	.lx-root[data-theme='light'] .lx-cmp-head h3,
	.lx-root[data-theme='light'] .lx-quote-card blockquote,
	.lx-root[data-theme='light'] .lx-eco-chip strong,
	.lx-root[data-theme='light'] .lx-roi-lbl,
	.lx-root[data-theme='light'] .lx-m-head h3 { color: #0F172A; }

	.lx-root[data-theme='light'] .lx-brand-copy small { color: #2563EB; }
	.lx-root[data-theme='light'] .lx-nav-pill button { color: #475569; }
	.lx-root[data-theme='light'] .lx-nav-pill button:hover { color: #1D4ED8; background: #EFF6FF; }
	.lx-root[data-theme='light'] .lx-nav-pill button.on { color: #1D4ED8; background: #EFF6FF; box-shadow: inset 0 0 0 1px #BFDBFE; }
	.lx-root[data-theme='light'] .lx-btn-link { color: #334155; }
	.lx-root[data-theme='light'] .lx-btn-link:hover { color: #0F172A; }
	.lx-root[data-theme='light'] .lx-btn-outline { background: #FFFFFF; border-color: #CBD5E1; color: #0F172A; }
	.lx-root[data-theme='light'] .lx-btn-outline:hover { background: #F1F5F9; border-color: #93C5FD; color: #1D4ED8; }
	.lx-root[data-theme='light'] .lx-theme-btn { background: #FFFFFF; border-color: #CBD5E1; color: #4F46E5; }
	.lx-root[data-theme='light'] .lx-burger { color: #0F172A; border-color: #CBD5E1; }
	.lx-root[data-theme='light'] .lx-mobile-drawer { background: #FFFFFF; border-top-color: #E2E8F0; }
	.lx-root[data-theme='light'] .lx-mobile-drawer button { color: #0F172A; }

	.lx-root[data-theme='light'] .lx-aurora-text {
		background: linear-gradient(100deg, #0284C7 0%, #2563EB 45%, #7C3AED 88%);
		background-size: 220% 220%;
		-webkit-background-clip: text; background-clip: text; color: transparent;
	}
	.lx-root[data-theme='light'] .lx-grid-bg {
		background-image: linear-gradient(rgba(37,99,235,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(37,99,235,0.06) 1px, transparent 1px);
	}
	.lx-root[data-theme='light'] .lx-spotlight-cone {
		background: radial-gradient(ellipse 52% 60% at 50% 20%, rgba(56,189,248,0.22) 0%, rgba(99,102,241,0.14) 44%, transparent 76%);
	}
	.lx-root[data-theme='light'] .o-cyan { background: rgba(56, 189, 248, 0.22); }
	.lx-root[data-theme='light'] .o-violet { background: rgba(139, 92, 246, 0.18); }
	.lx-root[data-theme='light'] .o-blue { background: rgba(59, 130, 246, 0.14); }
	.lx-root[data-theme='light'] .lx-eyebrow { background: rgba(255,255,255,0.88); border-color: #DBEAFE; color: #1E3A8A; box-shadow: 0 8px 24px -10px rgba(37,99,235,0.18); }
	.lx-root[data-theme='light'] .lx-eb-sep { background: #CBD5E1; }
	.lx-root[data-theme='light'] .lx-eb-muted,
	.lx-root[data-theme='light'] .lx-hero-sub,
	.lx-root[data-theme='light'] .lx-sec-p,
	.lx-root[data-theme='light'] .lx-step p,
	.lx-root[data-theme='light'] .lx-bento p,
	.lx-root[data-theme='light'] .lx-rp-left p,
	.lx-root[data-theme='light'] .lx-pd,
	.lx-root[data-theme='light'] .lx-faq-ans,
	.lx-root[data-theme='light'] .lx-final p,
	.lx-root[data-theme='light'] .lx-ft-p,
	.lx-root[data-theme='light'] .lx-cmp-card li,
	.lx-root[data-theme='light'] .lx-roi-card small,
	.lx-root[data-theme='light'] .lx-eco-chip small,
	.lx-root[data-theme='light'] .lx-qc-stat small { color: #475569; }
	.lx-root[data-theme='light'] .lx-mq-toggle { background: #FFFFFF; border-color: #CBD5E1; color: #334155; }
	.lx-root[data-theme='light'] .lx-roi-card { background: #FFFFFF; border-color: #E2E8F0; box-shadow: 0 12px 28px -18px rgba(15,23,42,0.12); }
	.lx-root[data-theme='light'] .lx-roi-card.emerald strong { color: #047857; }
	.lx-root[data-theme='light'] .lx-roi-card.cyan strong { color: #0369A1; }
	.lx-root[data-theme='light'] .lx-roi-card.violet strong { color: #6D28D9; }
	.lx-root[data-theme='light'] .lx-roi-card.blue strong { color: #1D4ED8; }
	.lx-root[data-theme='light'] .lx-eco-bar { background: #FFFFFF; border-color: #E2E8F0; }
	.lx-root[data-theme='light'] .lx-eco-chip { background: #F8FAFC; border-color: #E2E8F0; }
	.lx-root[data-theme='light'] .lx-cmp-card { background: #FFFFFF; border-color: #E2E8F0; }
	.lx-root[data-theme='light'] .lx-cmp-card.after { background: linear-gradient(160deg, #ECFDF5 0%, #FFFFFF 55%); border-color: #10B981; }
	.lx-root[data-theme='light'] .lx-badge.rose { background: #FFF1F2; color: #BE123C; border-color: #FECDD3; }
	.lx-root[data-theme='light'] .lx-quote-card { background: linear-gradient(135deg, #EFF6FF, #FFFFFF 52%, #F5F3FF); border-color: #DCE5F2; }
	.lx-root[data-theme='light'] .lx-qc-mark { color: #2563EB; }
	.lx-root[data-theme='light'] .lx-qc-foot { border-top-color: #E2E8F0; }
	.lx-root[data-theme='light'] .lx-qc-stat strong { color: #047857; }

	.lx-root[data-theme='light'] .lx-demo-pill {
		background: #FFFFFF; color: #1E1B4B; border-color: #6366F1;
		box-shadow: 0 12px 28px -12px rgba(79, 70, 229, 0.3);
	}
	.lx-root[data-theme='light'] .lx-demo-pill svg { color: #4F46E5; }
	.lx-root[data-theme='light'] .lx-demo-pill:hover { background: #EEF2FF; border-color: #4F46E5; }
	.lx-root[data-theme='light'] .lx-app-shot {
		background: #FFFFFF; border-color: #DCE5F2;
		box-shadow: 0 -10px 44px -20px rgba(79, 70, 229, 0.2), 0 0 0 6px rgba(255,255,255,0.62);
	}
	.lx-root[data-theme='light'] .lx-as-side { background: #F8FAFC; border-right-color: #E6ECF4; }
	.lx-root[data-theme='light'] .lx-as-brand strong,
	.lx-root[data-theme='light'] .lx-as-kpi strong,
	.lx-root[data-theme='light'] .lx-ac-title strong,
	.lx-root[data-theme='light'] .lx-as-donut-mid strong { color: #0F172A; }
	.lx-root[data-theme='light'] .lx-as-side li button { color: #475569; }
	.lx-root[data-theme='light'] .lx-as-side li button:hover { color: #0F172A; background: #EFF6FF; }
	.lx-root[data-theme='light'] .lx-as-side li button.on { background: #FFFFFF; color: #2563EB; border-color: #DBEAFE; box-shadow: 0 2px 6px rgba(15,23,42,0.04); }
	.lx-root[data-theme='light'] .lx-as-search { background: #F8FAFC; border-color: #E2E8F0; color: #64748B; }
	.lx-root[data-theme='light'] .lx-as-search kbd { background: #FFFFFF; border: 1px solid #E2E8F0; color: #475569; }
	.lx-root[data-theme='light'] .lx-as-pill-sync { background: #ECFDF5; border-color: #A7F3D0; color: #047857; }
	.lx-root[data-theme='light'] .lx-as-bell { border-color: #E2E8F0; color: #475569; }
	.lx-root[data-theme='light'] .lx-as-kpi,
	.lx-root[data-theme='light'] .lx-as-card { background: #FFFFFF; border-color: #E6ECF4; }
	.lx-root[data-theme='light'] .lx-as-kpi small.up { color: #047857; }
	.lx-root[data-theme='light'] .lx-as-kpi small.cy { color: #0369A1; }
	.lx-root[data-theme='light'] .lx-as-kpi small.vi { color: #6D28D9; }
	.lx-root[data-theme='light'] .lx-ac-sel { background: #F8FAFC; border-color: #E2E8F0; color: #334155; }
	.lx-root[data-theme='light'] .lx-ac-tip,
	.lx-root[data-theme='light'] .lx-as-donut-tag { background: #FFFFFF; border-color: #DCE5F2; color: #0F172A; box-shadow: 0 8px 20px rgba(15,23,42,0.08); }
	.lx-root[data-theme='light'] .lx-ac-tip small { color: #047857; }
	.lx-root[data-theme='light'] .lx-logos-sec { background: #FFFFFF; border-color: #E6ECF4; }
	.lx-root[data-theme='light'] .lx-logo-item { color: #334155; }
	.lx-root[data-theme='light'] .lx-logo-item:hover { color: #0F172A; }
	.lx-root[data-theme='light'] .lx-li-mark { background: linear-gradient(135deg, #EFF6FF, #EEF2FF); border-color: #BFDBFE; color: #1D4ED8; }
	.lx-root[data-theme='light'] .lx-stage-frame {
		background: #FFFFFF; border-color: #DCE5F2;
		box-shadow: 0 36px 80px -24px rgba(15, 23, 42, 0.16), 0 0 60px -26px rgba(37, 99, 235, 0.22);
	}
	.lx-root[data-theme='light'] .lx-win-bar { background: #F8FAFC; border-bottom-color: #E6ECF4; }
	.lx-root[data-theme='light'] .lx-win-tabs { background: #EEF2F7; border-color: #E2E8F0; }
	.lx-root[data-theme='light'] .lx-win-tabs button { color: #475569; }
	.lx-root[data-theme='light'] .lx-win-tabs button.on { background: #FFFFFF; color: #0F172A; box-shadow: 0 1px 3px rgba(15,23,42,0.08); }
	.lx-root[data-theme='light'] .lx-dk,
	.lx-root[data-theme='light'] .lx-dash-chart,
	.lx-root[data-theme='light'] .lx-df-item,
	.lx-root[data-theme='light'] .lx-pv-bars > div { background: #F8FAFC; border-color: #E6ECF4; color: #334155; }
	.lx-root[data-theme='light'] .lx-pv-lock { background: #F5F3FF; border-color: #DDD6FE; }
	.lx-root[data-theme='light'] .lx-pv-lock small { color: #475569; }
	.lx-root[data-theme='light'] .lx-mini-mx td, .lx-root[data-theme='light'] .lx-vs-table td { color: #334155; border-bottom-color: #EEF2F6; }
	.lx-root[data-theme='light'] .lx-mini-mx th, .lx-root[data-theme='light'] .lx-vs-table th { border-bottom-color: #E2E8F0; color: #64748B; }
	.lx-root[data-theme='light'] .lx-mini-mx tr.win, .lx-root[data-theme='light'] .lx-vs-table tr.win { background: #F0FDF4; }

	.lx-root[data-theme='light'] .lx-redact-wrap small { color: #6D28D9; }
	.lx-root[data-theme='light'] .lx-rail-line { background: #E2E8F0; }

	.lx-root[data-theme='light'] .lx-spot-card {
		background: #FFFFFF; border-color: #E2E8F0;
		box-shadow: 0 18px 42px -18px rgba(15, 23, 42, 0.1);
	}
	.lx-root[data-theme='light'] .lx-spot-card:hover { border-color: #93C5FD; }
	.lx-root[data-theme='light'] .lx-step-num { color: #64748B; }
	.lx-root[data-theme='light'] .lx-b-visual,
	.lx-root[data-theme='light'] .lx-erp-mini { background: #F8FAFC; border-color: #E6ECF4; }
	.lx-root[data-theme='light'] .lx-sr-top { color: #1E293B; }
	.lx-root[data-theme='light'] .lx-sr-top code { color: #0284C7; }
	.lx-root[data-theme='light'] .lx-bar { background: #E2E8F0; }
	.lx-root[data-theme='light'] .lx-b-stat { border-top-color: #E2E8F0; }
	.lx-root[data-theme='light'] .lx-b-stat span { color: #0284C7; }
	.lx-root[data-theme='light'] .lx-rule-pills span,
	.lx-root[data-theme='light'] .lx-em-pills span { background: #EFF6FF; border-color: #BFDBFE; color: #1D4ED8; }

	.lx-root[data-theme='light'] .lx-tag.cyan { color: #0369A1; border-color: #BAE6FD; background: #F0F9FF; }
	.lx-root[data-theme='light'] .lx-tag.blue { color: #1D4ED8; border-color: #BFDBFE; background: #EFF6FF; }
	.lx-root[data-theme='light'] .lx-tag.violet { color: #6D28D9; border-color: #DDD6FE; background: #F5F3FF; }
	.lx-root[data-theme='light'] .lx-tag.emerald { color: #047857; border-color: #A7F3D0; background: #ECFDF5; }
	.lx-root[data-theme='light'] .lx-badge.emerald { background: #ECFDF5; color: #047857; border-color: #A7F3D0; }
	.lx-root[data-theme='light'] .lx-badge.cyan { background: #F0F9FF; color: #0369A1; border-color: #BAE6FD; }
	.lx-root[data-theme='light'] .lx-badge.violet { background: #F5F3FF; color: #6D28D9; border-color: #DDD6FE; }
	.lx-root[data-theme='light'] .lx-badge.blue { background: #EFF6FF; color: #1D4ED8; border-color: #BFDBFE; }
	.lx-root[data-theme='light'] .lx-badge.slate { background: #F1F5F9; color: #475569; border-color: #E2E8F0; }

	.lx-root[data-theme='light'] .lx-fh-node { background: #FFFFFF; border-color: #E2E8F0; box-shadow: 0 12px 28px -12px rgba(15,23,42,0.12); }
	.lx-root[data-theme='light'] .lx-fh-center { background: linear-gradient(160deg, #EFF6FF, #FFFFFF 70%); border-color: #2563EB; box-shadow: 0 20px 50px -16px rgba(37,99,235,0.28); }
	.lx-root[data-theme='light'] .lx-vault-shell { background: #FFFFFF; border-color: #DCE5F2; box-shadow: 0 26px 70px -22px rgba(15,23,42,0.14); }
	.lx-root[data-theme='light'] .lx-vault-stage { background: #F8FAFC; border-color: #E2E8F0; }
	.lx-root[data-theme='light'] .lx-vs-bar { border-bottom-color: #E2E8F0; color: #475569; }
	.lx-root[data-theme='light'] .lx-vs-foot { color: #047857; background: #ECFDF5; border-top-color: #A7F3D0; }
	.lx-root[data-theme='light'] .lx-role-switch { background: #EEF2F7; border-color: #DCE5F2; }
	.lx-root[data-theme='light'] .lx-role-switch button { color: #475569; }
	.lx-root[data-theme='light'] .lx-role-switch button.on { color: #FFFFFF; }
	.lx-root[data-theme='light'] .lx-rp-left li,
	.lx-root[data-theme='light'] .lx-p-card li,
	.lx-root[data-theme='light'] .lx-rpm-lbl { color: #334155; }
	.lx-root[data-theme='light'] .lx-rp-metric { background: linear-gradient(160deg, #EFF6FF, #F5F3FF); border-color: #DCE5F2; }
	.lx-root[data-theme='light'] .lx-p-card.featured { background: linear-gradient(180deg, #ECFDF5 0%, #FFFFFF 55%); border-color: #10B981; }
	.lx-root[data-theme='light'] .lx-p-card ul { border-top-color: #E2E8F0; }
	.lx-root[data-theme='light'] .lx-faq { background: #FFFFFF; border-color: #E2E8F0; }
	.lx-root[data-theme='light'] .lx-faq.open { border-color: #60A5FA; background: #FFFFFF; }
	.lx-root[data-theme='light'] .lx-faq-ic { background: #F1F5F9; color: #475569; }
	.lx-root[data-theme='light'] .lx-final { background: linear-gradient(135deg, #EFF6FF 0%, #FFFFFF 48%, #F5F3FF 100%); border-color: #DCE5F2; box-shadow: 0 24px 60px -20px rgba(37,99,235,0.16); }
	.lx-root[data-theme='light'] .lx-footer { background: #FFFFFF; border-top-color: #E2E8F0; }
	.lx-root[data-theme='light'] .lx-ft-grid button, .lx-root[data-theme='light'] .lx-ft-grid > div > span { color: #475569; }
	.lx-root[data-theme='light'] .lx-ft-grid button:hover { color: #1D4ED8; }
	.lx-root[data-theme='light'] .lx-ft-bot { border-top-color: #E2E8F0; color: #64748B; }
	.lx-root[data-theme='light'] .lx-m-box { background: #FFFFFF; border-color: #E2E8F0; }
	.lx-root[data-theme='light'] .lx-m-head p, .lx-root[data-theme='light'] .lx-m-form label span { color: #475569; }
	.lx-root[data-theme='light'] .lx-m-form input, .lx-root[data-theme='light'] .lx-m-form select { background: #F8FAFC; border-color: #CBD5E1; color: #0F172A; }
	.lx-root[data-theme='light'] .lx-m-close { border-color: #E2E8F0; color: #475569; }
	.lx-root[data-theme='light'] .lx-m-alt { color: #2563EB; }

	/* Responsive */
	@media (max-width: 1120px) {
		.lx-nav-pill { display: none; }
		.lx-burger { display: grid; }
		.lx-app-shot { grid-template-columns: 1fr; }
		.lx-as-side { display: none; }
		.lx-as-kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); }
		.lx-as-charts { grid-template-columns: 1fr; }
		.lx-logos-row { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
		.lx-steps-grid, .lx-price-grid, .lx-roi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
		.lx-bento, .lx-cmp-grid { grid-template-columns: 1fr; }
		.lx-b-span2 { grid-column: auto; grid-template-columns: 1fr; }
		.lx-dash-grid { grid-template-columns: 1fr; }
		.lx-dash-chart, .lx-dash-feed { grid-column: 1; grid-row: auto; }
		.lx-role-panel { grid-template-columns: 1fr; }
		.lx-full-hub { grid-template-columns: 1fr; gap: 14px; }
		.lx-fh-svg { display: none; }
		.lx-fh-col { height: auto; gap: 10px; }
		.lx-ft-grid { grid-template-columns: 1fr 1fr; }
	}
	@media (max-width: 680px) {
		.lx-nav-right .lx-btn-link { display: none; }
		.lx-as-pill-sync { display: none; }
		.lx-as-kpis { grid-template-columns: 1fr; }
		.lx-logos-row { grid-template-columns: repeat(2, minmax(0, 1fr)); }
		.lx-steps-grid, .lx-price-grid, .lx-roi-grid, .lx-dash-kpis, .lx-pv-keys, .lx-m-2c, .lx-ft-grid, .lx-act-grid { grid-template-columns: 1fr; }
		.lx-stage-frame { transform: none !important; }
		.lx-vault-shell, .lx-quote-card { padding: 24px 18px; }
		.lx-qc-stat { text-align: left; }
	}

	@media (prefers-reduced-motion: reduce) {
		.lx-orb, .lx-pulse, .lx-rail-beam, .lx-flow, .lx-beacon, .lx-aurora-text,
		.lx-spotlight-cone { animation: none !important; }
		.lx-line-in, .lx-ec-line { stroke-dashoffset: 0 !important; animation: none !important; }
		.lx-area-in { opacity: 1 !important; animation: none !important; }
		:global(.lx-rv) { opacity: 1 !important; transform: none !important; transition: none !important; }
	}
</style>
