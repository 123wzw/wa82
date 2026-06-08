import { json } from '@sveltejs/kit';
import { prisma } from '$lib/server/db';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params }) => {
	const recipe = await prisma.recipe.findUnique({
		where: { id: params.id },
		include: {
			versions: {
				orderBy: { versionNumber: 'desc' },
				select: {
					id: true,
					versionNumber: true,
					commitMessage: true,
					parentVersionId: true,
					createdAt: true
				}
			},
			tags: { include: { tag: true } }
		}
	});

	if (!recipe) {
		return json({ error: 'Recipe not found' }, { status: 404 });
	}

	const currentVersion = await prisma.recipeVersion.findFirst({
		where: { recipeId: params.id },
		orderBy: { versionNumber: 'desc' },
		include: {
			ingredients: { orderBy: { orderIndex: 'asc' } },
			steps: { orderBy: { orderIndex: 'asc' } },
			cookingParams: true,
			tags: { include: { tag: true } }
		}
	});

	return json({
		...recipe,
		currentVersion
	});
};

export const DELETE: RequestHandler = async ({ params }) => {
	const recipe = await prisma.recipe.findUnique({ where: { id: params.id } });

	if (!recipe) {
		return json({ error: 'Recipe not found' }, { status: 404 });
	}

	await prisma.recipe.delete({ where: { id: params.id } });

	return json({ success: true });
};
