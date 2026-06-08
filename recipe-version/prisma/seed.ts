import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
	await prisma.versionTag.deleteMany();
	await prisma.recipeTag.deleteMany();
	await prisma.ingredient.deleteMany();
	await prisma.step.deleteMany();
	await prisma.cookingParam.deleteMany();
	await prisma.recipeVersion.deleteMany();
	await prisma.recipe.deleteMany();
	await prisma.tag.deleteMany();

	const tagLowFat = await prisma.tag.create({ data: { name: '低脂', color: '#4ade80' } });
	const tagSpicy = await prisma.tag.create({ data: { name: '辣味', color: '#f87171' } });
	const tagQuick = await prisma.tag.create({ data: { name: '快手菜', color: '#fbbf24' } });
	const tagClassic = await prisma.tag.create({ data: { name: '经典', color: '#6c8cff' } });

	const recipe1 = await prisma.recipe.create({
		data: {
			title: '宫保鸡丁',
			description: '经典川菜，鸡丁与花生的完美搭配',
			versions: {
				create: [
					{
						versionNumber: 1,
						commitMessage: '初始版本',
						ingredients: {
							create: [
								{ name: '鸡胸肉', amount: '300', unit: '克', orderIndex: 0 },
								{ name: '花生米', amount: '50', unit: '克', orderIndex: 1 },
								{ name: '干辣椒', amount: '8', unit: '个', orderIndex: 2 },
								{ name: '花椒', amount: '1', unit: '汤匙', orderIndex: 3 },
								{ name: '葱段', amount: '2', unit: '根', orderIndex: 4 }
							]
						},
						steps: {
							create: [
								{ orderIndex: 0, description: '鸡胸肉切丁，加入料酒、盐、淀粉腌制15分钟' },
								{ orderIndex: 1, description: '花生米炸至金黄备用' },
								{ orderIndex: 2, description: '热锅下油，爆香干辣椒和花椒' },
								{ orderIndex: 3, description: '下鸡丁翻炒至变色' },
								{ orderIndex: 4, description: '加入调味汁翻炒均匀' },
								{ orderIndex: 5, description: '最后加入花生米翻炒出锅' }
							]
						},
						cookingParams: {
							create: [
								{ key: '温度', value: '大火' },
								{ key: '烹饪时间', value: '15分钟' },
								{ key: '份量', value: '2人份' }
							]
						}
					},
					{
						versionNumber: 2,
						commitMessage: '减辣版本，增加黄瓜丁',
						parentVersionId: undefined,
						ingredients: {
							create: [
								{ name: '鸡胸肉', amount: '300', unit: '克', orderIndex: 0 },
								{ name: '花生米', amount: '50', unit: '克', orderIndex: 1 },
								{ name: '干辣椒', amount: '4', unit: '个', orderIndex: 2 },
								{ name: '花椒', amount: '0.5', unit: '汤匙', orderIndex: 3 },
								{ name: '葱段', amount: '2', unit: '根', orderIndex: 4 },
								{ name: '黄瓜丁', amount: '100', unit: '克', orderIndex: 5 }
							]
						},
						steps: {
							create: [
								{ orderIndex: 0, description: '鸡胸肉切丁，加入料酒、盐、淀粉腌制15分钟' },
								{ orderIndex: 1, description: '黄瓜切丁备用' },
								{ orderIndex: 2, description: '花生米炸至金黄备用' },
								{ orderIndex: 3, description: '热锅下油，爆香干辣椒和花椒（减量）' },
								{ orderIndex: 4, description: '下鸡丁翻炒至变色' },
								{ orderIndex: 5, description: '加入黄瓜丁和调味汁翻炒均匀' },
								{ orderIndex: 6, description: '最后加入花生米翻炒出锅' }
							]
						},
						cookingParams: {
							create: [
								{ key: '温度', value: '中火' },
								{ key: '烹饪时间', value: '18分钟' },
								{ key: '份量', value: '2人份' }
							]
						}
					},
					{
						versionNumber: 3,
						commitMessage: '低脂改良：少油版',
						ingredients: {
							create: [
								{ name: '鸡胸肉', amount: '300', unit: '克', orderIndex: 0 },
								{ name: '花生米', amount: '30', unit: '克', orderIndex: 1 },
								{ name: '干辣椒', amount: '4', unit: '个', orderIndex: 2 },
								{ name: '花椒', amount: '0.5', unit: '汤匙', orderIndex: 3 },
								{ name: '葱段', amount: '2', unit: '根', orderIndex: 4 },
								{ name: '黄瓜丁', amount: '100', unit: '克', orderIndex: 5 }
							]
						},
						steps: {
							create: [
								{ orderIndex: 0, description: '鸡胸肉切丁，加入料酒、盐、淀粉腌制15分钟' },
								{ orderIndex: 1, description: '黄瓜切丁备用' },
								{ orderIndex: 2, description: '花生米用空气炸锅烤制备用' },
								{ orderIndex: 3, description: '少许油爆香干辣椒和花椒' },
								{ orderIndex: 4, description: '下鸡丁翻炒至变色' },
								{ orderIndex: 5, description: '加入黄瓜丁和调味汁翻炒均匀' },
								{ orderIndex: 6, description: '最后加入花生米翻炒出锅' }
							]
						},
						cookingParams: {
							create: [
								{ key: '温度', value: '中火' },
								{ key: '烹饪时间', value: '18分钟' },
								{ key: '份量', value: '2人份' },
								{ key: '用油量', value: '1汤匙' }
							]
						}
					}
				]
			}
		},
		include: { versions: true }
	});

	await prisma.recipeTag.createMany({
		data: [
			{ recipeId: recipe1.id, tagId: tagSpicy.id },
			{ recipeId: recipe1.id, tagId: tagClassic.id },
			{ recipeId: recipe1.id, tagId: tagLowFat.id }
		]
	});

	const v1 = recipe1.versions.find((v) => v.versionNumber === 1)!;
	const v2 = recipe1.versions.find((v) => v.versionNumber === 2)!;
	const v3 = recipe1.versions.find((v) => v.versionNumber === 3)!;

	await prisma.recipeVersion.update({ where: { id: v2.id }, data: { parentVersionId: v1.id } });
	await prisma.recipeVersion.update({ where: { id: v3.id }, data: { parentVersionId: v2.id } });

	await prisma.versionTag.createMany({
		data: [
			{ versionId: v1.id, tagId: tagSpicy.id },
			{ versionId: v1.id, tagId: tagClassic.id },
			{ versionId: v2.id, tagId: tagSpicy.id },
			{ versionId: v2.id, tagId: tagClassic.id },
			{ versionId: v3.id, tagId: tagSpicy.id },
			{ versionId: v3.id, tagId: tagClassic.id },
			{ versionId: v3.id, tagId: tagLowFat.id }
		]
	});

	const recipe2 = await prisma.recipe.create({
		data: {
			title: '番茄炒蛋',
			description: '最简单的家常菜，新手也能轻松驾驭',
			versions: {
				create: [
					{
						versionNumber: 1,
						commitMessage: '基础版本',
						ingredients: {
							create: [
								{ name: '番茄', amount: '2', unit: '个', orderIndex: 0 },
								{ name: '鸡蛋', amount: '3', unit: '个', orderIndex: 1 },
								{ name: '盐', amount: '适量', unit: '', orderIndex: 2 },
								{ name: '糖', amount: '1', unit: '茶匙', orderIndex: 3 }
							]
						},
						steps: {
							create: [
								{ orderIndex: 0, description: '番茄切块，鸡蛋打散' },
								{ orderIndex: 1, description: '热锅下油，倒入蛋液翻炒至凝固盛出' },
								{ orderIndex: 2, description: '锅中再加少许油，下番茄翻炒出汁' },
								{ orderIndex: 3, description: '加入炒好的鸡蛋，调入盐和糖翻炒均匀' }
							]
						},
						cookingParams: {
							create: [
								{ key: '温度', value: '中火' },
								{ key: '烹饪时间', value: '10分钟' }
							]
						}
					}
				]
			}
		},
		include: { versions: true }
	});

	await prisma.recipeTag.createMany({
		data: [
			{ recipeId: recipe2.id, tagId: tagQuick.id },
			{ recipeId: recipe2.id, tagId: tagClassic.id }
		]
	});

	const rv2v1 = recipe2.versions[0];
	await prisma.versionTag.createMany({
		data: [
			{ versionId: rv2v1.id, tagId: tagQuick.id },
			{ versionId: rv2v1.id, tagId: tagClassic.id }
		]
	});

	console.log('Seed data created successfully!');
	console.log(`- Recipe 1: ${recipe1.title} (3 versions)`);
	console.log(`- Recipe 2: ${recipe2.title} (1 version)`);
	console.log(`- Tags: 低脂, 辣味, 快手菜, 经典`);
}

main()
	.catch((e) => {
		console.error(e);
		process.exit(1);
	})
	.finally(async () => {
		await prisma.$disconnect();
	});
