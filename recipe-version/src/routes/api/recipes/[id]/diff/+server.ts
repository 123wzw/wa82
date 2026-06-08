import { json } from '@sveltejs/kit';
import { prisma } from '$lib/server/db';
import { computeDiff, extractSnapshot } from '$lib/diff';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params, url }) => {
	const fromId = url.searchParams.get('from');
	const toId = url.searchParams.get('to');

	if (!fromId || !toId) {
		return json({ error: 'from and to query parameters are required' }, { status: 400 });
	}

	const [fromVersion, toVersion] = await Promise.all([
		prisma.recipeVersion.findFirst({
			where: { id: fromId, recipeId: params.id },
			include: {
				ingredients: { orderBy: { orderIndex: 'asc' } },
				steps: { orderBy: { orderIndex: 'asc' } },
				cookingParams: true,
				tags: { include: { tag: true } }
			}
		}),
		prisma.recipeVersion.findFirst({
			where: { id: toId, recipeId: params.id },
			include: {
				ingredients: { orderBy: { orderIndex: 'asc' } },
				steps: { orderBy: { orderIndex: 'asc' } },
				cookingParams: true,
				tags: { include: { tag: true } }
			}
		})
	]);

	if (!fromVersion) {
		return json({ error: 'From version not found' }, { status: 404 });
	}

	if (!toVersion) {
		return json({ error: 'To version not found' }, { status: 404 });
	}

	const fromSnapshot = extractSnapshot(fromVersion);
	const toSnapshot = extractSnapshot(toVersion);
	const diff = computeDiff(fromSnapshot, toSnapshot);

	return json(diff);
};
