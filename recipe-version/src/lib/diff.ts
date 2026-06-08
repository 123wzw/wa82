export interface IngredientDiff {
	name: string;
	oldName?: string;
	newName?: string;
	oldAmount?: string;
	newAmount?: string;
	oldUnit?: string;
	newUnit?: string;
	status: 'added' | 'deleted' | 'modified' | 'unchanged' | 'renamed';
}

export interface StepDiff {
	oldIndex?: number;
	newIndex?: number;
	oldDescription?: string;
	newDescription?: string;
	status: 'added' | 'deleted' | 'modified' | 'unchanged';
}

export interface CookingParamDiff {
	key: string;
	oldValue?: string;
	newValue?: string;
	status: 'added' | 'deleted' | 'modified' | 'unchanged';
}

export interface TagDiff {
	name: string;
	color: string;
	status: 'added' | 'deleted';
}

export interface RecipeDiff {
	ingredients: IngredientDiff[];
	steps: StepDiff[];
	cookingParams: CookingParamDiff[];
	tags: TagDiff[];
}

interface IngredientData {
	name: string;
	amount: string;
	unit: string;
	orderIndex: number;
}

interface StepData {
	orderIndex: number;
	description: string;
}

interface CookingParamData {
	key: string;
	value: string;
}

interface TagData {
	name: string;
	color: string;
}

export interface VersionSnapshot {
	ingredients: IngredientData[];
	steps: StepData[];
	cookingParams: CookingParamData[];
	tags: TagData[];
}

function levenshtein(a: string, b: string): number {
	const m = a.length;
	const n = b.length;
	if (m === 0) return n;
	if (n === 0) return m;
	const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
	for (let i = 0; i <= m; i++) dp[i][0] = i;
	for (let j = 0; j <= n; j++) dp[0][j] = j;
	for (let i = 1; i <= m; i++) {
		for (let j = 1; j <= n; j++) {
			const cost = a[i - 1] === b[j - 1] ? 0 : 1;
			dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
		}
	}
	return dp[m][n];
}

function similarity(a: string, b: string): number {
	const maxLen = Math.max(a.length, b.length);
	if (maxLen === 0) return 1;
	return 1 - levenshtein(a.toLowerCase(), b.toLowerCase()) / maxLen;
}

const SIMILARITY_THRESHOLD = 0.5;

export function computeDiff(oldVersion: VersionSnapshot, newVersion: VersionSnapshot): RecipeDiff {
	return {
		ingredients: diffIngredients(oldVersion.ingredients, newVersion.ingredients),
		steps: diffSteps(oldVersion.steps, newVersion.steps),
		cookingParams: diffCookingParams(oldVersion.cookingParams, newVersion.cookingParams),
		tags: diffTags(oldVersion.tags, newVersion.tags)
	};
}

