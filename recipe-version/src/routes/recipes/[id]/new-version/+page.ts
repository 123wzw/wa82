import type { RecipeDetail } from '$lib/types';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params, fetch }) => {
	const res = await fetch(`/api/recipes/${params.id}`);
	const recipe: RecipeDetail = await res.json();
	const tagsRes = await fetch('/api/tags');
	const tags = await tagsRes.json();
	return { recipe, tags };
};
