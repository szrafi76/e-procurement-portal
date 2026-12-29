<script>
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import {
		appState,
		getActiveUser,
		getInitials,
		saveUserPrefs,
		saveUserProfile,
		showToast
	} from '$lib/stores/app.svelte.js';

	const TABS = [
		{ id: 'profile', label: 'Profile settings' },
		{ id: 'preferences', label: 'Workspace' },
		{ id: 'notifications', label: 'Notifications' },
		{ id: 'security', label: 'Security & password' }
	];

	const activeTab = $derived.by(() => {
		const t = page.url.searchParams.get('tab');
		return TABS.some((item) => item.id === t) ? t : 'profile';
	});

	const currentUser = $derived(getActiveUser());

	let profileForm = $state({
		name: '',
		role: '',
		email: '',
		phone: '',
		employeeId: '',
		department: '',
		plant: '',
		bio: ''
	});

	let lastRole = $state('');
	$effect(() => {
		const u = currentUser;
		if (appState.userRole !== lastRole || !profileForm.name) {
			lastRole = appState.userRole;
			profileForm = {
				name: u.name || '',
				role: u.role || '',
				email: u.email || '',
				phone: u.phone || '',
				employeeId: u.employeeId || '',
				department: u.department || '',
				plant: u.plant || '',
				bio: u.bio || ''
			};
		}
	});

	let clock12h = $state(appState.userPrefs.clock12h);
	let bdtCurrency = $state(appState.userPrefs.bdtCurrency);
	let compactRows = $state(appState.userPrefs.compactRows);
	let timezone = $state(appState.userPrefs.timezone);
	let dualCustody = $state(appState.userPrefs.dualCustody);
	let autoSync = $state(appState.userPrefs.autoSync);
	let twoFactor = $state(appState.userPrefs.twoFactor);
	let sessionTimeout = $state(appState.userPrefs.sessionTimeout);
	let notifyApprovals = $state(appState.userPrefs.notifyApprovals);
	let notifyBids = $state(appState.userPrefs.notifyBids);
	let notifyPo = $state(appState.userPrefs.notifyPo);
	let notifyEmail = $state(appState.userPrefs.notifyEmail);
	let notifySms = $state(appState.userPrefs.notifySms);

	let passForm = $state({ current: '', next: '', confirm: '' });

	const previewInitials = $derived(getInitials(profileForm.name || currentUser.name));

	function selectTab(tabId) {
		goto(`/settings?tab=${tabId}`, { keepFocus: true, noScroll: true });
	}

	function handleSaveProfile(e) {
		e?.preventDefault();
		if (!profileForm.name.trim()) {
			showToast('Full name cannot be empty.', 'warn');
			return;
		}
		saveUserProfile({
			name: profileForm.name.trim(),
			role: profileForm.role.trim() || currentUser.role,
			email: profileForm.email.trim(),
			phone: profileForm.phone.trim(),
			employeeId: profileForm.employeeId.trim(),
			department: profileForm.department.trim(),
			plant: profileForm.plant.trim(),
			bio: profileForm.bio.trim()
		});
		showToast('Profile settings saved.');
	}

	function handleSavePrefs() {
		saveUserPrefs({
			clock12h,
			bdtCurrency,
			compactRows,
			timezone,
			dualCustody,
			autoSync,
			twoFactor,
			sessionTimeout,
			notifyApprovals,
			notifyBids,
			notifyPo,
			notifyEmail,
			notifySms
		});
		showToast('Workspace preferences saved.');
	}

	function handleChangePassword(e) {
		e.preventDefault();
		if (!passForm.next || passForm.next.length < 6) {
			showToast('New password must be at least 6 characters.', 'warn');
			return;
		}
		if (passForm.next !== passForm.confirm) {
			showToast('New password and confirmation do not match.', 'warn');
			return;
		}
		passForm = { current: '', next: '', confirm: '' };
		showToast('Password updated successfully.');
	}
</script>

