const _ = require('lodash');
const { clearEmptyPropertiesInObject } = require('./common');
const { wrapInQuotes } = require('../../../shared/wrapInQuotes');

const VIEW_SUFFIX = ' (v)';

const isViewByTableType = table_type => table_type === 'VIEW';
const isViewByName = name => _.endsWith(name, VIEW_SUFFIX);
const removeViewNameSuffix = name => name.slice(0, -VIEW_SUFFIX.length);
const setViewSuffix = name => `${name}${VIEW_SUFFIX}`;

const getViewSelectStatement = ({ viewData, viewDefinitionFallback }) => {
	const definition = _.trim(viewData?.view_definition || viewDefinitionFallback?.definition);

	return _.trimEnd(definition, ';');
};

const generateCreateViewScript = (viewName, selectStatement) => {
	if (!selectStatement) {
		return '';
	}

	return `CREATE VIEW ${wrapInQuotes(viewName)} AS ${selectStatement};`;
};

const prepareViewData = ({ viewData, viewOptions, triggers, selectStatement }) => {
	const data = {
		selectStatement,
		withCheckOption: viewData?.check_option !== 'NONE' || _.isNil(viewData?.check_option),
		checkTestingScope: getCheckTestingScope(viewData?.check_option),
		viewOptions: _.fromPairs(_.map(viewOptions?.view_options, splitByEqualitySymbol)),
		temporary: viewOptions?.persistence === 't',
		recursive: isViewRecursive(selectStatement),
		description: viewOptions?.description,
		triggers,
	};

	return clearEmptyPropertiesInObject(data);
};

const getCheckTestingScope = check_option => {
	if (check_option === 'NONE') {
		return '';
	}

	return check_option;
};

const isViewRecursive = selectStatement => {
	return _.startsWith(selectStatement, 'WITH RECURSIVE');
};

const splitByEqualitySymbol = item => _.split(item, '=');

module.exports = {
	isViewByTableType,
	isViewByName,
	removeViewNameSuffix,
	getViewSelectStatement,
	generateCreateViewScript,
	setViewSuffix,
	prepareViewData,
};
