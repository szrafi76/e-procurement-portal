<script>
	import { goto } from '$app/navigation';
	import { isAuthenticated } from '$lib/stores/app.svelte.js';

	$effect(() => {
		goto(isAuthenticated() ? '/dashboard' : '/landing', { replaceState: true });
	});
</script>