function diffIngredients(oldList: IngredientData[], newList: IngredientData[]): IngredientDiff[] {
	const result: IngredientDiff[] = [];
	const oldMap = new Map(oldList.map((i) => [i.name.toLowerCase(), i]));
	const newMap = new Map(newList.map((i) => [i.name.toLowerCase(), i]));
	const matchedOld = new Set<string>();
	const matchedNew = new Set<string>();

	for (const [name, oldItem] of oldMap) {
		const exactMatch = newMap.get(name);
		if (exactMatch) {
			matchedOld.add(name);
			matchedNew.add(name);
			const amountChanged = oldItem.amount !== exactMatch.amount;
			const unitChanged = oldItem.unit !== exactMatch.unit;
			result.push({
				name: exactMatch.name,
				oldAmount: oldItem.amount,
				newAmount: exactMatch.amount,
				oldUnit: oldItem.unit,
				newUnit: exactMatch.unit,
				status: amountChanged || unitChanged ? 'modified' : 'unchanged'
			});
		}
	}

	const unmatchedOld = oldList.filter((i) => !matchedOld.has(i.name.toLowerCase()));
	const unmatchedNew = newList.filter((i) => !matchedNew.has(i.name.toLowerCase()));

	const renamePairs: Array<{ oldIdx: number; newIdx: number; score: number }> = [];
	for (let oi = 0; oi < unmatchedOld.length; oi++) {
		for (let ni = 0; ni < unmatchedNew.length; ni++) {
			const score = similarity(unmatchedOld[oi].name, unmatchedNew[ni].name);
			if (score >= SIMILARITY_THRESHOLD) {
				renamePairs.push({ oldIdx: oi, newIdx: ni, score });
			}
		}
	}

	renamePairs.sort((a, b) => b.score - a.score);
	const usedOld = new Set<number>();
	const usedNew = new Set<number>();

	for (const pair of renamePairs) {
		if (usedOld.has(pair.oldIdx) || usedNew.has(pair.newIdx)) continue;
		usedOld.add(pair.oldIdx);
		usedNew.add(pair.newIdx);
		const oldItem = unmatchedOld[pair.oldIdx];
		const newItem = unmatchedNew[pair.newIdx];
		const amountChanged = oldItem.amount !== newItem.amount;
		const unitChanged = oldItem.unit !== newItem.unit;
		const nameChanged = oldItem.name !== newItem.name;
		if (nameChanged || amountChanged || unitChanged) {
			result.push({
				name: newItem.name,
				oldName: oldItem.name,
				newName: newItem.name,
				oldAmount: oldItem.amount,
				newAmount: newItem.amount,
				oldUnit: oldItem.unit,
				newUnit: newItem.unit,
				status: 'renamed'
			});
		} else {
			result.push({
				name: newItem.name,
				oldAmount: oldItem.amount,
				newAmount: newItem.amount,
				oldUnit: oldItem.unit,
				newUnit: newItem.unit,
				status: 'unchanged'
			});
		}
	}

	for (let oi = 0; oi < unmatchedOld.length; oi++) {
		if (usedOld.has(oi)) continue;
		const oldItem = unmatchedOld[oi];
		result.push({
			name: oldItem.name,
			oldAmount: oldItem.amount,
			oldUnit: oldItem.unit,
			status: 'deleted'
		});
	}

	for (let ni = 0; ni < unmatchedNew.length; ni++) {
		if (usedNew.has(ni)) continue;
		const newItem = unmatchedNew[ni];
		result.push({
			name: newItem.name,
			newAmount: newItem.amount,
			newUnit: newItem.unit,
			status: 'added'
		});
	}

	return result.sort((a, b) => {
		const order = { added: 0, renamed: 1, modified: 2, unchanged: 3, deleted: 4 };
		return order[a.status] - order[b.status];
	});
}

function lcsTable(oldList: StepData[], newList: StepData[]): number[][] {
	const m = oldList.length;
	const n = newList.length;
	const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
	for (let i = 1; i <= m; i++) {
		for (let j = 1; j <= n; j++) {
			if (oldList[i - 1].description === newList[j - 1].description) {
				dp[i][j] = dp[i - 1][j - 1] + 1;
			} else {
				dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
			}
		}
	}
	return dp;
}

interface LCSMatch {
	oldIdx: number;
	newIdx: number;
}

function backtrackLCS(dp: number[][], oldList: StepData[], newList: StepData[]): LCSMatch[] {
	const matches: LCSMatch[] = [];
	let i = oldList.length;
	let j = newList.length;
	while (i > 0 && j > 0) {
		if (oldList[i - 1].description === newList[j - 1].description) {
			matches.unshift({ oldIdx: i - 1, newIdx: j - 1 });
			i--;
			j--;
		} else if (dp[i - 1][j] > dp[i][j - 1]) {
			i--;
		} else {
			j--;
		}
	}
	return matches;
}

function fuzzyMatchSteps(
	oldList: StepData[],
	newList: StepData[],
	matchedOld: Set<number>,
	matchedNew: Set<number>
): LCSMatch[] {
	const fuzzyPairs: Array<{ oldIdx: number; newIdx: number; score: number }> = [];
	for (let oi = 0; oi < oldList.length; oi++) {
		if (matchedOld.has(oi)) continue;
		for (let ni = 0; ni < newList.length; ni++) {
			if (matchedNew.has(ni)) continue;
			const score = similarity(oldList[oi].description, newList[ni].description);
			if (score >= SIMILARITY_THRESHOLD) {
				fuzzyPairs.push({ oldIdx: oi, newIdx: ni, score });
			}
		}
	}
	fuzzyPairs.sort((a, b) => b.score - a.score);
	const usedOld = new Set<number>();
	const usedNew = new Set<number>();
	const fuzzyMatches: LCSMatch[] = [];
	for (const pair of fuzzyPairs) {
		if (usedOld.has(pair.oldIdx) || usedNew.has(pair.newIdx)) continue;
		usedOld.add(pair.oldIdx);
		usedNew.add(pair.newIdx);
		fuzzyMatches.push({ oldIdx: pair.oldIdx, newIdx: pair.newIdx });
	}
	return fuzzyMatches;
}

