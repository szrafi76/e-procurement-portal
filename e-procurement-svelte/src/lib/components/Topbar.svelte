<script>
	import { goto } from '$app/navigation';
	import { appState, ROUTE_META, ROUTE_TO_PATH } from '$lib/stores/app.svelte.js';

	let { currentRoute = 'dashboard' } = $props();

	let searchQuery = $state('');
	let searchInputEl = $state(null);
	let notifOpen = $state(false);

	const meta = $derived(ROUTE_META[currentRoute] || ROUTE_META.dashboard);
	const isDash = $derived(currentRoute === 'dashboard');
	const unreadCount = $derived(appState.notifications.filter((n) => n.unread).length);

	const searchHits = $derived.by(() => {
		const q = searchQuery.trim().toLowerCase();
		if (!q) return [];
		const hits = [];
		appState.rfqs.forEach((r) => {
			if (`${r.code} ${r.title}`.toLowerCase().includes(q)) {
				hits.push({ t: `${r.code} · ${r.title}`, s: `RFQ · ${r.status}`, r: 'rfqs' });
			}
		});
		appState.requisitions.forEach((r) => {
			if (`${r.prNo} ${r.title} ${r.category}`.toLowerCase().includes(q)) {
				hits.push({ t: `PR ${r.prNo} · ${r.title}`, s: `${r.category} · ${r.total}`, r: 'pr-details', uid: r.uid });
			}
		});
		appState.vendorRequests.forEach((v) => {
			if (`${v.id} ${v.name}`.toLowerCase().includes(q)) {
				hits.push({ t: `${v.id} · ${v.name}`, s: `Vendor · ${v.status}`, r: 'vendors' });
			}
		});
		return hits.slice(0, 8);
	});

	function selectHit(h) {
		if (h.uid) appState.activePrUid = h.uid;
		searchQuery = '';
		goto(ROUTE_TO_PATH[h.r] || '/dashboard');
	}

	function markAllRead() {
		appState.notifications.forEach((n) => {
			n.unread = false;
		});
		notifOpen = false;
	}

	function onKeydown(e) {
		if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
			e.preventDefault();
			searchInputEl?.focus();
		}
		if (e.key === 'Escape') {
			notifOpen = false;
			searchQuery = '';
		}
	}

	function onDocClick(e) {
		if (!e.target.closest('.notif-wrap')) notifOpen = false;
		if (!e.target.closest('.search-wrap')) searchQuery = '';
	}
</script>

<svelte:document onclick={onDocClick} onkeydown={onKeydown} />

<header class="topbar">
	<div class="topbar-left">
		<button
			class="mobile-menu-btn"
			aria-label="Open menu"
			onclick={() => (appState.mobileSidebarOpen = true)}
		>
			<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
				<path d="M3 12h18M3 6h18M3 18h18" />
			</svg>
		</button>

		<div class="breadcrumb">
			{#each meta.crumb as c, i}
				{#if i === meta.crumb.length - 1}
					<span class="breadcrumb-current">{c}</span>
				{:else}
					<span class="breadcrumb-parent">{c}</span>
					<span class="breadcrumb-sep">/</span>
				{/if}
			{/each}
		</div>

		<button
			class="erp-pill"
			class:amber={meta.pillTone === 'amber'}
			title="View ERP Sync status"
			onclick={() => goto('/setup/erp')}
		>
			<span class="pulse-dot"></span>
			<span>{isDash ? `ERP Connected • ${appState.lastSyncTime}` : meta.pill}</span>
		</button>
	</div>

	<div class="topbar-right">
		<div class="search-wrap">
			<svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
				<circle cx="11" cy="11" r="8" />
				<path d="M21 21l-4.35-4.35" />
			</svg>
			<input
				type="text"
				class="search-input"
				id="globalSearch"
				placeholder="Search RFQ, requisition, or vendor..."
				autocomplete="off"
				aria-label="Search RFQs and requisitions"
				bind:this={searchInputEl}
				bind:value={searchQuery}
			/>
			<span class="search-kbd">Ctrl K</span>
			{#if searchQuery.trim().length > 0}
				<div class="search-results open">
					{#if searchHits.length > 0}
						{#each searchHits as h}
							<button type="button" class="search-result-item" onclick={() => selectHit(h)}>
								<div>
									<div class="search-result-title">{h.t}</div>
									<div class="search-result-sub">{h.s}</div>
								</div>
								<span>›</span>
							</button>
						{/each}
					{:else}
						<div class="search-empty">No matches for "{searchQuery}"</div>
					{/if}
				</div>
			{/if}
		</div>

		<div class="notif-wrap">
			<button
				class="icon-btn"
				id="notifBtn"
				aria-label="Notifications"
				onclick={(e) => {
					e.stopPropagation();
					notifOpen = !notifOpen;
				}}
			>
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
					<path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" />
					<path d="M13.73 21a2 2 0 01-3.46 0" />
				</svg>
				<span class="bell-blue-dot" aria-hidden="true"></span>
				{#if unreadCount > 0}
					<span class="notif-count-badge">{unreadCount}</span>
				{/if}
			</button>
			<div class="dropdown-menu notif-menu" class:open={notifOpen}>
				<div class="notif-menu-header">
					<span class="notif-menu-title">Notifications</span>
					<button class="text-link" style="font-size:11px" onclick={markAllRead}>Mark all read</button>
				</div>
				{#each appState.notifications as n}
					<div class="notif-item">
						<span class="notif-item-dot" class:read={!n.unread}></span>
						<div>
							<div class="notif-item-title">{n.title}</div>
							<div class="notif-item-meta">{n.meta}</div>
						</div>
					</div>
				{/each}
			</div>
		</div>

		{#if isDash}
			<div class="topbar-divider"></div>
			<button
				class="btn btn-primary"
				onclick={() => {
					appState.rfqWiz = null;
					appState.rfqStep = 1;
					goto('/rfqs/new');
				}}
			>
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
					<path d="M12 5v14M5 12h14" />
				</svg>
				<span>Create New RFQ</span>
			</button>
		{/if}
	</div>
</header>
