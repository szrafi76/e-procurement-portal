<script>
	import '$lib/styles/app.css';
	import { page } from '$app/state';
	import { appState, PATH_TO_ROUTE } from '$lib/stores/app.svelte.js';
	import Sidebar from '$lib/components/Sidebar.svelte';
	import Topbar from '$lib/components/Topbar.svelte';
	import Modal from '$lib/components/Modal.svelte';
	import ApprovalDrawer from '$lib/components/ApprovalDrawer.svelte';
	import ToastContainer from '$lib/components/ToastContainer.svelte';

	let { children } = $props();

	const pathname = $derived(page.url.pathname.replace(/\/+$/, '') || '/');
	const isFullscreen = $derived(pathname === '/landing' || pathname === '/login' || pathname === '/');
	const currentRoute = $derived(PATH_TO_ROUTE[pathname] || 'dashboard');
	const isDash = $derived(currentRoute === 'dashboard');

	$effect(() => {
		appState.route = currentRoute;
	});
</script>

{#if isFullscreen}
	<div id="fullscreenView">
		{@render children()}
	</div>
{:else}
	<div
		id="appShell"
		class={[
			'app-shell',
			!isDash && 'subpage-mode',
			appState.sidebarCollapsed && 'sidebar-collapsed',
			appState.mobileSidebarOpen && 'mobile-sidebar-open'
		]}
	>
		<button
			type="button"
			class="sidebar-backdrop"
			aria-label="Close sidebar"
			onclick={() => (appState.mobileSidebarOpen = false)}
		></button>

		<Sidebar {currentRoute} />

		<div class="main-area">
			<Topbar {currentRoute} />
			<main class="workspace" id="workspace">
				{@render children()}
			</main>
		</div>
	</div>
{/if}

<Modal />
<ApprovalDrawer />
<ToastContainer />
