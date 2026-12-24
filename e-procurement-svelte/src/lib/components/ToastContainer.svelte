<script>
	import { uiState } from '$lib/stores/app.svelte.js';
</script>

<div class="toast-container" id="toastContainer" aria-live="polite">
	{#each uiState.toasts as t (t.id)}
		<div class="toast {t.type}">
			<span class="toast-dot"></span>
			<span>{t.msg}</span>
		</div>
	{/each}
</div>
