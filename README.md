# Floating TOC

An open-source project by [MarkAlexI](https://markalexi.com/).

A lightweight, dependency-free JavaScript library that automatically generates a beautiful floating table of contents for documentation websites, technical articles, and long-form content.

Designed for production use, Floating TOC combines automatic heading detection, responsive navigation, ScrollSpy, built-in search, multiple themes, and extensive customization into a single, easy-to-integrate library.

🌐 **Live Demo:** https://toc.pp.ua

> **Note**
>
> This repository contains the complete source code, build tools, and production-ready distribution files. If you simply want to use the library, everything you need is available in the `dist` directory.

---

## Why Floating TOC?

Most table of contents libraries stop after generating a list of headings.

Floating TOC is built for real documentation websites.

It continuously tracks the reader's position, keeps navigation synchronized while scrolling, supports deep heading hierarchies, includes a built-in search, offers multiple ready-to-use themes, and provides enough flexibility to blend naturally into almost any website.

The goal is simple:

> **Create a table of contents that feels like a native part of your documentation ─ not an afterthought.**

---

## Features

* Automatic TOC generation from page headings
* Intelligent heading hierarchy
* Responsive floating navigation
* Active section tracking (ScrollSpy)
* Smooth scrolling
* Built-in search
* Multiple built-in themes
* Highly customizable appearance
* Extensive configuration options
* Lightweight and dependency-free
* Modern browser support
* MIT License

---

## Live Demo

Explore all available themes, options, and examples:

**https://toc.pp.ua**

---

# Installation

## Option 1 — Download

Download the latest release and copy the files from the `dist` directory.

```text
toc.min.js
toc.min.css
```

Include them on your page:

```html
<link rel="stylesheet" href="toc.min.css">
<script type="module">
    import TOC from './toc.min.js';
    
    const toc = new TOC();
</script>
```

---

## Option 2 — npm

```bash
npm install @markalexi/floating-toc
```

Import the stylesheet and class through the package exports:

```javascript
import '@markalexi/floating-toc/toc.css';
import TOC from '@markalexi/floating-toc';

const toc = new TOC();
```

---

## Option 3 — Clone the repository

```bash
git clone https://github.com/MarkAlexI/FloatingTOC.git
```

---

# Quick Start

### HTML

```html
<div id="toc"></div>

<main id="content">

    <h1>Introduction</h1>

    <h2>Installation</h2>

    <h2>Configuration</h2>

    <h2>Examples</h2>

</main>
```

### JavaScript

```javascript
new TOC({

    tocSelector: "#toc",

    contentSelector: "#content"

});
```

That's it.

Floating TOC automatically discovers your headings, builds the navigation tree, highlights the active section while scrolling, and keeps everything synchronized.

---

# Configuration

Floating TOC provides extensive customization options.

Typical configuration includes:

```javascript
new TOC({

    tocSelector: "#toc",

    contentSelector: "#content",

    headingLevels: ["h1", "h2", "h3"],

    scrollSmooth: true,

    searchable: true,

    theme: "light"

});
```

For the complete configuration reference, examples, and advanced options, visit:

**https://toc.pp.ua**

---

# Themes

Floating TOC includes multiple built-in themes suitable for different documentation styles.

Instead of modifying the library itself, simply select the theme that best matches your project.

See all available themes here:

**https://toc.pp.ua**

---

# JavaScript API

The library exposes a simple API for dynamic pages.

The public API includes:

```javascript
const toc = new TOC();

toc.refresh();

toc.update({ theme: "dark", searchable: true });

toc.setTheme("ocean");

toc.setPosition("bottom-right");

toc.search("installation");

toc.clearSearch();

toc.destroy();
```

See the documentation for the complete API reference.

---

# Browser Support

| Browser | Supported |
| ------- | :-------: |
| Chrome  |     ✅     |
| Edge    |     ✅     |
| Firefox |     ✅     |
| Safari  |     ✅     |
| Opera   |     ✅     |

---

# Project Structure

```text
FloatingTOC/

├── src/
│   ├── toc.js
│   ├── toc.css
│   ├── demo.html
│   └── images/
│
├── dist/
│   ├── toc.js
│   ├── toc.min.js
│   ├── toc.css
│   └── toc.min.css
│
├── test/
│   └── toc.test.js
│
├── CHANGELOG.md
│
├── package.json
│
├── README.md
│
└── LICENSE
```

---

# Building

Install the locked dependencies:

```bash
npm ci
```

Build the project:

```bash
npm run build
```

---

# Contributing

Bug reports, feature requests, and pull requests are welcome.

If you find an issue or have an idea that could improve the project, feel free to open an Issue or submit a Pull Request.

---

# License

Released under the MIT License.

See the **LICENSE** file for details.
