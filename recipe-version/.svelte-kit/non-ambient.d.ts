
// this file is generated — do not edit it


declare module "svelte/elements" {
	export interface HTMLAttributes<T> {
		'data-sveltekit-keepfocus'?: true | '' | 'off' | undefined | null;
		'data-sveltekit-noscroll'?: true | '' | 'off' | undefined | null;
		'data-sveltekit-preload-code'?:
			| true
			| ''
			| 'eager'
			| 'viewport'
			| 'hover'
			| 'tap'
			| 'off'
			| undefined
			| null;
		'data-sveltekit-preload-data'?: true | '' | 'hover' | 'tap' | 'off' | undefined | null;
		'data-sveltekit-reload'?: true | '' | 'off' | undefined | null;
		'data-sveltekit-replacestate'?: true | '' | 'off' | undefined | null;
	}
}

export {};


declare module "$app/types" {
	type MatcherParam<M> = M extends (param : string) => param is (infer U extends string) ? U : string;

	export interface AppTypes {
		RouteId(): "/" | "/api" | "/api/recipes" | "/api/recipes/[id]" | "/api/recipes/[id]/diff" | "/api/recipes/[id]/evolution" | "/api/recipes/[id]/versions" | "/api/recipes/[id]/versions/[versionId]" | "/api/recipes/[id]/versions/[versionId]/clone" | "/api/recipes/[id]/versions/[versionId]/rollback" | "/api/tags" | "/recipes" | "/recipes/new" | "/recipes/[id]" | "/recipes/[id]/evolution" | "/recipes/[id]/new-version" | "/tags";
		RouteParams(): {
			"/api/recipes/[id]": { id: string };
			"/api/recipes/[id]/diff": { id: string };
			"/api/recipes/[id]/evolution": { id: string };
			"/api/recipes/[id]/versions": { id: string };
			"/api/recipes/[id]/versions/[versionId]": { id: string; versionId: string };
			"/api/recipes/[id]/versions/[versionId]/clone": { id: string; versionId: string };
			"/api/recipes/[id]/versions/[versionId]/rollback": { id: string; versionId: string };
			"/recipes/[id]": { id: string };
			"/recipes/[id]/evolution": { id: string };
			"/recipes/[id]/new-version": { id: string }
		};
		LayoutParams(): {
			"/": { id?: string | undefined; versionId?: string | undefined };
			"/api": { id?: string | undefined; versionId?: string | undefined };
			"/api/recipes": { id?: string | undefined; versionId?: string | undefined };
			"/api/recipes/[id]": { id: string; versionId?: string | undefined };
			"/api/recipes/[id]/diff": { id: string };
			"/api/recipes/[id]/evolution": { id: string };
			"/api/recipes/[id]/versions": { id: string; versionId?: string | undefined };
			"/api/recipes/[id]/versions/[versionId]": { id: string; versionId: string };
			"/api/recipes/[id]/versions/[versionId]/clone": { id: string; versionId: string };
			"/api/recipes/[id]/versions/[versionId]/rollback": { id: string; versionId: string };
			"/api/tags": Record<string, never>;
			"/recipes": { id?: string | undefined };
			"/recipes/new": Record<string, never>;
			"/recipes/[id]": { id: string };
			"/recipes/[id]/evolution": { id: string };
			"/recipes/[id]/new-version": { id: string };
			"/tags": Record<string, never>
		};
		Pathname(): "/" | "/api/recipes" | `/api/recipes/${string}` & {} | `/api/recipes/${string}/diff` & {} | `/api/recipes/${string}/evolution` & {} | `/api/recipes/${string}/versions` & {} | `/api/recipes/${string}/versions/${string}` & {} | `/api/recipes/${string}/versions/${string}/clone` & {} | `/api/recipes/${string}/versions/${string}/rollback` & {} | "/api/tags" | "/recipes/new" | `/recipes/${string}` & {} | `/recipes/${string}/evolution` & {} | `/recipes/${string}/new-version` & {} | "/tags";
		ResolvedPathname(): `${"" | `/${string}`}${ReturnType<AppTypes['Pathname']>}`;
		Asset(): string & {};
	}
}