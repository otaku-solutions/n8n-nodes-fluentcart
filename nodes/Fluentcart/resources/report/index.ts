import type { INodeProperties, INodePropertyOptions } from 'n8n-workflow';
import { operationRouting } from '../../shared/routing';

const show = (operation: string[]) => ({ resource: ['report'], operation });

interface ReportSpec {
	name: string;
	value: string;
	path: string;
	action: string;
	description: string;
	grouped?: boolean;
	dated?: boolean;
	/** Takes a 'params[currency]' filter. */
	currency?: boolean;
	method?: 'GET' | 'POST';
}

/**
 * The free FluentCart reports, as shown on its Reports screen. Units differ by
 * report (verified on 2.3.4, 2026-12-05); each description says which.
 */
const REPORTS: ReportSpec[] = [
	{
		name: 'Get Coupons',
		value: 'coupons',
		path: '/reports/coupon-overview',
		action: 'Get coupon report',
		description: 'Coupon use for a period: discount given, orders with a coupon and their share',
		grouped: true,
	},
	{
		name: 'Get Customers',
		value: 'customers',
		path: '/reports/customer-overview',
		action: 'Get customer report',
		description:
			'New, returning and renewing customers for a period, with net revenue from each in cents',
		grouped: true,
	},
	{
		name: 'Get Dashboard Stats',
		value: 'dashboardStats',
		path: '/reports/dashboard-stats',
		action: 'Get dashboard stats',
		description:
			'The headline numbers of the FluentCart dashboard: all orders, paid orders, paid items and paid order value (in cents)',
		dated: false,
	},
	{
		name: 'Get Orders',
		value: 'orders',
		path: '/reports/order-chart',
		action: 'Get order report',
		description:
			'Order count, items, gross and net sales, refunds and averages for a period, in whole currency units',
		grouped: true,
	},
	{
		name: 'Get Payment Methods',
		value: 'paymentMethods',
		path: '/reports/payment-methods',
		action: 'Get payment method report',
		description:
			'Orders, sales and refunds per payment method for a period, in whole currency units',
		grouped: true,
	},
	{
		name: 'Get Product Sales',
		value: 'productSales',
		path: '/reports/product-sales',
		action: 'Get product sales report',
		description: 'Units, orders, gross, refunds and net per product for a period, in cents',
		grouped: true,
	},
	{
		name: 'Get Refunds',
		value: 'refunds',
		path: '/reports/refunds-overview',
		action: 'Get refund report',
		description:
			'Refunded amount and count, full and partial refunds, by payment method and reason, in whole currency units',
		grouped: true,
	},
	{
		name: 'Get Revenue',
		value: 'revenue',
		path: '/reports/revenue',
		action: 'Get revenue report',
		description:
			'Gross sales, net revenue, refunds, tax, shipping and discounts for a period, per day, month or year, in whole currency units',
		grouped: true,
	},
	{
		name: 'Get Subscription Health',
		value: 'subscriptionHealth',
		path: '/reports/subscription-health',
		action: 'Get subscription health',
		description:
			'Current MRR, ARPU and subscriptions by state (active, trial, failing, paused, canceling), in whole currency units',
		dated: false,
	},
	{
		name: 'Get Subscriptions',
		value: 'subscriptions',
		path: '/reports/subscriptions-overview',
		action: 'Get subscription report',
		description: 'New and churned subscriptions, churn rate, MRR changes and renewals for a period',
		grouped: true,
	},
	{
		name: 'Get Top Products',
		value: 'topProducts',
		path: '/reports/fetch-top-sold-products',
		action: 'Get top products report',
		description:
			'Best-selling products for a period by quantity, with sales in whole currency units',
	},
	{
		name: 'Get Country Heat Map',
		value: 'countryHeatMap',
		path: '/reports/country-heat-map',
		action: 'Get country heat map',
		description: 'Number of orders per customer country, all time',
		dated: false,
	},
	{
		name: 'Get Coupon Breakdown',
		value: 'couponBreakdown',
		path: '/reports/coupons',
		action: 'Get coupon breakdown report',
		description: 'Per-coupon orders, customers, sales and discount for a period, in cents',
		currency: true,
	},
	{
		name: 'Get Customer Insights',
		value: 'customerInsights',
		path: '/reports/customer-insights',
		action: 'Get customer insights report',
		description: 'Repeat purchase rates, lifetime value and time between orders for customers of a period',
		currency: true,
	},
	{
		name: 'Get Failed Orders',
		value: 'failedOrders',
		path: '/reports/failed-orders',
		action: 'Get failed orders report',
		description: 'Orders whose payment failed in a period',
		currency: true,
	},
	{
		name: 'Get Future Renewals',
		value: 'futureRenewals',
		path: '/reports/future-renewals',
		action: 'Get future renewals report',
		description: 'Projected subscription renewals and revenue per month ahead, in cents',
		dated: false,
		currency: true,
	},
	{
		name: 'Get Installments',
		value: 'installments',
		path: '/reports/installments',
		action: 'Get installments report',
		description: 'Installment plans: payments collected, scheduled and overdue, in cents',
		dated: false,
		currency: true,
	},
	{
		name: 'Get Installments at Risk',
		value: 'installmentsAtRisk',
		path: '/reports/installments/at-risk',
		action: 'Get installments at risk report',
		description: 'Installment plans with overdue or lapsed payments, one item per plan',
		dated: false,
		currency: true,
	},
	{
		name: 'Get Locations',
		value: 'locations',
		path: '/reports/locations',
		action: 'Get locations report',
		description: 'Orders, customers and sales per country for a period, in cents',
		currency: true,
	},
	{
		name: 'Get New vs Returning Customers',
		value: 'newVsReturning',
		path: '/reports/fetch-new-vs-returning-customer',
		action: 'Get new vs returning customers report',
		description: 'Orders and sales from new and from returning customers in a period',
		currency: true,
	},
	{
		name: 'Get Order Mix',
		value: 'orderMix',
		path: '/reports/order-mix',
		action: 'Get order mix report',
		description: 'Orders of a period by type, status, discount and fulfillment',
		currency: true,
	},
	{
		name: 'Get Overview',
		value: 'overview',
		path: '/reports/overview',
		action: 'Get reports overview',
		description: 'Gross and net revenue per month this year against last year, with top countries and products',
		dated: false,
		currency: true,
	},
	{
		name: 'Get Recent Activities',
		value: 'recentActivities',
		path: '/reports/get-recent-activities',
		action: 'Get recent activities report',
		description: 'The latest store activity, as on the dashboard',
		dated: false,
	},
	{
		name: 'Get Recent Orders',
		value: 'recentOrders',
		path: '/reports/get-recent-orders',
		action: 'Get recent orders report',
		description: 'The latest orders, as on the dashboard',
		dated: false,
	},
	{
		name: 'Get Report Meta',
		value: 'reportMeta',
		path: '/reports/fetch-report-meta',
		action: 'Get report meta',
		description: 'Currencies, order counts per currency, store mode and first order date the reports use',
	},
	{
		name: 'Get Sales Growth',
		value: 'salesGrowth',
		path: '/reports/sales-growth-chart',
		action: 'Get sales growth report',
		description: 'Orders and net revenue per day, month or year of a period',
		grouped: true,
		currency: true,
	},
	{
		name: 'Get Source Channels',
		value: 'sourceChannels',
		path: '/reports/source-channels',
		action: 'Get source channels report',
		description: 'Customers and revenue per marketing channel (email, search, social, direct) for a period',
		grouped: true,
		currency: true,
	},
	{
		name: 'Get Sources',
		value: 'sources',
		path: '/reports/sources',
		action: 'Get sources report',
		description: 'Orders and sales per UTM source for a period, in cents',
		currency: true,
	},
	{
		name: 'Get Subscription Cohorts',
		value: 'subscriptionCohorts',
		path: '/reports/subscription-cohorts',
		action: 'Get subscription cohorts report',
		description: 'Subscriber or MRR retention per signup cohort. Needs retention snapshots.',
		dated: false,
		currency: true,
	},
	{
		name: 'Get Subscription Retention',
		value: 'subscriptionRetention',
		path: '/reports/subscription-retention',
		action: 'Get subscription retention report',
		description: 'Active, new and churned subscriptions per period',
		currency: true,
	},
	{
		name: 'Get Subscription Variations',
		value: 'subscriptionVariations',
		path: '/reports/subscription-variations',
		action: 'Get subscription variations',
		description: 'Products and variations that have subscriptions, for filtering subscription reports',
		dated: false,
	},
	{
		name: 'Generate Retention Snapshots',
		value: 'generateRetention',
		path: '/reports/retention-snapshots/generate',
		action: 'Generate retention snapshots',
		description: "Start rebuilding the subscription retention data. Run 'Run Retention Snapshot Step' with the returned token until it is done.",
		dated: false,
		method: 'POST',
	},
	{
		name: 'Run Retention Snapshot Step',
		value: 'retentionStep',
		path: '/reports/retention-snapshots/step',
		action: 'Run retention snapshot step',
		description: "Run the next step of a retention snapshot rebuild started with 'Generate Retention Snapshots'",
		dated: false,
		method: 'POST',
	},
];

