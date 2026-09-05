import CleanCSS from 'clean-css';
import fs from 'node:fs';
import path from 'node:path';
import { minify } from 'terser';

const srcDir = 'src';
const distDir = 'dist';

const sourceFiles = {
	css: path.join( srcDir, 'toc.css' ),
	js: path.join( srcDir, 'toc.js' ),
};

const outputFiles = {
	css: path.join( distDir, 'toc.css' ),
	js: path.join( distDir, 'toc.js' ),
	minCss: path.join( distDir, 'toc.min.css' ),
	minJs: path.join( distDir, 'toc.min.js' ),
};

async function build() {
	fs.rmSync( distDir, { force: true, recursive: true });
	fs.mkdirSync( distDir, { recursive: true });

	const jsCode = fs.readFileSync( sourceFiles.js, 'utf8' );
	const cssCode = fs.readFileSync( sourceFiles.css, 'utf8' );

	const [ minifiedJs, minifiedCss ] = await Promise.all([
		minify( jsCode ),
		Promise.resolve( new CleanCSS().minify( cssCode )),
	]);

	if ( ! minifiedJs.code ) {
		throw new Error( 'JavaScript minification returned no output.' );
	}

	if ( minifiedCss.errors.length > 0 ) {
		throw new Error( minifiedCss.errors.join( '\n' ));
	}

	fs.copyFileSync( sourceFiles.js, outputFiles.js );
	fs.copyFileSync( sourceFiles.css, outputFiles.css );
	fs.writeFileSync( outputFiles.minJs, minifiedJs.code );
	fs.writeFileSync( outputFiles.minCss, minifiedCss.styles );

	console.log( 'Built dist/toc.js, dist/toc.min.js, dist/toc.css and dist/toc.min.css.' );
}

build().catch(( error ) => {
	console.error( 'Build failed:', error );
	process.exitCode = 1;
});
