<script>
	import { closeModal } from '$lib/stores/app.svelte.js';

	function onKeydown(e) {
		if (e.key === 'Escape') closeModal();
	}
</script>

<svelte:document onkeydown={onKeydown} />

<!-- Permanent DOM shell so synchronous openModal() + getElementById() bindings stay instant -->
<div
	class="modal-backdrop hidden"
	id="modalBackdrop"
	aria-hidden="true"
	onclick={(e) => {
		if (e.target === e.currentTarget) closeModal();
	}}
>
	<div class="modal" id="modalContainer" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
		<div class="modal-header">
			<div>
				<h3 class="modal-title" id="modalTitle">Modal Title</h3>
				<p class="modal-subtitle" id="modalSubtitle"></p>
			</div>
			<button class="modal-close" id="modalCloseBtn" aria-label="Close modal" onclick={closeModal}>
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
					<path d="M18 6L6 18M6 6l12 12" />
				</svg>
			</button>
		</div>
		<div class="modal-body" id="modalBody"></div>
		<div class="modal-footer" id="modalFooter"></div>
	</div>
</div>
