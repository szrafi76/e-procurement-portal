<script>
	import { showToast } from '$lib/stores/app.svelte.js';

	let clock12h = $state(true);
	let bdtCurrency = $state(true);
	let dualCustody = $state(true);
	let autoSync = $state(true);
</script>

<div class="page-header">
	<div>
		<h1 class="page-title">Settings</h1>
		<p class="page-subtitle">Workspace preferences, 12-hour clock format, security, and ERP integration controls.</p>
	</div>
	<button type="button" class="btn btn-primary btn-sm" onclick={() => showToast('Workspace preferences saved.')}>
		Save Preferences
	</button>
</div>

<div class="settings-grid">
	<div class="card">
		<h2 class="card-title" style="margin-bottom:10px">Display &amp; Localization</h2>
		<div class="setting-row">
			<div>
				<div class="cell-primary">Time format: 12-hour (AM / PM)</div>
				<div class="cell-sub">Applied across ERP pills, schedules, logs, and tables</div>
			</div>
			<label class="switch">
				<input type="checkbox" bind:checked={clock12h} />
				<span class="slider"></span>
			</label>
		</div>
		<div class="setting-row">
			<div>
				<div class="cell-primary">Default currency: BDT (৳)</div>
				<div class="cell-sub">Display Crore &amp; Lakh notation on executive views</div>
			</div>
			<label class="switch">
				<input type="checkbox" bind:checked={bdtCurrency} />
				<span class="slider"></span>
			</label>
		</div>
	</div>

	<div class="card">
		<h2 class="card-title" style="margin-bottom:10px">Security &amp; Audit</h2>
		<div class="setting-row">
			<div>
				<div class="cell-primary">Dual-custody sealed bid opening</div>
				<div class="cell-sub">Record timestamped approver trail on bid unlock</div>
			</div>
			<label class="switch">
				<input type="checkbox" bind:checked={dualCustody} />
				<span class="slider"></span>
			</label>
		</div>
		<div class="setting-row">
			<div>
				<div class="cell-primary">Auto-sync ERP master data</div>
				<div class="cell-sub">Refresh PRs, Vendors, Plants &amp; POs every 30 min</div>
			</div>
			<label class="switch">
				<input type="checkbox" bind:checked={autoSync} />
				<span class="slider"></span>
			</label>
		</div>
	</div>
</div>
