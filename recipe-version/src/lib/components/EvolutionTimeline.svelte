<script lang="ts">
	interface TimelineEntry {
		id: string;
		versionNumber: number;
		commitMessage: string;
		parentVersionId: string | null;
		createdAt: string;
		ingredientCount: number;
		stepCount: number;
		paramCount: number;
		tagNames: string[];
		summary: {
			commitMessage: string;
			changes: string[];
		};
	}

	let { timeline, recipeId }: { timeline: TimelineEntry[]; recipeId: string } = $props();
	let expandedVersions = $state<Set<number>>(new Set([0]));

	function toggleExpand(index: number) {
		const next = new Set(expandedVersions);
		if (next.has(index)) {
			next.delete(index);
		} else {
			next.add(index);
		}
		expandedVersions = next;
	}

	function formatDate(dateStr: string): string {
		return new Date(dateStr).toLocaleDateString('zh-CN', {
			year: 'numeric',
			month: '2-digit',
			day: '2-digit',
			hour: '2-digit',
			minute: '2-digit'
		});
	}

	function calcBarWidth(entry: TimelineEntry): number {
		const total = Math.max(entry.ingredientCount + entry.stepCount + entry.paramCount, 1);
		return Math.min(total * 3, 100);
	}

	function changeTypeIcon(change: string): string {
		if (change.startsWith('新增')) return '+';
		if (change.startsWith('移除') || change.startsWith('删除')) return '-';
		if (change.startsWith('调整') || change.startsWith('修改') || change.startsWith('重命名'))
			return '~';
		return '•';
	}

	function changeTypeClass(change: string): string {
		if (change.startsWith('新增')) return 'added';
		if (change.startsWith('移除') || change.startsWith('删除')) return 'deleted';
		if (change.startsWith('调整') || change.startsWith('修改') || change.startsWith('重命名'))
			return 'modified';
		return 'info';
	}

	let totalChanges = $derived(
		timeline.reduce((sum, entry) => {
			if (entry.versionNumber === 1) return sum;
			return sum + entry.summary.changes.length;
		}, 0)
	);
</script>

