// @ts-nocheck
import type { PageLoad } from './$types';

export const load = async ({ fetch }: Parameters<PageLoad>[0]) => {
	const res = await fetch('/api/tags');
	const tags = await res.json();
	return { tags };
};
