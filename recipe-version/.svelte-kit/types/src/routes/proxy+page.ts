// @ts-nocheck
import type { RecipeListItem } from '$lib/types';
import type { PageLoad } from './$types';

export const load = async ({ fetch, url }: Parameters<PageLoad>[0]) => {
	const tag = url.searchParams.get('tag');
	const queryParam = tag ? `?tag=${encodeURIComponent(tag)}` : '';
	const res = await fetch(`/api/recipes${queryParam}`);
	const recipes: RecipeListItem[] = await res.json();
	const tagsRes = await fetch('/api/tags');
	const tags = await tagsRes.json();
	return { recipes, tags, selectedTag: tag };
};