<div class="evolution-timeline">
	<div class="timeline-header">
		<h2>配方演化时间线</h2>
		<span class="total-changes">{timeline.length} 个版本 · {totalChanges} 项变更</span>
	</div>

	<div class="timeline-track">
		{#each timeline as entry, i}
			<div class="timeline-entry" class:expanded={expandedVersions.has(i)}>
				<div class="entry-connector">
					<div class="connector-line" class:first={i === 0}></div>
					<button
						class="version-node"
						class:initial={i === 0}
						onclick={() => toggleExpand(i)}
						type="button"
						title="v{entry.versionNumber}"
					>
						<span class="node-number">{entry.versionNumber}</span>
					</button>
					<div class="connector-line" class:last={i === timeline.length - 1}></div>
				</div>

				<div class="entry-card">
					<div class="card-header" onclick={() => toggleExpand(i)} role="button" tabindex="0">
						<div class="card-title">
							<span class="version-tag">v{entry.versionNumber}</span>
							{#if i === 0}
								<span class="origin-badge">初始版本</span>
							{:else if i === timeline.length - 1}
								<span class="latest-badge">最新</span>
							{/if}
						</div>
						<div class="card-message">{entry.commitMessage}</div>
						<div class="card-date">{formatDate(entry.createdAt)}</div>
						<div class="card-stats">
							<span class="stat" title="食材">{entry.ingredientCount} 食材</span>
							<span class="stat-sep">·</span>
							<span class="stat" title="步骤">{entry.stepCount} 步骤</span>
							<span class="stat-sep">·</span>
							<span class="stat" title="参数">{entry.paramCount} 参数</span>
							{#if entry.tagNames.length > 0}
								<span class="stat-sep">·</span>
								<span class="stat tags" title="标签">{entry.tagNames.join('、')}</span>
							{/if}
						</div>
						<div class="gantt-bar-container">
							<div class="gantt-bar" style="width: {calcBarWidth(entry)}%"></div>
						</div>
					</div>

					{#if expandedVersions.has(i)}
						<div class="card-changes">
							{#if entry.summary.changes.length > 0}
								<ul class="changes-list">
									{#each entry.summary.changes as change}
										<li class="change-item {changeTypeClass(change)}">
											<span class="change-icon">{changeTypeIcon(change)}</span>
											<span class="change-text">{change}</span>
										</li>
									{/each}
								</ul>
							{:else}
								<p class="no-changes">无变更记录</p>
							{/if}
							<div class="card-actions">
								<a href="/recipes/{recipeId}" class="btn btn-ghost btn-sm">查看详情</a>
								<form method="POST" action="/api/recipes/{recipeId}/versions/{entry.id}/clone">
									<button type="submit" class="btn btn-ghost btn-sm clone-btn">克隆此版本</button>
								</form>
							</div>
						</div>
					{/if}
				</div>
			</div>
		{/each}
	</div>
</div>

<style>
	.evolution-timeline {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	.timeline-header {
		display: flex;
		align-items: baseline;
		gap: 1rem;
		flex-wrap: wrap;
	}

	.timeline-header h2 {
		font-size: 1.25rem;
		font-weight: 700;
	}

	.total-changes {
		font-size: 0.85rem;
		color: var(--color-text-muted);
	}

	.timeline-track {
		display: flex;
		flex-direction: column;
	}

	.timeline-entry {
		display: flex;
		min-height: 80px;
	}

	.entry-connector {
		display: flex;
		flex-direction: column;
		align-items: center;
		width: 48px;
		flex-shrink: 0;
	}

	.connector-line {
		flex: 1;
		width: 2px;
		background: var(--color-border);
	}

	.connector-line.first {
		flex: 0 0 12px;
		background: transparent;
	}

	.connector-line.last {
		flex: 0 0 12px;
		background: transparent;
	}

	.version-node {
		width: 36px;
		height: 36px;
		border-radius: 50%;
		border: 2px solid var(--color-border);
		background: var(--color-surface-2);
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		cursor: pointer;
		transition: all var(--transition);
		z-index: 1;
		color: var(--color-text-muted);
	}

	.version-node:hover {
		border-color: var(--color-primary);
		background: var(--color-primary);
		color: #fff;
	}

	.version-node.initial {
		border-color: var(--color-success);
		background: var(--color-added-bg);
		color: var(--color-success);
	}

	.node-number {
		font-size: 0.75rem;
		font-weight: 700;
	}

	.entry-card {
		flex: 1;
		background: var(--color-surface);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-lg);
		margin: 0.25rem 0 0.75rem 0.75rem;
		overflow: hidden;
		transition: border-color var(--transition);
	}

	.timeline-entry.expanded .entry-card {
		border-color: var(--color-primary);
	}

	.card-header {
		padding: 0.85rem 1rem;
		cursor: pointer;
	}

	.card-title {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-bottom: 0.25rem;
	}

	.version-tag {
		font-weight: 700;
		font-size: 0.95rem;
		color: var(--color-primary);
	}

	.origin-badge {
		font-size: 0.65rem;
		padding: 0.1rem 0.5rem;
		border-radius: 999px;
		background: var(--color-added-bg);
		color: var(--color-added);
		font-weight: 600;
	}

	.latest-badge {
		font-size: 0.65rem;
		padding: 0.1rem 0.5rem;
		border-radius: 999px;
		background: var(--color-primary);
		color: #fff;
		font-weight: 600;
	}

	.card-message {
		font-size: 0.85rem;
		color: var(--color-text);
		margin-bottom: 0.3rem;
	}

	.card-date {
		font-size: 0.75rem;
		color: var(--color-text-muted);
		margin-bottom: 0.5rem;
	}

	.card-stats {
		display: flex;
		align-items: center;
		gap: 0.3rem;
		font-size: 0.75rem;
		color: var(--color-text-muted);
		margin-bottom: 0.6rem;
		flex-wrap: wrap;
	}

	.stat-sep {
		opacity: 0.4;
	}

	.stat.tags {
		color: var(--color-accent);
	}

	.gantt-bar-container {
		height: 4px;
		background: var(--color-surface-2);
		border-radius: 2px;
		overflow: hidden;
	}

	.gantt-bar {
		height: 100%;
		background: linear-gradient(90deg, var(--color-primary), var(--color-accent));
		border-radius: 2px;
		transition: width 0.3s ease;
		min-width: 8px;
	}

	.card-changes {
		border-top: 1px solid var(--color-border);
		padding: 0.85rem 1rem;
	}

	.changes-list {
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
		margin-bottom: 0.85rem;
	}

	.change-item {
		display: flex;
		align-items: flex-start;
		gap: 0.5rem;
		font-size: 0.85rem;
		line-height: 1.5;
	}

	.change-icon {
		width: 18px;
		height: 18px;
		border-radius: 4px;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 0.75rem;
		font-weight: 700;
		flex-shrink: 0;
	}

	.change-item.added .change-icon {
		background: var(--color-added-bg);
		color: var(--color-added);
	}

	.change-item.deleted .change-icon {
		background: var(--color-deleted-bg);
		color: var(--color-deleted);
	}

	.change-item.modified .change-icon {
		background: var(--color-modified-bg);
		color: var(--color-modified);
	}

	.change-item.info .change-icon {
		background: var(--color-surface-2);
		color: var(--color-text-muted);
	}

	.change-item.added .change-text {
		color: var(--color-added);
	}

	.change-item.deleted .change-text {
		color: var(--color-deleted);
	}

	.change-item.modified .change-text {
		color: var(--color-modified);
	}

	.no-changes {
		color: var(--color-text-muted);
		font-size: 0.85rem;
		font-style: italic;
		margin-bottom: 0.85rem;
	}

	.card-actions {
		display: flex;
		gap: 0.5rem;
		flex-wrap: wrap;
	}

	.clone-btn {
		color: var(--color-accent) !important;
		border-color: var(--color-accent) !important;
	}
</style>
