import type { INodeProperties } from 'n8n-workflow';

/**
 * The query parameters FluentCart's list filter (`BaseFilter`, 2.3.4) reads on
 * every admin list: `filter_type`, `advanced_filters`, `include_ids`, `with`,
 * `select`, `scopes` and `user_tz`. `with` and `scopes` only take the names a
 * list allows (`allowedWiths()` / `allowedScopes()`); anything else is dropped.
 * `page`, `per_page`, `limit` and `offset` are left to 'Return All' / 'Limit'.
 */
export interface ListOptionSpec {
	/** Plural noun for descriptions, e.g. "orders". */
	noun: string;
	/** The names the list's `with` allows, in FluentCart's spelling. */
	withOptions?: string[];
	/** The names the list's `scopes` allows. */
	scopes?: string[];
	/** Leave out `include_ids`, `select` and `user_tz` (lists that only read the filter type). */
	filterOnly?: boolean;
}

const optionName = (value: string) =>
	value
		.replace(/[._]/g, ' ')
		.replace(/([a-z])([A-Z])/g, '$1 $2')
		.replace(/\b\w/g, (c) => c.toUpperCase());

/** Collection children for a FluentCart admin list's 'Filters'. */
export function listFilterOptions(spec: ListOptionSpec): INodeProperties[] {
	const properties: INodeProperties[] = [
		{
			displayName: 'Filter Type',
			name: 'filterType',
			type: 'options',
			default: 'simple',
			description: "Simple uses 'Search' and the view. Advanced uses 'Advanced Filters'.",
			options: [
				{ name: 'Advanced', value: 'advanced' },
				{ name: 'Simple', value: 'simple' },
			],
			routing: { send: { type: 'query', property: 'filter_type' } },
		},
		{
			displayName: 'Advanced Filters',
			name: 'advancedFilters',
			type: 'json',
			default: '[]',
			description:
				"Groups of conditions as FluentCart's admin screen builds them, used when 'Filter Type' is Advanced: [[{\"source\": [\"provider\", \"property\"], \"operator\": \"=\", \"value\": \"...\"}]]. Conditions in a group must all match; any group may match. 'Lookup > Get Filter Options' lists the sources.",
			routing: {
				send: {
					type: 'query',
					property: 'advanced_filters',
					value: '={{ typeof $value === "string" ? $value : JSON.stringify($value) }}',
				},
			},
		},
	];
	if (!spec.filterOnly) {
		properties.push(
			{
				displayName: 'Include IDs',
				name: 'includeIds',
				type: 'string',
				default: '',
				placeholder: 'e.g. 12,15',
				description: `Comma-separated IDs of ${spec.noun} to list even when the other filters leave them out`,
				routing: { send: { type: 'query', property: 'include_ids', value: '={{ $value || undefined }}' } },
			},
			{
				displayName: 'Columns',
				name: 'select',
				type: 'string',
				default: '',
				placeholder: 'e.g. created_at,status',
				description: `Comma-separated columns to return for each of the ${spec.noun}. Left empty, all columns. FluentCart drops names that aren't columns.`,
				routing: { send: { type: 'query', property: 'select', value: '={{ $value || undefined }}' } },
			},
			{
				displayName: 'Time Zone',
				name: 'userTz',
				type: 'string',
				default: '',
				placeholder: 'e.g. America/New_York',
				description: 'Time zone that date conditions in the filters are read in. Left empty, UTC.',
				routing: { send: { type: 'query', property: 'user_tz', value: '={{ $value || undefined }}' } },
			},
		);
	}
	if (spec.withOptions?.length) {
		properties.push({
			displayName: 'Include Related Data',
			name: 'with',
			type: 'multiOptions',
			default: [],
			description: `Related records to load with each of the ${spec.noun}`,
			options: spec.withOptions.map((value) => ({ name: optionName(value), value })),
			routing: { send: { type: 'query', property: 'with' } },
		});
	}
	if (spec.scopes?.length) {
		properties.push({
			displayName: 'Scopes',
			name: 'scopes',
			type: 'multiOptions',
			default: [],
			description: `FluentCart query scopes to apply to the ${spec.noun}`,
			options: spec.scopes.map((value) => ({ name: optionName(value), value })),
			routing: { send: { type: 'query', property: 'scopes' } },
		});
	}
	return properties;
}