function diffSteps(oldList: StepData[], newList: StepData[]): StepDiff[] {
	const result: StepDiff[] = [];

	if (oldList.length === 0 && newList.length === 0) return result;
	if (oldList.length === 0) {
		return newList.map((s, i) => ({
			newIndex: i + 1,
			newDescription: s.description,
			status: 'added' as const
		}));
	}
	if (newList.length === 0) {
		return oldList.map((s, i) => ({
			oldIndex: i + 1,
			oldDescription: s.description,
			status: 'deleted' as const
		}));
	}

	const dp = lcsTable(oldList, newList);
	const exactMatches = backtrackLCS(dp, oldList, newList);

	const matchedOld = new Set(exactMatches.map((m) => m.oldIdx));
	const matchedNew = new Set(exactMatches.map((m) => m.newIdx));

	const fuzzyMatches = fuzzyMatchSteps(oldList, newList, matchedOld, matchedNew);
	for (const fm of fuzzyMatches) {
		matchedOld.add(fm.oldIdx);
		matchedNew.add(fm.newIdx);
	}

	const allMatches = [...exactMatches, ...fuzzyMatches].sort((a, b) => {
		if (a.oldIdx !== b.oldIdx) return a.oldIdx - b.oldIdx;
		return a.newIdx - b.newIdx;
	});

	let lastOld = -1;
	let lastNew = -1;

	for (const match of allMatches) {
		for (let oi = lastOld + 1; oi < match.oldIdx; oi++) {
			result.push({
				oldIndex: oi + 1,
				oldDescription: oldList[oi].description,
				status: 'deleted'
			});
		}
		for (let ni = lastNew + 1; ni < match.newIdx; ni++) {
			result.push({
				newIndex: ni + 1,
				newDescription: newList[ni].description,
				status: 'added'
			});
		}

		const isExact = oldList[match.oldIdx].description === newList[match.newIdx].description;
		result.push({
			oldIndex: match.oldIdx + 1,
			newIndex: match.newIdx + 1,
			oldDescription: oldList[match.oldIdx].description,
			newDescription: newList[match.newIdx].description,
			status: isExact ? 'unchanged' : 'modified'
		});

		lastOld = match.oldIdx;
		lastNew = match.newIdx;
	}

	for (let oi = lastOld + 1; oi < oldList.length; oi++) {
		result.push({
			oldIndex: oi + 1,
			oldDescription: oldList[oi].description,
			status: 'deleted'
		});
	}
	for (let ni = lastNew + 1; ni < newList.length; ni++) {
		result.push({
			newIndex: ni + 1,
			newDescription: newList[ni].description,
			status: 'added'
		});
	}

	return result;
}

function diffCookingParams(
	oldList: CookingParamData[],
	newList: CookingParamData[]
): CookingParamDiff[] {
	const result: CookingParamDiff[] = [];
	const oldMap = new Map(oldList.map((p) => [p.key, p]));
	const newMap = new Map(newList.map((p) => [p.key, p]));
	const allKeys = new Set([...oldMap.keys(), ...newMap.keys()]);

	for (const key of allKeys) {
		const oldParam = oldMap.get(key);
		const newParam = newMap.get(key);

		if (!oldParam && newParam) {
			result.push({ key, newValue: newParam.value, status: 'added' });
		} else if (oldParam && !newParam) {
			result.push({ key, oldValue: oldParam.value, status: 'deleted' });
		} else if (oldParam && newParam) {
			result.push({
				key,
				oldValue: oldParam.value,
				newValue: newParam.value,
				status: oldParam.value !== newParam.value ? 'modified' : 'unchanged'
			});
		}
	}

	return result;
}

function diffTags(oldTags: TagData[], newTags: TagData[]): TagDiff[] {
	const result: TagDiff[] = [];
	const oldMap = new Map(oldTags.map((t) => [t.name.toLowerCase(), t]));
	const newMap = new Map(newTags.map((t) => [t.name.toLowerCase(), t]));

	for (const [name, tag] of newMap) {
		if (!oldMap.has(name)) {
			result.push({ name: tag.name, color: tag.color, status: 'added' });
		}
	}

	for (const [name, tag] of oldMap) {
		if (!newMap.has(name)) {
			result.push({ name: tag.name, color: tag.color, status: 'deleted' });
		}
	}

	return result;
}

