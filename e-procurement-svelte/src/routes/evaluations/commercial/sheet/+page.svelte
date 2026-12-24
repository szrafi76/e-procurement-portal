<script>
	import { goto } from '$app/navigation';
	import { EPROC_DATA } from '$lib/data/eprocData.js';
	import { fmtMoney } from '$lib/utils/format.js';
	import { appState, showToast } from '$lib/stores/app.svelte.js';

	const c = EPROC_DATA.commSheet;
	let regretChecked = $state(false);

	const tab = $derived(appState.commTab || 'comparison');
	const mode = $derived(appState.commMode || 'vendor');
	const dec = $derived(appState.commDec ?? 2);

	const vendorHeaderName = (name) => {
		const parts = String(name || '').split(' ');
		return parts[0] === 'Delta' ? 'Delta Agro Foods' : parts.slice(0, 2).join(' ');
	};

	const approvalMeta = [
		{
			code: 'RFQ-1037/1',
			lines: [
				'Refined sugar, ICUMSA 45 (100231)',
				'Budget: 33,92,000 · Plant: Dhaka beverage plant',
				'IO#: IO-4340 · PR creator: Asif Mahmud',
				'Quantity: 25,000 KG'
			],
			badge: 'Commercial approval in progress',
			badgeCls: 'amber',
			approverNote: 'Tanvir Ahmed + Rehana Akter',
			breakdowns: [
				{ rows: [['Raw material', '81.00'], ['Processing', '15.65'], ['Packing', '7.84'], ['Freight to plant', '10.45'], ['Overhead and margin', '14.48'], ['Multiplier', '1']], share: '30% · Qty 7,500' },
				{ rows: [['Raw material', '78.37'], ['Processing', '15.17'], ['Packing', '7.58'], ['Freight to plant', '10.11'], ['Overhead and margin', '15.17'], ['Multiplier', '1']], share: '70% · Qty 17,500' },
				{ rows: [['Raw material', '77.77']], share: '' },
				{ rows: [], share: '' },
				{ rows: [], share: '' }
			]
		},
		{
			code: 'RFQ-1037/2',
			lines: [
				'Palm olein, RBD (100402)',
				'Budget: 83,47,500 · Plant: Chattogram food plant',
				'IO#: IO-4340 · PR creator: Nusrat Jahan',
				'Quantity: 45,000 L'
			],
			badge: 'Technical approved',
			badgeCls: 'green',
			approverNote: '',
			breakdowns: [
				{ rows: [], share: '' },
				{ rows: [], share: '' },
				{ rows: [], share: '100% · Qty 45,000' },
				{ rows: [], share: '' },
				{ rows: [], share: '' }
			]
		},
		{
			code: 'RFQ-1037/3',
			lines: [
				'Natural vanilla flavour (100517)',
				'Budget: 5,04,560 · PR creator: Asif Mahmud'
			],
			badge: 'Commercial approved',
			badgeCls: 'green',
			approverNote: '',
			breakdowns: [
				{ rows: [], share: '100% · Qty 200' },
				{ rows: [], share: '' },
				{ rows: [], share: '' },
				{ rows: [], share: '' },
				{ rows: [], share: '' }
			]
		}
	];
</script>