const ranged = REPORTS.filter((r) => r.dated !== false).map((r) => r.value);
const grouped = REPORTS.filter((r) => r.grouped).map((r) => r.value);
const withCurrency = REPORTS.filter((r) => r.currency).map((r) => r.value);

export const reportOperations: INodeProperties = {
	displayName: 'Operation',
	name: 'operation',
	type: 'options',
	noDataExpression: true,
	displayOptions: { show: { resource: ['report'] } },
	options: [...REPORTS].sort((a, b) => (a.name < b.name ? -1 : 1)).map(
		(report): INodePropertyOptions => ({
			name: report.name,
			value: report.value,
			action: report.action,
			description: report.description,
			routing: operationRouting({ method: report.method ?? 'GET', path: report.path }),
		}),
	),
	default: 'revenue',
};

export const reportFields: INodeProperties[] = [
	{
		displayName: 'Date Range',
		name: 'rangeKey',
		type: 'options',
		default: 'last_30',
		displayOptions: { show: show(ranged) },
		description: 'The period to report on',
		options: [
			{ name: 'Custom', value: 'custom' },
			{ name: 'Last 12 Months', value: 'last_12_months' },
			{ name: 'Last 30 Days', value: 'last_30' },
			{ name: 'Last 7 Days', value: 'last_7' },
			{ name: 'Last Month', value: 'last_month' },
			{ name: 'This Month', value: 'this_month' },
			{ name: 'Today', value: 'today' },
			{ name: 'Year to Date', value: 'year_to_date' },
		],
		routing: {
			send: {
				type: 'query',
				property: 'params[rangeKey]',
				value: "={{ $value === 'custom' ? undefined : $value }}",
			},
		},
	},
	{
		displayName: 'Start Date',
		name: 'startDate',
		type: 'dateTime',
		required: true,
		default: '',
		displayOptions: { show: { ...show(ranged), rangeKey: ['custom'] } },
		description: 'First day of the period',
		routing: {
			send: { type: 'query', property: 'params[startDate]', value: '={{ $value.slice(0, 10) }}' },
		},
	},
	{
		displayName: 'End Date',
		name: 'endDate',
		type: 'dateTime',
		required: true,
		default: '',
		displayOptions: { show: { ...show(ranged), rangeKey: ['custom'] } },
		description: 'Last day of the period',
		routing: {
			send: { type: 'query', property: 'params[endDate]', value: '={{ $value.slice(0, 10) }}' },
		},
	},
	{
		displayName: 'Start Date',
		name: 'dashboardStartDate',
		type: 'dateTime',
		required: true,
		default: '',
		displayOptions: { show: show(['dashboardStats']) },
		description: 'First day of the period',
		routing: {
			send: { type: 'query', property: 'params[startDate]', value: '={{ $value.slice(0, 10) }}' },
		},
	},
	{
		displayName: 'End Date',
		name: 'dashboardEndDate',
		type: 'dateTime',
		required: true,
		default: '',
		displayOptions: { show: show(['dashboardStats']) },
		description: 'Last day of the period',
		routing: {
			send: { type: 'query', property: 'params[endDate]', value: '={{ $value.slice(0, 10) }}' },
		},
	},
	{
		displayName: 'Group By',
		name: 'groupKey',
		type: 'options',
		default: 'default',
		displayOptions: { show: show(grouped) },
		description: 'How to split the chart data in the report',
		options: [
			{ name: 'Automatic', value: 'default' },
			{ name: 'Day', value: 'daily' },
			{ name: 'Month', value: 'monthly' },
			{ name: 'Year', value: 'yearly' },
		],
		routing: { send: { type: 'query', property: 'params[groupKey]' } },
	},
	{
		displayName: 'Currency',
		name: 'reportCurrency',
		type: 'string',
		default: '',
		placeholder: 'e.g. USD',
		displayOptions: { show: show(withCurrency) },
		description: "Only orders in this currency. Left empty, the store's default currency.",
		routing: { send: { type: 'query', property: 'params[currency]', value: '={{ $value || undefined }}' } },
	},
	{
		displayName: 'Months Ahead',
		name: 'horizon',
		type: 'options',
		default: '12',
		displayOptions: { show: show(['futureRenewals']) },
		description: 'How far ahead to project',
		options: [
			{ name: '12 Months', value: '12' },
			{ name: '3 Months', value: '3' },
			{ name: '6 Months', value: '6' },
		],
		routing: { send: { type: 'query', property: 'params[horizon]' } },
	},
	{
		displayName: 'Period',
		name: 'activityPeriod',
		type: 'options',
		default: 'all',
		displayOptions: { show: show(['recentActivities']) },
		description: 'Which activity to include',
		options: [
			{ name: 'All', value: 'all' },
			{ name: 'This Week', value: 'this_week' },
			{ name: 'Today', value: 'today' },
			{ name: 'Yesterday', value: 'yesterday' },
		],
		routing: { send: { type: 'query', property: 'groupKey' } },
	},
	{
		displayName: 'Bucket',
		name: 'riskBucket',
		type: 'options',
		default: 'overdue',
		displayOptions: { show: show(['installmentsAtRisk']) },
		description: 'Overdue plans, or plans that have lapsed',
		options: [
			{ name: 'Lapsed', value: 'lapsed' },
			{ name: 'Overdue', value: 'overdue' },
		],
		routing: { send: { type: 'query', property: 'bucket' } },
	},
	{
		displayName: 'Net Sales Only',
		name: 'netSalesOnly',
		type: 'boolean',
		default: false,
		displayOptions: { show: show(['overview']) },
		description: 'Whether to count net sales only',
		routing: { send: { type: 'query', property: 'params[net_sales_only]', value: '={{ $value ? 1 : 0 }}' } },
	},
	{
		displayName: 'Cohort By',
		name: 'cohortGroupBy',
		type: 'options',
		default: 'month',
		displayOptions: { show: show(['subscriptionCohorts']) },
		description: 'Group subscribers by signup month or year',
		options: [
			{ name: 'Month', value: 'month' },
			{ name: 'Year', value: 'year' },
		],
		routing: { send: { type: 'query', property: 'params[groupBy]' } },
	},
	{
		displayName: 'Metric',
		name: 'cohortMetric',
		type: 'options',
		default: 'subscribers',
		displayOptions: { show: show(['subscriptionCohorts']) },
		description: 'Count subscribers or recurring revenue',
		options: [
			{ name: 'MRR', value: 'mrr' },
			{ name: 'Subscribers', value: 'subscribers' },
		],
		routing: { send: { type: 'query', property: 'params[metric]' } },
	},
	{
		displayName: 'Period',
		name: 'retentionPeriod',
		type: 'options',
		default: 'month',
		displayOptions: { show: show(['subscriptionRetention']) },
		description: 'Count per month or per year',
		options: [
			{ name: 'Month', value: 'month' },
			{ name: 'Year', value: 'year' },
		],
		routing: { send: { type: 'query', property: 'params[period]' } },
	},
	{
		displayName: 'Token',
		name: 'snapshotToken',
		type: 'string',
		typeOptions: { password: true },
		required: true,
		default: '',
		displayOptions: { show: show(['retentionStep']) },
		description: "The token 'Generate Retention Snapshots' returned",
		routing: { send: { type: 'body', property: 'token' } },
	},
];

