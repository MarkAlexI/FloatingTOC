const CleanCSS = require('clean-css');
const fs = require('fs');
const path = require('path');
const terser = require('terser');

const srcDir = 'src';
const distDir = path.join('dist', 'Floating TOC - Automatic Table of Contents Generation Plugin');

const copyMap = [
	{ from: path.join(srcDir, 'toc.js'), to: path.join(distDir, 'toc.js') },
	{ from: path.join(srcDir, 'toc.css'), to: path.join(distDir, 'toc.css') },
	{
		from: path.join(srcDir, 'demo.html'),
		to: path.join(distDir, 'index.html'),
	},
	{ from: 'README.md', to: path.join(distDir, 'README.md') },
	{ from: 'LICENSE', to: path.join(distDir, 'LICENSE') },
];

fs.mkdirSync(distDir, { recursive: true });

const inputJS = path.join(srcDir, 'toc.js');
const inputMinJS = path.join(srcDir, 'toc.min.js');
const outputJS = path.join(distDir, 'toc.min.js');

const jsCode = fs.readFileSync(inputJS, 'utf8');

terser
	.minify (jsCode)
	.then ((minified) => {
		fs.writeFileSync(outputJS, minified.code);
		fs.writeFileSync(inputMinJS, minified.code);
		console.log ('✅ JS minimised:', outputJS);

		for (const file of copyMap) {
			if (fs.existsSync(file.from)) {
				fs.copyFileSync(file.from, file.to);
				console.log ('✅ Copied:', file.from);
			} else {
				console.warn ('⚠️ Skip (not found):', file.from);
			}
		}

		console.log (
			'\n Done. Archiving dist/Floating TOC - Automatic Table of Contents Generation Plugin/ as \'Floating TOC - Automatic Table of Contents Generation Plugin.zip\''
		);
	})
	.catch((err) => {
		console.error ('❌ Error of minifying:', err);
	});

const inputCSS = path.join(srcDir, 'toc.css');
const inputMinCSS = path.join(srcDir, 'toc.min.css');
const outputCSS = path.join(distDir, 'toc.min.css');

if (fs.existsSync(inputCSS)) {
	const cssCode = fs.readFileSync(inputCSS, 'utf8');
	const minifiedCSS = new CleanCSS().minify(cssCode).styles;
	fs.writeFileSync(outputCSS, minifiedCSS);
	fs.writeFileSync(inputMinCSS, minifiedCSS);
	console.log('✅ CSS minimised:', outputCSS);
}
