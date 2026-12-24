<script>
	import { goto } from '$app/navigation';
	import { showToast } from '$lib/stores/app.svelte.js';

	let activeRole = $state('scm');

	const roles = [
		{
			num: '01',
			key: 'requesters',
			tab: 'Requesters',
			badgeCls: 'cyan',
			title: 'Department Requesters',
			desc: 'Create, submit, and track PR approval lifecycles with automated cost-center budget checks.',
			cta: 'Explore PR Module →',
			ctaCls: 'teal'
		},
		{
			num: '02',
			key: 'scm',
			tab: 'SCM & Approvers',
			badgeCls: 'blue',
			pill: 'Core Engine',
			title: 'SCM & Approval Committees',
			desc: 'Convert approved PRs into sealed RFQs, unlock bids by quorum, and evaluate side-by-side CS matrices.',
			cta: 'Open Comparative Matrix →',
			ctaCls: 'blue'
		},
		{
			num: '03',
			key: 'suppliers',
			tab: 'Suppliers',
			badgeCls: 'mint',
			title: 'Enlisted Suppliers',
			desc: 'Submit encrypted quotes in the sealed vault and receive instant Oracle-synced Purchase Orders.',
			cta: 'Supplier Gateway →',
			ctaCls: 'green'
		}
	];

	const clients = [
		{ code: 'AF', tone: 'blue', name: 'AKIJ FOOD', sub: '& Beverage Ltd.' },
		{ code: 'MG', tone: 'teal', name: 'MEGHNA', sub: 'Group of Industries' },
		{ code: 'SQ', tone: 'green', name: 'SQUARE', sub: 'Pharma PLC' },
		{ code: 'BG', tone: 'indigo', name: 'BENGAL', sub: 'Polymers & Pack' },
		{ code: 'PR', tone: 'amber', name: 'PRAN-RFL', sub: 'Supply Chain' },
		{ code: 'AK', tone: 'dark', name: 'ABUL KHAIR', sub: 'Steel & Consumer' }
	];

	function goLogin() {
		goto('/login');
	}

	function scrollTo(id) {
		document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
	}
</script>

