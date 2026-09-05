export default {
	extends: 'stylelint-config-standard',
	rules: {
		'block-no-empty': null,
		'declaration-block-no-duplicate-properties': [
			true,
			{
				ignore: [ 'consecutive-duplicates-with-different-values' ],
			},
		],
		'color-no-invalid-hex': true,
		'color-function-notation': 'modern',
		'alpha-value-notation': 'number',
		'no-descending-specificity': null,
		'no-duplicate-selectors': null,
	},
};
