/**
 * Floating TOC — Table of Contents Generator
 * Professional HTML plugin for automatic TOC generation
 * @version 1.0.1
 * @author MarkAlexI
 * @license MIT
 */

// Utilities
const Utils = {
	extend( target, source ) {
		for ( const key in source ) {
			if ( source.hasOwnProperty( key )) {
				target[ key ] = source[ key ];
			}
		}
		return target;
	},

	debounce( func, wait ) {
		let timeout;
		return function() {
			const context = this;
			const args = arguments;
			const later = function() {
				timeout = null;
				func.apply( context, args );
			};
			clearTimeout( timeout );
			timeout = setTimeout( later, wait );
		};
	},

	throttle( func, limit ) {
		let inThrottle;
		return function() {
			const args = arguments;
			const context = this;
			if ( ! inThrottle ) {
				func.apply( context, args );
				inThrottle = true;
				setTimeout( function() {
					inThrottle = false;
				}, limit );
			}
		};
	},

	addClass( element, className ) {
		if ( element.classList ) {
			element.classList.add( className );
		} else {
			element.className += ' ' + className;
		}
	},

	removeClass( element, className ) {
		if ( element.classList ) {
			element.classList.remove( className );
		} else {
			element.className = element.className.replace(
				 
				new RegExp( '(^|\\b)' + className.split( ' ' ).join( '|' ) + '(\\b|$)', 'gi' ),
				' '
			);
		}
	},

	hasClass( element, className ) {
		if ( element.classList ) {
			return element.classList.contains( className );
		}
		 
		return new RegExp( '(^| )' + className + '( |$) ', 'gi' ).test( element.className );
	},

	toggleClass( element, className ) {
		if ( this.hasClass( element, className )) {
			this.removeClass( element, className );
			return false;
		}
		this.addClass( element, className );
		return true;
	},
};

// Main TOC Class
class TOC {
	constructor( options ) {
		// Default configuration
		this.defaults = {
			// Selectors
			contentSelector: 'body',
			tocSelector: '#toc',
			headingLevels: [ 'h1', 'h2', 'h3', 'h4', 'h5', 'h6' ],

			// Behavior
			scrollSmooth: true,
			scrollSpy: true,
			autoHide: true,
			sticky: true,
			collapsible: true,
			searchable: false,

			// Appearance
			theme: 'light', // light, dark, aurora, forest, neon, ocean, sunset, lavender, mono, mint, royal, rose, electric, autumn, crystal, cosmic, emerald, vintage
			position: 'top-right', // top-left, top-right, bottom-left, bottom-right
			animation: 'slide', // slide, fade, bounce, none
			size: 'normal', // compact, normal, wide, narrow

			// Toggle icon ( rotates 90° on click )
			// Available symbols: ☰ ⌄ ⌃ ▼ ▲ ★ ▶ ◄ ⬇ ➡ ⊟ > < v ^ ‹ ⟨ ⟩ » « //
			toggleIcon: '»',

			// Settings
			offset: 80,
			minHeadings: 2,
			mobileBreakpoint: 768,

			// Text content
			title: 'Table of Contents',
			toggleText: 'Toggle',
			searchPlaceholder: 'Search headings...',
		};

		// Merge options with defaults
		this.config = Utils.extend({}, this.defaults );
		if ( options ) {
			this.config = Utils.extend( this.config, options );
		}

		// Initialize properties
		this.contentElement = null;
		this.tocElement = null;
		this.headings = [];
		this.tocItems = [];
		this.filteredItems = [];
		this.isScrolling = false;
		this.activeItem = null;
		this.isInitialized = false;
		this.isMobile = false;
		this.searchInput = null;
		this.autoHidden = false;

		// Create event handlers using arrow functions to maintain context
		this.handleClick = ( event ) => {
			this._handleClick( event );
		};

		this.handleResize = Utils.debounce(() => {
			this._handleResize();
		}, 250 );

		this.handleScroll = Utils.throttle(() => {
			this._handleScroll();
		}, 16 );

		this.handleSearch = Utils.debounce(( event ) => {
			this._handleSearch( event );
		}, 300 );

		// Initialize
		this._init();
	}

