<script lang="ts">
	import EvolutionTimeline from '$lib/components/EvolutionTimeline.svelte';
	import { goto } from '$app/navigation';

	let { data } = $props();

	let cloneModalOpen = $state(false);
	let cloneVersionId = $state('');
	let cloneVersionNum = $state(0);
	let cloneTitle = $state('');
	let cloneDescription = $state('');
	let cloning = $state(false);

	function openCloneModal(versionId: string, versionNumber: number) {
		cloneVersionId = versionId;
		cloneVersionNum = versionNumber;
		cloneTitle = `${data.recipeTitle} (克隆)`;
		cloneDescription = `基于「${data.recipeTitle}」v${versionNumber} 克隆`;
		cloneModalOpen = true;
	}

	async function handleClone() {
		cloning = true;
		try {
			const res = await fetch(
				`/api/recipes/${data.recipeId}/versions/${cloneVersionId}/clone`,
				{
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({
						title: cloneTitle,
						description: cloneDescription
					})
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

<svelte:head>
	<title>演化时间线 - {data.recipeTitle}</title>
</svelte:head>

<div class="page">
	<div class="page-header">
		<a href="/recipes/{data.recipeId}" class="back-link">← 返回食谱</a>
		<h1>{data.recipeTitle}</h1>
		<p class="subtitle">{data.recipeDescription || '暂无描述'}</p>
	</div>

	<EvolutionTimeline timeline={data.timeline} recipeId={data.recipeId} />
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
		max-width: 900px;
		margin: 0 auto;
	}

	.page-header {
		margin-bottom: 2rem;
	}

	.back-link {
		font-size: 0.85rem;
		color: var(--color-text-muted);
		display: inline-block;
		margin-bottom: 0.75rem;
	}

	.back-link:hover {
		color: var(--color-primary);
	}

	.page-header h1 {
		font-size: 1.75rem;
		font-weight: 700;
		margin-bottom: 0.3rem;
	}

	.subtitle {
		color: var(--color-text-muted);
		font-size: 0.95rem;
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
</style>
