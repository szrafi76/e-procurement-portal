<script>
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { setAuthenticated, showToast } from '$lib/stores/app.svelte.js';

	let email = $state('rafi@akijfood.com');
	let password = $state('••••••••••');
	let remember = $state(true);
	let showPass = $state(false);
	let theme = $state('dark');

	onMount(() => {
		try {
			const saved = localStorage.getItem('pf_theme');
			if (saved === 'light' || saved === 'dark') theme = saved;
		} catch {}
	});

	function toggleTheme() {
		theme = theme === 'dark' ? 'light' : 'dark';
		try {
			localStorage.setItem('pf_theme', theme);
		} catch {}
	}

	function handleSubmit(e) {
		e.preventDefault();
		setAuthenticated(true);
		showToast(`Signed in as ${email.trim() || 'Nasreen Haque'}`);
		goto('/dashboard');
	}
</script>

<div class="lg-page" data-theme={theme}>
	<div class="lg-blob tr" aria-hidden="true"></div>
	<div class="lg-blob bl" aria-hidden="true"></div>

	<header class="lg-topbar" id="lgHomeLink">
		<button type="button" class="lg-home-btn" title="Back to Landing page" onclick={() => goto('/landing')}>
			<span class="lg-brand-mark" aria-hidden="true">
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
					<path d="M12 3L4 7.5l8 4.5 8-4.5L12 3z" />
					<path d="M4 12l8 4.5 8-4.5" />
					<path d="M4 16.5l8 4.5 8-4.5" />
				</svg>
			</span>
			<span class="lg-brand-text">ProcureFlow<span class="lg-brand-sep">/</span></span>
			<span class="lg-brand-org">Akij Venture Ltd (AVL)</span>
		</button>

		<button
			type="button"
			class="lg-theme-btn"
			onclick={toggleTheme}
			aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
			title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
		>
			{#if theme === 'dark'}
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
					<circle cx="12" cy="12" r="4" />
					<path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
				</svg>
			{:else}
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
					<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
				</svg>
			{/if}
		</button>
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

			<div class="lg-left-foot">Central Procurement Governance • © 2026 Neoscoder Ltd. All rights reserved.</div>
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

<style>
	.lg-topbar { justify-content: space-between; }
	.lg-home-btn { display: inline-flex; align-items: center; gap: 10px; padding: 0; background: none; border: none; cursor: pointer; }
	.lg-theme-btn {
		width: 36px; height: 36px; border-radius: 999px; display: grid; place-items: center;
		border: 1px solid #DCE5F2; background: #FFFFFF; color: #334155; cursor: pointer;
		transition: transform .18s ease, border-color .18s ease, background .18s ease, color .18s ease;
	}
	.lg-theme-btn:hover { transform: scale(1.06); border-color: #93C5FD; color: #1D4ED8; }
	.lg-theme-btn svg { width: 17px; height: 17px; }

	/* Dark Obsidian Bridge (Matches Landing Page Theme) */
	.lg-page[data-theme='dark'] { background: #030612; color: #F8FAFC; transition: background .25s ease, color .25s ease; }
	.lg-page[data-theme='dark'] .lg-blob.tr { background: radial-gradient(circle, rgba(34, 211, 238, 0.16) 0%, rgba(3, 6, 18, 0) 70%); }
	.lg-page[data-theme='dark'] .lg-blob.bl { background: radial-gradient(circle, rgba(124, 58, 237, 0.2) 0%, rgba(3, 6, 18, 0) 70%); }
	.lg-page[data-theme='dark'] .lg-brand-mark { background: linear-gradient(135deg, #06B6D4, #2563EB, #7C3AED); }
	.lg-page[data-theme='dark'] .lg-brand-text { color: #FFFFFF; }
	.lg-page[data-theme='dark'] .lg-brand-sep { color: #475569; }
	.lg-page[data-theme='dark'] .lg-brand-org { color: #67E8F9; }
	.lg-page[data-theme='dark'] .lg-theme-btn { background: rgba(255,255,255,0.06); border-color: rgba(255,255,255,0.16); color: #FDE047; }
	.lg-page[data-theme='dark'] .lg-theme-btn:hover { border-color: rgba(56,189,248,0.5); color: #FEF08A; }

	.lg-page[data-theme='dark'] .lg-card {
		background: #0B1120; border-color: rgba(255,255,255,0.12);
		box-shadow: 0 32px 90px -20px rgba(0, 0, 0, 0.8), 0 0 60px -28px rgba(37, 99, 235, 0.45);
	}
	.lg-page[data-theme='dark'] .lg-left { background: linear-gradient(160deg, rgba(15, 23, 42, 0.96), rgba(6, 10, 22, 0.98)); border: 1px solid rgba(255,255,255,0.06); }
	.lg-page[data-theme='dark'] .lg-hero-title { color: #FFFFFF; }
	.lg-page[data-theme='dark'] .lg-hero-title .blue {
		background: linear-gradient(100deg, #67E8F9, #60A5FA, #C084FC);
		-webkit-background-clip: text; background-clip: text; color: transparent;
	}
	.lg-page[data-theme='dark'] .lg-hero-sub,
	.lg-page[data-theme='dark'] .lg-feat-desc,
	.lg-page[data-theme='dark'] .lg-signin-sub { color: #94A3B8; }
	.lg-page[data-theme='dark'] .lg-feat { background: rgba(255,255,255,0.035); border-color: rgba(255,255,255,0.08); }
	.lg-page[data-theme='dark'] .lg-feat-title,
	.lg-page[data-theme='dark'] .lg-ms-text,
	.lg-page[data-theme='dark'] .lg-signin-title,
	.lg-page[data-theme='dark'] .lg-label { color: #F8FAFC; }
	.lg-page[data-theme='dark'] .lg-feat-ic.blue { background: rgba(56,189,248,0.14); color: #67E8F9; }
	.lg-page[data-theme='dark'] .lg-feat-ic.green { background: rgba(16,185,129,0.14); color: #6EE7B7; }
	.lg-page[data-theme='dark'] .lg-left-foot { color: #94A3B8; }
	.lg-page[data-theme='dark'] .lg-ms-div { background: rgba(255,255,255,0.14); }
	.lg-page[data-theme='dark'] .lg-dir-pill { background: rgba(56,189,248,0.14); color: #67E8F9; border: 1px solid rgba(56,189,248,0.28); }
	.lg-page[data-theme='dark'] .lg-forgot { color: #67E8F9; }
	.lg-page[data-theme='dark'] .lg-input { background: #060A16; border-color: rgba(255,255,255,0.14); color: #FFFFFF; }
	.lg-page[data-theme='dark'] .lg-input:focus { border-color: #22D3EE; box-shadow: 0 0 0 3px rgba(34,211,238,0.16); }
	.lg-page[data-theme='dark'] .lg-eye-btn { color: #94A3B8; }
	.lg-page[data-theme='dark'] .lg-eye-btn:hover { background: rgba(255,255,255,0.08); color: #FFFFFF; }
	.lg-page[data-theme='dark'] .lg-remember { color: #CBD5E1; }
	.lg-page[data-theme='dark'] .lg-submit-btn {
		background: linear-gradient(115deg, #06B6D4, #2563EB, #7C3AED);
		box-shadow: 0 0 26px -6px rgba(59,130,246,0.65);
	}
	.lg-page[data-theme='dark'] .lg-submit-btn:hover { filter: brightness(1.06); }
	.lg-page[data-theme='dark'] .lg-sso-note { border-top-color: rgba(255,255,255,0.08); color: #94A3B8; }
	.lg-page[data-theme='dark'] .lg-sso-note svg { color: #34D399; }
</style>
