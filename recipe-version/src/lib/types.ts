export interface RecipeListItem {
	id: string;
	title: string;
	description: string;
	updatedAt: string;
	versionCount: number;
	tags: { id: string; name: string; color: string }[];
}

export interface VersionDetail {
	id: string;
	versionNumber: number;
	commitMessage: string;
	parentVersionId: string | null;
	createdAt: string;
	ingredients: { id: string; name: string; amount: string; unit: string; orderIndex: number }[];
	steps: { id: string; orderIndex: number; description: string }[];
	cookingParams: { id: string; key: string; value: string }[];
	tags: { id: string; tag: { id: string; name: string; color: string } }[];
}

export interface RecipeDetail {
	id: string;
	title: string;
	description: string;
	createdAt: string;
	updatedAt: string;
	versions: {
		id: string;
		versionNumber: number;
		commitMessage: string;
		parentVersionId: string | null;
		createdAt: string;
	}[];
	tags: { id: string; tag: { id: string; name: string; color: string } }[];
	currentVersion: VersionDetail | null;
}

export interface CreateRecipeInput {
	title: string;
	description: string;
	ingredients: { name: string; amount: string; unit: string }[];
	steps: { description: string }[];
	cookingParams: { key: string; value: string }[];
	tagNames: string[];
	commitMessage: string;
}

export interface CreateVersionInput {
	commitMessage: string;
	ingredients: { name: string; amount: string; unit: string }[];
	steps: { description: string }[];
	cookingParams: { key: string; value: string }[];
	tagNames: string[];
}
