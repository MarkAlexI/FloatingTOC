import assert from 'node:assert/strict';
import test from 'node:test';
import { JSDOM } from 'jsdom';

import PackageTOC from '@markalexi/floating-toc';
import TOC from '../src/toc.js';

function createPage( content ) {
	const dom = new JSDOM(
		`<div id="toc"></div><main id="content">${ content }</main>`,
		{ url: 'https://example.com/' }
	);

	globalThis.document = dom.window.document;
	globalThis.window = dom.window;

	return dom;
}

function closePage( toc, dom ) {
	toc.destroy();
	dom.window.close();
	delete globalThis.document;
	delete globalThis.window;
}

test( 'the npm package exports the built TOC class', () => {
	assert.equal( PackageTOC.name, 'TOC' );
});

test( 'refresh initializes after headings are added dynamically', () => {
	const dom = createPage( '<h2>First heading</h2>' );
	const originalWarn = console.warn;
	console.warn = () => {};

	const toc = new TOC({
		contentSelector: '#content',
		headingLevels: [ 'h2' ],
		scrollSpy: false,
	});

	console.warn = originalWarn;

	assert.equal( toc.isInitialized, false );
	assert.equal( document.querySelector( '#toc' ).style.display, 'none' );

	document.querySelector( '#content' ).insertAdjacentHTML(
		'beforeend',
		'<h2>Second heading</h2>'
	);

	assert.equal( toc.refresh(), true );
	assert.equal( document.querySelector( '#toc' ).style.display, '' );
	assert.equal( document.querySelectorAll( '.toc-link' ).length, 2 );

	closePage( toc, dom );
});

test( 'update applies options and preserves nested search context', () => {
	const dom = createPage(
		'<h2>Installation</h2><h3>Package managers</h3><h2>Configuration</h2>'
	);
	const toc = new TOC({
		contentSelector: '#content',
		headingLevels: [ 'h2', 'h3' ],
		scrollSpy: false,
	});

	assert.equal( toc.update({ searchable: true, title: 'On this page' }), true );
	assert.equal( document.querySelector( '.toc-title' ).textContent, 'On this page' );
	assert.ok( document.querySelector( '.toc-search-input' ));

	toc.search( 'package' );

	const [ installation, packageManagers, configuration ] = toc.tocItems;
	assert.equal( installation.element.style.display, '' );
	assert.equal( packageManagers.element.style.display, '' );
	assert.equal( configuration.element.style.display, 'none' );
	assert.deepEqual(
		toc.getFilteredItems().map(( item ) => item.heading.text ),
		[ 'Package managers' ]
	);

	closePage( toc, dom );
});

test( 'toggle icon is rendered as text and unrelated clicks remain untouched', () => {
	const dom = createPage( '<h2>One</h2><h2>Two</h2>' );
	const toc = new TOC({
		contentSelector: '#content',
		scrollSpy: false,
		searchable: true,
		toggleIcon: '<img id="injected">',
	});

	assert.equal( document.querySelector( '#injected' ), null );
	assert.equal(
		document.querySelector( '.toc-toggle-icon' ).textContent,
		'<img id="injected">'
	);

	const click = new dom.window.MouseEvent( 'click', {
		bubbles: true,
		cancelable: true,
	});
	document.querySelector( '.toc-search-input' ).dispatchEvent( click );
	assert.equal( click.defaultPrevented, false );

	closePage( toc, dom );
});