/** Query options of the reports, each sent inside FluentCart's `params[...]`. */
const q = (property: string) => `params[${property}]`;
const REPORT_OPTION: Record<string, INodeProperties> = {
	currency: {
		displayName: 'Currency',
		name: 'currency',
		type: 'string',
		default: '',
		placeholder: 'e.g. USD',
		description: "Only orders in this currency. __all__ converts every currency to the store currency. Left empty, the store's default currency.",
		routing: { send: { type: 'query', property: q('currency'), value: '={{ $value || undefined }}' } },
	},
	filterMode: {
		displayName: 'Order Mode',
		name: 'filterMode',
		type: 'options',
		default: 'live',
		description: 'Only live or only test orders. Left out, both count.',
		options: [
			{ name: 'Live', value: 'live' },
			{ name: 'Test', value: 'test' },
		],
		routing: { send: { type: 'query', property: q('filterMode') } },
	},
	variationIds: {
		displayName: 'Variant IDs',
		name: 'variationIds',
		type: 'string',
		default: '',
		placeholder: 'e.g. 3, 7',
		description: 'Comma-separated variant IDs. Only orders (or subscriptions) that contain them count.',
		routing: {
			send: {
				type: 'query',
				property: q('variation_ids'),
				value: "={{ String($value).split(',').map((id) => id.trim()).filter((id) => id !== '') }}",
			},
		},
	},
	compareType: {
		displayName: 'Compare With',
		name: 'compareType',
		type: 'options',
		default: 'previous_period',
		description: 'The period the report compares against',
		options: [
			{ name: 'Custom', value: 'custom' },
			{ name: 'Previous Month', value: 'previous_month' },
			{ name: 'Previous Period', value: 'previous_period' },
			{ name: 'Previous Quarter', value: 'previous_quarter' },
			{ name: 'Previous Year', value: 'previous_year' },
		],
		routing: { send: { type: 'query', property: q('compareType') } },
	},
	compareDate: {
		displayName: 'Compare From',
		name: 'compareDate',
		type: 'dateTime',
		default: '',
		description: "Start of the comparison period, used when 'Compare With' is Custom",
		routing: { send: { type: 'query', property: q('compareDate'), value: '={{ $value ? $value.slice(0, 10) : undefined }}' } },
	},
	orderTypes: {
		displayName: 'Sale Types',
		name: 'orderTypes',
		type: 'multiOptions',
		default: [],
		description: 'Only these kinds of sale. Renewal leaves out installment payments.',
		options: [
			{ name: 'Installment', value: 'installment' },
			{ name: 'Installment Payment', value: 'installment_payment' },
			{ name: 'One-Time Payment', value: 'payment' },
			{ name: 'Renewal', value: 'renewal' },
			{ name: 'Subscription', value: 'subscription' },
		],
		routing: { send: { type: 'query', property: q('orderTypes') } },
	},
	orderStatus: {
		displayName: 'Leave Out Order Statuses',
		name: 'orderStatus',
		type: 'multiOptions',
		default: [],
		description: 'Order statuses not to count. Left empty, On Hold and Failed are left out.',
		options: [
			{ name: 'Canceled', value: 'canceled' },
			{ name: 'Completed', value: 'completed' },
			{ name: 'Failed', value: 'failed' },
			{ name: 'On Hold', value: 'on-hold' },
			{ name: 'Processing', value: 'processing' },
		],
		routing: { send: { type: 'query', property: q('orderStatus') } },
	},
	asOf: {
		displayName: 'As Of',
		name: 'asOf',
		type: 'dateTime',
		default: '',
		description: 'Day to measure from. Left empty, today.',
		routing: { send: { type: 'query', property: q('as_of'), value: '={{ $value ? $value.slice(0, 10) : undefined }}' } },
	},
	startedFrom: {
		displayName: 'Started From',
		name: 'startedFrom',
		type: 'dateTime',
		default: '',
		description: 'Only plans whose first paid order is on or after this day',
		routing: { send: { type: 'query', property: q('started_from'), value: '={{ $value ? $value.slice(0, 10) : undefined }}' } },
	},
	startedTo: {
		displayName: 'Started To',
		name: 'startedTo',
		type: 'dateTime',
		default: '',
		description: 'Only plans whose first paid order is on or before this day',
		routing: { send: { type: 'query', property: q('started_to'), value: '={{ $value ? $value.slice(0, 10) : undefined }}' } },
	},
	atRiskLimit: {
		displayName: 'At-Risk Rows',
		name: 'atRiskLimit',
		type: 'number',
		typeOptions: { minValue: 0, maxValue: 500 },
		default: 0,
		description: 'Number of at-risk plans to include, 0 to 500',
		routing: { send: { type: 'query', property: q('at_risk_limit') } },
	},
	riskSearch: {
		displayName: 'Search',
		name: 'riskSearch',
		type: 'string',
		default: '',
		placeholder: 'e.g. jane@example.com',
		description: 'Text the customer name or email contains',
		routing: { send: { type: 'query', property: 'search', value: '={{ $value || undefined }}' } },
	},
	level: {
		displayName: 'Level',
		name: 'level',
		type: 'options',
		default: 'country',
		description: 'Group by country, state or city. State and city need FluentCart Pro.',
		options: [
			{ name: 'City', value: 'city' },
			{ name: 'Country', value: 'country' },
			{ name: 'State', value: 'state' },
		],
		routing: { send: { type: 'query', property: q('level') } },
	},
	country: {
		displayName: 'Country Code',
		name: 'country',
		type: 'string',
		default: '',
		placeholder: 'e.g. US',
		description: "Country to drill into, needed for the State and City levels. Needs FluentCart Pro.",
		routing: { send: { type: 'query', property: q('country'), value: '={{ $value || undefined }}' } },
	},
	state: {
		displayName: 'State',
		name: 'state',
		type: 'string',
		default: '',
		placeholder: 'e.g. CA',
		description: 'State to drill into at City level. __unknown__ selects orders with no state. Needs FluentCart Pro.',
		routing: { send: { type: 'query', property: q('state'), value: '={{ $value || undefined }}' } },
	},
	addressType: {
		displayName: 'Address Type',
		name: 'addressType',
		type: 'options',
		default: 'billing',
		description: 'Which address places an order. Shipping falls back to billing.',
		options: [
			{ name: 'Billing', value: 'billing' },
			{ name: 'Shipping', value: 'shipping' },
		],
		routing: { send: { type: 'query', property: q('address_type') } },
	},
	withSummary: {
		displayName: 'With Summary',
		name: 'withSummary',
		type: 'boolean',
		default: false,
		description: 'Whether to also return the store-wide summary at State or City level',
		routing: { send: { type: 'query', property: q('with_summary'), value: '={{ $value ? 1 : 0 }}' } },
	},
	cached: {
		displayName: 'Allow Cached',
		name: 'cached',
		type: 'boolean',
		default: false,
		description: 'Whether the result may come from a 10-minute cache',
		routing: { send: { type: 'query', property: q('cached'), value: '={{ $value ? 1 : 0 }}' } },
	},
	summaryOnly: {
		displayName: 'Summary Only',
		name: 'summaryOnly',
		type: 'boolean',
		default: false,
		description: 'Whether to leave out the Pro MRR breakdown and trial conversion',
		routing: { send: { type: 'query', property: q('summary_only'), value: '={{ $value ? 1 : 0 }}' } },
	},
	billingInterval: {
		displayName: 'Billing Interval',
		name: 'billingInterval',
		type: 'string',
		default: '',
		placeholder: 'e.g. monthly',
		description: 'Only subscriptions with this billing interval. Needs FluentCart Pro.',
		routing: { send: { type: 'query', property: q('billingInterval'), value: '={{ $value || undefined }}' } },
	},
	rebuyAdjusted: {
		displayName: 'Count Rebuys as Retained',
		name: 'rebuyAdjusted',
		type: 'boolean',
		default: false,
		description: 'Whether a cancel-and-rebuy counts as retained. Needs FluentCart Pro.',
		routing: { send: { type: 'query', property: q('rebuyAdjusted'), value: '={{ $value ? 1 : 0 }}' } },
	},
	groupBy: {
		displayName: 'Group By',
		name: 'sourceGroupBy',
		type: 'options',
		default: 'campaign_source_medium',
		description: 'How to group orders. Product, Variant, Day, Week, Month and Referrer need FluentCart Pro.',
		options: [
			{ name: 'Campaign', value: 'campaign' },
			{ name: 'Campaign, Source and Medium', value: 'campaign_source_medium' },
			{ name: 'Content', value: 'content' },
			{ name: 'Day', value: 'day' },
			{ name: 'Medium', value: 'medium' },
			{ name: 'Month', value: 'month' },
			{ name: 'Product', value: 'product' },
			{ name: 'Referrer', value: 'referrer' },
			{ name: 'Source', value: 'source' },
			{ name: 'Source and Medium', value: 'source_medium' },
			{ name: 'Term', value: 'term' },
			{ name: 'Variant', value: 'variation' },
			{ name: 'Week', value: 'week' },
		],
		routing: { send: { type: 'query', property: q('group_by') } },
	},
	includeNone: {
		displayName: 'Include No Source',
		name: 'includeNone',
		type: 'boolean',
		default: false,
		description: 'Whether to add a (none) row for orders without source data',
		routing: { send: { type: 'query', property: q('include_none'), value: '={{ $value ? 1 : 0 }}' } },
	},
	sourceSearch: {
		displayName: 'Search',
		name: 'sourceSearch',
		type: 'string',
		default: '',
		description: 'Text the row label contains',
		routing: { send: { type: 'query', property: q('search'), value: '={{ $value || undefined }}' } },
	},
	sortBy: {
		displayName: 'Sort By',
		name: 'sortBy',
		type: 'options',
		default: 'orders',
		description: 'The column to sort rows by',
		options: [
			{ name: 'Average Net Order', value: 'average_net_order' },
			{ name: 'Average Order', value: 'average_order' },
			{ name: 'First Order Net', value: 'first_order_net' },
			{ name: 'Gross Sales', value: 'gross_sales' },
			{ name: 'Later Net', value: 'later_net' },
			{ name: 'Lifetime Net', value: 'lifetime_net' },
			{ name: 'Net Sales', value: 'net_sales' },
			{ name: 'Orders', value: 'orders' },
			{ name: 'Refund Rate', value: 'refund_rate' },
			{ name: 'Refunds', value: 'refunds' },
		],
		routing: { send: { type: 'query', property: q('sort_by') } },
	},
	sortOrder: {
		displayName: 'Sort Direction',
		name: 'sortOrder',
		type: 'options',
		default: 'desc',
		description: 'Sort order',
		options: [
			{ name: 'Ascending', value: 'asc' },
			{ name: 'Descending', value: 'desc' },
		],
		routing: { send: { type: 'query', property: q('sort_order') } },
	},
	filterType: {
		displayName: 'Filter Type',
		name: 'filterType',
		type: 'options',
		default: 'simple',
		description: "Simple, or Advanced to use 'Advanced Filters'. Needs FluentCart Pro.",
		options: [
			{ name: 'Advanced', value: 'advanced' },
			{ name: 'Simple', value: 'simple' },
		],
		routing: { send: { type: 'query', property: q('filter_type') } },
	},
	advancedFilters: {
		displayName: 'Advanced Filters',
		name: 'advancedFilters',
		type: 'json',
		default: '[]',
		description: "Filter conditions as FluentCart's report screen builds them. Needs FluentCart Pro.",
		routing: {
			send: {
				type: 'query',
				property: q('advanced_filters'),
				value: '={{ typeof $value === "string" ? $value : JSON.stringify($value) }}',
			},
		},
	},
};

