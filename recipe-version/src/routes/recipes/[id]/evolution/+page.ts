import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params, fetch }) => {
	const res = await fetch(`/api/recipes/${params.id}/evolution`);
	if (!res.ok) {
		throw new Error('Failed to load evolution data');
	}
	return await res.json();
};
