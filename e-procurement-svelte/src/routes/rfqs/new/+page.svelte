<script>
	import { onMount, onDestroy } from 'svelte';
	import { goto } from '$app/navigation';
	import { mountRfqBuilder } from '$lib/rfqBuilderRenderer.js';
	import {
		appState,
		ROUTE_TO_PATH,
		openModal,
		closeModal,
		showToast,
		exportCsv,
		updateBadges,
		runSync,
		getNow12Hour
	} from '$lib/stores/app.svelte.js';

	let hostEl = $state(null);

	function navigate(targetRoute) {
		const overlay = document.getElementById('vendorPortalOverlay');
		if (overlay) overlay.remove();
		goto(ROUTE_TO_PATH[targetRoute] || '/rfqs');
	}

	onMount(() => {
		if (!hostEl) return;
		mountRfqBuilder({
			state: appState,
			el: hostEl,
			navigate,
			openModal,
			closeModal,
			showToast,
			exportCsv,
			updateBadges,
			runSync,
			getNow12Hour
		});
	});

	onDestroy(() => {
		const overlay = document.getElementById('vendorPortalOverlay');
		if (overlay) overlay.remove();
	});
</script>

<div bind:this={hostEl}></div>
