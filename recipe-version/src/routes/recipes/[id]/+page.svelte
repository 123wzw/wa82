<script lang="ts">
	import type { RecipeDetail, VersionDetail } from '$lib/types';
	import type { RecipeDiff } from '$lib/diff';
	import DiffViewer from '$lib/components/DiffViewer.svelte';
	import { goto } from '$app/navigation';
	import { invalidateAll } from '$app/navigation';

	let { data } = $props();

	let selectedVersionId = $state(data.recipe.currentVersion?.id ?? '');
	let currentVersion = $state<VersionDetail | null>(data.recipe.currentVersion);
	let versionLoading = $state(false);
	let diffFrom = $state('');
	let diffTo = $state('');
	let diffData = $state<RecipeDiff | null>(null);
	let diffLoading = $state(false);
	let cloneModalOpen = $state(false);
	let cloneVersionId = $state('');
	let cloneVersionNum = $state(0);
	let cloneTitle = $state('');
	let cloneDescription = $state('');
	let cloning = $state(false);

	$effect(() => {
		if (data.recipe.currentVersion) {
			currentVersion = data.recipe.currentVersion;
			selectedVersionId = data.recipe.currentVersion.id;
		}
	});

	$effect(() => {
		if (data.recipe.versions.length > 0 && !diffFrom) {
			diffFrom = data.recipe.versions[data.recipe.versions.length - 1].id;
		}
		if (data.recipe.versions.length > 0 && !diffTo) {
			diffTo = data.recipe.versions[0].id;
		}
	});

	function formatDate(dateStr: string): string {
		return new Date(dateStr).toLocaleDateString('zh-CN', {
			year: 'numeric',
			month: 'short',
			day: 'numeric',
			hour: '2-digit',
			minute: '2-digit'
		});
	}

	async function loadVersion(versionId: string) {
		selectedVersionId = versionId;
		if (versionId === data.recipe.currentVersion?.id) {
			currentVersion = data.recipe.currentVersion;
			return;
		}
		versionLoading = true;
		try {
			const res = await fetch(`/api/recipes/${data.recipe.id}/versions/${versionId}`);
			if (res.ok) {
				currentVersion = await res.json();
			}
		} finally {
			versionLoading = false;
		}
	}

	async function handleRollback(e: Event, versionId: string) {
		e.stopPropagation();
		if (!confirm('确定要回滚到此版本吗？这将创建一个新版本。')) return;
		const res = await fetch(`/api/recipes/${data.recipe.id}/versions/${versionId}/rollback`, {
			method: 'POST'
		});
		if (res.ok) {
			await invalidateAll();
			selectedVersionId = '';
			diffData = null;
		}
	}

	async function handleCompare() {
		if (!diffFrom || !diffTo) return;
		diffLoading = true;
		try {
			const res = await fetch(
				`/api/recipes/${data.recipe.id}/diff?from=${diffFrom}&to=${diffTo}`
			);
			if (res.ok) {
				diffData = await res.json();
			}
		} finally {
			diffLoading = false;
		}
	}

	async function handleDelete() {
		if (!confirm('确定删除此食谱？')) return;
		await fetch(`/api/recipes/${data.recipe.id}`, { method: 'DELETE' });
		goto('/');
	}

	function openCloneModal(e: Event, versionId: string, versionNumber: number) {
		e.stopPropagation();
		cloneVersionId = versionId;
		cloneVersionNum = versionNumber;
		cloneTitle = `${data.recipe.title} (克隆)`;
		cloneDescription = `基于「${data.recipe.title}」v${versionNumber} 克隆`;
		cloneModalOpen = true;
	}

	async function handleClone() {
		cloning = true;
		try {
			const res = await fetch(
				`/api/recipes/${data.recipe.id}/versions/${cloneVersionId}/clone`,
				{
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ title: cloneTitle, description: cloneDescription })
				}
			);
			if (res.ok) {
				const newRecipe = await res.json();
				goto(`/recipes/${newRecipe.id}`);
			}
		} finally {
			cloning = false;
			cloneModalOpen = false;
		}
	}
