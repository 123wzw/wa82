import { json } from '@sveltejs/kit';
import { prisma } from '$lib/server/db';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ params, request }) => {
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

	const sourceRecipe = await prisma.recipe.findUnique({
		where: { id: params.id }
	});

	if (!sourceRecipe) {
		return json({ error: 'Recipe not found' }, { status: 404 });
	}

	const body = await request.json().catch(() => ({}));
	const newTitle = body.title || `${sourceRecipe.title} (克隆)`;
	const newDescription = body.description || `基于 ${sourceRecipe.title} v${targetVersion.versionNumber} 克隆`;

	const newRecipe = await prisma.$transaction(async (tx) => {
		const recipe = await tx.recipe.create({
			data: {
				title: newTitle,
				description: newDescription
			}
		});

		const version = await tx.recipeVersion.create({
			data: {
				recipeId: recipe.id,
				versionNumber: 1,
				commitMessage: `克隆自「${sourceRecipe.title}」v${targetVersion.versionNumber}`,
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
			}
		});

		for (const vt of targetVersion.tags) {
			const tag = await tx.tag.upsert({
				where: { name: vt.tag.name },
				update: {},
				create: { name: vt.tag.name, color: vt.tag.color }
			});

			await tx.recipeTag.create({
				data: { recipeId: recipe.id, tagId: tag.id }
			});

			await tx.versionTag.create({
				data: { versionId: version.id, tagId: tag.id }
			});
		}

		return tx.recipe.findUnique({
			where: { id: recipe.id },
			include: {
				versions: { orderBy: { versionNumber: 'desc' } },
				tags: { include: { tag: true } }
			}
		});
	});

	return json(newRecipe, { status: 201 });
};
