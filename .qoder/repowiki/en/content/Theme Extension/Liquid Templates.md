# Liquid Templates

<cite>
**Referenced Files in This Document**
- [app-embed.liquid](file://extensions/wishlist-embed/blocks/app-embed.liquid)
- [stars.liquid](file://extensions/wishlist-embed/snippets/stars.liquid)
- [wishlist.js](file://extensions/wishlist-embed/assets/wishlist.js)
- [wishlist.css](file://extensions/wishlist-embed/assets/wishlist.css)
- [en.default.json](file://extensions/wishlist-embed/locales/en.default.json)
- [shopify.extension.toml](file://extensions/wishlist-embed/shopify.extension.toml)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Dependency Analysis](#dependency-analysis)
7. [Performance Considerations](#performance-considerations)
8. [Troubleshooting Guide](#troubleshooting-guide)
9. [Conclusion](#conclusion)

## Introduction
This document explains the Liquid template implementation for the theme extension that powers the wishlist functionality in Shopify storefront themes. It focuses on:
- The app-embed.liquid block template and how it integrates the wishlist into themes
- The stars.liquid snippet and its role in rendering star ratings
- Liquid syntax patterns, variable access, and template inheritance
- How Liquid templates interact with the extension’s JavaScript and CSS assets
- Debugging techniques and common Liquid errors
- Performance optimization and caching strategies

## Project Structure
The wishlist theme extension is organized under the extensions/wishlist-embed directory. The key files are:
- app-embed.liquid: A theme extension block that injects the wishlist app into the storefront
- stars.liquid: A snippet for rendering star ratings
- wishlist.js and wishlist.css: The client-side assets injected by the block
- en.default.json: Locale keys used by the stars snippet
- shopify.extension.toml: Extension metadata

```mermaid
graph TB
subgraph "Theme Extension"
A["app-embed.liquid<br/>Block definition"]
B["stars.liquid<br/>Snippet"]
C["en.default.json<br/>Locales"]
end
subgraph "Assets"
D["wishlist.js<br/>Runtime logic"]
E["wishlist.css<br/>Styling"]
end
subgraph "Shopify"
F["shopify.extension.toml<br/>Extension manifest"]
end
A --> D
A --> E
B --> C
F --> A
```

**Diagram sources**
- [app-embed.liquid](file://extensions/wishlist-embed/blocks/app-embed.liquid)
- [stars.liquid](file://extensions/wishlist-embed/snippets/stars.liquid)
- [wishlist.js](file://extensions/wishlist-embed/assets/wishlist.js)
- [wishlist.css](file://extensions/wishlist-embed/assets/wishlist.css)
- [en.default.json](file://extensions/wishlist-embed/locales/en.default.json)
- [shopify.extension.toml](file://extensions/wishlist-embed/shopify.extension.toml)

**Section sources**
- [app-embed.liquid](file://extensions/wishlist-embed/blocks/app-embed.liquid)
- [stars.liquid](file://extensions/wishlist-embed/snippets/stars.liquid)
- [wishlist.js](file://extensions/wishlist-embed/assets/wishlist.js)
- [wishlist.css](file://extensions/wishlist-embed/assets/wishlist.css)
- [en.default.json](file://extensions/wishlist-embed/locales/en.default.json)
- [shopify.extension.toml](file://extensions/wishlist-embed/shopify.extension.toml)

## Core Components
- app-embed.liquid: Defines a theme extension block that injects a root container element and passes theme settings to the runtime. It declares JavaScript and stylesheet assets and exposes a rich settings schema for customization.
- stars.liquid: Renders a label and a series of filled and empty star glyphs based on a numeric rating value.
- wishlist.js: Implements the wishlist runtime, including state persistence, product fetching, UI updates, and inter-tab synchronization.
- wishlist.css: Provides the styling for the wishlist UI elements (buttons, drawer, badges, layouts).
- en.default.json: Supplies translation keys consumed by the stars snippet.

**Section sources**
- [app-embed.liquid](file://extensions/wishlist-embed/blocks/app-embed.liquid)
- [stars.liquid](file://extensions/wishlist-embed/snippets/stars.liquid)
- [wishlist.js](file://extensions/wishlist-embed/assets/wishlist.js)
- [wishlist.css](file://extensions/wishlist-embed/assets/wishlist.css)
- [en.default.json](file://extensions/wishlist-embed/locales/en.default.json)

## Architecture Overview
The wishlist block injects a root container into the theme body. The runtime reads theme-provided settings via dataset attributes and dynamically attaches UI elements to product cards. The stars snippet renders localized star ratings.

```mermaid
sequenceDiagram
participant Theme as "Theme Page"
participant Block as "app-embed.liquid"
participant Runtime as "wishlist.js"
participant CSS as "wishlist.css"
participant Shop as "Shopify Storefront"
Theme->>Block : Render block target "body"
Block->>Runtime : Load javascript asset
Block->>CSS : Load stylesheet asset
Block->>Runtime : Inject dataset attributes (shop, selectors, colors)
Runtime->>Shop : Fetch product data via /products/{handle}.js
Runtime->>Theme : Attach wishlist buttons to product cards
Runtime->>Theme : Update badge count and drawer UI
CSS-->>Theme : Apply styles for buttons, drawer, layouts
```

**Diagram sources**
- [app-embed.liquid](file://extensions/wishlist-embed/blocks/app-embed.liquid)
- [wishlist.js](file://extensions/wishlist-embed/assets/wishlist.js)
- [wishlist.css](file://extensions/wishlist-embed/assets/wishlist.css)

## Detailed Component Analysis

### app-embed.liquid: Theme Extension Block
- Purpose: Injects the wishlist runtime into the storefront theme and exposes customizable settings.
- Target: body
- Assets: Loads wishlist.js and wishlist.css
- Settings schema:
  - Product card selector: CSS selector for product containers
  - Button style and icon style: UI preferences
  - Color settings: Main buttons, drawer, floating, product card, and active states
- Data attributes passed to runtime:
  - shop domain
  - product card selector
  - color tokens for theming

Key Liquid patterns used:
- Dataset attribute interpolation: data-<key>="{{ block.settings.<id> }}"
- Schema declaration for settings and assets
- Escape filter for selectors to prevent XSS

Integration points:
- Runtime reads dataset attributes to configure behavior and styling
- Uses MutationObserver to adapt to dynamic content (e.g., infinite scroll)

**Section sources**
- [app-embed.liquid](file://extensions/wishlist-embed/blocks/app-embed.liquid)

### stars.liquid: Star Rating Snippet
- Purpose: Renders a localized label followed by a series of filled and empty star glyphs based on a numeric rating.
- Variables:
  - rating: integer representing the number of filled stars
- Localization:
  - Uses translation filter with key ratings.stars.label
- Rendering logic:
  - Iterates from 1 to rating to render filled stars
  - Computes blank_stars as 5 - rating and iterates to render empty stars

Common usage:
- Call this snippet within product or review contexts where a rating value is available.

**Section sources**
- [stars.liquid](file://extensions/wishlist-embed/snippets/stars.liquid)
- [en.default.json](file://extensions/wishlist-embed/locales/en.default.json)

### wishlist.js: Runtime Logic
- Initialization:
  - Reads dataset attributes from the root container
  - Injects CSS variables for theming
  - Creates UI elements (trigger badge, popup drawer)
- State management:
  - Persists to localStorage or sessionStorage with schema versioning
  - Syncs state across tabs via storage events
- Product integration:
  - Normalizes product data from /products/{handle}.js
  - Attaches wishlist buttons to product cards using the configured selector
  - Updates UI state and counts on add/remove/toggle
- Interactions:
  - Click handling for toggling items and removing from drawer
  - Sorting and filtering of wishlist items
  - Layout switching between grid and list
- Cart integration:
  - Adds selected items to cart using variantId

**Section sources**
- [wishlist.js](file://extensions/wishlist-embed/assets/wishlist.js)

### wishlist.css: Styling
- Components:
  - Product card button: absolute positioned, themed via CSS variables
  - Floating trigger: fixed-position badge with counter
  - Drawer: modal overlay and slide-in panel with toolbar and item cards
  - Item cards: grid and list layouts with images, stock badges, prices, and actions
- Theming:
  - CSS variables mirror dataset-driven colors from the block
  - Active and hover states for interactive elements

**Section sources**
- [wishlist.css](file://extensions/wishlist-embed/assets/wishlist.css)

### shopify.extension.toml: Extension Manifest
- Declares the extension type as theme and assigns a unique identifier
- Works in conjunction with the block schema to register assets and settings

**Section sources**
- [shopify.extension.toml](file://extensions/wishlist-embed/shopify.extension.toml)

## Dependency Analysis
The wishlist block depends on:
- Liquid block schema to define settings and assets
- Runtime script to implement behavior
- Stylesheet to provide UI
- Locales for translations

```mermaid
graph LR
L["app-embed.liquid"] --> J["wishlist.js"]
L --> S["wishlist.css"]
Snip["stars.liquid"] --> Loc["en.default.json"]
L --> R["Root dataset attributes"]
R --> J
```

**Diagram sources**
- [app-embed.liquid](file://extensions/wishlist-embed/blocks/app-embed.liquid)
- [wishlist.js](file://extensions/wishlist-embed/assets/wishlist.js)
- [wishlist.css](file://extensions/wishlist-embed/assets/wishlist.css)
- [stars.liquid](file://extensions/wishlist-embed/snippets/stars.liquid)
- [en.default.json](file://extensions/wishlist-embed/locales/en.default.json)

**Section sources**
- [app-embed.liquid](file://extensions/wishlist-embed/blocks/app-embed.liquid)
- [wishlist.js](file://extensions/wishlist-embed/assets/wishlist.js)
- [wishlist.css](file://extensions/wishlist-embed/assets/wishlist.css)
- [stars.liquid](file://extensions/wishlist-embed/snippets/stars.liquid)
- [en.default.json](file://extensions/wishlist-embed/locales/en.default.json)

## Performance Considerations
- Minimize DOM scans:
  - Use the provided product card selector to limit query scope
  - MutationObserver debouncing prevents excessive re-scans
- Efficient rendering:
  - Render lists via template concatenation and avoid unnecessary reflows
  - Lazy image loading for product images
- Storage efficiency:
  - Persist minimal state with versioning to reduce migration overhead
- Asset delivery:
  - Bundle and minify assets; rely on CDN caching
- Caching strategies:
  - Use browser cache headers for static assets
  - Consider long-lived cache for immutable assets
  - Avoid cache-busting filenames unless necessary

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common Liquid errors and resolutions:
- Selector mismatch:
  - Symptom: Buttons not appearing on product cards
  - Cause: Product card selector does not match theme markup
  - Fix: Adjust product card selector in block settings to match the theme’s wrapper class
- Missing dataset attributes:
  - Symptom: Runtime fails to initialize or apply colors
  - Cause: Root container missing dataset attributes
  - Fix: Ensure the block is placed in the theme body and settings are saved
- Translation key missing:
  - Symptom: Stars snippet renders unexpected output
  - Cause: ratings.stars.label not present in locales
  - Fix: Verify locale file includes the key and ensure theme loads locales
- Infinite scroll issues:
  - Symptom: New product cards do not get wishlist buttons
  - Cause: Dynamic content not scanned
  - Fix: Confirm MutationObserver is active and selector targets the correct container

Debugging techniques:
- Inspect the root container element and its dataset attributes
- Open the browser console to check for runtime errors
- Temporarily hardcode a simple selector to verify scanning logic
- Validate product handle extraction from links

**Section sources**
- [app-embed.liquid](file://extensions/wishlist-embed/blocks/app-embed.liquid)
- [stars.liquid](file://extensions/wishlist-embed/snippets/stars.liquid)
- [en.default.json](file://extensions/wishlist-embed/locales/en.default.json)
- [wishlist.js](file://extensions/wishlist-embed/assets/wishlist.js)

## Conclusion
The wishlist theme extension integrates seamlessly with Shopify themes through a dedicated block that injects runtime assets and settings. The stars snippet provides a reusable way to render localized star ratings. By leveraging dataset attributes, MutationObserver, and CSS variables, the extension adapts to various theme structures while maintaining a consistent UI and performance profile. Proper configuration of selectors and locales ensures reliable rendering and user experience.