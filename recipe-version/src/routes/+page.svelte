<script lang="ts">
	import type { RecipeListItem } from '$lib/types';

	let { data } = $props();

	let selectedTag = $state(data.selectedTag || '');

	let filteredRecipes = $derived.by(() => {
		if (!selectedTag) return data.recipes;
		return data.recipes.filter((r: RecipeListItem) =>
			r.tags.some((t) => t.name === selectedTag)
		);
	});

	function formatDate(dateStr: string): string {
		return new Date(dateStr).toLocaleDateString('zh-CN', {
			year: 'numeric',
			month: 'short',
			day: 'numeric'
		});
	}

	function handleTagFilter() {
		const url = new URL(window.location.href);
		if (selectedTag) {
			url.searchParams.set('tag', selectedTag);
		} else {
			url.searchParams.delete('tag');
		}
		window.history.replaceState({}, '', url.toString());
	}
</script>

<div class="page">
	<div class="page-header">
		<h1>食谱列表</h1>
		<div class="filter-bar">
			<select bind:value={selectedTag} onchange={handleTagFilter}>
				<option value="">全部标签</option>
				{#each data.tags as tag}
					<option value={tag.name}>{tag.name}</option>
				{/each}
			</select>
		</div>
	</div>

	{#if filteredRecipes.length === 0}
		<div class="empty-state">
			<p class="empty-icon">📭</p>
			<p>暂无食谱</p>
			<a href="/recipes/new" class="btn btn-primary">创建第一个食谱</a>
		</div>
	{:else}
		<div class="recipe-grid">
			{#each filteredRecipes as recipe}
				<a href="/recipes/{recipe.id}" class="recipe-card">
					<div class="card-header">
						<h3>{recipe.title}</h3>
						<span class="version-badge">v{recipe.versionCount}</span>
					</div>
					<p class="card-desc">{recipe.description || '暂无描述'}</p>
					<div class="card-tags">
						{#each recipe.tags as tag}
							<span class="tag-badge" style="border-color: {tag.color}; color: {tag.color}">
								{tag.name}
							</span>
						{/each}
					</div>
					<div class="card-footer">
						<span class="card-date">{formatDate(recipe.updatedAt)}</span>
					</div>
				</a>
			{/each}
		</div>
	{/if}
</div>

<style>
	.page {
		max-width: 1200px;
		margin: 0 auto;
	}

	.page-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 2rem;
	}

	.page-header h1 {
		font-size: 1.75rem;
		font-weight: 700;
	}

	.filter-bar select {
		min-width: 160px;
	}

	.empty-state {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1rem;
		padding: 4rem 0;
		color: var(--color-text-muted);
	}

	.empty-icon {
		font-size: 3rem;
	}

	.recipe-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
		gap: 1.25rem;
	}

	.recipe-card {
		display: flex;
		flex-direction: column;
		background: var(--color-surface);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-lg);
		padding: 1.25rem;
		text-decoration: none;
		color: inherit;
		transition: all var(--transition);
	}

	.recipe-card:hover {
		border-color: var(--color-primary);
		transform: translateY(-2px);
		box-shadow: var(--shadow);
	}

	.card-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		margin-bottom: 0.5rem;
	}

	.card-header h3 {
		font-size: 1.1rem;
		font-weight: 600;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.version-badge {
		flex-shrink: 0;
		background: var(--color-surface-2);
		border: 1px solid var(--color-border);
		border-radius: var(--radius);
		padding: 0.15rem 0.5rem;
		font-size: 0.75rem;
		color: var(--color-primary);
		font-weight: 600;
	}

	.card-desc {
		color: var(--color-text-muted);
		font-size: 0.9rem;
		margin-bottom: 0.75rem;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}

	.card-tags {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin-bottom: 0.75rem;
	}

	.tag-badge {
		font-size: 0.75rem;
		padding: 0.1rem 0.5rem;
		border: 1px solid;
		border-radius: 999px;
	}

	.card-footer {
		margin-top: auto;
		border-top: 1px solid var(--color-border);
		padding-top: 0.6rem;
	}

	.card-date {
		font-size: 0.8rem;
		color: var(--color-text-muted);
	}
</style>
