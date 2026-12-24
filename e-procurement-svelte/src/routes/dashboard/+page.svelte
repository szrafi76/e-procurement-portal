<script>
	import { goto } from '$app/navigation';
	import { EPROC_DATA } from '$lib/data/eprocData.js';
	import {
		appState,
		ROUTE_TO_PATH,
		getPeriod,
		formatBdtValue,
		openModal,
		closeModal,
		showToast,
		runSync,
		getNow12Hour
	} from '$lib/stores/app.svelte.js';

	let periodOpen = $state(false);

	const user = $derived(EPROC_DATA.users[appState.userRole] || EPROC_DATA.users.md);
	const period = $derived(getPeriod());

	const maxVal = $derived(
		Math.max(...period.trend.map((d) => (appState.legendMode === 'previous' ? d.prev : d.value)))
	);
	const avgVal = $derived(
		period.trend.reduce((s, d) => s + (appState.legendMode === 'previous' ? d.prev : d.value), 0) /
			period.trend.length
	);
	const thresholdBottom = $derived(24 + Math.min(Math.max((avgVal / maxVal) * 100, 20), 82));
	const activeBar = $derived(period.trend[appState.activeBarIndex] || period.trend[0]);
	const activeBarVal = $derived(appState.legendMode === 'previous' ? activeBar.prev : activeBar.value);
	const tooltipLeft = $derived(Math.min(Math.max(((appState.activeBarIndex + 0.5) / 6) * 100, 21), 79));
	const maxLakh = $derived(Math.max(...period.categories.map((c) => c.valueLakh)));
	const pendingApprovalCount = $derived(
		appState.attentionItems.filter((i) => i.type !== 'sync_skipped').length
	);

	function go(route) {
		goto(ROUTE_TO_PATH[route] || '/dashboard');
	}

	function sparkPts(vals) {
		const w = 112,
			h = 48,
			pad = 4;
		const max = Math.max(...vals),
			min = Math.min(...vals),
			span = Math.max(max - min, 1);
		const pts = vals.map((v, i) => [
			pad + (i / (vals.length - 1)) * (w - pad * 2),
			h - pad - ((v - min) / span) * (h - pad * 2)
		]);
		const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
		const lastX = pts[pts.length - 1][0];
		const firstX = pts[0][0];
		return { d, area: `${d} L${lastX},${h} L${firstX},${h} Z` };
	}

	const sparkColors = {
		blue: ['#2563EB', '#3B82F6'],
		cyan: ['#0284C7', '#38BDF8'],
		purple: ['#6366F1', '#818CF8'],
		green: ['#16A34A', '#4ADE80']
	};

	function handleAttention(item) {
		if (item.route) {
			go(item.route);
			return;
		}
		if (item.type === 'bid_opening') {
			const esc = (s) =>
				String(s ?? '')
					.replace(/&/g, '&amp;')
					.replace(/</g, '&lt;')
					.replace(/>/g, '&gt;');
			openModal({
				title: `Unlock Sealed Bids — ${item.rfqCode}`,
				subtitle: `${item.title} • ${item.quotes.length} vendor submissions`,
				bodyHtml:
					`<div class="info-strip">Dual-custody audit log will record ${esc(user.name)} opening sealed bids at ${getNow12Hour()}.</div>` +
					item.quotes
						.map(
							(q) =>
								`<div class="quote-row ${q.winner ? 'winner' : ''}"><div><div class="cell-primary">${esc(q.vendor)}</div><div class="cell-sub">${esc(q.leadTime)} · Rating ${q.rating} ★</div></div><strong>${esc(q.amount)}</strong></div>`
						)
						.join(''),
				footerHtml: `<button class="btn btn-outline btn-sm" id="mCancel">Cancel</button><button class="btn btn-primary btn-sm" id="mUnlock">Confirm &amp; Move to Evaluation</button>`
			});
			const c = document.getElementById('mCancel');
			const u = document.getElementById('mUnlock');
			if (c) c.onclick = closeModal;
			if (u) {
				u.onclick = () => {
					appState.attentionItems = appState.attentionItems.filter((x) => x.id !== item.id);
					closeModal();
					showToast(`Sealed bids unlocked for ${item.rfqCode} at ${getNow12Hour()}.`);
				};
			}
		}
	}

	function showTrendDetails() {
		openModal({
			title: `Monthly Requisition Trend — ${period.label}`,
			subtitle: 'Approved value comparison across plants (BDT Crore)',
			bodyHtml: `<table class="data-table" style="min-width:100%"><thead><tr><th>Month</th><th>Current</th><th>Previous</th><th>Reqs</th></tr></thead><tbody>${period.trend
				.map(
					(d) =>
						`<tr><td class="cell-primary">${d.full}</td><td><strong>BDT ${d.value.toFixed(2)} Cr</strong></td><td>BDT ${d.prev.toFixed(2)} Cr</td><td>${d.reqs}</td></tr>`
				)
				.join('')}</tbody></table>`,
			footerHtml: `<button class="btn btn-primary btn-sm" id="tdClose">Done</button>`
		});
		const btn = document.getElementById('tdClose');
		if (btn) btn.onclick = closeModal;
	}

	function onDocClick(e) {
		if (!e.target.closest('.period-wrap')) periodOpen = false;
	}
