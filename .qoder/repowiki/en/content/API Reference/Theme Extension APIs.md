# Theme Extension APIs

<cite>
**Referenced Files in This Document**
- [shopify.extension.toml](file://extensions/wishlist-embed/shopify.extension.toml)
- [app-embed.liquid](file://extensions/wishlist-embed/blocks/app-embed.liquid)
- [wishlist.js](file://extensions/wishlist-embed/assets/wishlist.js)
- [wishlist.css](file://extensions/wishlist-embed/assets/wishlist.css)
- [stars.liquid](file://extensions/wishlist-embed/snippets/stars.liquid)
- [en.default.json](file://extensions/wishlist-embed/locales/en.default.json)
- [shopify.app.toml](file://shopify.app.toml)
- [shopify.server.js](file://app/shopify.server.js)
- [root.jsx](file://app/root.jsx)
- [route.jsx](file://app/routes/_index/route.jsx)
- [PROJECT_EXPORT.md](file://PROJECT_EXPORT.md)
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
This document explains the Theme Extension APIs for integrating a wishlist feature into Shopify themes. It covers how the embedded application communicates with Shopify themes through Liquid templates and JavaScript/CSS assets, how the app-embed block is configured and rendered, and how the extension appears in the Shopify theme editor. It also documents asset loading patterns, color theming, and responsive design considerations for embedded components.

## Project Structure
The wishlist theme extension is organized under the extensions directory as a theme extension with a dedicated block, assets, snippets, and localization resources. The extension is declared in the extension manifest and loaded by the theme via a Liquid block.

```mermaid
graph TB
subgraph "Theme Extension"
EXT["extensions/wishlist-embed"]
CFG["shopify.extension.toml"]
BLK["blocks/app-embed.liquid"]
ASSETS["assets/"]
JS["assets/wishlist.js"]
CSS["assets/wishlist.css"]
SNIP["snippets/stars.liquid"]
LOCALE["locales/en.default.json"]
end
EXT --> CFG
EXT --> BLK
EXT --> ASSETS
ASSETS --> JS
ASSETS --> CSS
EXT --> SNIP
EXT --> LOCALE
subgraph "Shopify App"
APP["app/shopify.server.js"]
ROOT["app/root.jsx"]
IDX["app/routes/_index/route.jsx"]
APPCFG["shopify.app.toml"]
end
APPCFG -.-> EXT
APP --> ROOT
ROOT --> IDX
```

**Diagram sources**
- [shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)
- [app-embed.liquid:1-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L1-L174)
- [wishlist.js:1-670](file://extensions/wishlist-embed/assets/wishlist.js#L1-L670)
- [wishlist.css:1-462](file://extensions/wishlist-embed/assets/wishlist.css#L1-L462)
- [stars.liquid:1-11](file://extensions/wishlist-embed/snippets/stars.liquid#L1-L11)
- [en.default.json:1-11](file://extensions/wishlist-embed/locales/en.default.json#L1-L11)
- [shopify.app.toml:1-53](file://shopify.app.toml#L1-L53)
- [shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [root.jsx:1-25](file://app/root.jsx#L1-L25)
- [route.jsx:1-55](file://app/routes/_index/route.jsx#L1-L55)

**Section sources**
- [shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)
- [app-embed.liquid:1-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L1-L174)
- [wishlist.js:1-670](file://extensions/wishlist-embed/assets/wishlist.js#L1-L670)
- [wishlist.css:1-462](file://extensions/wishlist-embed/assets/wishlist.css#L1-L462)
- [stars.liquid:1-11](file://extensions/wishlist-embed/snippets/stars.liquid#L1-L11)
- [en.default.json:1-11](file://extensions/wishlist-embed/locales/en.default.json#L1-L11)
- [shopify.app.toml:1-53](file://shopify.app.toml#L1-L53)
- [shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [root.jsx:1-25](file://app/root.jsx#L1-L25)
- [route.jsx:1-55](file://app/routes/_index/route.jsx#L1-L55)

## Core Components
- Theme extension manifest: Declares the extension type and unique identifier.
- Liquid block: Defines the block schema, target location, and asset references.
- JavaScript engine: Provides the wishlist API, UI rendering, state management, and inter-tab synchronization.
- Stylesheet: Supplies CSS variables and UI components for the embedded wishlist.
- Snippet and locale: Support for star ratings and internationalization.

Key responsibilities:
- app-embed.liquid: Renders the root container and exposes configuration options in the theme editor.
- wishlist.js: Implements the wishlist engine, DOM manipulation, event emission, and cart integration.
- wishlist.css: Provides responsive layout variants and themable tokens via CSS variables.
- stars.liquid and en.default.json: Optional UI enhancement and i18n support.

**Section sources**
- [shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)
- [app-embed.liquid:24-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L24-L174)
- [wishlist.js:153-213](file://extensions/wishlist-embed/assets/wishlist.js#L153-L213)
- [wishlist.css:1-462](file://extensions/wishlist-embed/assets/wishlist.css#L1-L462)
- [stars.liquid:1-11](file://extensions/wishlist-embed/snippets/stars.liquid#L1-L11)
- [en.default.json:1-11](file://extensions/wishlist-embed/locales/en.default.json#L1-L11)

## Architecture Overview
The extension integrates into the theme by injecting a root container into the page body. The Liquid block defines the block schema and asset references. On page load, the JavaScript engine initializes, scans for product cards, attaches interactive buttons, and renders a modal drawer for the wishlist.

```mermaid
sequenceDiagram
participant Theme as "Theme Page"
participant Block as "Liquid Block<br/>app-embed.liquid"
participant JS as "wishlist.js"
participant CSS as "wishlist.css"
participant Shopify as "Shopify Storefront"
Theme->>Block : Render block target "body"
Block->>JS : Load javascript asset
Block->>CSS : Load stylesheet asset
JS->>JS : Initialize (injectColorSettings, createBadge, createPopup)
JS->>Theme : Scan product cards via selector
JS->>Theme : Attach wishlist buttons
Theme->>JS : User clicks button
JS->>JS : Toggle item in state
JS->>Theme : Update UI (buttons, badge, drawer)
Theme->>JS : Open/close drawer
JS->>Shopify : Add to cart (variantId)
Shopify-->>JS : Cart response
JS->>Theme : Update UI with result
```

**Diagram sources**
- [app-embed.liquid:24-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L24-L174)
- [wishlist.js:654-668](file://extensions/wishlist-embed/assets/wishlist.js#L654-L668)
- [wishlist.css:1-462](file://extensions/wishlist-embed/assets/wishlist.css#L1-L462)

**Section sources**
- [app-embed.liquid:24-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L24-L174)
- [wishlist.js:654-668](file://extensions/wishlist-embed/assets/wishlist.js#L654-L668)
- [wishlist.css:1-462](file://extensions/wishlist-embed/assets/wishlist.css#L1-L462)

## Detailed Component Analysis

### Theme Extension Manifest
- Declares the extension as a theme extension with a unique identifier.
- Enables the extension to be managed and deployed through the Shopify CLI.

**Section sources**
- [shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)

### Liquid Block: app-embed
- Target: body (injects into the page body for site-wide availability).
- Asset references: loads wishlist.js and wishlist.css.
- Settings:
  - Product card CSS selector (default: .card-wrapper).
  - Button style and icon style options.
  - Comprehensive color settings for buttons, drawer, toolbar, floating button, and product card button states.

Configuration highlights:
- data attributes on the root container pass shop domain and selector to the JavaScript engine.
- Schema-driven settings surface in the theme editor for customization.

**Section sources**
- [app-embed.liquid:24-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L24-L174)

### JavaScript Engine: wishlist.js
- Initialization:
  - Reads data attributes from the root container.
  - Injects CSS variables for theming into the document head.
  - Creates the floating badge trigger and drawer modal.
- State management:
  - Uses localStorage with sessionStorage fallback and schema versioning.
  - Emits custom events for add/remove/clear/sync.
- Product integration:
  - Fetches product details via the Shopify AJAX endpoint.
  - Normalizes product data for consistent UI rendering.
- UI rendering:
  - Attaches wishlist buttons to product cards based on the configured selector.
  - Supports grid and list layouts in the drawer.
  - Provides sorting, filtering, and layout toggles.
- Inter-tab synchronization:
  - Listens to storage events with debouncing to keep tabs in sync.
- Accessibility:
  - Focus management, keyboard handling (Escape), and ARIA attributes.

```mermaid
classDiagram
class Wishlist {
+add(handle) Promise
+remove(id) void
+toggle(handle) Promise~boolean~
+has(id) boolean
+hasByHandle(handle) boolean
+getAll() Array
+count() number
+clear() void
+getLayout() string
+setLayout(pref) void
}
class Engine {
-injectColorSettings() void
-storageGet() Object
-storageSet(state) void
-normalizeProduct(raw) Object
-fetchProduct(handle) Promise~Object~
-emit(name, detail) void
-boot() void
}
Wishlist <.. Engine : "exposed as global"
```

**Diagram sources**
- [wishlist.js:153-213](file://extensions/wishlist-embed/assets/wishlist.js#L153-L213)
- [wishlist.js:59-86](file://extensions/wishlist-embed/assets/wishlist.js#L59-L86)
- [wishlist.js:119-143](file://extensions/wishlist-embed/assets/wishlist.js#L119-L143)

**Section sources**
- [wishlist.js:1-670](file://extensions/wishlist-embed/assets/wishlist.js#L1-L670)

### Stylesheet: wishlist.css
- Theming via CSS variables:
  - Root-level variables for button colors, drawer colors, toolbar colors, floating button, and product card button states.
- Component classes:
  - Product card button (.wl-btn) with active state and hover effects.
  - Floating badge trigger (.wl-trigger) with count badge (.wl-count).
  - Drawer modal (.wl-drawer) with overlay (.wl-overlay) and body (.wl-drawer-body).
  - Item cards (.wl-card) with grid and list layout variants (.wl-grid--grid, .wl-grid--list).
- Responsive patterns:
  - Flexible widths, media-friendly layouts, and accessible focus states.

**Section sources**
- [wishlist.css:1-462](file://extensions/wishlist-embed/assets/wishlist.css#L1-L462)

### Snippets and Localization
- stars.liquid: Provides star rating rendering logic for product reviews.
- en.default.json: Supplies translation keys for ratings and other UI strings.

**Section sources**
- [stars.liquid:1-11](file://extensions/wishlist-embed/snippets/stars.liquid#L1-L11)
- [en.default.json:1-11](file://extensions/wishlist-embed/locales/en.default.json#L1-L11)

### Theme Editor Integration
- The block schema defines settings that appear in the theme editor:
  - Product card selector for theme compatibility.
  - Button style and icon style options.
  - Extensive color controls for consistent brand alignment.
- These settings are passed to the JavaScript engine via data attributes on the root container.

**Section sources**
- [app-embed.liquid:24-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L24-L174)

### Asset Loading Patterns
- The Liquid block references wishlist.js and wishlist.css in the schema.
- The JavaScript engine initializes on DOMContentLoaded, ensuring assets are loaded before bootstrapping.
- CSS variables are injected dynamically to reflect theme editor settings.

**Section sources**
- [app-embed.liquid:24-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L24-L174)
- [wishlist.js:654-668](file://extensions/wishlist-embed/assets/wishlist.js#L654-L668)
- [wishlist.css:100-118](file://extensions/wishlist-embed/assets/wishlist.css#L100-L118)

### Example: Embedding Wishlist in Theme Layouts
- Place the app-embed block in the theme’s body target to enable site-wide injection.
- Configure the product card selector to match the theme’s card wrapper class (default is .card-wrapper).
- Customize colors and styles in the theme editor to align with the brand.

Compatibility note:
- The default selector targets themes like Dawn. Adjust the selector setting if your theme uses a different wrapper class.

**Section sources**
- [app-embed.liquid:30-37](file://extensions/wishlist-embed/blocks/app-embed.liquid#L30-L37)
- [app-embed.liquid:24-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L24-L174)

### Responsive Design Patterns
- The drawer supports two layouts: grid and list.
- CSS grid and flexbox are used for adaptive card layouts.
- Breakpoints and flexible units ensure readability across devices.
- Focus management and keyboard navigation improve accessibility.

**Section sources**
- [wishlist.css:429-462](file://extensions/wishlist-embed/assets/wishlist.css#L429-L462)
- [wishlist.js:489-566](file://extensions/wishlist-embed/assets/wishlist.js#L489-L566)

## Dependency Analysis
The extension depends on:
- Shopify theme rendering pipeline (Liquid).
- Theme editor settings (block schema).
- Frontend assets (JavaScript and CSS).
- Shopify AJAX endpoints for product and cart operations.

```mermaid
graph LR
THEME["Theme Templates"] --> BLOCK["app-embed.liquid"]
BLOCK --> JS["wishlist.js"]
BLOCK --> CSS["wishlist.css"]
JS --> AJAX["/products/{handle}.js"]
JS --> CART["/cart/add.js"]
JS --> STORAGE["localStorage/sessionStorage"]
```

**Diagram sources**
- [app-embed.liquid:24-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L24-L174)
- [wishlist.js:138-143](file://extensions/wishlist-embed/assets/wishlist.js#L138-L143)
- [wishlist.js:629-644](file://extensions/wishlist-embed/assets/wishlist.js#L629-L644)

**Section sources**
- [app-embed.liquid:24-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L24-L174)
- [wishlist.js:138-143](file://extensions/wishlist-embed/assets/wishlist.js#L138-L143)
- [wishlist.js:629-644](file://extensions/wishlist-embed/assets/wishlist.js#L629-L644)

## Performance Considerations
- Debounced scanning: MutationObserver scans for new product cards with a small delay to avoid excessive reflows during dynamic content loading.
- Local storage: Uses localStorage with sessionStorage fallback to minimize network requests and maintain state across sessions.
- CSS variables: Centralized theming reduces style recalculation overhead.
- Lazy image loading: Images in cards use lazy loading attributes to defer offscreen images.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Buttons not appearing:
  - Verify the product card selector matches the theme’s card wrapper class.
  - Confirm the app-embed block is placed in the body target.
- Colors not applying:
  - Ensure the theme editor settings are saved and the page reloads.
  - Check that CSS variables are injected into the document head.
- Wishlist not updating across tabs:
  - Confirm storage permissions and that the storage event listener is active.
- Drawer not opening:
  - Check for JavaScript errors and confirm the modal creation routine runs after DOMContentLoaded.
- Add-to-cart failures:
  - Verify the variantId extraction and that the cart endpoint responds successfully.

**Section sources**
- [app-embed.liquid:24-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L24-L174)
- [wishlist.js:654-668](file://extensions/wishlist-embed/assets/wishlist.js#L654-L668)
- [wishlist.js:629-644](file://extensions/wishlist-embed/assets/wishlist.js#L629-L644)

## Conclusion
The wishlist theme extension integrates seamlessly with Shopify themes using a Liquid block and client-side assets. It provides a configurable, themable, and responsive wishlist experience with multi-tab synchronization and add-to-cart integration. By adjusting the product card selector and color settings, merchants can tailor the extension to fit various themes while maintaining a consistent UX.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### API Reference: Wishlist Public Methods
- add(handle): Adds a product by handle.
- remove(id): Removes a product by ID.
- toggle(handle): Toggles a product in/out of the wishlist.
- has(id)/hasByHandle(handle): Checks membership.
- getAll(): Returns all items.
- count(): Returns item count.
- clear(): Clears the wishlist.
- getLayout()/setLayout(pref): Manages layout preference.

**Section sources**
- [wishlist.js:153-213](file://extensions/wishlist-embed/assets/wishlist.js#L153-L213)

### Theme Compatibility Checklist
- Confirm the product card selector matches the theme’s card wrapper.
- Test with different layout preferences (grid/list).
- Validate color settings across light/dark themes.
- Ensure accessibility attributes and keyboard navigation work as expected.

**Section sources**
- [app-embed.liquid:30-37](file://extensions/wishlist-embed/blocks/app-embed.liquid#L30-L37)
- [wishlist.css:429-462](file://extensions/wishlist-embed/assets/wishlist.css#L429-L462)
- [wishlist.js:489-566](file://extensions/wishlist-embed/assets/wishlist.js#L489-L566)