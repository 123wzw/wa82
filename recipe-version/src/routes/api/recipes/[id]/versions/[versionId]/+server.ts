import { json } from '@sveltejs/kit';
import { prisma } from '$lib/server/db';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params }) => {
	const version = await prisma.recipeVersion.findFirst({
		where: {
			id: params.versionId,
			recipeId: params.id
		},
		include: {
			ingredients: { orderBy: { orderIndex: 'asc' } },
			steps: { orderBy: { orderIndex: 'asc' } },
			cookingParams: true,
			tags: { include: { tag: true } }
		}
	});

	if (!version) {
		return json({ error: 'Version not found' }, { status: 404 });
	}

	return json(version);
};