	// Private methods
	_init() {
		try {
			// Get DOM elements
			this.contentElement = document.querySelector( this.config.contentSelector );
			this.tocElement = document.querySelector( this.config.tocSelector );

			if ( ! this.contentElement || ! this.tocElement ) {
				console.error( 'TOC: Required elements not found' );
				return false;
			}

			// Check mobile
			this.isMobile = window.innerWidth <= this.config.mobileBreakpoint;

			// Find headings
			this._findHeadings();

			if ( this.headings.length < this.config.minHeadings ) {
				if ( this.config.autoHide ) {
					this.tocElement.style.display = 'none';
					this.autoHidden = true;
				}
				this.tocElement.innerHTML = '';
				console.warn(
					'TOC: Not enough headings found (' +
						this.headings.length +
						'/' +
						this.config.minHeadings +
						')'
				);
				return false;
			}

			if ( this.autoHidden ) {
				this.tocElement.style.display = '';
				this.autoHidden = false;
			}

			// Generate TOC
			this._generateTOC();

			// Apply styles
			this._applyStyles();

			// Setup event listeners
			this._setupEventListeners();

			// Setup scroll spy
			if ( this.config.scrollSpy ) {
				this._initScrollSpy();
			}

			// Setup accessibility
			this._setupAccessibility();

			this.isInitialized = true;

			return true;
		} catch ( error ) {
			console.error( 'TOC: Initialization failed', error );
			return false;
		}
	}

	_findHeadings() {
		const selector = this.config.headingLevels.join( ',' );
		const headingElements = this.contentElement.querySelectorAll( selector );

		this.headings = [];

		for ( let i = 0; i < headingElements.length; i++ ) {
			const heading = headingElements[ i ];

			// Generate ID if missing
			if ( ! heading.id ) {
				heading.id = this._generateId( heading.textContent, i );
			}

			this.headings.push({
				element: heading,
				id: heading.id,
				text: heading.textContent.trim(),
				level: parseInt( heading.tagName.charAt( 1 )),
				offsetTop: this._getElementTop( heading ),
			});
		}
	}

	_generateId( text, index ) {
		if ( ! text || typeof text !== 'string' ) {
			return 'heading-' + index;
		}

		const slug = text
			.toLowerCase()
			 
			.replace( /[^\w\s-]/g, '' )
			.replace( /\s+/g, '-' )
			.slice( 0, 50 )
			.replace( /^-+|-+$/g, '' );

		return 'heading-' + slug + '-' + index;
	}

	_getElementTop( element ) {
		const rect = element.getBoundingClientRect();
		return rect.top + window.pageYOffset;
	}

	_generateTOC() {
	const fragment = document.createDocumentFragment();
	
	// Create header
	const header = document.createElement('div');
	header.className = 'toc-header';
	
	// Create title
	const title = document.createElement('span');
	title.className = 'toc-title';
	title.textContent = this.config.title;
	header.appendChild(title);
	
	// Create toggle button
	if (this.config.collapsible) {
		const toggle = document.createElement('button');
		toggle.className = 'toc-toggle';
		toggle.setAttribute('aria-label', this.config.toggleText);
		toggle.setAttribute('aria-expanded', 'true');
		const toggleIcon = document.createElement('span');
		toggleIcon.className = 'toc-toggle-icon';
		toggleIcon.textContent = this.config.toggleIcon;
		toggle.appendChild(toggleIcon);
		
		header.appendChild(toggle);
	}
	
	// Create search if enabled
	if (this.config.searchable) {
		const searchContainer = document.createElement('div');
		searchContainer.className = 'toc-search';
		
		const searchInput = document.createElement('input');
		searchInput.type = 'text';
		searchInput.className = 'toc-search-input';
		searchInput.placeholder = this.config.searchPlaceholder;
		searchInput.setAttribute(
			'aria-label',
			'Search table of contents'
		);
		
		searchContainer.appendChild(searchInput);
		this.searchInput = searchInput;
	}
	
	// Create root list
	const ul = document.createElement('ul');
	ul.className = 'toc-list';
	
	/*
	 * Keep a stack of previously created heading items.
	 * Each new heading is attached to the nearest previous
	 * heading with a lower semantic level.
	 */
	const stack = [];
	
	this.tocItems = [];
	
	// Create TOC items
	for (let i = 0; i < this.headings.length; i++) {
		const heading = this.headings[i];
		
		const li = document.createElement('li');
		li.className = 'toc-item';
		li.setAttribute('data-level', heading.level);
		
		const a = document.createElement('a');
		a.className = 'toc-link';
		a.href = '#' + heading.id;
		a.textContent = heading.text;
		a.setAttribute('data-target', heading.id);
		
		/*
		 * Remove headings that cannot be parents of the current one.
		 * A valid parent must have a lower heading level.
		 *
		 * Examples:
		 * h2 → h5: h5 becomes a child of h2.
		 * h5 → h3: h5 is removed from the stack.
		 * h3 → h3: both headings become siblings.
		 */
		while (
			stack.length > 0 &&
			stack[stack.length - 1].level >= heading.level
		) {
			stack.pop();
		}
		
		let currentList = ul;
		
		/*
		 * When a valid parent exists, add or reuse its nested list.
		 * Otherwise, place the heading in the root TOC list.
		 */
		if (stack.length > 0) {
			const parentItem = stack[stack.length - 1].element;
			
			let sublist = null;
			
			/*
			 * Look only through direct children because deeper lists
			 * may already exist inside descendant TOC items.
			 */
			for (let j = 0; j < parentItem.children.length; j++) {
				const child = parentItem.children[j];
				
				if (
					child.tagName === 'UL' &&
					child.classList.contains('toc-sublist')
				) {
					sublist = child;
					break;
				}
			}
			
			// Create the parent's nested list only when required
			if (!sublist) {
				sublist = document.createElement('ul');
				sublist.className = 'toc-sublist';
				parentItem.appendChild(sublist);
			}
			
			currentList = sublist;
		}
		
		// Add link to the current list item
		li.appendChild(a);
		
		// Add item to the resolved list level
		currentList.appendChild(li);
		
		// Store references for scroll spy, search and public methods
		this.tocItems.push({
			element: li,
			link: a,
			heading: heading,
		});
		
		// Make the current heading available as a possible parent
		stack.push({
			level: heading.level,
			element: li,
		});
	}
	
	// Clear TOC and add newly generated content
	this.tocElement.innerHTML = '';
	fragment.appendChild(header);
	
	// Add search container after the header
	if (
		this.config.searchable &&
		this.searchInput
	) {
		const searchContainer = this.searchInput.parentNode;
		fragment.appendChild(searchContainer);
	}
	
	// Add generated list
	fragment.appendChild(ul);
	this.tocElement.appendChild(fragment);
	
	// Initialize filtered items
	this.filteredItems = this.tocItems.slice();
}

