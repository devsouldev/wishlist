# Asset Management

<cite>
**Referenced Files in This Document**
- [wishlist.css](file://extensions/wishlist-embed/assets/wishlist.css)
- [wishlist.js](file://extensions/wishlist-embed/assets/wishlist.js)
- [app-embed.liquid](file://extensions/wishlist-embed/blocks/app-embed.liquid)
- [shopify.extension.toml](file://extensions/wishlist-embed/shopify.extension.toml)
- [package.json](file://package.json)
- [vite.config.js](file://vite.config.js)
- [shopify.web.toml](file://shopify.web.toml)
- [shopify.app.toml](file://shopify.app.toml)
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
10. [Appendices](#appendices)

## Introduction
This document explains how static assets are organized and managed within the theme extension for the wishlist feature. It focuses on the CSS and JavaScript assets under the assets folder, detailing the structure and roles of the stylesheet and script, their integration via a Liquid block, and best practices for loading, versioning, caching, performance, and deployment in a Shopify theme extension context.

## Project Structure
The wishlist feature is packaged as a Shopify theme extension with a dedicated assets folder containing the stylesheet and script. The Liquid block injects the runtime container and configuration into the theme, while the extension manifest defines the extension type and identity.

```mermaid
graph TB
subgraph "Theme Extension: wishlist-embed"
A["assets/wishlist.css"]
B["assets/wishlist.js"]
C["blocks/app-embed.liquid"]
D["shopify.extension.toml"]
E["locales/en.default.json"]
F["snippets/stars.liquid"]
end
subgraph "Shopify Theme Runtime"
G["Theme HTML"]
H["Liquid Rendering"]
end
H --> C
C --> G
G --> A
G --> B
D --> C
```

**Diagram sources**
- [app-embed.liquid:1-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L1-L174)
- [wishlist.css:1-462](file://extensions/wishlist-embed/assets/wishlist.css#L1-L462)
- [wishlist.js:1-670](file://extensions/wishlist-embed/assets/wishlist.js#L1-L670)
- [shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)

**Section sources**
- [app-embed.liquid:1-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L1-L174)
- [shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)

## Core Components
- Assets folder: Contains the stylesheet and script used by the extension.
- Liquid block: Injects a runtime container element and passes configuration attributes to the script.
- Extension manifest: Declares the extension type and identity.

Key responsibilities:
- wishlist.css: Provides the visual styling for the wishlist UI, including product card buttons, floating trigger, drawer, and layout variants.
- wishlist.js: Implements the wishlist engine, DOM manipulation, state persistence, and interactions with the Shopify storefront.

**Section sources**
- [wishlist.css:1-462](file://extensions/wishlist-embed/assets/wishlist.css#L1-L462)
- [wishlist.js:1-670](file://extensions/wishlist-embed/assets/wishlist.js#L1-L670)
- [app-embed.liquid:1-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L1-L174)
- [shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)

## Architecture Overview
The extension integrates at the theme level. The Liquid block renders a container element with dataset attributes that the script reads to configure behavior and appearance. The script dynamically creates UI elements (buttons, drawer, badges) and manages state locally with persistence across tabs.

```mermaid
sequenceDiagram
participant Theme as "Theme Page"
participant Block as "app-embed.liquid"
participant Script as "wishlist.js"
participant Styles as "wishlist.css"
participant Storefront as "Shopify Storefront"
Theme->>Block : Render block target body
Block-->>Styles : Load stylesheet
Block-->>Script : Load script
Script->>Script : Initialize with dataset attributes
Script->>Storefront : Fetch product data (.js)
Script->>Theme : Inject UI (buttons, drawer, badge)
Script->>Script : Persist state (localStorage/sessionStorage)
Script-->>Theme : Emit custom events for UI updates
```

**Diagram sources**
- [app-embed.liquid:1-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L1-L174)
- [wishlist.js:138-143](file://extensions/wishlist-embed/assets/wishlist.js#L138-L143)
- [wishlist.css:1-462](file://extensions/wishlist-embed/assets/wishlist.css#L1-L462)

## Detailed Component Analysis

### wishlist.css: Stylesheet Organization and Role
- Purpose: Defines the visual presentation for the wishlist UI, including:
  - Product card button styles and states (idle, active, hover, loading).
  - Floating trigger button and count badge.
  - Drawer overlay, header, toolbar, and body.
  - Item cards with images, titles, pricing, stock indicators, and actions.
  - Layout toggles for grid/list views.
  - Root CSS variables enabling theme-level customization.

- Structure highlights:
  - Component-scoped selectors prefixed with wl-* to minimize conflicts.
  - CSS custom properties for colors and accents, populated at runtime by the script.
  - States for interactivity (hover, focus-visible, loading).
  - Responsive layout tokens (min(), max(), clamp) and transitions for smooth UX.

- Integration:
  - Loaded by the Liquid block via the extension manifest’s stylesheet reference.
  - Uses CSS variables to reflect dynamic color settings injected by the script.

**Section sources**
- [wishlist.css:1-462](file://extensions/wishlist-embed/assets/wishlist.css#L1-L462)
- [app-embed.liquid:28-29](file://extensions/wishlist-embed/blocks/app-embed.liquid#L28-L29)

### wishlist.js: Script Functionality and Runtime Behavior
- Initialization and configuration:
  - Reads dataset attributes from the container element to derive shop domain, storage keys, and color settings.
  - Injects a style element with CSS variables derived from dataset attributes to align UI with theme colors.

- State management:
  - Maintains an in-memory state synchronized with persistent storage (localStorage/sessionStorage) with schema versioning.
  - Supports multi-tab synchronization via storage event listeners.

- Product data model:
  - Normalizes product data fetched from the storefront endpoint, selecting default/available variants and computing normalized fields.

- DOM manipulation and UI:
  - Scans product cards, attaches wishlist buttons, and updates button states based on current list.
  - Creates a floating trigger with a badge reflecting item count.
  - Builds and renders a drawer with sorting, filtering, and layout controls.

- Interactions:
  - Click handling for adding/removing items with debouncing and loading states.
  - Add-to-cart integration using variant IDs and the storefront cart endpoint.
  - Keyboard accessibility (focus-visible, Escape to close).

- Events:
  - Emits custom events for add/remove/clear/sync to coordinate UI updates.

- Bootstrapping:
  - Initializes on DOMContentLoaded or immediately if already loaded.

**Section sources**
- [wishlist.js:13-55](file://extensions/wishlist-embed/assets/wishlist.js#L13-L55)
- [wishlist.js:59-94](file://extensions/wishlist-embed/assets/wishlist.js#L59-L94)
- [wishlist.js:119-134](file://extensions/wishlist-embed/assets/wishlist.js#L119-L134)
- [wishlist.js:138-143](file://extensions/wishlist-embed/assets/wishlist.js#L138-L143)
- [wishlist.js:147-149](file://extensions/wishlist-embed/assets/wishlist.js#L147-L149)
- [wishlist.js:254-288](file://extensions/wishlist-embed/assets/wishlist.js#L254-L288)
- [wishlist.js:337-358](file://extensions/wishlist-embed/assets/wishlist.js#L337-L358)
- [wishlist.js:398-591](file://extensions/wishlist-embed/assets/wishlist.js#L398-L591)
- [wishlist.js:605-645](file://extensions/wishlist-embed/assets/wishlist.js#L605-L645)
- [wishlist.js:654-668](file://extensions/wishlist-embed/assets/wishlist.js#L654-L668)

### Integration via app-embed.liquid
- Container element:
  - Renders a root element with dataset attributes for shop domain, product card selector, and color settings.
- Manifest binding:
  - Declares the JavaScript and stylesheet assets for the extension.
- Theming flexibility:
  - Exposes settings for product card selector and multiple color themes to adapt to various theme layouts.

**Section sources**
- [app-embed.liquid:3-21](file://extensions/wishlist-embed/blocks/app-embed.liquid#L3-L21)
- [app-embed.liquid:28-29](file://extensions/wishlist-embed/blocks/app-embed.liquid#L28-L29)
- [app-embed.liquid:30-173](file://extensions/wishlist-embed/blocks/app-embed.liquid#L30-L173)

### Extension Manifest (shopify.extension.toml)
- Declares the extension type as “theme” and assigns a unique identifier.
- Works in conjunction with the Liquid block to load assets into the theme.

**Section sources**
- [shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)

## Dependency Analysis
- Internal dependencies:
  - wishlist.js depends on wishlist.css for styling and on the theme’s DOM structure defined by the Liquid block.
  - The script relies on dataset attributes provided by the block to configure behavior and appearance.
- External dependencies:
  - The script performs network requests to the storefront to fetch product data and add items to cart.
- Build and tooling:
  - The project uses Vite for development and React Router for routing; the extension assets are served as part of the theme rendering pipeline.

```mermaid
graph LR
JS["wishlist.js"] --> CSS["wishlist.css"]
JS --> DOM["Theme DOM via app-embed.liquid"]
JS --> SF["Shopify Storefront API"]
Block["app-embed.liquid"] --> CSS
Block --> JS
Manifest["shopify.extension.toml"] --> Block
```

**Diagram sources**
- [wishlist.js:138-143](file://extensions/wishlist-embed/assets/wishlist.js#L138-L143)
- [wishlist.css:1-462](file://extensions/wishlist-embed/assets/wishlist.css#L1-L462)
- [app-embed.liquid:1-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L1-L174)
- [shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)

**Section sources**
- [wishlist.js:138-143](file://extensions/wishlist-embed/assets/wishlist.js#L138-L143)
- [app-embed.liquid:1-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L1-L174)
- [shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)

## Performance Considerations
- Asset loading strategies:
  - Inline critical CSS and defer non-critical CSS to reduce render-blocking. Alternatively, preload the stylesheet alongside the script to ensure immediate availability.
  - Defer the script until after the container element is present to avoid unnecessary work during initial page load.
- Minification and bundling:
  - Minify the CSS and script for production builds. Use a bundler or build pipeline to concatenate and compress assets.
- Caching and versioning:
  - Use long-lived cache headers for immutable assets. Append a version or content hash to filenames to enable cache busting.
  - Consider setting Cache-Control headers to maximize browser caching while ensuring freshness.
- Network efficiency:
  - The script fetches product data and cart endpoints; ensure these requests are efficient and leverage browser caching where possible.
- Accessibility and UX:
  - Use lazy loading for images within item cards. Ensure focus management and keyboard navigation remain responsive.
- Build configuration:
  - The project’s Vite configuration disables asset inlining for clarity; adjust for production to balance bundle size and caching.

**Section sources**
- [vite.config.js:52-54](file://vite.config.js#L52-L54)
- [package.json:4-21](file://package.json#L4-L21)

## Troubleshooting Guide
- Styling not applied:
  - Verify the stylesheet is loaded by the Liquid block and that the container element exists with the expected dataset attributes.
  - Confirm CSS custom properties are injected by the script and match the intended theme colors.
- Buttons not appearing:
  - Ensure the product card selector matches the theme’s card wrapper class.
  - Check that the script runs after the DOM is ready and that MutationObserver is observing the correct nodes.
- State not persisting:
  - Inspect localStorage and sessionStorage availability in the current context (incognito/private mode may restrict storage).
  - Verify the schema version matches expectations to prevent fallback to fresh state.
- Add-to-cart failures:
  - Validate variant IDs and cart endpoint responses. Confirm network requests succeed and handle errors gracefully.
- Multi-tab synchronization:
  - Confirm storage events are firing and that the debounce mechanism prevents excessive re-renders.

**Section sources**
- [wishlist.css:102-118](file://extensions/wishlist-embed/assets/wishlist.css#L102-L118)
- [wishlist.js:13-55](file://extensions/wishlist-embed/assets/wishlist.js#L13-L55)
- [wishlist.js:59-94](file://extensions/wishlist-embed/assets/wishlist.js#L59-L94)
- [wishlist.js:299-318](file://extensions/wishlist-embed/assets/wishlist.js#L299-L318)
- [wishlist.js:629-645](file://extensions/wishlist-embed/assets/wishlist.js#L629-L645)
- [wishlist.js:219-226](file://extensions/wishlist-embed/assets/wishlist.js#L219-L226)

## Conclusion
The wishlist extension’s assets are designed for modularity and theme adaptability. The stylesheet provides a robust foundation for UI states and layouts, while the script delivers interactive functionality with persistence and cross-tab synchronization. Integrating via the Liquid block ensures seamless loading and configuration. Following the performance and deployment best practices outlined here will help maintain a fast, reliable, and maintainable wishlist experience.

## Appendices

### Asset Loading Best Practices
- Preload the stylesheet alongside the script to avoid FOUC.
- Defer the script to reduce initial render cost.
- Use a content delivery strategy aligned with the theme’s asset pipeline.

### Versioning and Caching Headers
- Append a version or content hash to asset filenames.
- Configure long-term caching with immutable cache policies for hashed assets.
- Use short-lived cache for non-hashed resources during development.

### Browser Compatibility
- The script uses modern APIs (fetch, CustomEvent, MutationObserver). Ensure polyfills or transpilation are applied if targeting older browsers.
- CSS custom properties are widely supported; provide fallbacks if necessary.

### Deployment Checklist
- Minify and bundle assets for production.
- Validate asset URLs and integrity checks.
- Confirm extension manifest and Liquid block settings are correctly configured.
- Test across themes and devices to ensure consistent behavior.