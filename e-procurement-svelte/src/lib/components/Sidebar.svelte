<script>
	import { goto } from '$app/navigation';
	import { EPROC_DATA } from '$lib/data/eprocData.js';
	import {
		appState,
		getActiveUser,
		getEntity,
		ROUTE_TO_PATH,
		setAuthenticated,
		showToast
	} from '$lib/stores/app.svelte.js';

	let { currentRoute = 'dashboard' } = $props();

	let entityOpen = $state(false);
	let logoutOpen = $state(false);
	let openGroups = $state({
		rfqs: false,
		evaluations: false,
		orders: false,
		specs: false,
		setup: false
	});

	const entity = $derived(getEntity());
	const user = $derived(getActiveUser());
	const approvalCount = $derived.by(() => {
		void appState.badgeTick;
		return appState.approvals.length;
	});
	const rfqCount = $derived.by(() => {
		void appState.badgeTick;
		return appState.rfqs.length;
	});
	const awardReadyCount = $derived.by(() => {
		void appState.badgeTick;
		return appState.awards.filter((a) => a.state === 'ready').length;
	});
	const poCount = $derived.by(() => {
		void appState.badgeTick;
		return appState.orders.length;
	});
	const complaintCount = $derived.by(() => {
		void appState.badgeTick;
		return appState.complaints.length;
	});
	const sampleCount = $derived.by(() => {
		void appState.badgeTick;
		return appState.samples.length;
	});

	$effect(() => {
		if (['rfqs', 'rfqs-live', 'rfqs-ready', 'rfq-builder'].includes(currentRoute)) {
			openGroups.rfqs = true;
		}
		if (['eval-tech', 'eval-tech-sheet', 'eval-comm', 'eval-comm-sheet'].includes(currentRoute)) {
			openGroups.evaluations = true;
		}
		if (['orders', 'complaints', 'samples'].includes(currentRoute)) {
			openGroups.orders = true;
		}
		if (['specs-tech', 'specs-comm', 'specs-cost'].includes(currentRoute)) {
			openGroups.specs = true;
		}
		if (currentRoute.startsWith('setup-')) {
			openGroups.setup = true;
		}
	});

	function go(route) {
		appState.mobileSidebarOpen = false;
		entityOpen = false;
		logoutOpen = false;
		goto(ROUTE_TO_PATH[route] || '/dashboard');
	}

	function toggleGroup(group, defaultRoute) {
		openGroups[group] = !openGroups[group];
		if (defaultRoute) go(defaultRoute);
	}

	function switchEntity(ent) {
		appState.entityId = ent.id;
		entityOpen = false;
		showToast(`Switched to ${ent.fullName}`, 'info');
	}

	function goPath(path) {
		appState.mobileSidebarOpen = false;
		entityOpen = false;
		logoutOpen = false;
		goto(path);
	}

	function switchRole(roleKey) {
		if (appState.userRole === roleKey) {
			logoutOpen = false;
			return;
		}
		appState.userRole = roleKey;
		const nextUser = getActiveUser();
		logoutOpen = false;
		showToast(`Switched profile to ${nextUser.name} (${nextUser.role})`, 'info');
	}

	function handleLogout() {
		logoutOpen = false;
		setAuthenticated(false);
		showToast('Logged out successfully.', 'info');
		goto('/landing');
	}

	function onDocClick(e) {
		if (!e.target.closest('.entity-switcher-wrap')) entityOpen = false;
		if (!e.target.closest('.user-menu-wrap')) logoutOpen = false;
	}

	function onDocKeydown(e) {
		if (e.key === 'Escape') {
			entityOpen = false;
			logoutOpen = false;
		}
	}
</script>

<svelte:document onclick={onDocClick} onkeydown={onDocKeydown} />