/** 'Sort By' and 'Direction' children for a list's own options collection. */
export function sortOptions(noun: string, example: string, defaultDirection = 'desc'): INodeProperties[] {
	return [
		{
			displayName: 'Sort Direction',
			name: 'sortType',
			description: 'Sort order',
			type: 'options',
			default: defaultDirection,
			options: [
				{ name: 'Ascending', value: 'asc' },
				{ name: 'Descending', value: 'desc' },
			],
			routing: { send: { type: 'query', property: 'sort_type' } },
		},
		{
			displayName: 'Sort By',
			name: 'sortBy',
			type: 'string',
			default: '',
			placeholder: `e.g. ${example}`,
			description: `Column to sort the ${noun} by. FluentCart uses its default order for a name that isn't a column.`,
			routing: { send: { type: 'query', property: 'sort_by', value: '={{ $value || undefined }}' } },
		},
	];
}

/** A 'Sort' collection for lists that sort by any of their columns. */
export function sortCollection(
	show: NonNullable<NonNullable<INodeProperties['displayOptions']>['show']>,
	noun: string,
	example: string,
	name = 'sort',
): INodeProperties {
	return {
		displayName: 'Sort',
		name,
		type: 'collection',
		placeholder: 'Add Sort Option',
		default: {},
		displayOptions: { show },
		options: [
			{
				displayName: 'Direction',
				name: 'sortType',
				description: 'Sort order',
				type: 'options',
				default: 'desc',
				options: [
					{ name: 'Ascending', value: 'asc' },
					{ name: 'Descending', value: 'desc' },
				],
				routing: { send: { type: 'query', property: 'sort_type' } },
			},
			{
				displayName: 'Sort By',
				name: 'sortBy',
				type: 'string',
				default: '',
				placeholder: `e.g. ${example}`,
				description: `Column to sort the ${noun} by. FluentCart uses its default order for a name that isn't a column.`,
				routing: { send: { type: 'query', property: 'sort_by', value: '={{ $value || undefined }}' } },
			},
		],
	};
}

/** Adds children to a collection and keeps them in alphabetical order. */
export function withOptions(collection: INodeProperties, extra: INodeProperties[]): INodeProperties {
	const existing = (collection.options ?? []) as INodeProperties[];
	const names = new Set(existing.map((option) => option.name));
	return {
		...collection,
		options: [...existing, ...extra.filter((option) => !names.has(option.name))].sort((a, b) =>
			a.displayName.localeCompare(b.displayName),
		),
	};
}

/**
 * Adds children to the collection named `name` shown for `operation`, keeping
 * them in alphabetical order. Throws when there is no such collection.
 */
export function extendCollection(
	fields: INodeProperties[],
	name: string,
	operation: string,
	extra: INodeProperties[],
): void {
	const index = fields.findIndex(
		(field) =>
			field.name === name &&
			field.type === 'collection' &&
			((field.displayOptions?.show?.operation as string[] | undefined) ?? []).includes(operation),
	);
	if (index === -1) throw new Error(`extendCollection: no '${name}' collection for '${operation}'`);
	fields[index] = withOptions(fields[index], extra);
}

/** An 'Options' collection with 'Include Related Data' (`with[]`) and any extra options. */
export function relationsOptions(
	show: NonNullable<NonNullable<INodeProperties['displayOptions']>['show']>,
	name: string,
	noun: string,
	relations: string[],
	extra: INodeProperties[] = [],
): INodeProperties {
	return withOptions(
		{
			displayName: 'Options',
			name,
			type: 'collection',
			placeholder: 'Add Option',
			default: {},
			displayOptions: { show },
			options: [
				{
					displayName: 'Include Related Data',
					name: 'with',
					type: 'multiOptions',
					default: [],
					description: `Related records to load with the ${noun}`,
					options: relations.map((value) => ({ name: optionName(value), value })),
					routing: { send: { type: 'query', property: 'with' } },
				},
			],
		},
		extra,
	);
}