	_applyStyles() {
		// Reset classes
		this.tocElement.className = 'toc';

		// Add theme
		Utils.addClass( this.tocElement, 'toc-' + this.config.theme );

		// Add position classes
		const positionClasses = this.config.position.split( '-' );
		for ( let i = 0; i < positionClasses.length; i++ ) {
			Utils.addClass( this.tocElement, 'toc-' + positionClasses[ i ]);
		}

		// Add size classes
		if ( this.config.size !== 'normal' ) {
			Utils.addClass( this.tocElement, 'toc-' + this.config.size );
		}

		// Add feature classes
		if ( this.config.sticky ) {
			Utils.addClass( this.tocElement, 'toc-sticky' );
		}

		// Add animation
		if ( this.config.animation !== 'none' ) {
			Utils.addClass( this.tocElement, 'toc-animated' );
			Utils.addClass( this.tocElement, 'toc-animation-' + this.config.animation );
		}

		if ( this.isMobile ) {
			Utils.addClass( this.tocElement, 'toc-mobile' );
		}

		// Add initial state
		if (
			this.config.collapsible &&
			! this.isMobile
		) {
			Utils.addClass( this.tocElement, 'toc-expanded' );
		}

		if ( this.config.searchable ) {
			Utils.addClass( this.tocElement, 'toc-searchable' );
		}
	}

	_setupEventListeners() {
		// Click handler
		this.tocElement.addEventListener( 'click', this.handleClick );

		// Resize handler
		window.addEventListener( 'resize', this.handleResize );

		// Scroll handler
		if ( this.config.scrollSpy ) {
			window.addEventListener( 'scroll', this.handleScroll, {
				passive: true,
			});
		}

		// Search handler
		if (
			this.config.searchable &&
			this.searchInput
		) {
			this.searchInput.addEventListener( 'input', this.handleSearch );
		}
	}

	_removeEventListeners() {
		if ( this.tocElement ) {
			this.tocElement.removeEventListener( 'click', this.handleClick );
		}

		window.removeEventListener( 'resize', this.handleResize );
		window.removeEventListener( 'scroll', this.handleScroll );

		if ( this.searchInput ) {
			this.searchInput.removeEventListener( 'input', this.handleSearch );
		}
	}

	_handleClick( event ) {
		if ( ! event.target || typeof event.target.closest !== 'function' ) {
			return;
		}

		const link = event.target.closest( '.toc-link' );
		const toggle = event.target.closest( '.toc-toggle' );

		if ( link ) {
			event.preventDefault();
			this._scrollToHeading( link.getAttribute( 'data-target' ));
		} else if ( toggle ) {
			event.preventDefault();
			this._toggleTOC();
		}
	}

