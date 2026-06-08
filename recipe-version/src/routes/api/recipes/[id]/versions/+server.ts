import { json } from '@sveltejs/kit';
import { prisma } from '$lib/server/db';
import type { CreateVersionInput } from '$lib/types';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ params, request }) => {
	const body: CreateVersionInput = await request.json();
	const { commitMessage, ingredients, steps, cookingParams, tagNames } = body;

	const recipe = await prisma.recipe.findUnique({
		where: { id: params.id },
		include: {
			versions: {
				orderBy: { versionNumber: 'desc' },
				take: 1
			}
		}
	});

	if (!recipe) {
		return json({ error: 'Recipe not found' }, { status: 404 });
	}

	const latestVersion = recipe.versions[0];
	const nextVersionNumber = latestVersion ? latestVersion.versionNumber + 1 : 1;

	const version = await prisma.$transaction(async (tx) => {
		await tx.recipe.update({
			where: { id: params.id },
			data: { updatedAt: new Date() }
		});

		const version = await tx.recipeVersion.create({
			data: {
				recipeId: params.id,
				versionNumber: nextVersionNumber,
				commitMessage: commitMessage || '',
				parentVersionId: latestVersion?.id || null,
				ingredients: {
					create: (ingredients || []).map((ing, i) => ({
						name: ing.name,
						amount: ing.amount,
						unit: ing.unit,
						orderIndex: i
					}))
				},
				steps: {
					create: (steps || []).map((step, i) => ({
						description: step.description,
						orderIndex: i
					}))
				},
				cookingParams: {
					create: (cookingParams || []).map((param) => ({
						key: param.key,
						value: param.value
					}))
				}
			},
			include: {
				ingredients: true,
				steps: true,
				cookingParams: true,
				tags: { include: { tag: true } }
			}
		});

		if (tagNames && tagNames.length > 0) {
			for (const name of tagNames) {
				const tag = await tx.tag.upsert({
					where: { name },
					update: {},
					create: { name }
				});
				await tx.versionTag.create({
					data: { versionId: version.id, tagId: tag.id }
				});
			}
		}

		return tx.recipeVersion.findUnique({
			where: { id: version.id },
			include: {
				ingredients: { orderBy: { orderIndex: 'asc' } },
				steps: { orderBy: { orderIndex: 'asc' } },
				cookingParams: true,
				tags: { include: { tag: true } }
			}
		});
	});

	return json(version, { status: 201 });
};
