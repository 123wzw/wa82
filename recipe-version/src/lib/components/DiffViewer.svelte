<script lang="ts">
	import type { RecipeDiff, IngredientDiff, StepDiff, CookingParamDiff, TagDiff } from '$lib/diff';

	let { diff }: { diff: RecipeDiff } = $props();

	let showUnchanged = $state(false);
	let ingredientsExpanded = $state(true);
	let stepsExpanded = $state(true);
	let paramsExpanded = $state(true);

	let changedIngredients = $derived(diff.ingredients.filter((i) => i.status !== 'unchanged'));
	let changedSteps = $derived(diff.steps.filter((s) => s.status !== 'unchanged'));
	let changedParams = $derived(diff.cookingParams.filter((p) => p.status !== 'unchanged'));
	let ingredientChanges = $derived(changedIngredients.length);
	let stepChanges = $derived(changedSteps.length);
	let paramChanges = $derived(changedParams.length);
	let tagChanges = $derived(diff.tags.length);

	let visibleIngredients = $derived(showUnchanged ? diff.ingredients : changedIngredients);
	let visibleSteps = $derived(showUnchanged ? diff.steps : changedSteps);
	let visibleParams = $derived(showUnchanged ? diff.cookingParams : changedParams);

	function statusLabel(status: string): string {
		switch (status) {
			case 'added': return '新增';
			case 'deleted': return '删除';
			case 'modified': return '修改';
			case 'renamed': return '重命名';
			default: return '';
		}
	}

	function statusClass(status: string): string {
		return status;
	}
</script>

