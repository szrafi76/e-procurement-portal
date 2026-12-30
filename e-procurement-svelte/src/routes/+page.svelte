<script>
	import { goto } from '$app/navigation';

	$effect(() => {
		goto('/landing', { replaceState: true });
	});
</script>