{#snippet chev()}
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6" /></svg>
{/snippet}

<div class="cc-page-shell">
	<div class="cc-header">
		<div>
			<h1 class="cc-title">{c.title}</h1>
			<p class="cc-subtitle">{tab === 'approval' ? 'RFQ-1037 · Commercial approval' : c.subtitle}</p>
		</div>
		<div class="cc-head-actions">
			<button type="button" class="cc-head-btn" onclick={() => window.print()}>Print</button>
			<button type="button" class="cc-head-btn" onclick={() => goto('/rfqs')}>RFQ</button>
		</div>
	</div>

	<div class="cc-tabs" role="tablist">
		<button type="button" class={['cc-tab', tab === 'comparison' && 'active']} onclick={() => (appState.commTab = 'comparison')}>
			Comparison
		</button>
		<button type="button" class={['cc-tab', tab === 'approval' && 'active']} onclick={() => (appState.commTab = 'approval')}>
			Approval
		</button>
	</div>

	{#if tab === 'comparison'}
		<div class="cc-vendor-grid">
			{#each c.vendors as v, i (v.code)}
				<div class={['cc-v-card', v.best ? 'best' : i === 0 ? 'rank2' : '']}>
					<div class="cc-v-top">
						<div class="cc-v-id">
							<span class={['cc-v-av', v.best && 'green']}>{v.abbr}</span>
							<div style="min-width:0">
								<div class="cc-v-name" title={v.name}>{v.name}</div>
								<div class="cc-v-lines">{v.lines}</div>
							</div>
						</div>
						{#if v.rank}
							<span class={['cc-rank-pill', v.best && 'best']}>{v.rank}</span>
						{/if}
					</div>
					<div class="cc-v-total">{v.total}</div>
					<div class={['cc-v-note', v.best && 'green']}>{v.note}</div>
				</div>
			{/each}
		</div>

		<div class="cc-card">
			<div class="cc-card-bar">
				<span class="cc-bar-note">
					Prices in BDT. <strong>L1</strong> marks the lowest unit price; the amber tag shows who holds the award.
				</span>
				<div class="cc-dec-wrap">
					<span>Decimal places</span>
					<div class="cc-dec-sel-wrap">
						<select
							class="cc-dec-sel"
							aria-label="Decimal places"
							value={dec}
							onchange={(e) => (appState.commDec = Number(e.target.value))}
						>
							<option value={0}>0</option>
							<option value={2}>2</option>
						</select>
						{@render chev()}
					</div>
				</div>
			</div>

			<div class="cc-table-wrap">
				<table class="cc-table">
					<thead>
						<tr>
							<th style="min-width:255px">Item</th>
							{#each c.vendors as v (v.code)}
								<th style="min-width:142px">{vendorHeaderName(v.name)} <span class="code">({v.code})</span></th>
							{/each}
							<th style="min-width:170px">Comments</th>
						</tr>
					</thead>
					<tbody>
						{#each c.items as it, idx (it.name)}
							<tr>
								<td>
									<div class="cc-item-name">{it.name}</div>
									<div class="cc-item-meta">{it.meta}</div>
									<div class="cc-item-sub">{it.sub}</div>
								</td>
								{#each it.cells as cell}
									{#if cell.failed}
										<td class="cc-fail-cell">Not cleared technically</td>
									{:else}
										<td class={['cc-num', cell.l1 && 'cc-l1-bg']}>
											<div class={['cc-unit-row', cell.l1 && 'green']}>
												<span>{fmtMoney(cell.unit, dec)}</span>
												{#if cell.l1}<span class="cc-l1-tag">L1</span>{/if}
											</div>
											<div class="cc-line-amt">{fmtMoney(cell.total, dec)}</div>
											<div class={['cc-diff', cell.diffTone === 'green' ? 'green' : 'red']}>{cell.diff}</div>
											{#if cell.split}<span class="cc-split-pill">{cell.split}</span>{/if}
										</td>
									{/if}
								{/each}
								<td>
									{#if idx === 0}
										<div class="cc-comment-author">Rehana Akter <span class="cc-comment-cnt">1</span></div>
										<div class="cc-comment-text">Split 70/30 keeps supply safe and stays inside budget.</div>
									{:else}
										<span style="color:#94A3B8">—</span>
									{/if}
								</td>
							</tr>
						{/each}
						<tr class="cc-sum-row">
							<td>Total</td>
							{#each c.totals as t}<td class="cc-num">{fmtMoney(t, dec)}</td>{/each}
							<td></td>
						</tr>
						<tr class="cc-sum-row muted">
							<td>Additional charges</td>
							{#each c.charges as t}<td class="cc-num">{fmtMoney(t, dec)}</td>{/each}
							<td></td>
						</tr>
						<tr class="cc-grand-row">
							<td>Grand total</td>
							{#each c.grands as t, i}
								<td class={['cc-num', i === 2 && 'cc-grand-green']}>
									<div>{fmtMoney(t, dec)}</div>
									{#if [1, 3, 4].includes(i)}
										<div class="cc-sub-lines">2 of 3 lines</div>
									{/if}
								</td>
							{/each}
							<td></td>
						</tr>
					</tbody>
				</table>
			</div>
		</div>

		<p class="cc-footnote">
			Totals count only the lines a vendor is technically cleared for. Ranking compares vendors that cover every line.
		</p>
	{:else}
		<div class="apv-subbar">
			<span class="apv-subbar-title">Commercial comparison · {mode === 'vendor' ? 'Vendor view' : 'Offer view'}</span>
			<div class="apv-subbar-right">
				<div class="cc-dec-wrap">
					<span>Decimal places</span>
					<div class="cc-dec-sel-wrap">
						<select
							class="cc-dec-sel"
							aria-label="Decimal places"
							value={dec}
							onchange={(e) => (appState.commDec = Number(e.target.value))}
						>
							<option value={0}>0</option>
							<option value={2}>2</option>
						</select>
						{@render chev()}
					</div>
				</div>
				<div class="apv-mode-toggle" role="tablist">
					<button type="button" class={['apv-mode-btn', mode === 'vendor' && 'active']} onclick={() => (appState.commMode = 'vendor')}>
						Vendor view
					</button>
					<button type="button" class={['apv-mode-btn', mode === 'offer' && 'active']} onclick={() => (appState.commMode = 'offer')}>
						Offer view
					</button>
				</div>
			</div>
		</div>

		<div class="apv-table-card">
			<div class="apv-table-wrap">
				<table class="apv-table">
					<thead>
						<tr>
							<th style="width:44px">SL</th>
							<th style="min-width:240px">Item name &amp; details</th>
							{#each c.vendors as v (v.code)}
								<th style="min-width:176px">
									{v.name} ({v.code})
									<span class="apv-th-sub">BDT (Bangladeshi Taka): 1</span>
								</th>
							{/each}
						</tr>
					</thead>
					<tbody>
						{#each c.items as it, idx (it.name)}
							<tr>
								<td style="font-weight:700;color:#0F172A">{idx + 1}</td>
								<td>
									<div class="apv-item-code">{approvalMeta[idx].code}</div>
									{#each approvalMeta[idx].lines as l}
										<div class="apv-item-line">{l}</div>
									{/each}
									<span class={['apv-item-badge', approvalMeta[idx].badgeCls]}>{approvalMeta[idx].badge}</span>
									{#if approvalMeta[idx].approverNote}
										<div class="apv-approver-note">{approvalMeta[idx].approverNote}</div>
									{/if}
								</td>
								{#each it.cells as cell, ci}
									{#if cell.failed}
										<td class="apv-fail">
											<div class="apv-fail-title">Technically not complied</div>
											<div class="apv-fail-sub">Not taken to commercial</div>
										</td>
									{:else}
										<td class={cell.winner ? 'apv-win' : ''}>
											<div class="apv-cell-inner">
												<div class="apv-kv">
													<span class="k">Offer 1</span>
													<span class={['v', cell.l1 ? 'green' : !cell.offer2 && 'bold']}>{fmtMoney(cell.offer1, dec)}</span>
												</div>
												{#if cell.offer2}
													<div class="apv-kv">
														<span class="k">Offer 2</span>
														<span class="v bold">{fmtMoney(cell.offer2, dec)}</span>
													</div>
												{/if}
												{#if mode === 'vendor' && approvalMeta[idx].breakdowns[ci].rows.length > 0}
													{#each approvalMeta[idx].breakdowns[ci].rows as [k, v]}
														<div class="apv-kv"><span class="k">{k}</span><span class="v">{v}</span></div>
													{/each}
												{/if}
												{#if mode === 'offer' && idx === 0 && (ci === 0 || ci === 1)}
													<div class="apv-kv"><span class="k">Multiplier</span><span class="v">1</span></div>
												{/if}
												<div class="apv-kv sep">
													<span class="k">Item-wise total</span>
													<span class={['v', cell.l1 ? 'green' : 'bold']}>{fmtMoney(cell.total, dec)}</span>
												</div>
												{#if idx === 0 || mode === 'vendor'}
													<div class="apv-kv">
														<span class="k">Unit price</span>
														<span class={['v', cell.l1 ? 'green' : 'bold']}>{fmtMoney(cell.unit, dec)}</span>
													</div>
												{/if}
												<div class="apv-win-foot">
													<span class={['apv-win-label', !cell.winner && 'muted']}>{cell.winner ? 'Winner' : 'Not winner'}</span>
													<span class={['apv-win-share', !cell.winner && 'muted']}>
														{cell.winner ? approvalMeta[idx].breakdowns[ci].share : '0% · Qty 0'}
													</span>
												</div>
											</div>
										</td>
									{/if}
								{/each}
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</div>

		<div class="apv-info-grid">
			<div class="apv-info-card">
				<label class="apv-regret-label">
					<input
						type="checkbox"
						bind:checked={regretChecked}
						onchange={() =>
							showToast(
								regretChecked
									? 'Regret notification enabled for non-selected vendors.'
									: 'Regret notification disabled.',
								'info'
							)}
					/>
					<span>Send a regret notification to the vendors who lose</span>
				</label>
				<div class="apv-att-k">Attachments</div>
				<div class="apv-att-v">No attachments</div>
			</div>
			<div class="apv-info-card">
				<div class="apv-next-k">Next approvers</div>
				<div class="apv-next-v">1. Shahriar Kabir + Nasreen Haque</div>
			</div>
		</div>

		<div class="apv-comments-card">
			<div class="apv-comments-head">
				<h3 class="apv-comments-title">Commercial approval comments</h3>
			</div>
			<div class="apv-table-wrap">
				<table class="apv-comments-table">
					<thead>
						<tr><th>By</th><th>Date</th><th>Decision</th><th>Comment</th></tr>
					</thead>
					<tbody>
						{#each c.comments as cm (cm.date)}
							<tr>
								<td style="font-weight:700;color:#0F172A">{cm.by}</td>
								<td>{cm.date}</td>
								<td><span class="te-status-pill green">{cm.decision}</span></td>
								<td>{cm.text}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
			<div class="te-footer">
				<span class="te-foot-text">1–1 of 1</span>
				<div class="te-foot-right">
					<div class="te-select-wrap">
						<select class="te-page-size" aria-label="Rows per page"><option>20</option><option>50</option></select>
						{@render chev()}
					</div>
					<div class="te-pager">
						<button type="button" class="te-pg-btn" aria-label="Previous page">‹</button>
						<button type="button" class="te-pg-btn active" aria-current="page">1</button>
						<button type="button" class="te-pg-btn" aria-label="Next page">›</button>
					</div>
				</div>
			</div>
		</div>
	{/if}
</div>
