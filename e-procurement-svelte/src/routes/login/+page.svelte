<script>
	import { goto } from '$app/navigation';
	import { setAuthenticated, showToast } from '$lib/stores/app.svelte.js';

	let email = $state('rafi@akijfood.com');
	let password = $state('••••••••••');
	let remember = $state(true);
	let showPass = $state(false);

	function handleSubmit(e) {
		e.preventDefault();
		setAuthenticated(true);
		showToast(`Signed in as ${email.trim() || 'Nasreen Haque'}`);
		goto('/dashboard');
	}
</script>

<div class="lg-page">
	<div class="lg-blob tr" aria-hidden="true"></div>
	<div class="lg-blob bl" aria-hidden="true"></div>

	<header
		class="lg-topbar"
		id="lgHomeLink"
		style="cursor:pointer"
		title="Back to Landing page"
		onclick={() => goto('/landing')}
	>
		<div class="lg-brand-mark" aria-hidden="true">
			<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
				<path d="M12 3L4 7.5l8 4.5 8-4.5L12 3z" />
				<path d="M4 12l8 4.5 8-4.5" />
				<path d="M4 16.5l8 4.5 8-4.5" />
			</svg>
		</div>
		<span class="lg-brand-text">E-Procurement Portal<span class="lg-brand-sep">/</span></span>
		<span class="lg-brand-org">Akij Venture Ltd (AVL)</span>
	</header>

	<div class="lg-card">
		<div class="lg-left">
			<h1 class="lg-hero-title">Welcome Back to<span class="blue">Smart Sourcing</span></h1>
			<p class="lg-hero-sub">
				Sign in to manage requisitions, sealed tenders, comparative statements, and purchase order releases in one unified workspace.
			</p>

			<div class="lg-feat-list">
				<div class="lg-feat">
					<div class="lg-feat-ic blue">
						<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
							<path d="M12 3l8 3v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-3z" />
						</svg>
					</div>
					<div>
						<div class="lg-feat-title">Role-Based Workspace (RBAC)</div>
						<div class="lg-feat-desc">
							Dynamic access control for Super Admin, Approvers (Admin), and Procurement Officers (Moderator) based on DOFP limits.
						</div>
					</div>
				</div>

				<div class="lg-feat">
					<div class="lg-feat-ic green">
						<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
							<rect x="4" y="11" width="16" height="9" rx="2" />
							<path d="M8 11V7a4 4 0 0 1 8 0v4" />
						</svg>
					</div>
					<div>
						<div class="lg-feat-title">Cryptographic Sealed Bid Vault</div>
						<div class="lg-feat-desc">
							Multi-member TOC quorum unlocking and automated True Landed Cost evaluation across V1/V2 revisions.
						</div>
					</div>
				</div>

				<div class="lg-feat">
					<div class="lg-feat-ic blue">
						<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
							<path d="M4 17l5-5 4 4 7-8" />
						</svg>
					</div>
					<div>
						<div class="lg-feat-title">Dedicated Supplier Bidding Gateway</div>
						<div class="lg-feat-desc">
							Real-time RFQ participation, landed cost preview, and direct Purchase Order release tracking.
						</div>
					</div>
				</div>
			</div>

			<div class="lg-left-foot">Central Procurement Governance • © 2026 · All right reserved by Neoscoder Ltd.</div>
		</div>

		<div class="lg-right">
			<div class="lg-ms-row">
				<div class="lg-ms-logo" aria-hidden="true">
					<span style="background:#F25022"></span>
					<span style="background:#7FBA00"></span>
					<span style="background:#00A4EF"></span>
					<span style="background:#FFB900"></span>
				</div>
				<span class="lg-ms-text">Microsoft</span>
				<span class="lg-ms-div"></span>
				<span class="lg-dir-pill">AVL Directory</span>
			</div>

			<h2 class="lg-signin-title">Sign in</h2>
			<p class="lg-signin-sub">Use your Akij Venture Ltd organizational account</p>

			<form class="lg-form" onsubmit={handleSubmit}>
				<div>
					<label class="lg-label" for="lgEmail">Corporate Email or Employee ID</label>
					<input
						class="lg-input"
						id="lgEmail"
						type="text"
						bind:value={email}
						placeholder="name@akijfood.com"
						required
						autocomplete="username"
					/>
				</div>

				<div>
					<div class="lg-field-head">
						<label class="lg-label" for="lgPass">Password</label>
						<button
							type="button"
							class="lg-forgot"
							onclick={() => showToast('Password reset link sent to your AVL corporate email.', 'info')}
						>
							Forgot password?
						</button>
					</div>
					<div class="lg-input-wrap">
						<input
							class="lg-input has-eye"
							id="lgPass"
							type={showPass ? 'text' : 'password'}
							bind:value={password}
							required
							autocomplete="current-password"
						/>
						<button
							type="button"
							class="lg-eye-btn"
							aria-label="Toggle password visibility"
							onclick={() => (showPass = !showPass)}
						>
							{#if showPass}
								<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
									<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
									<circle cx="12" cy="12" r="3" />
								</svg>
							{:else}
								<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
									<path d="M17.9 17.9A10.1 10.1 0 0 1 12 19c-6.5 0-10-7-10-7a18.5 18.5 0 0 1 5.1-5.9M9.9 5.2A9.7 9.7 0 0 1 12 5c6.5 0 10 7 10 7a18.5 18.5 0 0 1-2.2 3.2M14.1 14.1a3 3 0 0 1-4.2-4.2M3 3l18 18" />
								</svg>
							{/if}
						</button>
					</div>
				</div>

				<label class="lg-remember">
					<input type="checkbox" bind:checked={remember} />
					<span>Remember me</span>
				</label>

				<button class="lg-submit-btn" type="submit">Sign in</button>
			</form>

			<div class="lg-sso-note">
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
					<path d="M12 3l8 3v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-3z" />
					<path d="M9 12l2 2 4-4" />
				</svg>
				<span>Protected by Enterprise SSO · AVL Directory</span>
			</div>
		</div>
	</div>
</div>