{#snippet chkIcon(cls = 'lp-chk')}
	<svg class={cls} viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
		<path d="M3.2 8.4L6.4 11.6L12.8 4.6" />
	</svg>
{/snippet}

{#snippet chevronLogo()}
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
		<path d="M6.5 16.5L12 11l5.5 5.5" />
		<path d="M6.5 11.5L12 6l5.5 5.5" />
	</svg>
{/snippet}

{#snippet playIcon()}
	<span class="lp-play-ic" aria-hidden="true">
		<svg viewBox="0 0 12 12" fill="currentColor">
			<path d="M3.5 2.2L9.8 6l-6.3 3.8V2.2z" />
		</svg>
	</span>
{/snippet}

{#snippet sparkIcon()}
	<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
		<path d="M12 2.5l2.2 6.8 6.8 2.2-6.8 2.2L12 20.5l-2.2-6.8-6.8-2.2 6.8-2.2L12 2.5z" />
	</svg>
{/snippet}

<div class="lp-page">
	<!-- 1. Hero Banner -->
	<section class="lp-hero-outer">
		<div class="lp-hero">
			<div class="lp-hero-shape s1" aria-hidden="true"></div>
			<div class="lp-hero-shape s2" aria-hidden="true"></div>
			<div class="lp-hero-shape s3" aria-hidden="true"></div>
			<div class="lp-hero-shape s4" aria-hidden="true"></div>
			<div class="lp-hero-shape s5" aria-hidden="true"></div>
			<div class="lp-hero-sheen" aria-hidden="true"></div>

			<header class="lp-nav">
				<div class="lp-brand">
					<div class="lp-brand-mark">{@render chevronLogo()}</div>
					<div>
						<div class="lp-brand-name white">NEOS E-Procurement</div>
						<div class="lp-brand-sub white">Enterprise Source-to-Pay SaaS</div>
					</div>
				</div>

				<nav class="lp-nav-pill" aria-label="Landing navigation">
					<button type="button" class="active" onclick={() => scrollTo('lpFeatures')}>Features</button>
					<button type="button" onclick={() => scrollTo('lpClients')}>Our Clients</button>
					<button type="button" onclick={() => scrollTo('lpPricing')}>Pricing</button>
					<button type="button" onclick={() => scrollTo('lpSupport')}>24/7 Support</button>
				</nav>

				<div class="lp-nav-actions">
					<button type="button" class="lp-nav-signin" onclick={goLogin}>Sign In</button>
					<button type="button" class="lp-nav-signup" onclick={goLogin}>
						{@render playIcon()}
						<span>Sign Up Free</span>
					</button>
				</div>
			</header>

			<div class="lp-hero-content">
				<div class="lp-hero-eyebrow">
					<span class="lp-live-dot"></span>
					<span>Next-Gen Enterprise Sourcing Suite</span>
				</div>
				<h1 class="lp-hero-title">
					Streamline Requisitions, Sealed RFQs,<br />Approvals, and Oracle PO Sync in One Portal.
				</h1>
				<p class="lp-hero-sub">
					Connect requesters, SCM officers, approval committees, and suppliers with auditable workflows &amp; sealed quotation vaults.
				</p>

				<div class="lp-hero-cta-shell">
					<button type="button" class="lp-cta-dark" onclick={goLogin}>
						{@render playIcon()}
						<span>Sign Up — Start Free Trial</span>
					</button>
					<button type="button" class="lp-cta-glass" onclick={goLogin}>
						Sign In to Organization Portal →
					</button>
				</div>
			</div>

			<div class="lp-showcase">
				<article class="lp-sc side">
					<div class="lp-sc-head">
						<span class="lp-sc-badge cyan">PR</span>
						<div>
							<div class="lp-sc-title">Purchase Requisition</div>
							<div class="lp-sc-sub">Digital Indent &amp; Budget Check</div>
						</div>
					</div>
					<div class="lp-sc-box">
						<div class="lp-sc-meta">Approved Indent #PR-FB-8812</div>
						<div class="lp-sc-row">
							<strong class="lp-sc-qty">120,000 Kg</strong>
							<span class="lp-pill-green sm">RFQ Ready {@render chkIcon()}</span>
						</div>
						<div class="lp-sc-hr"></div>
						<button type="button" class="lp-sc-link teal" onclick={goLogin}>
							1-Click Conversion to Sealed RFQ →
						</button>
					</div>
				</article>

				<article class="lp-sc center">
					<div class="lp-sc-head">
						<span class="lp-sc-badge solid-blue">CS</span>
						<div>
							<div class="lp-sc-title lg">Sealed Quotation Vault &amp; L1 Award</div>
							<div class="lp-sc-sub">SHA-256 Encrypted Bids • Auto-Ranked Comparative Matrix</div>
						</div>
					</div>
					<div class="lp-sc-amount-row">
						<strong class="lp-sc-amount">BDT 7,84,00,000</strong>
						<span class="lp-pill-green">↓ 4.2% Cost Saved</span>
					</div>
					<div class="lp-sc-winner">
						<div class="lp-sc-w-title">L1 Winner: Meghna Foil &amp; Packaging Ltd.</div>
						<div class="lp-sc-w-sub">Committee Quorum Unlocked • 60 Days Credit • QA Lab Cleared</div>
						<button type="button" class="lp-sc-w-btn" onclick={goLogin}>Approve &amp; Sync PO →</button>
					</div>
				</article>

				<article class="lp-sc side">
					<div class="lp-sc-head">
						<span class="lp-sc-badge lav"><span class="lp-ind-dot"></span></span>
						<div>
							<div class="lp-sc-title">Oracle ERP &amp; SSO</div>
							<div class="lp-sc-sub">Real-Time Financial Sync</div>
						</div>
					</div>
					<div class="lp-sc-box">
						<div class="lp-sc-meta indigo">Automated PO Posting</div>
						<strong class="lp-sc-qty">PO-2026-0881</strong>
						<div class="lp-sc-hr"></div>
						<div class="lp-sc-foot-txt">AD / Entra SSO + 2FA OTP Protected</div>
					</div>
				</article>
			</div>
		</div>
	</section>

	<div class="lp-body-bg">
		<!-- 2. Our Clients -->
		<section class="lp-sec lp-clients-sec" id="lpClients">
			<div class="lp-glow lp-g-cyan-l" aria-hidden="true"></div>
			<div class="lp-glow lp-g-lav-r" aria-hidden="true"></div>
			<div class="lp-inner center">
				<span class="lp-kicker-pill">OUR CLIENTS</span>
				<h2 class="lp-h2 sm">Trusted by Leading <span class="blue">Enterprise Groups</span></h2>
				<div class="lp-clients-grid">
					{#each clients as c (c.code)}
						<div class="lp-client-card">
							<span class="lp-c-badge {c.tone}">{c.code}</span>
							<div class="lp-c-info">
								<strong>{c.name}</strong>
								<span>{c.sub}</span>
							</div>
						</div>
					{/each}
				</div>
			</div>
		</section>

		<!-- 3. Role-Tailored Workspaces -->
		<section class="lp-sec lp-roles-sec" id="lpFeatures">
			<div class="lp-inner center">
				<span class="lp-kicker-pill">Role-Tailored Workspaces</span>
				<h2 class="lp-h2">
					Get The Most Powerful and<br /><span class="blue">Easy to Use</span> Sourcing Software
				</h2>
				<div class="lp-role-tabs" role="tablist" aria-label="Role workspaces">
					{#each roles as r (r.key)}
						<button
							type="button"
							class={['lp-role-tab', r.key === activeRole && 'active']}
							role="tab"
							aria-selected={r.key === activeRole}
							onclick={() => (activeRole = r.key)}
						>
							{r.tab}
						</button>
					{/each}
				</div>
				<div class="lp-role-grid">
					{#each roles as r (r.key)}
						<article class={['lp-role-card', r.key === activeRole && 'featured']}>
							<div class="lp-rc-top">
								<span class={['lp-rc-num', r.key === activeRole ? 'white' : r.badgeCls]}>{r.num}</span>
								{#if r.key === activeRole}
									<span class="lp-rc-core">{r.pill || 'Core Engine'}</span>
								{/if}
							</div>
							<h3 class="lp-rc-title">{r.title}</h3>
							<p class="lp-rc-desc">{r.desc}</p>
							<div class="lp-rc-foot">
								{#if r.key === activeRole}
									<button type="button" class="lp-rc-btn-white" onclick={goLogin}>{r.cta}</button>
								{:else}
									<button type="button" class="lp-rc-link {r.ctaCls}" onclick={goLogin}>{r.cta}</button>
								{/if}
							</div>
						</article>
					{/each}
				</div>
			</div>
		</section>

		<!-- 4. Sealed Quotation Vault -->
		<section class="lp-sec lp-wave-sec">
			<div class="lp-glow lp-g-cyan-tr" aria-hidden="true"></div>
			<svg class="lp-wave-svg" viewBox="0 0 1440 220" preserveAspectRatio="none" aria-hidden="true">
				<defs>
					<linearGradient id="lpWaveG1" x1="0%" y1="0%" x2="100%" y2="0%">
						<stop offset="0%" stop-color="#38BDF8" stop-opacity="0.45" />
						<stop offset="50%" stop-color="#60A5FA" stop-opacity="0.5" />
						<stop offset="100%" stop-color="#818CF8" stop-opacity="0.45" />
					</linearGradient>
				</defs>
				<path d="M-20,120 C240,20 480,190 760,115 C1040,40 1240,175 1460,85" fill="none" stroke="url(#lpWaveG1)" stroke-width="2" />
			</svg>
			<div class="lp-inner center">
				<span class="lp-kicker-pill teal">Sealed Quotation Vault</span>
				<h2 class="lp-h2">
					Zero Price Leakage Until<br /><span class="blue">Committee</span> Bid Opening
				</h2>
				<p class="lp-sec-sub">
					Supplier bids remain cryptographically encrypted until RFQ closing, unlocking instant side-by-side comparison.
				</p>

				<div class="lp-vault-card">
					<div class="lp-v-top">
						<div class="lp-v-left">
							<span class="lp-sc-badge solid-sky">RFQ</span>
							<div class="tl">
								<div class="lp-v-title">Sealed Bid Vault — TND-PKG-042</div>
								<div class="lp-v-sub">4 Supplier Quotations Cryptographically Encrypted</div>
							</div>
						</div>
						<div class="lp-v-right">
							<strong class="lp-v-amt">BDT 7.84 Cr</strong>
							<span class="lp-v-ok">L1 Auto-Evaluated {@render chkIcon()}</span>
						</div>
					</div>
					<div class="lp-v-grid">
						<div class="lp-v-pill ind">Source Indent: PR-FB-8812</div>
						<div class="lp-v-pill grn">Committee Quorum: 3 of 3 Keys Verified</div>
					</div>
					<div class="lp-v-strip">
						<span>Side-by-side Landed Cost, VAT &amp; Credit Terms Ready</span>
						<span class="lp-v-chip">CS Matrix</span>
					</div>
					<button type="button" class="lp-btn-blue full" onclick={goLogin}>
						Open Comparative Statement Matrix →
					</button>
				</div>
			</div>
		</section>

		<!-- 5. Multi-Level Approvals & SSO -->
		<section class="lp-sec lp-hub-sec">
			<div class="lp-inner center">
				<span class="lp-kicker-pill indigo">Multi-Level Approvals &amp; SSO</span>
				<h2 class="lp-h2">Keep Your Procurement <span class="blue">Auditable Always</span></h2>
				<p class="lp-sec-sub">
					Unified My Approvals inbox for PRs, RFQ Awards, and POs with AD/SSO, 2FA OTP, and complete audit lifecycle.
				</p>

				<div class="lp-hub-wrap">
					<svg class="lp-hub-lines" viewBox="0 0 880 230" fill="none" aria-hidden="true">
						<path d="M235 46 H318 V100 H342" stroke="#60A5FA" stroke-width="1.6" />
						<path d="M235 184 H318 V130 H342" stroke="#818CF8" stroke-width="1.6" />
						<path d="M645 46 H562 V100 H538" stroke="#34D399" stroke-width="1.6" />
						<path d="M645 184 H562 V130 H538" stroke="#22D3EE" stroke-width="1.6" />
					</svg>

					<div class="lp-hub-col">
						<div class="lp-hub-node"><span class="lp-nd blue"></span>AD / Entra SSO</div>
						<div class="lp-hub-node"><span class="lp-nd indigo"></span>2FA (OTP) Auth</div>
					</div>

					<div class="lp-hub-center">
						<span class="lp-hub-tag">My Approvals Inbox</span>
						<div class="lp-hub-big">100% Auditable</div>
						<div class="lp-hub-sub">PRs • RFQ Awards • POs</div>
						<span class="lp-pill-green sm">Oracle ERP Synced {@render chkIcon()}</span>
					</div>

					<div class="lp-hub-col">
						<div class="lp-hub-node"><span class="lp-nd green"></span>Audit Trail Logs</div>
						<div class="lp-hub-node"><span class="lp-nd cyan"></span>Role Permissions</div>
					</div>
				</div>
			</div>
		</section>

		<!-- 6. 24/7 Support & SLA Guarantee -->
		<section class="lp-sec lp-sup-sec" id="lpSupport">
			<div class="lp-glow lp-g-mint-l" aria-hidden="true"></div>
			<svg class="lp-wave-svg bottom" viewBox="0 0 1440 160" preserveAspectRatio="none" aria-hidden="true">
				<defs>
					<linearGradient id="lpWaveG2" x1="0%" y1="0%" x2="100%" y2="0%">
						<stop offset="0%" stop-color="#38BDF8" stop-opacity="0.4" />
						<stop offset="55%" stop-color="#60A5FA" stop-opacity="0.42" />
						<stop offset="100%" stop-color="#8B5CF6" stop-opacity="0.42" />
					</linearGradient>
				</defs>
				<path d="M-20,65 C300,155 620,10 920,105 C1180,175 1340,45 1460,30" fill="none" stroke="url(#lpWaveG2)" stroke-width="2" />
			</svg>
			<div class="lp-inner">
				<div class="lp-sup-box">
					<div class="lp-sup-left">
						<span class="lp-pill-green sm"><span class="lp-live-dot sm"></span>24/7 Hour Dedicated Support</span>
						<h2 class="lp-h2 left">
							Round-the-Clock Enterprise<br /><span class="blue">Support &amp; SLA Guarantee</span>
						</h2>
						<p class="lp-sec-sub left">
							Our dedicated source-to-pay engineers and supplier onboarding specialists are available 24/7/365 via live chat, hotline, and priority incident desk.
						</p>
						<button
							type="button"
							class="lp-btn-blue"
							onclick={() => showToast('24/7 Enterprise Support desk is online — hotline: +880 9610-000247', 'info')}
						>
							Talk to 24/7 Support →
						</button>
					</div>

					<div class="lp-sup-right">
						<div class="lp-sup-item">
							<span class="lp-si-ic cyan">24/7</span>
							<div class="lp-si-body">
								<strong>24/7 Live Tender &amp; Bid Opening Desk</strong>
								<span>Real-time assistance during live RFQ closings &amp; committee unsealing</span>
							</div>
							<span class="lp-pill-green xs"><span class="lp-live-dot xs"></span>Online Now</span>
						</div>
						<div class="lp-sup-item">
							<span class="lp-si-ic blue">15m</span>
							<div class="lp-si-body">
								<strong>&lt; 15 Minutes Critical SLA Response</strong>
								<span>Direct phone, WhatsApp &amp; dedicated Slack/Teams escalation channel</span>
							</div>
							<span class="lp-pill-soft blue xs">99.98% SLA</span>
						</div>
						<div class="lp-sup-item">
							<span class="lp-si-ic lav">VIP</span>
							<div class="lp-si-body">
								<strong>Dedicated Supplier Helpdesk &amp; ERP Engineers</strong>
								<span>24-hour vendor training, KYC verification &amp; Oracle PO sync monitoring</span>
							</div>
							<span class="lp-pill-soft indigo xs">Included</span>
						</div>
					</div>
				</div>
			</div>
		</section>

		<!-- 7. Direct ERP Integration -->
		<section class="lp-sec lp-erp-sec">
			<div class="lp-inner">
				<div class="lp-erp-grid">
					<div>
						<span class="lp-kicker-pill teal">Direct ERP Integration</span>
						<h2 class="lp-h2 left">Post Approved Orders<br />Within <span class="blue">Seconds</span></h2>
						<p class="lp-sec-sub left">
							Eliminate manual double-entry. Approved Purchase Orders sync automatically to Oracle ERP with full tax, budget, and GL mapping.
						</p>
					</div>
					<div class="lp-erp-card">
						<div class="lp-e-head">
							<div class="lp-e-hl">
								<span class="lp-sc-badge solid-indigo">PO</span>
								<strong>Oracle ERP PO Sync</strong>
							</div>
							<span class="lp-pill-green sm">Synced {@render chkIcon()}</span>
						</div>
						<div class="lp-e-po">PO-2026-0881</div>
						<div class="lp-e-vendor">
							<strong>Meghna Foil &amp; Packaging Ltd.</strong>
							<span>Status: Posted to Oracle ERP Ledger • Dispatched</span>
						</div>
						<button
							type="button"
							class="lp-btn-blue full"
							onclick={() => showToast('Official PO copy PO-2026-0881 queued for download.', 'success')}
						>
							Download Official PO Copy
						</button>
					</div>
				</div>

				<div class="lp-chk-pills">
					<span class="lp-cp teal">{@render chkIcon()}Purchase Requisition</span>
					<span class="lp-cp blue">{@render chkIcon()}Sealed Quotation Vault</span>
					<span class="lp-cp green">{@render chkIcon()}Multi-Level Approvals</span>
					<span class="lp-cp indigo">{@render chkIcon()}Oracle ERP &amp; SSO</span>
				</div>
			</div>
		</section>

		<!-- 8. NEOS AI Intelligence -->
		<section class="lp-sec lp-ai-sec" id="lpAi">
			<div class="lp-inner">
				<div class="lp-ai-box">
					<span class="lp-ai-kicker">{@render sparkIcon()}<span>Built-In Procurement AI</span></span>
					<h2 class="lp-h2 left sm-mb">Smarter Decisions with <span class="grad">NEOS AI Intelligence</span></h2>
					<p class="lp-sec-sub left">
						Embedded machine learning analyzes supplier quotes, flags pricing anomalies, and recommends optimal L1 awards automatically.
					</p>

					<div class="lp-ai-grid">
						<article class="lp-ai-card">
							<span class="lp-ai-ic lav">{@render sparkIcon()}</span>
							<h3>AI Bid Anomaly &amp; Cartel Detection</h3>
							<p>Automatically detects abnormal price clustering, hidden tax discrepancies, and outlier quotes.</p>
							<span class="lp-ai-pill lav">Real-Time Risk Score</span>
						</article>
						<article class="lp-ai-card">
							<span class="lp-ai-ic cyan">AI</span>
							<h3>Automated CS &amp; L1 Recommendation</h3>
							<p>Evaluates True Landed Cost, delivery lead time, and vendor QA history to rank best-value bids.</p>
							<span class="lp-ai-pill cyan">99.4% Ranking Accuracy</span>
						</article>
						<article class="lp-ai-card">
							<span class="lp-ai-ic mint">
								<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
									<path d="M7 17L17 7M9 7h8v8" />
								</svg>
							</span>
							<h3>Predictive LPP &amp; Negotiation Target</h3>
							<p>Benchmarks quotes against Last Purchase Price and suggests optimal V2 counter-offer targets.</p>
							<span class="lp-ai-pill mint">Avg. 4.8% Extra Savings</span>
						</article>
					</div>
				</div>
			</div>
		</section>

		<!-- 9. Subscription Plans -->
		<section class="lp-sec lp-price-sec" id="lpPricing">
			<div class="lp-glow lp-g-cyan-mid" aria-hidden="true"></div>
			<div class="lp-inner center">
				<span class="lp-kicker-pill blue">Flexible SaaS Plans</span>
				<h2 class="lp-h2">Subscription Plans</h2>
				<p class="lp-sec-sub">Select a plan to proceed to payment and activate your organization portal immediately.</p>

				<div class="lp-price-grid">
					<article class="lp-p-card">
						<div class="lp-p-head">
							<strong>Monthly</strong>
							<span class="lp-pill-soft cyan xs">Starter</span>
						</div>
						<div class="lp-p-amt">BDT 18,000<span>/ month</span></div>
						<p class="lp-p-desc">For growing procurement teams getting started with digital PR &amp; RFQ workflows.</p>
						<div class="lp-p-hr"></div>
						<ul class="lp-p-list">
							<li>{@render chkIcon('lp-chk blue')}Up to 15 System Users</li>
							<li>{@render chkIcon('lp-chk blue')}PR, RFQ &amp; Quotation Vault</li>
							<li>{@render chkIcon('lp-chk blue')}2FA (OTP) &amp; Email Notifications</li>
							<li>{@render chkIcon('lp-chk blue')}24/7 Standard Email &amp; Chat Support</li>
						</ul>
						<button type="button" class="lp-p-btn outline" onclick={goLogin}>Proceed to Subscription</button>
					</article>

					<article class="lp-p-card pop">
						<div class="lp-p-head">
							<strong>Yearly</strong>
							<div class="lp-p-tags">
								<span class="lp-pill-green xs">Save BDT 36K</span>
								<span class="lp-pill-soft blue xs">Popular</span>
							</div>
						</div>
						<div class="lp-p-amt">BDT 180,000<span>/ year</span></div>
						<p class="lp-p-desc">Full Source-to-Pay suite with custom approval groups and supplier onboarding.</p>
						<div class="lp-p-hr"></div>
						<ul class="lp-p-list">
							<li>{@render chkIcon('lp-chk blue')}Up to 50 System Users</li>
							<li>{@render chkIcon('lp-chk blue')}Unlimited RFQs &amp; Sealed Vault</li>
							<li>{@render chkIcon('lp-chk blue')}Supplier Invite &amp; Master Data</li>
							<li>{@render chkIcon('lp-chk blue')}24/7 Priority Phone &amp; WhatsApp Support</li>
						</ul>
						<button type="button" class="lp-p-btn blue" onclick={goLogin}>Proceed to Subscription →</button>
					</article>

					<article class="lp-p-card dark">
						<div class="lp-p-head">
							<strong>Corporate</strong>
							<span class="lp-p-ent">Enterprise</span>
						</div>
						<div class="lp-p-amt white">BDT 480,000<span>/ year</span></div>
						<p class="lp-p-desc dark">Dedicated enterprise instance with AD/SSO, Oracle ERP sync, and custom subdomain.</p>
						<div class="lp-p-hr dark"></div>
						<ul class="lp-p-list dark">
							<li>{@render chkIcon('lp-chk mint')}100+ System Users &amp; Unlimited RFQs</li>
							<li>{@render chkIcon('lp-chk mint')}AD / Microsoft Entra SSO Integration</li>
							<li>{@render chkIcon('lp-chk mint')}Oracle ERP PO Sync &amp; Audit Trail</li>
							<li>{@render chkIcon('lp-chk mint')}24/7 Dedicated Account Engineer (&lt;15m SLA)</li>
						</ul>
						<button type="button" class="lp-p-btn grad" onclick={goLogin}>Proceed to Subscription →</button>
					</article>
				</div>
			</div>
		</section>

		<!-- 10. Bottom Indigo CTA Banner -->
		<section class="lp-sec lp-cta-sec">
			<div class="lp-inner">
				<div class="lp-cta-banner">
					<div class="lp-cb-shape l" aria-hidden="true"></div>
					<div class="lp-cb-shape r" aria-hidden="true"></div>
					<h2>Activate Your Organization Portal<br />in Just 4 Minutes</h2>
					<div class="lp-hero-cta-shell dark">
						<button type="button" class="lp-cta-dark" onclick={goLogin}>
							{@render playIcon()}
							<span>Create Free Account</span>
						</button>
						<button type="button" class="lp-cta-glass" onclick={goLogin}>
							Sign In to Existing Portal →
						</button>
					</div>
				</div>
			</div>
		</section>

		<!-- 11. Footer -->
		<footer class="lp-footer">
			<div class="lp-footer-inner">
				<div class="lp-footer-grid">
					<div>
						<div class="lp-brand" style="margin-bottom:14px">
							<div class="lp-brand-mark">{@render chevronLogo()}</div>
							<div class="lp-brand-name">NEOS E-Procurement</div>
						</div>
						<p class="lp-foot-desc">
							Enterprise Source-to-Pay SaaS connecting requesters, SCM officers, approval committees, and suppliers.
						</p>
					</div>
					<div>
						<h4>Platform</h4>
						<button type="button" onclick={() => scrollTo('lpFeatures')}>Purchase Requisition</button>
						<button type="button" onclick={() => scrollTo('lpFeatures')}>Sealed Quotation Vault</button>
						<button type="button" onclick={() => scrollTo('lpFeatures')}>Multi-Level Approvals</button>
						<button type="button" onclick={() => scrollTo('lpAi')}>Oracle ERP &amp; SSO</button>
					</div>
					<div>
						<h4>Portal Access</h4>
						<button type="button" onclick={goLogin}>Sign Up / Start Trial</button>
						<button type="button" onclick={goLogin}>Organization Sign In</button>
						<button type="button" onclick={() => scrollTo('lpPricing')}>Subscription Plans</button>
						<button type="button" onclick={() => scrollTo('lpSupport')}>24/7 Support Desk</button>
					</div>
					<div>
						<h4>Security &amp; SLA</h4>
						<span>AD / Microsoft Entra SSO</span>
						<span>2FA (OTP) Verification</span>
						<span>99.98% Uptime Guarantee</span>
					</div>
				</div>
				<div class="lp-footer-bottom">
					<span>© 2026 - All right reserved by Neoscoder</span>
					<span>24/7 Enterprise Support Active</span>
				</div>
			</div>
		</footer>
	</div>
</div>