const PERIOD = ['filterMode', 'variationIds'];
const COMPARE = ['compareType', 'compareDate'];
/** The documented options each report takes beyond its own top-level fields. */
const REPORT_OPTIONS: Record<string, string[]> = {
	revenue: ['currency', ...PERIOD, ...COMPARE, 'orderTypes'],
	orders: ['currency', ...PERIOD, ...COMPARE, 'orderTypes'],
	productSales: ['currency', ...PERIOD, ...COMPARE, 'orderTypes'],
	paymentMethods: ['currency', ...PERIOD, ...COMPARE, 'orderTypes'],
	refunds: ['currency', ...PERIOD, ...COMPARE, 'orderTypes'],
	coupons: ['currency', ...PERIOD, ...COMPARE, 'orderTypes'],
	customers: ['currency', ...PERIOD, ...COMPARE],
	couponBreakdown: [...PERIOD, 'orderTypes'],
	failedOrders: [...PERIOD, 'orderTypes'],
	newVsReturning: [...PERIOD, 'orderTypes'],
	orderMix: [...PERIOD, 'orderTypes'],
	topProducts: ['currency', ...PERIOD, 'orderTypes'],
	dashboardStats: ['currency'],
	futureRenewals: ['variationIds', 'asOf'],
	installments: ['variationIds', 'startedFrom', 'startedTo', 'asOf', 'atRiskLimit'],
	installmentsAtRisk: ['variationIds', 'startedFrom', 'startedTo', 'riskSearch'],
	locations: [...PERIOD, ...COMPARE, 'orderTypes', 'level', 'country', 'state', 'addressType', 'withSummary'],
	overview: ['cached'],
	salesGrowth: [...PERIOD, 'orderStatus'],
	sourceChannels: [...PERIOD, 'orderTypes', 'filterType', 'advancedFilters'],
	sources: [...PERIOD, ...COMPARE, 'orderTypes', 'groupBy', 'includeNone', 'sourceSearch', 'sortBy', 'sortOrder', 'filterType', 'advancedFilters'],
	subscriptionCohorts: ['variationIds', 'billingInterval', 'rebuyAdjusted'],
	subscriptionHealth: ['currency', 'variationIds', 'cached'],
	subscriptionRetention: ['variationIds', 'billingInterval'],
	subscriptions: ['currency', ...PERIOD, ...COMPARE, 'summaryOnly'],
};

