import { json } from '@sveltejs/kit';
import { prisma } from '$lib/server/db';
import { computeDiff, extractSnapshot, generateChangeSummary } from '$lib/diff';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params }) => {
	const recipe = await prisma.recipe.findUnique({
		where: { id: params.id },
		include: {
			versions: {
				orderBy: { versionNumber: 'asc' },
				include: {
					ingredients: { orderBy: { orderIndex: 'asc' } },
					steps: { orderBy: { orderIndex: 'asc' } },
					cookingParams: true,
					tags: { include: { tag: true } }
				}
			},
			tags: { include: { tag: true } }
		}
	});

	if (!recipe) {
		return json({ error: 'Recipe not found' }, { status: 404 });
	}

	const timeline = recipe.versions.map((version, index) => {
		let summary: { commitMessage: string; changes: string[] } = {
			commitMessage: version.commitMessage || '无提交信息',
			changes: []
		};

		if (index === 0) {
			summary.changes = ['初始版本'];
		} else {
			const prevVersion = recipe.versions[index - 1];
			const oldSnap = extractSnapshot(prevVersion);
			const newSnap = extractSnapshot(version);
			const diff = computeDiff(oldSnap, newSnap);
			const changeSummary = generateChangeSummary(diff);
			summary.changes = changeSummary.lines;
		}

		return {
			id: version.id,
			versionNumber: version.versionNumber,
			commitMessage: version.commitMessage || '无提交信息',
			parentVersionId: version.parentVersionId,
			createdAt: version.createdAt,
			ingredientCount: version.ingredients.length,
			stepCount: version.steps.length,
			paramCount: version.cookingParams.length,
			tagNames: version.tags.map((t) => t.tag.name),
			summary
		};
	});

	return json({
		recipeId: recipe.id,
		recipeTitle: recipe.title,
		recipeDescription: recipe.description,
		timeline
	});
};