export function extractSnapshot(version: {
	ingredients: { name: string; amount: string; unit: string; orderIndex: number }[];
	steps: { orderIndex: number; description: string }[];
	cookingParams: { key: string; value: string }[];
	tags: { tag: { name: string; color: string } }[];
}): VersionSnapshot {
	return {
		ingredients: version.ingredients
			.sort((a, b) => a.orderIndex - b.orderIndex)
			.map((i) => ({ name: i.name, amount: i.amount, unit: i.unit, orderIndex: i.orderIndex })),
		steps: version.steps
			.sort((a, b) => a.orderIndex - b.orderIndex)
			.map((s) => ({ orderIndex: s.orderIndex, description: s.description })),
		cookingParams: version.cookingParams.map((p) => ({ key: p.key, value: p.value })),
		tags: version.tags.map((t) => ({ name: t.tag.name, color: t.tag.color }))
	};
}

export interface ChangeSummary {
	ingredients: { added: string[]; deleted: string[]; modified: string[]; renamed: string[] };
	steps: { added: number; deleted: number; modified: number };
	cookingParams: { added: string[]; deleted: string[]; modified: string[] };
	tags: { added: string[]; deleted: string[] };
	lines: string[];
}

export function generateChangeSummary(diff: RecipeDiff): ChangeSummary {
	const ingredients = {
		added: diff.ingredients.filter((i) => i.status === 'added').map((i) => i.name),
		deleted: diff.ingredients.filter((i) => i.status === 'deleted').map((i) => i.name),
		modified: diff.ingredients
			.filter((i) => i.status === 'modified')
			.map((i) => `${i.name}: ${i.oldAmount}${i.oldUnit}→${i.newAmount}${i.newUnit}`),
		renamed: diff.ingredients
			.filter((i) => i.status === 'renamed')
			.map((i) => `${i.oldName}→${i.newName}`)
	};

	const steps = {
		added: diff.steps.filter((s) => s.status === 'added').length,
		deleted: diff.steps.filter((s) => s.status === 'deleted').length,
		modified: diff.steps.filter((s) => s.status === 'modified').length
	};

	const cookingParams = {
		added: diff.cookingParams.filter((p) => p.status === 'added').map((p) => p.key),
		deleted: diff.cookingParams.filter((p) => p.status === 'deleted').map((p) => p.key),
		modified: diff.cookingParams
			.filter((p) => p.status === 'modified')
			.map((p) => `${p.key}: ${p.oldValue}→${p.newValue}`)
	};

	const tags = {
		added: diff.tags.filter((t) => t.status === 'added').map((t) => t.name),
		deleted: diff.tags.filter((t) => t.status === 'deleted').map((t) => t.name)
	};

	const lines: string[] = [];

	if (ingredients.added.length > 0) lines.push(`新增食材: ${ingredients.added.join('、')}`);
	if (ingredients.deleted.length > 0) lines.push(`移除食材: ${ingredients.deleted.join('、')}`);
	if (ingredients.modified.length > 0)
		lines.push(`调整用量: ${ingredients.modified.join('、')}`);
	if (ingredients.renamed.length > 0)
		lines.push(`重命名食材: ${ingredients.renamed.join('、')}`);
	if (steps.added > 0) lines.push(`新增 ${steps.added} 个步骤`);
	if (steps.deleted > 0) lines.push(`删除 ${steps.deleted} 个步骤`);
	if (steps.modified > 0) lines.push(`修改 ${steps.modified} 个步骤`);
	if (cookingParams.added.length > 0)
		lines.push(`新增参数: ${cookingParams.added.join('、')}`);
	if (cookingParams.deleted.length > 0)
		lines.push(`移除参数: ${cookingParams.deleted.join('、')}`);
	if (cookingParams.modified.length > 0)
		lines.push(`调整参数: ${cookingParams.modified.join('、')}`);
	if (tags.added.length > 0) lines.push(`添加标签: ${tags.added.join('、')}`);
	if (tags.deleted.length > 0) lines.push(`移除标签: ${tags.deleted.join('、')}`);

	return { ingredients, steps, cookingParams, tags, lines };
}