	_handleResize() {
		const wasMobile = this.isMobile;
		this.isMobile = window.innerWidth <= this.config.mobileBreakpoint;

		if ( wasMobile !== this.isMobile ) {
			if ( this.isMobile ) {
				Utils.addClass( this.tocElement, 'toc-mobile' );
			} else {
				Utils.removeClass( this.tocElement, 'toc-mobile' );
			}
		}

		// Update heading positions
		for ( let i = 0; i < this.headings.length; i++ ) {
			this.headings[i].offsetTop = this._getElementTop( this.headings[ i ].element );
		}

		if ( this.config.scrollSpy ) {
			this._updateActiveItem();
		}
	}

	_handleScroll() {
		if ( this.config.scrollSpy ) {
			this._updateActiveItem();
		}
	}

	_handleSearch( event ) {
		const query = event.target.value.toLowerCase().trim();

		this.filteredItems = [];

		for ( let i = 0; i < this.tocItems.length; i++ ) {
			const item = this.tocItems[ i ];
			const headingText = item.heading.text.toLowerCase();

			if ( headingText.indexOf( query ) !== -1 ) {
				item.element.style.display = '';
				this.filteredItems.push( item );
			} else {
				item.element.style.display = 'none';
			}
		}

		// Keep matching nested headings visible together with their ancestors.
		for ( let j = 0; j < this.filteredItems.length; j++ ) {
			let parentItem = this.filteredItems[ j ].element.parentElement.closest( '.toc-item' );

			while ( parentItem ) {
				parentItem.style.display = '';
				parentItem = parentItem.parentElement.closest( '.toc-item' );
			}
		}
	}

	_scrollToHeading( id ) {
		const element = document.getElementById( id );
		if ( ! element ) {
			console.warn( 'TOC: Element with id "' + id + '" not found' );
			return;
		}

		const top = this._getElementTop( element ) - this.config.offset;

		if ( this.config.scrollSmooth ) {
			this.isScrolling = true;

			// Smooth scroll polyfill for older browsers
			if (
				window.scrollTo &&
				window.scrollTo.toString().indexOf( '[ native code ]' ) !== -1
			) {
				window.scrollTo({
					top,
					behavior: 'smooth',
				});
			} else {
				// Fallback smooth scroll
				this._smoothScrollTo( top );
			}

			setTimeout(() => {
				this.isScrolling = false;
			}, 1000 );
		} else {
			window.scrollTo( 0, top );
		}
	}

	_smoothScrollTo( target ) {
		const start = window.pageYOffset;
		const distance = target - start;
		const duration = 500;
		const startTime = performance.now();

		const scroll = () => {
			const elapsed = performance.now() - startTime;
			let progress = Math.min( elapsed / duration, 1 );

			// Easing function
			progress = progress * ( 2 - progress );

			window.scrollTo( 0, start + distance * progress );

			if ( progress < 1 ) {
				requestAnimationFrame( scroll );
			}
		};

		requestAnimationFrame( scroll );
	}

	_initScrollSpy() {
		this._updateActiveItem();
	}

	_updateActiveItem() {
		if ( this.isScrolling ) {
			return;
		}

		const scrollTop = window.pageYOffset ||
			document.documentElement.scrollTop;
		let activeHeading = null;

		// Find active heading
		for ( let i = this.headings.length - 1; i >= 0; i-- ) {
			const headingTop = this._getElementTop( this.headings[ i ].element ) - this.config.offset;
			if ( scrollTop >= headingTop ) {
				activeHeading = this.headings[ i ];
				break;
			}
		}

		// Update active states
		for ( let j = 0; j < this.tocItems.length; j++ ) {
			const item = this.tocItems[ j ];
			const isActive = activeHeading &&
				activeHeading.id === item.heading.id;

			if ( isActive ) {
				Utils.addClass( item.element, 'active' );
				if ( this.activeItem !== item ) {
					this.activeItem = item;
				}
			} else {
				Utils.removeClass( item.element, 'active' );
			}
		}
	}

	_toggleTOC() {
		const isExpanded = Utils.toggleClass( this.tocElement, 'toc-expanded' );
		Utils.toggleClass( this.tocElement, 'toc-collapsed' );

		// Update ARIA
		const toggle = this.tocElement.querySelector( '.toc-toggle' );
		if ( toggle ) {
			toggle.setAttribute( 'aria-expanded', isExpanded.toString());
		}
	}

