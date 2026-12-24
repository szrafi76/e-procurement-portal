export const fmtMoney = (n, dec = 2) =>
	Number(n).toLocaleString('en-US', {
		minimumFractionDigits: dec,
		maximumFractionDigits: dec
	});

export function badgeClass(status) {
	const s = String(status || '').toLowerCase();
	if (s.includes('cancel') || s.includes('fail') || s.includes('non-complied') || s.includes('reject'))
		return 'status-red';
	if (
		s.includes('open') ||
		s.includes('approved') ||
		s.includes('complied') ||
		s.includes('ok') ||
		s.includes('gr posted') ||
		s.includes('processed') ||
		s.includes('posted') ||
		s.includes('ready for payment') ||
		s.includes('commercial')
	)
		return 'status-green';
	if (s.includes('approval') || s.includes('partly') || s.includes('under eval') || s.includes('foreclose'))
		return 'status-amber';
	if (s.includes('prep') || s.includes('queued')) return 'status-purple';
	if (s.includes('draft') || s.includes('invited') || s.includes('locked')) return 'status-slate';
	return 'status-blue';
}

export const esc = (s) =>
	String(s ?? '')
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
