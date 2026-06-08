// @ts-nocheck
import type { RecipeDetail } from '$lib/types';
import type { PageLoad } from './$types';

export const load = async ({ params, fetch }: Parameters<PageLoad>[0]) => {
	const res = await fetch(`/api/recipes/${params.id}`);
	const recipe: RecipeDetail = await res.json();
	const tagsRes = await fetch('/api/tags');
	const tags = await tagsRes.json();
	return { recipe, tags };
};