<aside class="sidebar" id="sidebar" aria-label="Primary navigation">
	<div class="sidebar-header">
		<a
			href="/dashboard"
			class="brand"
			onclick={(e) => {
				e.preventDefault();
				go('dashboard');
			}}
		>
			<div class="brand-logo" aria-hidden="true">
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
					<path d="M12 3L4 7.5l8 4.5 8-4.5L12 3z" />
					<path d="M4 12l8 4.5 8-4.5" />
					<path d="M4 16.5l8 4.5 8-4.5" />
				</svg>
			</div>
			<div class="brand-text">
				<span class="brand-title">ProcureFlow</span>
				<span class="brand-sub">Enterprise Suite</span>
			</div>
		</a>
		<button
			class="sidebar-toggle"
			id="sidebarToggle"
			title="Collapse sidebar"
			aria-label="Collapse sidebar"
			onclick={() => (appState.sidebarCollapsed = !appState.sidebarCollapsed)}
		>
			<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
				<path d="M15 18l-6-6 6-6" />
			</svg>
		</button>
	</div>

	<div class="entity-switcher-wrap">
		<button
			class="entity-switcher"
			class:open={entityOpen}
			type="button"
			aria-haspopup="listbox"
			aria-expanded={entityOpen}
			onclick={(e) => {
				e.stopPropagation();
				logoutOpen = false;
				entityOpen = !entityOpen;
			}}
		>
			<span class="entity-avatar">{entity.initials}</span>
			<span class="entity-info">
				<span class="entity-name">{entity.name}</span>
				<span class="entity-slug">{entity.slug}</span>
			</span>
			<svg class="entity-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
				<path d="M8 9l4-4 4 4M16 15l-4 4-4-4" />
			</svg>
		</button>
		<div class="dropdown-menu entity-menu" class:open={entityOpen} role="listbox">
			{#each EPROC_DATA.entities as ent (ent.id)}
				<button
					type="button"
					class="dropdown-option"
					class:selected={ent.id === appState.entityId}
					onclick={() => switchEntity(ent)}
				>
					{ent.fullName}
				</button>
			{/each}
		</div>
	</div>

	<nav class="sidebar-nav" id="sidebarNav">
		<div class="nav-group">
			<button class="nav-item" class:active={currentRoute === 'dashboard'} onclick={() => go('dashboard')}>
				<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
					<path d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5.5v-6.5h-5V21H4a1 1 0 01-1-1v-9.5z" />
				</svg>
				<span class="nav-label">Dashboard</span>
			</button>
			<button class="nav-item" class:active={currentRoute === 'approvals'} onclick={() => go('approvals')}>
				<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
					<path d="M9 12l2 2 4-4" />
					<circle cx="12" cy="12" r="9" />
				</svg>
				<span class="nav-label">My approvals</span>
				{#if approvalCount > 0}
					<span class="nav-badge badge-amber">{approvalCount}</span>
				{/if}
			</button>
		</div>

		<div class="nav-group">
			<div class="nav-section-label">Sourcing</div>
			<button
				class="nav-item"
				class:active={currentRoute === 'requisitions' || currentRoute === 'pr-details'}
				onclick={() => go('requisitions')}
			>
				<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
					<path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" />
					<rect x="9" y="3" width="6" height="4" rx="1" />
					<path d="M9 12h6M9 16h4" />
				</svg>
				<span class="nav-label">Requisitions</span>
			</button>

			<div class="nav-expandable" class:open={openGroups.rfqs}>
				<button
					class="nav-item"
					class:parent-active={['rfqs', 'rfqs-live', 'rfqs-ready', 'rfq-builder'].includes(currentRoute)}
					onclick={() => toggleGroup('rfqs', 'rfqs')}
				>
					<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
						<path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
						<path d="M14 2v6h6M8 13h8M8 17h5" />
					</svg>
					<span class="nav-label">RFQs</span>
					<span class="nav-badge badge-green">{rfqCount}</span>
					<svg class="nav-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
						<path d="M6 9l6 6 6-6" />
					</svg>
				</button>
				<div class="nav-submenu">
					<button class="nav-subitem" class:active={currentRoute === 'rfqs'} onclick={() => go('rfqs')}>
						All RFQs <span class="sub-count">{rfqCount}</span>
					</button>
					<button class="nav-subitem" class:active={currentRoute === 'rfqs-live'} onclick={() => go('rfqs-live')}>
						Live auction
					</button>
					<button class="nav-subitem" class:active={currentRoute === 'rfqs-ready'} onclick={() => go('rfqs-ready')}>
						Ready to open <span class="sub-count sub-green">3</span>
					</button>
				</div>
			</div>
		</div>

		<div class="nav-group">
			<div class="nav-section-label">Evaluation</div>
			<div class="nav-expandable" class:open={openGroups.evaluations}>
				<button
					class="nav-item"
					class:parent-active={['eval-tech', 'eval-tech-sheet', 'eval-comm', 'eval-comm-sheet'].includes(currentRoute)}
					onclick={() => toggleGroup('evaluations', 'eval-tech')}
				>
					<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
						<path d="M12 3v18M5 8l7-3 7 3M3 14l2-6 2 6a2 2 0 01-4 0zM17 14l2-6 2 6a2 2 0 01-4 0z" />
					</svg>
					<span class="nav-label">Evaluations</span>
					<svg class="nav-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
						<path d="M6 9l6 6 6-6" />
					</svg>
				</button>
				<div class="nav-submenu">
					<button
						class="nav-subitem"
						class:active={currentRoute === 'eval-tech' || currentRoute === 'eval-tech-sheet'}
						onclick={() => go('eval-tech')}
					>
						Technical <span class="sub-count">2</span>
					</button>
					<button
						class="nav-subitem"
						class:active={currentRoute === 'eval-comm' || currentRoute === 'eval-comm-sheet'}
						onclick={() => go('eval-comm')}
					>
						Commercial <span class="sub-count">2</span>
					</button>
				</div>
			</div>
			<button class="nav-item" class:active={currentRoute === 'awards'} onclick={() => go('awards')}>
				<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
					<path d="M22 2L11 13" />
					<path d="M22 2l-7 20-4-9-9-4 20-7z" />
				</svg>
				<span class="nav-label">Award to ERP</span>
				<span class="nav-badge badge-blue">{awardReadyCount}</span>
			</button>
		</div>

		<div class="nav-group">
			<div class="nav-section-label">Partners</div>
			<button class="nav-item" class:active={currentRoute === 'vendors'} onclick={() => go('vendors')}>
				<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
					<path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
					<circle cx="9" cy="7" r="4" />
					<path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
				</svg>
				<span class="nav-label">Vendors</span>
			</button>
			<div class="nav-expandable" class:open={openGroups.orders}>
				<button
					class="nav-item"
					class:parent-active={['orders', 'complaints', 'samples'].includes(currentRoute)}
					onclick={() => toggleGroup('orders', 'orders')}
				>
					<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
						<rect x="1" y="3" width="15" height="13" rx="1" />
						<path d="M16 8h4l3 3v5h-7V8z" />
						<circle cx="5.5" cy="18.5" r="2.5" />
						<circle cx="18.5" cy="18.5" r="2.5" />
					</svg>
					<span class="nav-label">Orders</span>
					<svg class="nav-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
						<path d="M6 9l6 6 6-6" />
					</svg>
				</button>
				<div class="nav-submenu">
					<button class="nav-subitem" class:active={currentRoute === 'orders'} onclick={() => go('orders')}>
						POs and invoices <span class="sub-count sub-blue">{poCount}</span>
					</button>
					<button class="nav-subitem" class:active={currentRoute === 'complaints'} onclick={() => go('complaints')}>
						Complaints <span class="sub-count sub-blue">{complaintCount}</span>
					</button>
					<button class="nav-subitem" class:active={currentRoute === 'samples'} onclick={() => go('samples')}>
						Samples <span class="sub-count sub-blue">{sampleCount}</span>
					</button>
				</div>
			</div>
		</div>

		<div class="nav-group">
			<div class="nav-section-label">Admin</div>
			<div class="nav-expandable" class:open={openGroups.specs}>
				<button
					class="nav-item"
					class:parent-active={['specs-tech', 'specs-comm', 'specs-cost'].includes(currentRoute)}
					onclick={() => toggleGroup('specs', 'specs-tech')}
				>
					<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
						<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
					</svg>
					<span class="nav-label">Specifications</span>
					<svg class="nav-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
						<path d="M6 9l6 6 6-6" />
					</svg>
				</button>
				<div class="nav-submenu">
					<button class="nav-subitem" class:active={currentRoute === 'specs-tech'} onclick={() => go('specs-tech')}>
						Technical
					</button>
					<button class="nav-subitem" class:active={currentRoute === 'specs-comm'} onclick={() => go('specs-comm')}>
						Commercial
					</button>
					<button class="nav-subitem" class:active={currentRoute === 'specs-cost'} onclick={() => go('specs-cost')}>
						Cost breakdown
					</button>
				</div>
			</div>

			<div class="nav-expandable" class:open={openGroups.setup}>
				<button
					class="nav-item"
					class:parent-active={currentRoute.startsWith('setup-')}
					onclick={() => toggleGroup('setup', 'setup-erp')}
				>
					<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
						<path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z" />
					</svg>
					<span class="nav-label">Setup</span>
					<svg class="nav-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
						<path d="M6 9l6 6 6-6" />
					</svg>
				</button>
				<div class="nav-submenu">
					<button class="nav-subitem" class:active={currentRoute === 'setup-erp'} onclick={() => go('setup-erp')}>
						ERP master data
					</button>
					<button class="nav-subitem" class:active={currentRoute === 'setup-checklist'} onclick={() => go('setup-checklist')}>
						Checklist
					</button>
					<button class="nav-subitem" class:active={currentRoute === 'setup-templates'} onclick={() => go('setup-templates')}>
						RFQ templates
					</button>
					<button class="nav-subitem" class:active={currentRoute === 'setup-approvals'} onclick={() => go('setup-approvals')}>
						Approvals
					</button>
					<button class="nav-subitem" class:active={currentRoute === 'setup-rules'} onclick={() => go('setup-rules')}>
						RFQ rules
					</button>
					<button class="nav-subitem" class:active={currentRoute === 'setup-enlistment'} onclick={() => go('setup-enlistment')}>
						Enlistment checklist
					</button>
					<button class="nav-subitem" class:active={currentRoute === 'setup-notifications'} onclick={() => go('setup-notifications')}>
						Notifications
					</button>
				</div>
			</div>

			<button class="nav-item" class:active={currentRoute === 'settings'} onclick={() => go('settings')}>
				<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
					<circle cx="12" cy="12" r="3" />
					<path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
				</svg>
				<span class="nav-label">Settings</span>
			</button>
		</div>
	</nav>

	<div class="sidebar-footer">
		<div class="user-menu-wrap">
			<button
				class="user-card user-card-trigger"
				class:open={logoutOpen}
				id="userLogoutBtn"
				type="button"
				aria-haspopup="menu"
				aria-expanded={logoutOpen}
				onclick={(e) => {
					e.stopPropagation();
					entityOpen = false;
					logoutOpen = !logoutOpen;
				}}
			>
				<span class="user-avatar">
					{user.initials}
					<span class="status-dot-online"></span>
				</span>
				<span class="user-info">
					<span class="user-name">{user.name}</span>
					<span class="user-role">{user.role}</span>
				</span>
				<svg class="entity-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
					<path d="M6 9l6 6 6-6" />
				</svg>
			</button>
			<div class="logout-popover profile-popover" class:open={logoutOpen} id="userLogoutMenu" role="menu">
				<button class="pm-item" type="button" role="menuitem" onclick={() => goPath('/settings?tab=profile')}>
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
						<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
						<circle cx="12" cy="7" r="4" />
					</svg>
					<span>Profile settings</span>
				</button>

				<div class="pm-sep"></div>

				<div class="pm-section-label">Switch user</div>
				<div class="pm-roles">
					<button
						type="button"
						class="pm-role-btn"
						class:active={appState.userRole === 'md'}
						onclick={() => switchRole('md')}
					>
						<span class="pm-role-init">NH</span>
						<span class="pm-role-text">Managing Director</span>
						{#if appState.userRole === 'md'}
							<svg class="pm-check" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
								<path d="M3.5 8.5L6.5 11.5L12.5 4.5" />
							</svg>
						{/if}
					</button>
					<button
						type="button"
						class="pm-role-btn"
						class:active={appState.userRole === 'buyer'}
						onclick={() => switchRole('buyer')}
					>
						<span class="pm-role-init">RZ</span>
						<span class="pm-role-text">Buyer</span>
						{#if appState.userRole === 'buyer'}
							<svg class="pm-check" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
								<path d="M3.5 8.5L6.5 11.5L12.5 4.5" />
							</svg>
						{/if}
					</button>
				</div>

				<div class="pm-sep"></div>

				<button class="logout-item" id="logoutBtn" type="button" role="menuitem" onclick={handleLogout}>
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
						<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
						<polyline points="16 17 21 12 16 7" />
						<line x1="21" y1="12" x2="9" y2="12" />
					</svg>
					<span>Log out</span>
				</button>
			</div>
		</div>
	</div>
</aside>
