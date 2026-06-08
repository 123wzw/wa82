import { json } from '@sveltejs/kit';
import { prisma } from '$lib/server/db';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async () => {
	const tags = await prisma.tag.findMany({
		include: {
			_count: { select: { recipeTags: true } }
		},
		orderBy: { name: 'asc' }
	});

	return json(tags);
};

export const POST: RequestHandler = async ({ request }) => {
	const body = await request.json();
	const { name, color } = body;

	if (!name) {
		return json({ error: 'Name is required' }, { status: 400 });
	}

	const existing = await prisma.tag.findUnique({ where: { name } });

	if (existing) {
		return json({ error: 'Tag already exists' }, { status: 409 });
	}

	const tag = await prisma.tag.create({
		data: {
			name,
			color: color || '#6c8cff'
		}
	});

	return json(tag, { status: 201 });
};
