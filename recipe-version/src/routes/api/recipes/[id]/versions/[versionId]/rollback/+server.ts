import { json } from '@sveltejs/kit';
import { prisma } from '$lib/server/db';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ params }) => {
	const targetVersion = await prisma.recipeVersion.findFirst({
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

	if (!targetVersion) {
		return json({ error: 'Version not found' }, { status: 404 });
	}

	const latestVersion = await prisma.recipeVersion.findFirst({
		where: { recipeId: params.id },
		orderBy: { versionNumber: 'desc' }
	});

	const nextVersionNumber = (latestVersion?.versionNumber ?? 0) + 1;

	const newVersion = await prisma.$transaction(async (tx) => {
		await tx.recipe.update({
			where: { id: params.id },
			data: { updatedAt: new Date() }
		});

		const version = await tx.recipeVersion.create({
			data: {
				recipeId: params.id,
				versionNumber: nextVersionNumber,
				commitMessage: `Rollback to version ${targetVersion.versionNumber}`,
				parentVersionId: latestVersion?.id || null,
				ingredients: {
					create: targetVersion.ingredients.map((ing) => ({
						name: ing.name,
						amount: ing.amount,
						unit: ing.unit,
						orderIndex: ing.orderIndex
					}))
				},
				steps: {
					create: targetVersion.steps.map((step) => ({
						description: step.description,
						orderIndex: step.orderIndex
					}))
				},
				cookingParams: {
					create: targetVersion.cookingParams.map((param) => ({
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

		for (const vt of targetVersion.tags) {
			await tx.versionTag.create({
				data: { versionId: version.id, tagId: vt.tagId }
			});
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

	return json(newVersion, { status: 201 });
};