<div class="page-header">
	<div>
		<h1 class="page-title">Settings</h1>
		<p class="page-subtitle">Manage your profile details, workspace preferences, notifications, and account security.</p>
	</div>
	{#if activeTab === 'profile'}
		<button type="button" class="btn btn-primary btn-sm" onclick={handleSaveProfile}>
			Save Profile
		</button>
	{:else}
		<button type="button" class="btn btn-primary btn-sm" onclick={handleSavePrefs}>
			Save Preferences
		</button>
	{/if}
</div>

<div class="settings-tabs" role="tablist" aria-label="Settings sections">
	{#each TABS as t (t.id)}
		<button
			type="button"
			role="tab"
			aria-selected={activeTab === t.id}
			class="settings-tab"
			class:active={activeTab === t.id}
			onclick={() => selectTab(t.id)}
		>
			{t.label}
		</button>
	{/each}
</div>

{#if activeTab === 'profile'}
	<form class="card profile-card" onsubmit={handleSaveProfile}>
		<div class="profile-hero-row">
			<div class="profile-avatar-lg">
				{previewInitials}
				<span class="status-dot-online"></span>
			</div>
			<div class="profile-hero-meta">
				<div class="profile-hero-name">{profileForm.name || currentUser.name}</div>
				<div class="profile-hero-sub">{profileForm.role || currentUser.role} · {profileForm.employeeId || 'AVL'}</div>
				<div class="profile-hero-pills">
					<span class="badge-soft green">Active</span>
					<span class="badge-soft blue">DOFP: {currentUser.dofpLimit || 'Standard'}</span>
				</div>
			</div>
		</div>

		<div class="profile-form-grid">
			<label class="pf-field">
				<span>Full name</span>
				<input class="pf-input" type="text" bind:value={profileForm.name} placeholder="Nasreen Haque" />
			</label>
			<label class="pf-field">
				<span>Designation / Role</span>
				<input class="pf-input" type="text" bind:value={profileForm.role} placeholder="Managing Director" />
			</label>
			<label class="pf-field">
				<span>Corporate email</span>
				<input class="pf-input" type="email" bind:value={profileForm.email} placeholder="name@northwind.eproc.app" />
			</label>
			<label class="pf-field">
				<span>Phone number</span>
				<input class="pf-input" type="tel" bind:value={profileForm.phone} placeholder="+880 17XX-XXXXXX" />
			</label>
			<label class="pf-field">
				<span>Employee ID</span>
				<input class="pf-input" type="text" bind:value={profileForm.employeeId} placeholder="AVL-EMP-0012" />
			</label>
			<label class="pf-field">
				<span>Department</span>
				<input class="pf-input" type="text" bind:value={profileForm.department} placeholder="Executive Management" />
			</label>
			<label class="pf-field full">
				<span>Primary location / Plant</span>
				<input class="pf-input" type="text" bind:value={profileForm.plant} placeholder="Head Office — Dhaka" />
			</label>
			<label class="pf-field full">
				<span>Approval signature note</span>
				<textarea class="pf-input pf-textarea" rows="3" bind:value={profileForm.bio} placeholder="Short note shown on audit logs & approvals"></textarea>
			</label>
		</div>

		<div class="profile-actions">
			<button type="submit" class="btn btn-primary btn-sm">Save Profile</button>
			<button
				type="button"
				class="btn btn-outline btn-sm"
				onclick={() => {
					const u = getActiveUser();
					profileForm = {
						name: u.name || '',
						role: u.role || '',
						email: u.email || '',
						phone: u.phone || '',
						employeeId: u.employeeId || '',
						department: u.department || '',
						plant: u.plant || '',
						bio: u.bio || ''
					};
					showToast('Changes discarded.', 'info');
				}}
			>
				Reset
			</button>
		</div>
	</form>
{:else if activeTab === 'preferences'}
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
			<div class="setting-row">
				<div>
					<div class="cell-primary">Compact table density</div>
					<div class="cell-sub">Show more PR &amp; RFQ rows on screen at once</div>
				</div>
				<label class="switch">
					<input type="checkbox" bind:checked={compactRows} />
					<span class="slider"></span>
				</label>
			</div>
		</div>

		<div class="card">
			<h2 class="card-title" style="margin-bottom:10px">Regional &amp; Sync</h2>
			<div class="setting-row">
				<div>
					<div class="cell-primary">Timezone</div>
					<div class="cell-sub">Used for RFQ deadlines and bid opening timers</div>
				</div>
				<select class="pf-select" bind:value={timezone}>
					<option value="Asia/Dhaka (GMT+6)">Asia/Dhaka (GMT+6)</option>
					<option value="Asia/Kolkata (GMT+5:30)">Asia/Kolkata (GMT+5:30)</option>
					<option value="UTC (GMT+0)">UTC (GMT+0)</option>
				</select>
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
{:else if activeTab === 'notifications'}
	<div class="settings-grid">
		<div class="card">
			<h2 class="card-title" style="margin-bottom:10px">Workflow Alerts</h2>
			<div class="setting-row">
				<div>
					<div class="cell-primary">Approval requests</div>
					<div class="cell-sub">Notify immediately when an item waits for your sign-off</div>
				</div>
				<label class="switch">
					<input type="checkbox" bind:checked={notifyApprovals} />
					<span class="slider"></span>
				</label>
			</div>
			<div class="setting-row">
				<div>
					<div class="cell-primary">Sealed bid opening &amp; auctions</div>
					<div class="cell-sub">Alerts for closing deadlines and TOC quorum unlock</div>
				</div>
				<label class="switch">
					<input type="checkbox" bind:checked={notifyBids} />
					<span class="slider"></span>
				</label>
			</div>
			<div class="setting-row">
				<div>
					<div class="cell-primary">Award &amp; PO release updates</div>
					<div class="cell-sub">Confirmation when POs post successfully to Core ERP</div>
				</div>
				<label class="switch">
					<input type="checkbox" bind:checked={notifyPo} />
					<span class="slider"></span>
				</label>
			</div>
		</div>

		<div class="card">
			<h2 class="card-title" style="margin-bottom:10px">Delivery Channels</h2>
			<div class="setting-row">
				<div>
					<div class="cell-primary">Email notifications</div>
					<div class="cell-sub">Send summaries to {currentUser.email}</div>
				</div>
				<label class="switch">
					<input type="checkbox" bind:checked={notifyEmail} />
					<span class="slider"></span>
				</label>
			</div>
			<div class="setting-row">
				<div>
					<div class="cell-primary">SMS / OTP alerts</div>
					<div class="cell-sub">Urgent quorum unlock codes to {currentUser.phone}</div>
				</div>
				<label class="switch">
					<input type="checkbox" bind:checked={notifySms} />
					<span class="slider"></span>
				</label>
			</div>
		</div>
	</div>
{:else}
	<div class="settings-grid">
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
					<div class="cell-primary">Two-factor authentication (2FA)</div>
					<div class="cell-sub">Protect account via Microsoft Entra SSO / OTP</div>
				</div>
				<label class="switch">
					<input type="checkbox" bind:checked={twoFactor} />
					<span class="slider"></span>
				</label>
			</div>
			<div class="setting-row">
				<div>
					<div class="cell-primary">Auto-lock idle session</div>
					<div class="cell-sub">Require re-authentication after inactivity</div>
				</div>
				<select class="pf-select" bind:value={sessionTimeout}>
					<option value="15m">15 minutes</option>
					<option value="30m">30 minutes</option>
					<option value="1h">1 hour</option>
					<option value="4h">4 hours</option>
				</select>
			</div>
		</div>

		<form class="card" onsubmit={handleChangePassword}>
			<h2 class="card-title" style="margin-bottom:12px">Change Password</h2>
			<div class="pf-stack">
				<label class="pf-field">
					<span>Current password</span>
					<input class="pf-input" type="password" bind:value={passForm.current} placeholder="Enter current password" autocomplete="current-password" />
				</label>
				<label class="pf-field">
					<span>New password</span>
					<input class="pf-input" type="password" bind:value={passForm.next} placeholder="Minimum 6 characters" autocomplete="new-password" />
				</label>
				<label class="pf-field">
					<span>Confirm new password</span>
					<input class="pf-input" type="password" bind:value={passForm.confirm} placeholder="Re-enter new password" autocomplete="new-password" />
				</label>
				<div>
					<button type="submit" class="btn btn-primary btn-sm">Update Password</button>
				</div>
			</div>
		</form>
	</div>
{/if}
