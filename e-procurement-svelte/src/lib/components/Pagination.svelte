<script>
	let { countText = '' } = $props();
</script>

<div class="table-footer">
	<span>{countText}</span>
	<div class="pagination">
		<select class="filter-select" style="height:28px;font-size:11px" aria-label="Rows per page">
			<option>20</option>
			<option>50</option>
		</select>
		<button type="button" class="page-btn" aria-label="Previous">‹</button>
		<button type="button" class="page-btn active">1</button>
		<button type="button" class="page-btn" aria-label="Next">›</button>
	</div>
</div>
