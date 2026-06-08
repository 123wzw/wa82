import { json } from '@sveltejs/kit';
import { prisma } from '$lib/server/db';
import type { CreateRecipeInput } from '$lib/types';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url }) => {
	const tagName = url.searchParams.get('tag');

	const recipes = await prisma.recipe.findMany({
		where: tagName
			? {
					tags: { some: { tag: { name: tagName } } }
				}
			: undefined,
		include: {
			tags: { include: { tag: true } },
			_count: { select: { versions: true } }
		},
		orderBy: { updatedAt: 'desc' }
	});

	return json(
		recipes.map((r) => ({
			id: r.id,
			title: r.title,
			description: r.description,
			updatedAt: r.updatedAt,
			versionCount: r._count.versions,
			tags: r.tags.map((t) => ({ id: t.tag.id, name: t.tag.name, color: t.tag.color }))
		}))
	);
};

export const POST: RequestHandler = async ({ request }) => {
	const body: CreateRecipeInput = await request.json();
	const { title, description, ingredients, steps, cookingParams, tagNames, commitMessage } = body;

	if (!title) {
		return json({ error: 'Title is required' }, { status: 400 });
	}

	const recipe = await prisma.$transaction(async (tx) => {
		const recipe = await tx.recipe.create({
			data: {
				title,
				description: description || '',
				versions: {
					create: {
						versionNumber: 1,
						commitMessage: commitMessage || '',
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
					}
				}
			},
			include: {
				versions: true
			}
		});

		const version = recipe.versions[0];

		if (tagNames && tagNames.length > 0) {
			for (const name of tagNames) {
				const tag = await tx.tag.upsert({
					where: { name },
					update: {},
					create: { name }
				});
				await tx.recipeTag.create({
					data: { recipeId: recipe.id, tagId: tag.id }
				});
				await tx.versionTag.create({
					data: { versionId: version.id, tagId: tag.id }
				});
			}
		}

		return tx.recipe.findUnique({
			where: { id: recipe.id },
			include: {
				tags: { include: { tag: true } },
				versions: {
					include: {
						ingredients: { orderBy: { orderIndex: 'asc' } },
						steps: { orderBy: { orderIndex: 'asc' } },
						cookingParams: true,
						tags: { include: { tag: true } }
					}
				},
				_count: { select: { versions: true } }
			}
		});
	});

	return json(recipe, { status: 201 });
};
