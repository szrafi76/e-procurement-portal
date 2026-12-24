<script>
	import { goto } from '$app/navigation';
	import { EPROC_DATA } from '$lib/data/eprocData.js';
	import { getNow12Hour, showToast } from '$lib/stores/app.svelte.js';

	const t = EPROC_DATA.techSheet;

	let localWf = $state(t.workflow.map((w) => ({ ...w })));
	let attachments = $state([
		{ name: 'COA_RFQ1039.pdf', primary: true },
		{ name: 'Halal_Cert_Ref.pdf', primary: false }
	]);
	let remark = $state('');
	let hasError = $state(false);
	let lastRemark = $state('Moisture & Halal checked');
	let wfProgressText = $state('In progress · Stage 1/2');
	let wfProgressTone = $state('');
	let newAttached = $state(false);

	const nowStamp = () => `17 Dec 2026, ${getNow12Hour()}`;
	const vCardCls = (v) => (!v.ok ? 'fail' : v.score === '100%' ? 'best' : '');
	const vScoreCls = (v) => (!v.ok ? 'red' : v.score === '100%' ? 'green' : '');
	const avatarFor = (i) => (i === 0 ? 'SK' : i === 1 ? 'MR' : '');
	const stateCls = (st) =>
		st === 'Active' ? 'active' : st === 'Approved' ? 'approved' : st === 'Rejected' ? 'rejected' : 'queued';
	const decCls = (d) =>
		d === 'Recheck sent'
			? 'amber'
			: d === 'Approved'
				? 'green'
				: d === 'Rejected'
					? 'red'
					: d === 'Submitted'
						? 'blue'
						: 'gray';

	function attachReport() {
		const nextIdx = attachments.length - 1;
		const fname = nextIdx === 1 ? 'Lab_Moisture_Retest.pdf' : `Lab_Report_v${nextIdx}.pdf`;
		attachments.push({ name: fname, primary: false });
		newAttached = true;
		hasError = false;
		showToast(`Attached ${fname}`, 'success');
	}

	function handleRecheck() {
		if (!remark.trim() && !newAttached) {
			hasError = true;
			showToast('Add a remark or attach a new lab report before requesting recheck.', 'warn');
			return;
		}
		const msg = remark.trim() || 'Lab retest attached — requesting buyer recheck';
		localWf[0].comment = `"${msg}"`;
		localWf[0].decision = 'Recheck sent';
		localWf[0].time = nowStamp();
		lastRemark = msg;
		remark = '';
		newAttached = false;
		showToast('Recheck request logged & Stage 1 workflow updated.', 'warn');
	}

	function handleReject() {
		if (!remark.trim()) {
			hasError = true;
			showToast('Please add a remark explaining the rejection.', 'warn');
			return;
		}
		localWf[0].comment = `"${remark.trim()}"`;
		localWf[0].decision = 'Rejected';
		localWf[0].state = 'Rejected';
		localWf[0].time = nowStamp();
		wfProgressText = 'Rejected · Stage 1';
		wfProgressTone = 'rej';
		lastRemark = remark.trim();
		remark = '';
		showToast('Technical sheet rejected & audit trail updated.', 'warn');
	}

	function handleApprove() {
		const msg = remark.trim() || 'Stage 1 QA compliance verified and approved';
		localWf[0].comment = `"${msg}"`;
		localWf[0].decision = 'Approved';
		localWf[0].state = 'Approved';
		localWf[0].time = nowStamp();
		if (localWf[1].state === 'Queued') {
			localWf[1].state = 'Active';
			localWf[1].decision = 'Pending';
			localWf[1].comment = 'Ready for Head of R&D sign-off';
			wfProgressText = 'In progress · Stage 2/2';
			wfProgressTone = '';
		}
		lastRemark = msg;
		remark = '';
		showToast('Stage 1 approved! Forwarded to Head of R&D.', 'success');
	}
</script>