	_setupAccessibility() {
		// Add ARIA attributes
		this.tocElement.setAttribute( 'role', 'navigation' );
		this.tocElement.setAttribute( 'aria-label', this.config.title );

		const tocList = this.tocElement.querySelector( '.toc-list' );
		if ( tocList ) {
			tocList.setAttribute( 'role', 'list' );
		}

		// Add role for list items
		for ( let i = 0; i < this.tocItems.length; i++ ) {
			this.tocItems[ i ].element.setAttribute( 'role', 'listitem' );
		}
	}

	// Public methods
	refresh() {
		this._removeEventListeners();

		this.headings = [];
		this.tocItems = [];
		this.filteredItems = [];
		this.activeItem = null;
		this.searchInput = null;
		this.isInitialized = false;

		return this._init();
	}

	update( options ) {
		if ( options !== undefined &&
			( ! options || typeof options !== 'object' || Array.isArray( options ))) {
			return false;
		}

		if ( options ) {
			this.config = Utils.extend( this.config, options );
		}

		return this.refresh();
	}

	destroy() {
		this._removeEventListeners();

		// Clear DOM
		if ( this.tocElement ) {
			this.tocElement.innerHTML = '';
			this.tocElement.className = '';
			this.tocElement.removeAttribute( 'role' );
			this.tocElement.removeAttribute( 'aria-label' );
		}

		// Reset properties
		this.headings = [];
		this.tocItems = [];
		this.filteredItems = [];
		this.activeItem = null;
		this.searchInput = null;
		this.isInitialized = false;
		this.autoHidden = false;
	}

	setTheme( theme ) {
		if ( ! this.isInitialized || typeof theme !== 'string' ) {
			return false;
		}

		Utils.removeClass( this.tocElement, 'toc-' + this.config.theme );
		Utils.addClass( this.tocElement, 'toc-' + theme );
		this.config.theme = theme;

		return true;
	}

	setPosition( position ) {
		if ( ! this.isInitialized || typeof position !== 'string' ) {
			return false;
		}

		// Remove old position classes
		const oldClasses = this.config.position.split( '-' );
		for ( let i = 0; i < oldClasses.length; i++ ) {
			Utils.removeClass( this.tocElement, 'toc-' + oldClasses[ i ]);
		}

		// Add new position classes
		const newClasses = position.split( '-' );
		for ( let j = 0; j < newClasses.length; j++ ) {
			Utils.addClass( this.tocElement, 'toc-' + newClasses[ j ]);
		}

		this.config.position = position;
		return true;
	}

	setSize( size ) {
		if ( ! this.isInitialized || typeof size !== 'string' ) {
			return false;
		}

		// Remove old size class
		if ( this.config.size !== 'normal' ) {
			Utils.removeClass( this.tocElement, 'toc-' + this.config.size );
		}

		// Add new size class
		if ( size !== 'normal' ) {
			Utils.addClass( this.tocElement, 'toc-' + size );
		}

		this.config.size = size;
		return true;
	}

	setToggleIcon( icon ) {
		if ( ! this.isInitialized ||
			typeof icon !== 'string' ) {
			return false;
		}

		const toggleIcon = this.tocElement.querySelector( '.toc-toggle-icon' );
		if ( toggleIcon ) {
			toggleIcon.textContent = icon;
			this.config.toggleIcon = icon;
			return true;
		}

		return false;
	}

	show() {
		if ( ! this.isInitialized ) {
			return false;
		}
		this.tocElement.style.display = '';
		this.autoHidden = false;
		return true;
	}

	hide() {
		if ( ! this.isInitialized ) {
			return false;
		}
		this.tocElement.style.display = 'none';
		this.autoHidden = false;
		return true;
	}

	search( query ) {
		if ( ! this.isInitialized || ! this.config.searchable ) {
			return false;
		}

		if ( this.searchInput ) {
			this.searchInput.value = query || '';
			this._handleSearch({ target: this.searchInput });
		}

		return true;
	}

	clearSearch() {
		return this.search( '' );
	}

	getHeadings() {
		return this.headings.slice(); // Return copy of headings
	}

	getFilteredItems() {
		return this.filteredItems.slice(); // Return copy of filtered items
	}

	getConfig() {
		return Utils.extend({}, this.config ); // Return copy of config
	}

	isVisible() {
		if ( ! this.isInitialized ) {
			return false;
		}
		return this.tocElement.style.display !== 'none';
	}

	isSearchable() {
		return this.config.searchable;
	}
}

export default TOC;
