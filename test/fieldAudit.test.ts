import type {
	IDataObject,
	IExecuteSingleFunctions,
	IHttpRequestOptions,
	INode,
	INodeProperties,
	INodePropertyOptions,
	PreSendAction,
} from 'n8n-workflow';
import { describe, expect, it } from 'vitest';
import { Fluentcart } from '../nodes/Fluentcart/Fluentcart.node';
import { listFilterOptions, sortOptions } from '../nodes/Fluentcart/shared/listOptions';

// Fields added by the 2026-12-19 audit against the FluentCart API docs (fluentcart-3qj).

const description = new Fluentcart().description;
const properties = description.properties;
const show = (property: INodeProperties) => (property.displayOptions?.show ?? {}) as IDataObject;
const forOp = (resource: string, operation: string) =>
	properties.filter(
		(p) =>
			(show(p).resource as string[] | undefined)?.includes(resource) &&
			(show(p).operation as string[] | undefined)?.includes(operation),
	);
const child = (resource: string, operation: string, collection: string, name: string) => {
	const holder = forOp(resource, operation).find((p) => p.name === collection);
	return (holder?.options as INodeProperties[] | undefined)?.find((o) => o.name === name);
};
const operation = (resource: string, value: string) =>
	(
		properties.find(
			(p) => p.name === 'operation' && (show(p).resource as string[] | undefined)?.includes(resource),
		)?.options as INodePropertyOptions[]
	).find((o) => o.value === value);

function context(parameters: IDataObject): IExecuteSingleFunctions {
	const node: INode = {
		id: 'node-1',
		name: 'FluentCart',
		type: 'n8n-nodes-fluentcart.fluentcart',
		typeVersion: 2,
		position: [0, 0],
		parameters: {},
	};
	const partial: Partial<IExecuteSingleFunctions> = {
		getNode: () => node,
		getItemIndex: () => 0,
		getNodeParameter: ((name: string, fallback?: unknown) =>
			name in parameters ? parameters[name] : fallback) as IExecuteSingleFunctions['getNodeParameter'],
	};
	return partial as IExecuteSingleFunctions;
}

/** Runs only the builder's parameter writer (its one unnamed preSend). */
async function send(resource: string, value: string, parameters: IDataObject, method = 'POST') {
	const steps = (operation(resource, value)?.routing?.send?.preSend ?? []) as PreSendAction[];
	const request: IHttpRequestOptions = { url: '/', method: method as IHttpRequestOptions['method'] };
	const writer = steps.find((step) => step.name === '');
	if (!writer) throw new Error(`${resource}.${value} has no parameter writer`);
	return writer.call(context(parameters), request);
}

describe('list helpers', () => {
	it('sends sort and filter options as FluentCart query keys', () => {
		const keys = [...listFilterOptions({ noun: 'records', withOptions: ['order'] }), ...sortOptions('records', 'id')].map(
			(p) => p.routing?.send?.property,
		);
		expect(keys).toEqual(
			expect.arrayContaining(['filter_type', 'advanced_filters', 'include_ids', 'select', 'user_tz', 'with', 'sort_type', 'sort_by']),
		);
	});

	it.each([
		['shippingClass', 'getAll', 'sortBy'],
		['shippingZone', 'getAll', 'with'],
		['taxRecord', 'getAll', 'advancedFilters'],
		['activity', 'getAll', 'filterType'],
	])('%s.%s offers %s', (resource, op, name) => {
		expect(child(resource, op, 'getAllFields', name)).toBeDefined();
	});
});

describe('builder operations send the new fields', () => {
	it('order update', async () => {
		const out = await send('order', 'update', {
			orderId: 7,
			updateFields: {
				orderUpdateStatus: 'on-hold',
				orderTotalPaid: 500,
				orderDeletedItems: '[12]',
			},
		});
		expect(out.body).toMatchObject({ status: 'on-hold', total_paid: 500, deletedItems: [12] });
	});

	it('product update full mode', async () => {
		const out = await send('product', 'update', {
			updateFields: { postName: 'blue-shirt', productDetail: '{"variation_type": "simple"}' },
		});
		expect(out.body).toMatchObject({ post_name: 'blue-shirt', detail: { variation_type: 'simple' } });
	});

	it('product variant option search', async () => {
		const out = await send(
			'product',
			'searchVariantOptions',
			{ searchVariantOptionsFields: { variantOptionIncludeIds: '11, 12', variantOptionScopes: ['published'] } },
			'GET',
		);
		expect(out.qs).toMatchObject({ include_ids: ['11', '12'], scopes: ['published'] });
	});

	it('tax rate for_order and EU reset', async () => {
		expect((await send('taxRate', 'create', { createFields: { createForOrder: 1 } })).body).toMatchObject({ for_order: 1 });
		const eu = await send('taxSetting', 'saveEuCrossBorder', {
			euMethod: 'oss',
			saveEuCrossBorderFields: { euResetRegistration: 'yes' },
		});
		expect(eu.body).toMatchObject({ reset_registration: 'yes', eu_vat_settings: { method: 'oss' } });
	});
});

describe('report options', () => {
	const collection = properties.find((p) => p.name === 'reportOptions');
	const options = (collection?.options ?? []) as INodeProperties[];
	const find = (name: string) => options.find((o) => o.name === name);

	it('shows the collection for every report with options', () => {
		expect(show(collection as INodeProperties).operation).toEqual(
			expect.arrayContaining(['revenue', 'dashboardStats', 'sources', 'installments', 'overview']),
		);
	});

	it('limits each option to the reports that document it', () => {
		expect(show(find('compareType') as INodeProperties)['/operation']).toEqual(expect.arrayContaining(['revenue', 'locations']));
		expect(show(find('compareType') as INodeProperties)['/operation']).not.toContain('orderMix');
		expect(find('variationIds')?.routing?.send?.property).toBe('params[variation_ids]');
		expect(find('sourceGroupBy')?.routing?.send?.property).toBe('params[group_by]');
	});

	it('keeps option names unique', () => {
		const names = options.map((o) => o.name);
		expect(new Set(names).size).toBe(names.length);
	});
});