{#snippet checkSvg()}
	<svg class="ic-check" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
		<path d="M3.5 8.4L6.6 11.5L12.5 4.8" />
	</svg>
{/snippet}

{#snippet xSvg()}
	<svg class="ic-x sm" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
		<path d="M4.5 4.5l7 7M11.5 4.5l-7 7" />
	</svg>
{/snippet}

<div class="cs-page-shell">
	<div class="cs-header">
		<div>
			<h1 class="cs-title">{t.title}</h1>
			<p class="cs-subtitle">{t.subtitle}</p>
		</div>
		<div class="cs-head-actions">
			<button type="button" class="cs-head-btn" onclick={() => window.print()}>Print</button>
			<button type="button" class="cs-head-btn" onclick={() => goto('/evaluations/technical')}>RFQ</button>
		</div>
	</div>

	<div class="cs-vendor-grid">
		{#each t.vendors as v (v.name)}
			<div class={['cs-v-card', vCardCls(v)]}>
				<div class="cs-v-top">
					<span class="cs-v-name">{v.name}</span>
					<span class={['cs-v-pill', v.ok ? 'ok' : 'fail']}>{v.status}</span>
				</div>
				<div class="cs-v-bottom">
					<span class={['cs-v-score', vScoreCls(v)]}>{v.score}</span>
					<span class="cs-v-detail">{v.detail}</span>
				</div>
			</div>
		{/each}
	</div>

	<div class="cs-table-card">
		<div class="cs-table-wrap">
			<table class="cs-table">
				<thead>
					<tr>
						<th style="width:46px">SL</th>
						<th>Tech spec head</th>
						<th style="width:68px">Unit</th>
						<th style="width:88px">Type</th>
						<th style="width:58px">Wt.</th>
						<th style="width:94px">Req. val</th>
						<th style="width:142px">Delta Agro</th>
						<th style="width:142px">Eastern Sugar</th>
						<th style="width:142px">Bengal Dairy</th>
						<th style="width:142px">Coastal Milk</th>
					</tr>
				</thead>
				<tbody>
					{#each t.specs as s (s.sl)}
						<tr>
							<td>{s.sl}</td>
							<td class="cs-spec-name">{s.name}</td>
							<td>{s.unit}</td>
							<td>{s.type}</td>
							<td class="cs-wt">{s.wt}</td>
							<td>{s.req}</td>
							{#each s.vals as val, i}
								<td>
									<span class={['cs-bar', s.ok[i] ? 'ok' : 'fail']}>
										{#if s.ok[i]}{@render checkSvg()}{:else}{@render xSvg()}{/if}
										{String(val).replace(/^[✓✕]\s*/, '')}
									</span>
								</td>
							{/each}
						</tr>
					{/each}
					<tr class="cs-score-row">
						<td colspan="4">Weighted score</td>
						<td>105</td>
						<td></td>
						<td class="cs-score-cell green">100%</td>
						<td class="cs-score-cell">81%</td>
						<td class="cs-score-cell green">100%</td>
						<td class="cs-score-cell red">62%</td>
					</tr>
				</tbody>
			</table>
		</div>
	</div>

	<!-- Technical review & remarks ABOVE Approval Workflow -->
	<section class="cs-card">
		<div class="cs-rev-head">
			<div class="cs-rev-left">
				<h2 class="cs-rev-title">Technical review &amp; remarks</h2>
				<span class="cs-rev-meta">Reviewer: <strong>Sadia Karim (QA Lead)</strong> · Last remark: <strong>{lastRemark}</strong></span>
			</div>
			<span class="cs-att-pill">{attachments.length} {attachments.length === 1 ? 'attachment' : 'attachments'} ready</span>
		</div>

		<div class="cs-rev-body">
			<div class={['cs-remark-box', hasError && 'error']}>
				<textarea
					class="cs-remark-ta"
					bind:value={remark}
					oninput={() => { if (hasError && remark.trim()) hasError = false; }}
					placeholder="Add technical remark (required for Recheck / Send Back)..."
				></textarea>
				<div class="cs-chip-row">
					{#each attachments as a (a.name)}
						<button type="button" class={['cs-file-chip', a.primary && 'blue']} onclick={() => showToast(`Opening ${a.name} (preview)`, 'info')}>
							{a.name}
						</button>
					{/each}
					<button type="button" class="cs-attach-btn" onclick={attachReport}>+ Attach lab report</button>
				</div>
			</div>

			<div class="cs-action-col">
				<div class="cs-action-btns">
					<button type="button" class="cs-btn-recheck" onclick={handleRecheck}>Recheck &amp; Send Back</button>
					<button type="button" class="cs-btn-reject" onclick={handleReject}>Reject</button>
					<button type="button" class="cs-btn-approve" onclick={handleApprove}>Approve</button>
				</div>
				<div class="cs-action-hint">
					Recheck requires a remark or new attachment.
					<span class="green">Updates Stage 1 workflow &amp; audit trail</span>
				</div>
			</div>
		</div>
	</section>

	<section class="cs-card">
		<div class="cs-card-head">
			<h2 class="cs-wf-title">Approval Workflow</h2>
			<span class={['cs-wf-progress', wfProgressTone]}>{wfProgressText}</span>
		</div>
		<div class="cs-wf-grid">
			{#each localWf as w, idx (w.stage)}
				<div class={['cs-wf-card', stateCls(w.state)]}>
					<div class="cs-wf-top">
						<div class="cs-wf-person">
							{#if avatarFor(idx)}
								<span class={['cs-wf-avatar', w.state === 'Active' ? 'blue' : w.state === 'Approved' ? 'green' : w.state === 'Rejected' ? 'red' : '']}>
									{avatarFor(idx)}
								</span>
							{/if}
							<div>
								<div class="cs-wf-stage">{w.stage}</div>
								<div class="cs-wf-time">{w.time}</div>
							</div>
						</div>
						<span class={['cs-wf-state', stateCls(w.state)]}>{w.state}</span>
					</div>
					<div class="cs-wf-comment">
						<span class="k">Comment:</span>
						{#if idx === 0}<strong>{w.comment}</strong>{:else}{w.comment}{/if}
					</div>
					<div class="cs-wf-dec">
						<span class="cs-wf-dec-k">Decision</span>
						<span class={['cs-wf-dec-pill', decCls(w.decision)]}>{w.decision}</span>
					</div>
					{#if w.file}
						<button type="button" class={['cs-wf-file-btn', idx === 0 && 'blue']} onclick={() => showToast(`Opening ${w.file} (preview)`, 'info')}>
							{w.file}
						</button>
					{:else}
						<span class="cs-wf-file-btn muted">No attachment</span>
					{/if}
				</div>
				{#if idx < 2}
					<div class="cs-wf-arrow" aria-hidden="true">→</div>
				{/if}
			{/each}
		</div>
	</section>
</div>
