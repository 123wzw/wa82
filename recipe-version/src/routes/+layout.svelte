<script lang="ts">
	import '../app.css';
	import { page } from '$app/stores';

	let { children } = $props();

	let sidebarOpen = $state(true);

	const navItems = [
		{ href: '/', label: '食谱列表', icon: '📋' },
		{ href: '/recipes/new', label: '新建食谱', icon: '➕' },
		{ href: '/tags', label: '标签管理', icon: '🏷️' }
	];

	function isActive(href: string, pathname: string): string {
		if (href === '/') return pathname === '/' ? 'active' : '';
		return pathname.startsWith(href) ? 'active' : '';
	}
</script>

<div class="app-layout">
	<aside class="sidebar" class:collapsed={!sidebarOpen}>
		<div class="sidebar-header">
			{#if sidebarOpen}
				<h1 class="logo">Recipe VC</h1>
			{:else}
				<h1 class="logo-mini">R</h1>
			{/if}
			<button class="toggle-btn" onclick={() => sidebarOpen = !sidebarOpen}>
				{sidebarOpen ? '◀' : '▶'}
			</button>
		</div>
		<nav class="nav">
			{#each navItems as item}
				<a
					href={item.href}
					class="nav-item"
					class:active={isActive(item.href, $page.url.pathname)}
				>
					<span class="nav-icon">{item.icon}</span>
					{#if sidebarOpen}
						<span class="nav-label">{item.label}</span>
					{/if}
				</a>
			{/each}
		</nav>
	</aside>
	<main class="main-content">
		{@render children()}
	</main>
</div>

<style>
	.app-layout {
		display: flex;
		min-height: 100vh;
	}

	.sidebar {
		width: 240px;
		background: var(--color-surface);
		border-right: 1px solid var(--color-border);
		display: flex;
		flex-direction: column;
		transition: width var(--transition);
		flex-shrink: 0;
	}

	.sidebar.collapsed {
		width: 60px;
	}

	.sidebar-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 1rem;
		border-bottom: 1px solid var(--color-border);
	}

	.logo {
		font-size: 1.2rem;
		font-weight: 700;
		color: var(--color-primary);
		white-space: nowrap;
		overflow: hidden;
	}

	.logo-mini {
		font-size: 1.2rem;
		font-weight: 700;
		color: var(--color-primary);
	}

	.toggle-btn {
		background: var(--color-surface-2);
		border: 1px solid var(--color-border);
		border-radius: var(--radius);
		padding: 0.2rem 0.5rem;
		color: var(--color-text-muted);
		font-size: 0.75rem;
		transition: all var(--transition);
		flex-shrink: 0;
	}

	.toggle-btn:hover {
		color: var(--color-text);
		border-color: var(--color-primary);
	}

	.nav {
		display: flex;
		flex-direction: column;
		padding: 0.5rem;
		gap: 0.25rem;
	}

	.nav-item {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0.7rem 0.9rem;
		border-radius: var(--radius);
		color: var(--color-text-muted);
		transition: all var(--transition);
		text-decoration: none;
		white-space: nowrap;
		overflow: hidden;
	}

	.nav-item:hover {
		background: var(--color-surface-2);
		color: var(--color-text);
	}

	.nav-item.active {
		background: var(--color-surface-2);
		color: var(--color-primary);
	}

	.nav-icon {
		flex-shrink: 0;
		width: 1.25rem;
		text-align: center;
	}

	.nav-label {
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.main-content {
		flex: 1;
		padding: 2rem;
		overflow-y: auto;
		max-height: 100vh;
	}
</style>
