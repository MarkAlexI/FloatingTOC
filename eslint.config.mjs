import wordpressPlugin from "@wordpress/eslint-plugin";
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
		files: ["build.js"],
		languageOptions: {
			sourceType: "commonjs",
			globals: {
				...globals.node,
			},
		},
	},
	
	{
		files: ["src/**/*.js"],
		plugins: {
			"@wordpress": wordpressPlugin,
		},
		rules: {
			...wordpressPlugin.configs.esnext.rules,
			...wordpressPlugin.configs.recommended.rules,
			
			"no-prototype-builtins": "off"
		},
		languageOptions: {
			sourceType: "module",
			globals: {
				...globals.browser,
				wp: "readonly",
			},
		},
	},
];