<script lang="ts">
	import { goto } from '$app/navigation';

	let title = $state('');
	let description = $state('');
	let commitMessage = $state('');
	let ingredients = $state<{ name: string; amount: string; unit: string }[]>([
		{ name: '', amount: '', unit: '' }
	]);
	let steps = $state<{ description: string }[]>([{ description: '' }]);
	let cookingParams = $state<{ key: string; value: string }[]>([
		{ key: '', value: '' }
	]);
	let selectedTags = $state<string[]>([]);
	let newTagName = $state('');
	let availableTags = $state<{ id: string; name: string; color: string }[]>([]);
	let submitting = $state(false);
	let errors = $state<Record<string, string>>({});

	$effect(() => {
		fetch('/api/tags')
			.then((r) => r.json())
			.then((tags) => {
				availableTags = tags;
			});
	});

	function addIngredient() {
		ingredients.push({ name: '', amount: '', unit: '' });
	}

	function removeIngredient(index: number) {
		if (ingredients.length > 1) {
			ingredients.splice(index, 1);
		}
	}

	function addStep() {
		steps.push({ description: '' });
	}

	function removeStep(index: number) {
		if (steps.length > 1) {
			steps.splice(index, 1);
		}
	}

	function addCookingParam() {
		cookingParams.push({ key: '', value: '' });
	}

	function removeCookingParam(index: number) {
		if (cookingParams.length > 1) {
			cookingParams.splice(index, 1);
		}
	}

	function toggleTag(name: string) {
		const idx = selectedTags.indexOf(name);
		if (idx === -1) {
			selectedTags.push(name);
		} else {
			selectedTags.splice(idx, 1);
		}
	}

	function addNewTag() {
		const trimmed = newTagName.trim();
		if (trimmed && !selectedTags.includes(trimmed)) {
			selectedTags.push(trimmed);
			newTagName = '';
		}
	}

	function validate(): boolean {
		errors = {};
		if (!title.trim()) {
			errors.title = '标题不能为空';
		}
		if (!commitMessage.trim()) {
			errors.commitMessage = '提交信息不能为空';
		}
		const validIngredients = ingredients.filter((i) => i.name.trim());
		if (validIngredients.length === 0) {
			errors.ingredients = '至少需要一个食材';
		}
		return Object.keys(errors).length === 0;
	}

	async function handleSubmit(e: Event) {
		e.preventDefault();
		if (!validate()) return;

		submitting = true;
		try {
			const body = {
				title: title.trim(),
				description: description.trim(),
				commitMessage: commitMessage.trim(),
				ingredients: ingredients.filter((i) => i.name.trim()),
				steps: steps.filter((s) => s.description.trim()),
				cookingParams: cookingParams.filter((p) => p.key.trim()),
				tagNames: selectedTags
			};

			const res = await fetch('/api/recipes', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(body)
			});

			if (res.ok) {
				const recipe = await res.json();
				goto(`/recipes/${recipe.id}`);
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
	<h1>新建食谱</h1>

	{#if errors.form}
		<div class="error-banner">{errors.form}</div>
	{/if}

	<form onsubmit={handleSubmit} class="recipe-form">
		<section class="form-section">
			<h2>基本信息</h2>
			<div class="form-group">
				<label for="title">标题 *</label>
				<input id="title" type="text" bind:value={title} placeholder="食谱标题" />
				{#if errors.title}
					<span class="field-error">{errors.title}</span>
				{/if}
			</div>
			<div class="form-group">
				<label for="desc">描述</label>
				<textarea id="desc" bind:value={description} rows="3" placeholder="食谱描述"></textarea>
			</div>
			<div class="form-group">
				<label for="commit">提交信息 *</label>
				<input id="commit" type="text" bind:value={commitMessage} placeholder="初始版本" />
				{#if errors.commitMessage}
					<span class="field-error">{errors.commitMessage}</span>
				{/if}
			</div>
		</section>

		<section class="form-section">
			<div class="section-header">
				<h2>食材</h2>
				<button type="button" class="btn btn-ghost btn-sm" onclick={addIngredient}>+ 添加食材</button>
			</div>
			{#if errors.ingredients}
				<span class="field-error">{errors.ingredients}</span>
			{/if}
			<div class="dynamic-list">
				{#each ingredients as ing, i}
					<div class="dynamic-row">
						<input type="text" bind:value={ing.name} placeholder="食材名称" class="flex-2" />
						<input type="text" bind:value={ing.amount} placeholder="用量" class="flex-1" />
						<input type="text" bind:value={ing.unit} placeholder="单位" class="flex-1" />
						<button type="button" class="btn-remove" onclick={() => removeIngredient(i)} disabled={ingredients.length <= 1}>✕</button>
					</div>
				{/each}
			</div>
		</section>

		<section class="form-section">
			<div class="section-header">
				<h2>步骤</h2>
				<button type="button" class="btn btn-ghost btn-sm" onclick={addStep}>+ 添加步骤</button>
			</div>
			<div class="dynamic-list">
				{#each steps as step, i}
					<div class="dynamic-row">
						<span class="step-number">{i + 1}</span>
						<input type="text" bind:value={step.description} placeholder="步骤描述" class="flex-1" />
						<button type="button" class="btn-remove" onclick={() => removeStep(i)} disabled={steps.length <= 1}>✕</button>
					</div>
				{/each}
			</div>
		</section>

		<section class="form-section">
			<div class="section-header">
				<h2>烹饪参数</h2>
				<button type="button" class="btn btn-ghost btn-sm" onclick={addCookingParam}>+ 添加参数</button>
			</div>
			<div class="dynamic-list">
				{#each cookingParams as param, i}
					<div class="dynamic-row">
						<input type="text" bind:value={param.key} placeholder="参数名" class="flex-1" />
						<input type="text" bind:value={param.value} placeholder="参数值" class="flex-1" />
						<button type="button" class="btn-remove" onclick={() => removeCookingParam(i)} disabled={cookingParams.length <= 1}>✕</button>
					</div>
				{/each}
			</div>
		</section>

		<section class="form-section">
			<h2>标签</h2>
			<div class="tag-selection">
				{#each availableTags as tag}
					<button
						type="button"
						class="tag-option"
						class:active={selectedTags.includes(tag.name)}
						style="--tag-color: {tag.color}"
						onclick={() => toggleTag(tag.name)}
					>
						{tag.name}
					</button>
				{/each}
			</div>
			<div class="new-tag-row">
				<input
					type="text"
					bind:value={newTagName}
					placeholder="新标签名称"
					onkeydown={(e) => e.key === 'Enter' && (e.preventDefault(), addNewTag())}
				/>
				<button type="button" class="btn btn-ghost btn-sm" onclick={addNewTag}>添加</button>
			</div>
			{#if selectedTags.length > 0}
				<div class="selected-tags">
					{#each selectedTags as name}
						<span class="selected-tag">
							{name}
							<button type="button" class="tag-remove" onclick={() => toggleTag(name)}>✕</button>
						</span>
					{/each}
				</div>
			{/if}
		</section>

		<div class="form-actions">
			<button type="submit" class="btn btn-primary" disabled={submitting}>
				{submitting ? '提交中...' : '创建食谱'}
			</button>
			<a href="/" class="btn btn-ghost">取消</a>
		</div>
	</form>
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

	.error-banner {
		background: var(--color-deleted-bg);
		border: 1px solid var(--color-danger);
		color: var(--color-danger);
		padding: 0.75rem 1rem;
		border-radius: var(--radius);
		margin-bottom: 1.5rem;
	}

	.recipe-form {
		display: flex;
		flex-direction: column;
		gap: 2rem;
	}

	.form-section {
		background: var(--color-surface);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-lg);
		padding: 1.25rem;
	}

	.form-section h2 {
		font-size: 1.1rem;
		font-weight: 600;
		margin-bottom: 1rem;
	}

	.section-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 1rem;
	}

	.section-header h2 {
		margin-bottom: 0;
	}

	.form-group {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
		margin-bottom: 1rem;
	}

	.form-group:last-child {
		margin-bottom: 0;
	}

	.form-group label {
		font-size: 0.9rem;
		font-weight: 500;
		color: var(--color-text-muted);
	}

	textarea {
		resize: vertical;
	}

	.field-error {
		color: var(--color-danger);
		font-size: 0.8rem;
	}

	.dynamic-list {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.dynamic-row {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.flex-1 {
		flex: 1;
		min-width: 0;
	}

	.flex-2 {
		flex: 2;
		min-width: 0;
	}

	.step-number {
		width: 1.5rem;
		height: 1.5rem;
		display: flex;
		align-items: center;
		justify-content: center;
		background: var(--color-primary);
		color: #fff;
		border-radius: 50%;
		font-size: 0.75rem;
		font-weight: 600;
		flex-shrink: 0;
	}

	.btn-remove {
		flex-shrink: 0;
		width: 1.75rem;
		height: 1.75rem;
		display: flex;
		align-items: center;
		justify-content: center;
		background: var(--color-surface-2);
		border: 1px solid var(--color-border);
		border-radius: var(--radius);
		color: var(--color-text-muted);
		font-size: 0.8rem;
		transition: all var(--transition);
	}

	.btn-remove:hover:not(:disabled) {
		color: var(--color-danger);
		border-color: var(--color-danger);
	}

	.btn-remove:disabled {
		opacity: 0.3;
		cursor: not-allowed;
	}

	.tag-selection {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin-bottom: 1rem;
	}

	.tag-option {
		padding: 0.3rem 0.75rem;
		border: 1px solid var(--color-border);
		border-radius: 999px;
		font-size: 0.85rem;
		background: var(--color-surface-2);
		color: var(--color-text-muted);
		transition: all var(--transition);
	}

	.tag-option:hover {
		border-color: var(--tag-color, var(--color-primary));
		color: var(--color-text);
	}

	.tag-option.active {
		border-color: var(--tag-color, var(--color-primary));
		color: var(--tag-color, var(--color-primary));
		background: var(--color-surface);
	}

	.new-tag-row {
		display: flex;
		gap: 0.5rem;
		align-items: center;
	}

	.new-tag-row input {
		flex: 1;
	}

	.selected-tags {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin-top: 0.75rem;
	}

	.selected-tag {
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
		background: var(--color-primary);
		color: #fff;
		padding: 0.2rem 0.6rem;
		border-radius: 999px;
		font-size: 0.8rem;
	}

	.tag-remove {
		color: rgba(255, 255, 255, 0.7);
		font-size: 0.7rem;
	}

	.tag-remove:hover {
		color: #fff;
	}

	.form-actions {
		display: flex;
		gap: 0.75rem;
		padding-top: 0.5rem;
	}
</style>