<div class="diff-viewer">
	<div class="diff-toolbar">
		<label class="toggle-label">
			<input type="checkbox" bind:checked={showUnchanged} />
			<span>显示未变更项</span>
		</label>
		<span class="toolbar-summary">
			共 {ingredientChanges + stepChanges + paramChanges + tagChanges} 项变更
		</span>
	</div>

	<section class="diff-section">
		<button class="section-title" onclick={() => ingredientsExpanded = !ingredientsExpanded} type="button">
			<span class="expand-icon">{ingredientsExpanded ? '▼' : '▶'}</span>
			食材
			{#if ingredientChanges > 0}
				<span class="change-count">{ingredientChanges} 项变更</span>
			{/if}
		</button>
		{#if ingredientsExpanded}
			{#if visibleIngredients.length > 0}
				<table class="diff-table">
					<thead>
						<tr>
							<th>名称</th>
							<th>用量</th>
							<th>单位</th>
							<th>状态</th>
						</tr>
					</thead>
					<tbody>
						{#each visibleIngredients as ing}
							<tr class="diff-row {statusClass(ing.status)}" class:dimmed={ing.status === 'unchanged'}>
								<td>
									{#if ing.status === 'renamed'}
										<span class="old-val">{ing.oldName}</span>
										<span class="arrow">→</span>
										<span class="new-val">{ing.newName}</span>
									{:else}
										{ing.name}
									{/if}
								</td>
								<td>
									{#if ing.status === 'modified' || ing.status === 'renamed'}
										<span class="old-val">{ing.oldAmount}</span>
										<span class="arrow">→</span>
										<span class="new-val">{ing.newAmount}</span>
									{:else if ing.status === 'added'}
										{ing.newAmount}
									{:else}
										{ing.oldAmount}
									{/if}
								</td>
								<td>
									{#if ing.status === 'modified' || ing.status === 'renamed'}
										<span class="old-val">{ing.oldUnit}</span>
										<span class="arrow">→</span>
										<span class="new-val">{ing.newUnit}</span>
									{:else if ing.status === 'added'}
										{ing.newUnit}
									{:else}
										{ing.oldUnit}
									{/if}
								</td>
								<td>
									{#if ing.status !== 'unchanged'}
										<span class="status-badge {ing.status}">{statusLabel(ing.status)}</span>
									{/if}
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			{:else}
				<p class="empty-text">{showUnchanged ? '无食材数据' : '食材无变更'}</p>
			{/if}
		{/if}
	</section>

	<section class="diff-section">
		<button class="section-title" onclick={() => stepsExpanded = !stepsExpanded} type="button">
			<span class="expand-icon">{stepsExpanded ? '▼' : '▶'}</span>
			步骤
			{#if stepChanges > 0}
				<span class="change-count">{stepChanges} 项变更</span>
			{/if}
		</button>
		{#if stepsExpanded}
			{#if visibleSteps.length > 0}
				<div class="steps-compare">
					<div class="steps-col">
						<div class="col-header">旧版本</div>
						{#each visibleSteps as step}
							<div class="step-line {statusClass(step.status)}" class:dimmed={step.status === 'unchanged'}>
								<span class="line-num">{step.oldIndex ?? ''}</span>
								<span class="step-text">{step.oldDescription ?? ''}</span>
							</div>
						{/each}
					</div>
					<div class="steps-col">
						<div class="col-header">新版本</div>
						{#each visibleSteps as step}
							<div class="step-line {statusClass(step.status)}" class:dimmed={step.status === 'unchanged'}>
								<span class="line-num">{step.newIndex ?? ''}</span>
								<span class="step-text">{step.newDescription ?? ''}</span>
							</div>
						{/each}
					</div>
				</div>
			{:else}
				<p class="empty-text">{showUnchanged ? '无步骤数据' : '步骤无变更'}</p>
			{/if}
		{/if}
	</section>

	<section class="diff-section">
		<button class="section-title" onclick={() => paramsExpanded = !paramsExpanded} type="button">
			<span class="expand-icon">{paramsExpanded ? '▼' : '▶'}</span>
			烹饪参数
			{#if paramChanges > 0}
				<span class="change-count">{paramChanges} 项变更</span>
			{/if}
		</button>
		{#if paramsExpanded}
			{#if visibleParams.length > 0}
				<table class="diff-table">
					<thead>
						<tr>
							<th>参数</th>
							<th>值</th>
							<th>状态</th>
						</tr>
					</thead>
					<tbody>
						{#each visibleParams as param}
							<tr class="diff-row {statusClass(param.status)}" class:dimmed={param.status === 'unchanged'}>
								<td>{param.key}</td>
								<td>
									{#if param.status === 'modified'}
										<span class="old-val">{param.oldValue}</span>
										<span class="arrow">→</span>
										<span class="new-val">{param.newValue}</span>
									{:else if param.status === 'added'}
										{param.newValue}
									{:else}
										{param.oldValue}
									{/if}
								</td>
								<td>
									{#if param.status !== 'unchanged'}
										<span class="status-badge {param.status}">{statusLabel(param.status)}</span>
									{/if}
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			{:else}
				<p class="empty-text">{showUnchanged ? '无烹饪参数数据' : '烹饪参数无变更'}</p>
			{/if}
		{/if}
	</section>

	<section class="diff-section">
		<h3 class="section-title">
			标签
			{#if tagChanges > 0}
				<span class="change-count">{tagChanges} 项变更</span>
			{/if}
		</h3>
		{#if diff.tags.length > 0}
			<div class="tag-diffs">
				{#each diff.tags as tagDiff}
					<span class="tag-diff-badge {tagDiff.status}" style="--tag-color: {tagDiff.color}">
						{#if tagDiff.status === 'deleted'}
							<s>{tagDiff.name}</s>
						{:else}
							{tagDiff.name}
						{/if}
					</span>
				{/each}
			</div>
		{:else}
			<p class="empty-text">标签无变更</p>
		{/if}
	</section>
</div>

<style>
	.diff-viewer {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}

	.diff-toolbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0.6rem 1rem;
		background: var(--color-surface);
		border: 1px solid var(--color-border);
		border-radius: var(--radius);
	}

	.toggle-label {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		cursor: pointer;
		font-size: 0.85rem;
		color: var(--color-text-muted);
	}

	.toggle-label input[type="checkbox"] {
		accent-color: var(--color-primary);
	}

	.toolbar-summary {
		font-size: 0.85rem;
		color: var(--color-text-muted);
	}

	.diff-section {
		border: 1px solid var(--color-border);
		border-radius: var(--radius);
		overflow: hidden;
	}

	.section-title {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0.75rem 1rem;
		background: var(--color-surface-2);
		font-size: 1rem;
		font-weight: 600;
		border-bottom: 1px solid var(--color-border);
		cursor: pointer;
		user-select: none;
		width: 100%;
		text-align: left;
		border: none;
		color: inherit;
	}

	.expand-icon {
		font-size: 0.65rem;
		color: var(--color-text-muted);
		width: 0.8rem;
		text-align: center;
	}

	.change-count {
		font-size: 0.75rem;
		font-weight: 500;
		padding: 0.1rem 0.5rem;
		border-radius: 999px;
		background: var(--color-modified-bg);
		color: var(--color-modified);
	}

	.diff-table {
		width: 100%;
		border-collapse: collapse;
	}

	.diff-table th {
		padding: 0.5rem 0.75rem;
		text-align: left;
		font-size: 0.8rem;
		font-weight: 500;
		color: var(--color-text-muted);
		text-transform: uppercase;
		letter-spacing: 0.05em;
		background: var(--color-surface-2);
		border-bottom: 1px solid var(--color-border);
	}

	.diff-table td {
		padding: 0.5rem 0.75rem;
		font-size: 0.9rem;
		border-bottom: 1px solid var(--color-border);
	}

	.diff-row.added {
		background: var(--color-added-bg);
		color: var(--color-added);
	}

	.diff-row.deleted {
		background: var(--color-deleted-bg);
		color: var(--color-deleted);
	}

	.diff-row.modified {
		background: var(--color-modified-bg);
	}

	.diff-row.renamed {
		background: var(--color-modified-bg);
		color: var(--color-warning);
	}

	.diff-row.dimmed {
		opacity: 0.45;
	}

	.old-val {
		text-decoration: line-through;
		color: var(--color-deleted);
		opacity: 0.8;
	}

	.new-val {
		color: var(--color-added);
	}

	.arrow {
		margin: 0 0.3rem;
		color: var(--color-text-muted);
		font-size: 0.8rem;
	}

	.status-badge {
		font-size: 0.7rem;
		font-weight: 600;
		padding: 0.1rem 0.5rem;
		border-radius: 999px;
	}

	.status-badge.added {
		background: var(--color-added-bg);
		color: var(--color-added);
	}

	.status-badge.deleted {
		background: var(--color-deleted-bg);
		color: var(--color-deleted);
	}

	.status-badge.modified {
		background: var(--color-modified-bg);
		color: var(--color-modified);
	}

	.status-badge.renamed {
		background: var(--color-modified-bg);
		color: var(--color-warning);
	}

	.steps-compare {
		display: grid;
		grid-template-columns: 1fr 1fr;
	}

	.steps-col {
		border-right: 1px solid var(--color-border);
	}

	.steps-col:last-child {
		border-right: none;
	}

	.col-header {
		padding: 0.5rem 0.75rem;
		font-size: 0.8rem;
		font-weight: 500;
		color: var(--color-text-muted);
		text-transform: uppercase;
		letter-spacing: 0.05em;
		background: var(--color-surface-2);
		border-bottom: 1px solid var(--color-border);
	}

	.step-line {
		padding: 0.4rem 0.75rem;
		font-size: 0.85rem;
		display: flex;
		gap: 0.5rem;
		border-bottom: 1px solid var(--color-border);
		line-height: 1.5;
	}

	.step-line.added {
		background: var(--color-added-bg);
		color: var(--color-added);
	}

	.step-line.deleted {
		background: var(--color-deleted-bg);
		color: var(--color-deleted);
	}

	.step-line.modified {
		background: var(--color-modified-bg);
	}

	.step-line.dimmed {
		opacity: 0.45;
	}

	.line-num {
		color: var(--color-text-muted);
		font-size: 0.75rem;
		min-width: 1.6rem;
		text-align: right;
		flex-shrink: 0;
	}

	.step-text {
		flex: 1;
		min-width: 0;
		word-break: break-word;
	}

	.tag-diffs {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		padding: 0.75rem 1rem;
	}

	.tag-diff-badge {
		font-size: 0.8rem;
		padding: 0.2rem 0.7rem;
		border-radius: 999px;
		border: 1px solid var(--tag-color, var(--color-border));
	}

	.tag-diff-badge.added {
		background: var(--color-added-bg);
		border-color: var(--color-added);
		color: var(--color-added);
	}

	.tag-diff-badge.deleted {
		background: var(--color-deleted-bg);
		border-color: var(--color-deleted);
		color: var(--color-deleted);
	}

	.tag-diff-badge.deleted s {
		text-decoration: line-through;
	}

	.empty-text {
		padding: 1rem;
		color: var(--color-text-muted);
		font-size: 0.9rem;
		text-align: center;
	}
</style>
