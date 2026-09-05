import js from "@eslint/js";
import globals from "globals";

export default [
	{
		ignores: [
			"node_modules/",
			"dist/",
			"build/",
			"stylelint.config.js",
			"eslint.config.mjs",
			"**/*.min.js"
		],
	},
	
	js.configs.recommended,
	
	{
		files: ["build.js", "test/**/*.js"],
		languageOptions: {
			sourceType: "module",
			globals: {
				...globals.browser,
				...globals.node,
			},
		},
	},
	
	{
		files: ["src/**/*.js"],
		languageOptions: {
			sourceType: "module",
			globals: {
				...globals.browser,
			},
		},
		rules: {
			"no-prototype-builtins": "off"
		},
	},
];
