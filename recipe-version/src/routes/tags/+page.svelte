<script lang="ts">
	interface TagItem {
		id: string;
		name: string;
		color: string;
		_count?: { recipeTags: number };
	}

	let { data } = $props();

	let tags = $state<TagItem[]>(data.tags);
	let newName = $state('');
	let newColor = $state('#6c8cff');
	let submitting = $state(false);
	let errors = $state<Record<string, string>>({});

	async function handleCreate(e: Event) {
		e.preventDefault();
		errors = {};
		if (!newName.trim()) {
			errors.name = '标签名称不能为空';
			return;
		}
		submitting = true;
		try {
			const res = await fetch('/api/tags', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ name: newName.trim(), color: newColor })
			});
			if (res.ok) {
				const tag = await res.json();
				tags.push({ ...tag, _count: { recipeTags: 0 } });
				newName = '';
			} else {
				const err = await res.json();
				errors.form = err.error || '创建失败';
			}
		} catch {
			errors.form = '网络错误';
		} finally {
			submitting = false;
		}
	}
</script>

<div class="page">
	<h1>标签管理</h1>

	<section class="create-section">
		<h2>创建新标签</h2>
		{#if errors.form}
			<div class="error-banner">{errors.form}</div>
		{/if}
		<form onsubmit={handleCreate} class="create-form">
			<div class="form-group">
				<label for="tag-name">标签名称</label>
				<input id="tag-name" type="text" bind:value={newName} placeholder="输入标签名称" />
				{#if errors.name}
					<span class="field-error">{errors.name}</span>
				{/if}
			</div>
			<div class="form-group">
				<label for="tag-color">颜色</label>
				<div class="color-input">
					<input type="color" bind:value={newColor} class="color-picker" />
					<input type="text" bind:value={newColor} class="color-text" />
				</div>
			</div>
			<button type="submit" class="btn btn-primary" disabled={submitting}>
				{submitting ? '创建中...' : '创建标签'}
			</button>
		</form>
	</section>

	<section class="tags-list-section">
		<h2>所有标签 ({tags.length})</h2>
		{#if tags.length === 0}
			<p class="empty-text">暂无标签</p>
		{:else}
			<div class="tags-grid">
				{#each tags as tag}
					<div class="tag-card">
						<div class="tag-color-dot" style="background: {tag.color}"></div>
						<div class="tag-info">
							<span class="tag-name">{tag.name}</span>
							<span class="tag-count">{tag._count?.recipeTags ?? 0} 个食谱</span>
						</div>
						<span class="tag-color-label" style="color: {tag.color}">{tag.color}</span>
					</div>
				{/each}
			</div>
		{/if}
	</section>
</div>

<style>
	.page {
		max-width: 800px;
		margin: 0 auto;
	}

	.page h1 {
		font-size: 1.75rem;
		font-weight: 700;
		margin-bottom: 2rem;
	}

	.create-section {
		background: var(--color-surface);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-lg);
		padding: 1.25rem;
		margin-bottom: 2rem;
	}

	.create-section h2 {
		font-size: 1.1rem;
		font-weight: 600;
		margin-bottom: 1rem;
	}

	.error-banner {
		background: var(--color-deleted-bg);
		border: 1px solid var(--color-danger);
		color: var(--color-danger);
		padding: 0.75rem 1rem;
		border-radius: var(--radius);
		margin-bottom: 1rem;
	}

	.create-form {
		display: flex;
		align-items: flex-end;
		gap: 1rem;
		flex-wrap: wrap;
	}

	.form-group {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}

	.form-group label {
		font-size: 0.9rem;
		font-weight: 500;
		color: var(--color-text-muted);
	}

	.field-error {
		color: var(--color-danger);
		font-size: 0.8rem;
	}

	.color-input {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.color-picker {
		width: 2.5rem;
		height: 2.5rem;
		padding: 0;
		border: 1px solid var(--color-border);
		border-radius: var(--radius);
		cursor: pointer;
		background: none;
	}

	.color-picker::-webkit-color-swatch-wrapper {
		padding: 2px;
	}

	.color-picker::-webkit-color-swatch {
		border: none;
		border-radius: 4px;
	}

	.color-text {
		width: 100px;
	}

	.tags-list-section {
		background: var(--color-surface);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-lg);
		padding: 1.25rem;
	}

	.tags-list-section h2 {
		font-size: 1.1rem;
		font-weight: 600;
		margin-bottom: 1rem;
	}

	.empty-text {
		color: var(--color-text-muted);
		font-size: 0.9rem;
		text-align: center;
		padding: 2rem 0;
	}

	.tags-grid {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.tag-card {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0.75rem 1rem;
		background: var(--color-surface-2);
		border: 1px solid var(--color-border);
		border-radius: var(--radius);
	}

	.tag-color-dot {
		width: 12px;
		height: 12px;
		border-radius: 50%;
		flex-shrink: 0;
	}

	.tag-info {
		flex: 1;
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}

	.tag-name {
		font-weight: 500;
	}

	.tag-count {
		font-size: 0.8rem;
		color: var(--color-text-muted);
	}

	.tag-color-label {
		font-size: 0.8rem;
		font-family: monospace;
	}
</style>