/**
 * Adds the documented report options to the version 2 'Options' collection
 * (`reportOptions`, made by moveIntoCollection). Run after that move. Each
 * child shows only for the reports that take it.
 */
export function addReportOptions(fields: INodeProperties[]): void {
	const collection = fields.find((field) => field.name === 'reportOptions' && field.type === 'collection');
	if (!collection) throw new Error("addReportOptions: no 'reportOptions' collection");
	const collectionShow = (collection.displayOptions?.show ?? {}) as Record<string, unknown>;
	const shownFor = new Set((collectionShow.operation as string[] | undefined) ?? []);
	const byKey = new Map<string, string[]>();
	for (const [operation, keys] of Object.entries(REPORT_OPTIONS)) {
		shownFor.add(operation);
		for (const key of keys) byKey.set(key, [...(byKey.get(key) ?? []), operation]);
	}
	collectionShow.operation = [...shownFor];
	const options = (collection.options ?? []) as INodeProperties[];
	for (const [key, operations] of byKey) {
		const child = REPORT_OPTION[key];
		if (options.some((option) => option.name === child.name)) {
			throw new Error(`addReportOptions: '${child.name}' is already in 'reportOptions'`);
		}
		options.push({ ...child, displayOptions: { show: { '/operation': operations } } });
	}
	collection.options = options.sort((a, b) => a.displayName.localeCompare(b.displayName));
}