</script>

<svelte:document onclick={onDocClick} />

<div id="dashboardView">
	<div class="greeting-row">
		<div>
			<h1 class="greeting-title">Good morning, {user.first}</h1>
			<p class="greeting-sub">Wednesday, Dec 9, 2026 • Here is your procurement summary for today</p>
		</div>
		<div class="period-wrap">
			<button
				class="period-btn"
				type="button"
				aria-haspopup="listbox"
				aria-expanded={periodOpen}
				onclick={(e) => {
					e.stopPropagation();
					periodOpen = !periodOpen;
				}}
			>
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
					<rect x="3" y="4" width="18" height="18" rx="2" />
					<path d="M16 2v4M8 2v4M3 10h18" />
				</svg>
				<span>{period.label}</span>
				<svg class="period-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
					<path d="M6 9l6 6 6-6" />
				</svg>
			</button>
			<div class="dropdown-menu period-menu" class:open={periodOpen} role="listbox">
				{#each EPROC_DATA.periods as p (p.id)}
					<button
						type="button"
						class="dropdown-option"
						class:selected={p.id === appState.periodId}
						onclick={() => {
							appState.periodId = p.id;
							periodOpen = false;
						}}
					>
						{p.label}
					</button>
				{/each}
			</div>
		</div>
	</div>

	<section class="kpi-grid" aria-label="Key performance indicators">
		{#each period.kpis as k, i (k.label)}
			{@const s = sparkPts(k.spark)}
			{@const [stroke, fill] = sparkColors[k.tone] || sparkColors.blue}
			<article class="kpi-card" onclick={() => go(k.route)}>
				<div class="kpi-top">
					<span class="kpi-icon {k.tone}">
						{#if k.icon === 'doc'}
							<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
								<path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
								<path d="M14 2v6h6M8 13h8M8 17h5" />
							</svg>
						{:else if k.icon === 'pulse'}
							<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
								<path d="M22 12h-4l-3 9L9 3l-3 9H2" />
							</svg>
						{:else if k.icon === 'eval'}
							<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
								<rect x="4" y="3" width="16" height="18" rx="2" />
								<path d="M8 7h8M8 11h8M8 15h4" />
							</svg>
						{:else}
							<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
								<circle cx="12" cy="8" r="6" />
								<path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11" />
							</svg>
						{/if}
					</span>
					<span class="kpi-label">{k.label}</span>
				</div>
				<div class="kpi-body">
					<div class="kpi-metrics">
						<div class="kpi-value-row">
							<span class="kpi-value">{k.value}</span>
							<span class="kpi-pill {k.pillTone}">{k.pill}</span>
						</div>
						<span class="kpi-foot">{k.foot}</span>
					</div>
					<svg class="kpi-spark" viewBox="0 0 112 48" preserveAspectRatio="none">
						<defs>
							<linearGradient id="sg-{i}" x1="0" y1="0" x2="0" y2="1">
								<stop offset="0%" stop-color={fill} stop-opacity=".22" />
								<stop offset="100%" stop-color={fill} stop-opacity="0" />
							</linearGradient>
						</defs>
						<path d={s.area} fill="url(#sg-{i})" />
						<path d={s.d} fill="none" {stroke} stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
					</svg>
				</div>
			</article>
		{/each}
	</section>

	<section class="bento-grid">
		<div class="bento-col bento-col-left">
			<article class="card attention-card">
				<div class="card-header">
					<h2 class="card-title">Needs Your Attention</h2>
					<span class="pill-count">
						{appState.attentionItems.length} {appState.attentionItems.length === 1 ? 'Item' : 'Items'}
					</span>
				</div>
				<div class="attention-list">
					{#if appState.attentionItems.length > 0}
						{#each appState.attentionItems as item (item.id)}
							{#if item.type === 'sync_skipped'}
								<div class="attention-item highlight-amber">
									<div class="attention-item-title">{item.title}</div>
									<p class="attention-item-sub">{item.subtitle}</p>
									<button class="attention-action-link" onclick={() => handleAttention(item)}>
										{item.actionLabel}
									</button>
								</div>
							{:else}
								{@const btnCls =
									item.actionStyle === 'primary'
										? 'btn btn-primary btn-xs'
										: item.actionStyle === 'outline-green'
											? 'btn btn-outline-green btn-xs'
											: 'btn btn-outline-blue btn-xs'}
								<div class="attention-item" class:highlight-blue={item.highlight === 'blue'}>
									<div class="attention-item-top">
										<span class="tag-pill tag-{item.tagTone}">{item.tag}</span>
										<span class={item.metaTone === 'red' ? 'meta-red' : 'meta-muted'}>{item.meta}</span>
									</div>
									<div class="attention-item-body">
										<div>
											<div class="attention-item-title">{item.title}</div>
											<p class="attention-item-sub">{item.subtitle}</p>
										</div>
										<button class={btnCls} onclick={() => handleAttention(item)}>{item.actionLabel}</button>
									</div>
								</div>
							{/if}
						{/each}
					{:else}
						<div class="attention-empty">All caught up! No pending actions.</div>
					{/if}
				</div>
				<button class="card-footer-link" onclick={() => go('approvals')}>
					View All Pending Approvals ({pendingApprovalCount}) →
				</button>
			</article>

			<article class="card sync-card">
				<div class="sync-main">
					<div class="sync-info">
						<div class="sync-status-row">
							<span class="pulse-dot" class:syncing={appState.syncing}></span>
							<span class="sync-title">{appState.syncing ? 'Sync Service: Running...' : 'Sync Service: Healthy'}</span>
						</div>
						<p class="sync-sub">Last run at {appState.lastSyncTime} • Materials, Plants, Vendors &amp; POs synced</p>
						<p class="sync-meta">
							<span class="sync-meta-dot"></span>
							<span>6 of 7 master modules up to date</span>
						</p>
					</div>
					<button class="btn btn-outline btn-sm sync-btn" class:spinning={appState.syncing} onclick={runSync}>
						<svg class="sync-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
							<path d="M23 4v6h-6" />
							<path d="M1 20v-6h6" />
							<path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" />
						</svg>
						<span>Run Sync</span>
					</button>
				</div>
			</article>
		</div>

		<div class="bento-col bento-col-mid">
			<article class="card trend-card">
				<div class="card-header">
					<div>
						<h2 class="card-title">Monthly Requisition Trend</h2>
						<p class="card-subtitle">Total approved value across plants (BDT Crore)</p>
					</div>
					<button class="btn btn-soft-neutral btn-xs" onclick={showTrendDetails}>See Details</button>
				</div>
				<div class="trend-legend">
					<button
						class="legend-item"
						class:active={appState.legendMode === 'previous'}
						onclick={() => (appState.legendMode = 'previous')}
					>
						<span class="legend-dot legend-dot-prev"></span>
						<span>Previous</span>
					</button>
					<button
						class="legend-item"
						class:active={appState.legendMode === 'current'}
						onclick={() => (appState.legendMode = 'current')}
					>
						<span class="legend-dot legend-dot-curr"></span>
						<span>Current Peak</span>
					</button>
				</div>
				<div class="chart-area">
					<div class="chart-threshold" style="bottom:{thresholdBottom}px"></div>
					<div class="chart-tooltip" role="status" style="left:{tooltipLeft}%">
						<div class="tooltip-label">
							{activeBar.full} • {appState.legendMode === 'previous' ? 'Previous' : activeBar.peak ? 'Peak Volume' : 'Approved'}
						</div>
						<div class="tooltip-value">BDT {activeBarVal.toFixed(2)} Crore</div>
						<div class="tooltip-sub">{activeBar.reqs} active requisitions</div>
					</div>
					<div class="bars-row">
						{#each period.trend as d, i (d.month)}
							{@const val = appState.legendMode === 'previous' ? d.prev : d.value}
							<button
								type="button"
								class="bar-col"
								class:active={i === appState.activeBarIndex}
								onmouseenter={() => (appState.activeBarIndex = i)}
								onclick={() => (appState.activeBarIndex = i)}
							>
								<div class="bar-track">
									<div class="bar-fill" style="height:{Math.max(24, Math.round((val / maxVal) * 124))}px"></div>
								</div>
								<span class="bar-label">{d.month}</span>
							</button>
						{/each}
					</div>
				</div>
			</article>

			<article class="card schedule-card">
				<div class="card-header">
					<h2 class="card-title">This Week's Schedule</h2>
					<button class="text-link" onclick={() => (appState.selectedDayKey = '9')}>Dec 9 – 15</button>
				</div>
				<div class="calendar-strip">
					{#each EPROC_DATA.weekDays as d (d.key)}
						<button
							class="cal-day"
							class:active={d.key === appState.selectedDayKey}
							onclick={() => (appState.selectedDayKey = d.key)}
						>
							<span class="cal-dow">{d.dow}</span>
							<span class="cal-num">{d.num}</span>
							<span class="cal-dot" class:visible={d.hasDot}></span>
						</button>
					{/each}
				</div>
				<div class="schedule-list">
					{#each appState.schedule as ev (ev.code)}
						<div
							class="schedule-row"
							class:dimmed={appState.selectedDayKey !== '9' && ev.dayKey !== appState.selectedDayKey}
							onclick={() => go('rfqs')}
						>
							<div>
								<div class="schedule-title">{ev.title}</div>
								<div class="schedule-code">{ev.code}</div>
							</div>
							<div class="schedule-right">
								{#if ev.noteType === 'draft'}
									<span class="draft-pill">Draft</span>
								{:else}
									<div class="schedule-date">{ev.date}</div>
									<div class="schedule-note {ev.noteType}">{ev.note}</div>
								{/if}
							</div>
						</div>
					{/each}
				</div>
			</article>
		</div>

		<div class="bento-col bento-col-right">
			<article class="card category-card">
				<div class="card-header">
					<div>
						<h2 class="card-title">Open Requisitions</h2>
						<p class="card-subtitle">Breakdown by material category (Total: {period.totalLabel})</p>
					</div>
					<button
						class="text-link"
						onclick={() => {
							appState.rfqWiz = null;
							appState.rfqStep = 1;
							go('rfq-builder');
						}}
					>
						Start RFQ →
					</button>
				</div>
				<div class="category-list">
					{#each period.categories as c (c.name)}
						<div
							class="category-item"
							onclick={() => {
								appState.categoryFilter = c.name;
								appState.reqTab = 'Open';
								go('requisitions');
							}}
						>
							<div class="category-top">
								<span class="category-name">{c.name}</span>
								<span class="category-val">{formatBdtValue(c.valueLakh)}</span>
							</div>
							<div class="progress-track">
								<div
									class="progress-fill"
									style="width:{Math.max(4, Math.round((c.valueLakh / maxLakh) * 100))}%"
								></div>
							</div>
						</div>
					{/each}
				</div>
				<button
					class="btn btn-soft-blue btn-block"
					onclick={() => {
						appState.categoryFilter = null;
						appState.reqTab = 'Open';
						go('requisitions');
					}}
				>
					View All {period.totalReqs} Requisitions →
				</button>
			</article>
		</div>
	</section>
</div>