</script>

<div class="page">
	<div class="recipe-header">
		<div class="header-info">
			<h1>{data.recipe.title}</h1>
			<p class="recipe-desc">{data.recipe.description || '暂无描述'}</p>
			<div class="recipe-tags">
				{#each data.recipe.tags as rt}
					<span class="tag-badge" style="border-color: {rt.tag.color}; color: {rt.tag.color}">
						{rt.tag.name}
					</span>
				{/each}
			</div>
		</div>
		<div class="header-actions">
			<a href="/recipes/{data.recipe.id}/evolution" class="btn btn-ghost">演化时间线</a>
			<a href="/recipes/{data.recipe.id}/new-version" class="btn btn-primary">新建版本</a>
			<button class="btn btn-danger" onclick={handleDelete}>删除食谱</button>
		</div>
	</div>

	<div class="content-layout">
		<div class="timeline-panel">
			<h2>版本历史</h2>
			<div class="timeline">
				{#each data.recipe.versions as ver, i}
					<div
						class="timeline-item"
						class:active={selectedVersionId === ver.id}
						role="button"
						tabindex="0"
						onclick={() => loadVersion(ver.id)}
						onkeydown={(e) => e.key === 'Enter' && loadVersion(ver.id)}
					>
						<div class="timeline-dot" class:active={selectedVersionId === ver.id}></div>
						<div class="timeline-content">
							<div class="version-label">
								v{ver.versionNumber}
								{#if i === 0}
									<span class="latest-badge">最新</span>
								{/if}
							</div>
							<div class="version-msg">{ver.commitMessage || '无提交信息'}</div>
							<div class="version-date">{formatDate(ver.createdAt)}</div>
							{#if i !== 0}
								<button
									class="btn btn-ghost btn-sm rollback-btn"
									onclick={(e) => handleRollback(e, ver.id)}
								>
									回滚
								</button>
							{/if}
							<button
								class="btn btn-ghost btn-sm clone-btn"
								onclick={(e) => openCloneModal(e, ver.id, ver.versionNumber)}
							>
								克隆
							</button>
						</div>
					</div>
				{/each}
			</div>
		</div>

		<div class="detail-panel">
			{#if versionLoading}
				<div class="loading">加载中...</div>
			{:else if currentVersion}
				<div class="version-detail">
					<div class="detail-section">
						<h3>食材 <span class="count">{currentVersion.ingredients.length}</span></h3>
						<table class="data-table">
							<thead>
								<tr>
									<th>名称</th>
									<th>用量</th>
									<th>单位</th>
								</tr>
							</thead>
							<tbody>
								{#each currentVersion.ingredients as ing}
									<tr>
										<td>{ing.name}</td>
										<td>{ing.amount}</td>
										<td>{ing.unit}</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>

					<div class="detail-section">
						<h3>步骤 <span class="count">{currentVersion.steps.length}</span></h3>
						<ol class="steps-list">
							{#each currentVersion.steps as step}
								<li>{step.description}</li>
							{/each}
						</ol>
					</div>

					<div class="detail-section">
						<h3>烹饪参数 <span class="count">{currentVersion.cookingParams.length}</span></h3>
						{#if currentVersion.cookingParams.length > 0}
							<table class="data-table">
								<thead>
									<tr>
										<th>参数</th>
										<th>值</th>
									</tr>
								</thead>
								<tbody>
									{#each currentVersion.cookingParams as param}
										<tr>
											<td>{param.key}</td>
											<td>{param.value}</td>
										</tr>
									{/each}
								</tbody>
							</table>
						{:else}
							<p class="empty-text">暂无烹饪参数</p>
						{/if}
					</div>

					<div class="detail-section">
						<h3>标签 <span class="count">{currentVersion.tags.length}</span></h3>
						{#if currentVersion.tags.length > 0}
							<div class="tag-list">
								{#each currentVersion.tags as vt}
									<span class="tag-badge" style="border-color: {vt.tag.color}; color: {vt.tag.color}">
										{vt.tag.name}
									</span>
								{/each}
							</div>
						{:else}
							<p class="empty-text">暂无标签</p>
						{/if}
					</div>
				</div>
			{:else}
				<div class="loading">无版本数据</div>
			{/if}

			<div class="diff-section">
				<h2>版本对比</h2>
				<div class="diff-controls">
					<select bind:value={diffFrom}>
						<option value="">选择起始版本</option>
						{#each data.recipe.versions as ver}
							<option value={ver.id}>v{ver.versionNumber} - {ver.commitMessage || '无提交信息'}</option>
						{/each}
					</select>
					<span class="diff-arrow">→</span>
					<select bind:value={diffTo}>
						<option value="">选择目标版本</option>
						{#each data.recipe.versions as ver}
							<option value={ver.id}>v{ver.versionNumber} - {ver.commitMessage || '无提交信息'}</option>
						{/each}
					</select>
					<button class="btn btn-primary btn-sm" onclick={handleCompare} disabled={!diffFrom || !diffTo || diffLoading}>
						{diffLoading ? '比较中...' : '比较'}
					</button>
				</div>
				{#if diffData}
					<DiffViewer diff={diffData} />
				{/if}
			</div>
		</div>
	</div>
</div>

{#if cloneModalOpen}
	<div class="modal-overlay" onclick={() => (cloneModalOpen = false)} role="button" tabindex="0">
		<div class="modal" onclick={(e) => e.stopPropagation()} role="dialog">
			<h2>克隆版本 v{cloneVersionNum}</h2>
			<p class="modal-desc">将基于 v{cloneVersionNum} 的数据创建一个全新的食谱</p>
			<div class="form-group">
				<label>新食谱标题</label>
				<input type="text" bind:value={cloneTitle} />
			</div>
			<div class="form-group">
				<label>新食谱描述</label>
				<textarea bind:value={cloneDescription} rows="3"></textarea>
			</div>
			<div class="modal-actions">
				<button class="btn btn-ghost" onclick={() => (cloneModalOpen = false)}>取消</button>
				<button class="btn btn-primary" onclick={handleClone} disabled={cloning || !cloneTitle.trim()}>
					{cloning ? '克隆中...' : '确认克隆'}
				</button>
			</div>
		</div>
	</div>
{/if}

<style>
	.page {
		max-width: 1400px;
		margin: 0 auto;
	}

	.recipe-header {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		gap: 1.5rem;
		margin-bottom: 2rem;
		flex-wrap: wrap;
	}

	.header-info h1 {
		font-size: 1.75rem;
		font-weight: 700;
		margin-bottom: 0.3rem;
	}

	.recipe-desc {
		color: var(--color-text-muted);
		margin-bottom: 0.75rem;
	}

	.recipe-tags {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}

	.tag-badge {
		font-size: 0.75rem;
		padding: 0.15rem 0.6rem;
		border: 1px solid;
		border-radius: 999px;
	}

	.header-actions {
		display: flex;
		gap: 0.5rem;
		flex-shrink: 0;
	}

	.content-layout {
		display: grid;
		grid-template-columns: 280px 1fr;
		gap: 1.5rem;
		align-items: start;
	}

	.timeline-panel {
		background: var(--color-surface);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-lg);
		padding: 1.25rem;
		position: sticky;
		top: 2rem;
	}

	.timeline-panel h2 {
		font-size: 1.1rem;
		font-weight: 600;
		margin-bottom: 1rem;
	}

	.timeline {
		display: flex;
		flex-direction: column;
	}

	.timeline-item {
		display: flex;
		gap: 0.75rem;
		text-align: left;
		padding: 0.6rem;
		border-radius: var(--radius);
		transition: all var(--transition);
		position: relative;
		width: 100%;
		cursor: pointer;
	}

	.timeline-item:hover {
		background: var(--color-surface-2);
	}

	.timeline-item.active {
		background: var(--color-surface-2);
	}

	.timeline-dot {
		width: 10px;
		height: 10px;
		border-radius: 50%;
		border: 2px solid var(--color-border);
		flex-shrink: 0;
		margin-top: 0.4rem;
		transition: all var(--transition);
	}

	.timeline-dot.active {
		border-color: var(--color-primary);
		background: var(--color-primary);
	}

	.timeline-content {
		flex: 1;
		min-width: 0;
	}

	.version-label {
		font-weight: 600;
		font-size: 0.95rem;
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.latest-badge {
		font-size: 0.7rem;
		background: var(--color-primary);
		color: #fff;
		padding: 0.1rem 0.4rem;
		border-radius: 999px;
		font-weight: 500;
	}

	.version-msg {
		font-size: 0.85rem;
		color: var(--color-text-muted);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.version-date {
		font-size: 0.75rem;
		color: var(--color-text-muted);
		opacity: 0.7;
	}

	.rollback-btn {
		margin-top: 0.3rem;
		font-size: 0.75rem;
	}

	.clone-btn {
		margin-top: 0.3rem;
		font-size: 0.75rem;
		color: var(--color-accent);
		border-color: var(--color-accent);
	}

	.modal-overlay {
		position: fixed;
		inset: 0;
		background: rgba(0, 0, 0, 0.6);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 1000;
	}

	.modal {
		background: var(--color-surface);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-lg);
		padding: 1.5rem;
		width: 90%;
		max-width: 480px;
		box-shadow: var(--shadow);
	}

	.modal h2 {
		font-size: 1.15rem;
		font-weight: 600;
		margin-bottom: 0.4rem;
	}

	.modal-desc {
		font-size: 0.85rem;
		color: var(--color-text-muted);
		margin-bottom: 1.25rem;
	}

	.form-group {
		margin-bottom: 1rem;
	}

	.form-group label {
		display: block;
		font-size: 0.8rem;
		font-weight: 500;
		color: var(--color-text-muted);
		margin-bottom: 0.3rem;
	}

	.form-group input,
	.form-group textarea {
		width: 100%;
	}

	.modal-actions {
		display: flex;
		justify-content: flex-end;
		gap: 0.5rem;
		margin-top: 1.5rem;
	}

	.detail-panel {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}

	.version-detail {
		background: var(--color-surface);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-lg);
		padding: 1.25rem;
	}

	.detail-section {
		margin-bottom: 1.5rem;
	}

	.detail-section:last-child {
		margin-bottom: 0;
	}

	.detail-section h3 {
		font-size: 1rem;
		font-weight: 600;
		margin-bottom: 0.75rem;
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.count {
		font-size: 0.75rem;
		background: var(--color-surface-2);
		color: var(--color-text-muted);
		padding: 0.1rem 0.4rem;
		border-radius: 999px;
	}

	.data-table {
		width: 100%;
		border-collapse: collapse;
	}

	.data-table th,
	.data-table td {
		padding: 0.5rem 0.75rem;
		text-align: left;
		border-bottom: 1px solid var(--color-border);
		font-size: 0.9rem;
	}

	.data-table th {
		color: var(--color-text-muted);
		font-weight: 500;
		font-size: 0.8rem;
		text-transform: uppercase;
		letter-spacing: 0.05em;
	}

	.steps-list {
		padding-left: 1.5rem;
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}

	.steps-list li {
		font-size: 0.9rem;
		line-height: 1.5;
	}

	.tag-list {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}

	.empty-text {
		color: var(--color-text-muted);
		font-size: 0.9rem;
	}

	.loading {
		color: var(--color-text-muted);
		text-align: center;
		padding: 2rem;
	}

	.diff-section {
		background: var(--color-surface);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-lg);
		padding: 1.25rem;
	}

	.diff-section h2 {
		font-size: 1.1rem;
		font-weight: 600;
		margin-bottom: 1rem;
	}

	.diff-controls {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		margin-bottom: 1rem;
		flex-wrap: wrap;
	}

	.diff-controls select {
		min-width: 180px;
	}

	.diff-arrow {
		color: var(--color-text-muted);
		font-size: 1.2rem;
	}
</style>
