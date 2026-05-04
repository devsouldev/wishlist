# Theme Extension

<cite>
**Referenced Files in This Document**
- [shopify.extension.toml](file://extensions/wishlist-embed/shopify.extension.toml)
- [app-embed.liquid](file://extensions/wishlist-embed/blocks/app-embed.liquid)
- [wishlist.css](file://extensions/wishlist-embed/assets/wishlist.css)
- [wishlist.js](file://extensions/wishlist-embed/assets/wishlist.js)
- [en.default.json](file://extensions/wishlist-embed/locales/en.default.json)
- [stars.liquid](file://extensions/wishlist-embed/snippets/stars.liquid)
- [shopify.app.toml](file://shopify.app.toml)
- [shopify.server.js](file://app/shopify.server.js)
- [db.server.js](file://app/db.server.js)
- [schema.prisma](file://prisma/schema.prisma)
- [app._index.jsx](file://app/routes/app._index.jsx)
- [webhooks.app.uninstalled.jsx](file://app/routes/webhooks.app.uninstalled.jsx)
- [webhooks.app.scopes_update.jsx](file://app/routes/webhooks.app.scopes_update.jsx)
- [package.json](file://package.json)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Dependency Analysis](#dependency-analysis)
7. [Performance Considerations](#performance-considerations)
8. [Localization Support](#localization-support)
9. [Embedding in Storefront Themes](#embedding-in-storefront-themes)
10. [Backend Integration](#backend-integration)
11. [Testing in Development Stores](#testing-in-development-stores)
12. [Troubleshooting Guide](#troubleshooting-guide)
13. [Conclusion](#conclusion)

## Introduction
This document explains the Shopify theme extension implementation for embedding a wishlist feature into storefront themes. It covers the extension architecture, Liquid template integration, asset management (CSS and JavaScript), localization, performance considerations, and operational guidance for development and production.

## Project Structure
The project consists of:
- A Shopify app backend (React Router-based) under the app/ directory
- A theme extension under extensions/wishlist-embed that injects a wishlist UI into storefront pages
- Shared configuration for the app and extension

```mermaid
graph TB
subgraph "App Backend"
A["shopify.server.js"]
B["routes/app._index.jsx"]
C["routes/webhooks.*.jsx"]
D["db.server.js"]
E["prisma/schema.prisma"]
end
subgraph "Extension"
X["shopify.extension.toml"]
Y["blocks/app-embed.liquid"]
Z["assets/wishlist.css"]
W["assets/wishlist.js"]
L["locales/en.default.json"]
S["snippets/stars.liquid"]
end
A --> X
A --> Y
Y --> Z
Y --> W
W --> Z
L --> Y
S --> Y
```

**Diagram sources**
- [shopify.server.js](file://app/shopify.server.js)
- [app._index.jsx](file://app/routes/app._index.jsx)
- [webhooks.app.uninstalled.jsx](file://app/routes/webhooks.app.uninstalled.jsx)
- [webhooks.app.scopes_update.jsx](file://app/routes/webhooks.app.scopes_update.jsx)
- [db.server.js](file://app/db.server.js)
- [schema.prisma](file://prisma/schema.prisma)
- [shopify.extension.toml](file://extensions/wishlist-embed/shopify.extension.toml)
- [app-embed.liquid](file://extensions/wishlist-embed/blocks/app-embed.liquid)
- [wishlist.css](file://extensions/wishlist-embed/assets/wishlist.css)
- [wishlist.js](file://extensions/wishlist-embed/assets/wishlist.js)
- [en.default.json](file://extensions/wishlist-embed/locales/en.default.json)
- [stars.liquid](file://extensions/wishlist-embed/snippets/stars.liquid)

**Section sources**
- [package.json](file://package.json)
- [shopify.app.toml](file://shopify.app.toml)

## Core Components
- Extension configuration defines the theme extension identity and type
- Liquid block injects the wishlist container and exposes settings
- JavaScript engine manages state, UI, and interactions
- CSS provides responsive, theme-friendly styling with CSS variables
- Localization JSON provides translatable strings
- Snippet demonstrates theme integration patterns

**Section sources**
- [shopify.extension.toml](file://extensions/wishlist-embed/shopify.extension.toml)
- [app-embed.liquid](file://extensions/wishlist-embed/blocks/app-embed.liquid)
- [wishlist.js](file://extensions/wishlist-embed/assets/wishlist.js)
- [wishlist.css](file://extensions/wishlist-embed/assets/wishlist.css)
- [en.default.json](file://extensions/wishlist-embed/locales/en.default.json)
- [stars.liquid](file://extensions/wishlist-embed/snippets/stars.liquid)

## Architecture Overview
The extension is a theme extension that injects a root container into the storefront body. The JavaScript engine reads configuration from data attributes, manages local state, and renders UI elements. It communicates with Shopify APIs to fetch product details and add items to the cart.

```mermaid
sequenceDiagram
participant Theme as "Storefront Theme"
participant Block as "Liquid Block (app-embed.liquid)"
participant JS as "wishlist.js"
participant Shopify as "Shopify API (/products/.js, /cart/add.js)"
Theme->>Block : Render block target "body"
Block->>JS : Load javascript "wishlist.js"
JS->>JS : Initialize (injectColorSettings, createBadge, createPopup)
JS->>JS : scanAndAttach (MutationObserver)
Theme->>JS : User clicks heart button
JS->>Shopify : GET /products/{handle}.js
Shopify-->>JS : Product JSON
JS->>JS : Normalize product, update state
JS->>Theme : Update UI (buttons, badge, popup)
Theme->>JS : Click "Add to cart"
JS->>Shopify : POST /cart/add.js
Shopify-->>JS : Cart response
JS->>Theme : Update UI state
```

**Diagram sources**
- [app-embed.liquid](file://extensions/wishlist-embed/blocks/app-embed.liquid)
- [wishlist.js](file://extensions/wishlist-embed/assets/wishlist.js)

## Detailed Component Analysis

### Extension Configuration
- Defines the extension name, type, and unique identifier
- Declares the theme extension type for storefront injection

**Section sources**
- [shopify.extension.toml](file://extensions/wishlist-embed/shopify.extension.toml)

### Liquid Block Integration
- Injects a root container with data attributes for shop domain and selectors
- Declares JavaScript and stylesheet assets
- Provides configurable settings for product card selector and color themes

```mermaid
flowchart TD
Start(["Render app-embed.liquid"]) --> InjectRoot["Inject #wl-root with data-* attributes"]
InjectRoot --> DeclareAssets["Declare javascript='wishlist.js'<br/>stylesheet='wishlist.css'"]
DeclareAssets --> ExposeSettings["Expose settings:<br/>- product_card_selector<br/>- button_style<br/>- icon_style<br/>- color settings"]
ExposeSettings --> End(["Ready for JS to attach"])
```

**Diagram sources**
- [app-embed.liquid](file://extensions/wishlist-embed/blocks/app-embed.liquid)

**Section sources**
- [app-embed.liquid](file://extensions/wishlist-embed/blocks/app-embed.liquid)

### JavaScript Engine (wishlist.js)
- Encapsulated in an IIFE for isolation
- Manages state in memory with persistence via localStorage/sessionStorage
- Provides a public API for adding/removing/toggling items and managing layout
- Renders UI elements (floating trigger, popup drawer, item cards)
- Handles sorting, filtering, and layout switching
- Integrates with Shopify APIs for product data and cart actions

```mermaid
classDiagram
class Wishlist {
+add(handle) Promise
+remove(id) void
+toggle(handle) Promise~boolean~
+has(id) boolean
+hasByHandle(handle) boolean
+getAll() Product[]
+count() number
+clear() void
+getLayout() string
+setLayout(pref) void
}
class Storage {
+storageGet() State
+storageSet(state) void
+freshState() State
}
class UI {
+createButton(handle) HTMLElement
+attachButton(card) void
+scanAndAttach() void
+createBadge() void
+createPopup() void
+renderPopupItems() void
+openPopup() void
+closePopup() void
}
Wishlist --> Storage : "persists state"
Wishlist --> UI : "renders and updates"
```

**Diagram sources**
- [wishlist.js](file://extensions/wishlist-embed/assets/wishlist.js)

**Section sources**
- [wishlist.js](file://extensions/wishlist-embed/assets/wishlist.js)

### CSS Styles (wishlist.css)
- Provides base styles for the wishlist button, badge, drawer, and item cards
- Uses CSS variables for theming that mirror data attributes
- Supports grid and list layouts for the wishlist drawer

**Section sources**
- [wishlist.css](file://extensions/wishlist-embed/assets/wishlist.css)

### Localization (en.default.json)
- Contains translatable keys for ratings and home recommendation text
- Demonstrates the structure for organizing language files

**Section sources**
- [en.default.json](file://extensions/wishlist-embed/locales/en.default.json)

### Snippet Integration (stars.liquid)
- Example snippet that uses translation filters to localize star rating labels
- Illustrates how theme snippets can integrate with extension-provided translations

**Section sources**
- [stars.liquid](file://extensions/wishlist-embed/snippets/stars.liquid)

## Dependency Analysis
- The extension depends on the app backend for authentication and session management
- The JavaScript engine depends on the Liquid block for initialization and configuration
- The app backend uses Prisma for session storage and exposes admin GraphQL capabilities

```mermaid
graph LR
App["App Backend (React Router)"] --> ShopifyServer["shopify.server.js"]
ShopifyServer --> Sessions["Prisma Sessions (schema.prisma)"]
App --> Routes["Admin Routes (app._index.jsx)"]
App --> Webhooks["Webhooks (uninstalled, scopes_update)"]
Extension["Theme Extension"] --> Block["app-embed.liquid"]
Block --> JS["wishlist.js"]
JS --> CSS["wishlist.css"]
Extension --> Locales["en.default.json"]
Extension --> Snippet["stars.liquid"]
```

**Diagram sources**
- [shopify.server.js](file://app/shopify.server.js)
- [schema.prisma](file://prisma/schema.prisma)
- [app._index.jsx](file://app/routes/app._index.jsx)
- [webhooks.app.uninstalled.jsx](file://app/routes/webhooks.app.uninstalled.jsx)
- [webhooks.app.scopes_update.jsx](file://app/routes/webhooks.app.scopes_update.jsx)
- [shopify.extension.toml](file://extensions/wishlist-embed/shopify.extension.toml)
- [app-embed.liquid](file://extensions/wishlist-embed/blocks/app-embed.liquid)
- [wishlist.js](file://extensions/wishlist-embed/assets/wishlist.js)
- [wishlist.css](file://extensions/wishlist-embed/assets/wishlist.css)
- [en.default.json](file://extensions/wishlist-embed/locales/en.default.json)
- [stars.liquid](file://extensions/wishlist-embed/snippets/stars.liquid)

**Section sources**
- [shopify.server.js](file://app/shopify.server.js)
- [schema.prisma](file://prisma/schema.prisma)
- [db.server.js](file://app/db.server.js)
- [app._index.jsx](file://app/routes/app._index.jsx)
- [webhooks.app.uninstalled.jsx](file://app/routes/webhooks.app.uninstalled.jsx)
- [webhooks.app.scopes_update.jsx](file://app/routes/webhooks.app.scopes_update.jsx)

## Performance Considerations
- Asset loading: The extension loads CSS and JS via the Liquid block declaration. Keep assets minimal and consider bundling strategies for production.
- DOM scanning: MutationObserver scans for new product cards; tune selectors and debounce to avoid excessive reflows.
- Local storage: State is persisted locally with fallbacks; ensure minimal writes to reduce storage churn.
- Network requests: Fetch product details on demand to minimize initial payload.
- Accessibility: Keyboard navigation and focus management are handled; maintain these patterns for smooth UX.

[No sources needed since this section provides general guidance]

## Localization Support
- Language files are organized under the extension’s locales directory
- Keys are structured hierarchically for readability
- Snippets can leverage translation filters to present localized content

**Section sources**
- [en.default.json](file://extensions/wishlist-embed/locales/en.default.json)
- [stars.liquid](file://extensions/wishlist-embed/snippets/stars.liquid)

## Embedding in Storefront Themes
To embed the wishlist in a theme:
- Install the app in the development store
- Navigate to the theme editor and add the “Wishlist” block to the desired location (typically the body)
- Configure the product card selector to match the theme’s card wrapper class
- Customize colors and styles via the block settings
- Verify the floating trigger appears and the drawer opens as expected

**Section sources**
- [app-embed.liquid](file://extensions/wishlist-embed/blocks/app-embed.liquid)

## Backend Integration
- Authentication and session management are configured in the app backend
- Admin GraphQL is demonstrated in the index route for product and metaobject operations
- Webhooks handle app lifecycle events such as uninstall and scope updates
- Prisma manages session storage for authenticated sessions

```mermaid
sequenceDiagram
participant Admin as "Admin UI"
participant App as "App Backend"
participant Shopify as "Shopify Admin API"
participant DB as "Prisma Sessions"
Admin->>App : Authenticate
App->>DB : Retrieve session
App->>Shopify : Make GraphQL calls
Shopify-->>App : Responses
App-->>Admin : Rendered pages
```

**Diagram sources**
- [shopify.server.js](file://app/shopify.server.js)
- [app._index.jsx](file://app/routes/app._index.jsx)
- [db.server.js](file://app/db.server.js)
- [schema.prisma](file://prisma/schema.prisma)

**Section sources**
- [shopify.server.js](file://app/shopify.server.js)
- [app._index.jsx](file://app/routes/app._index.jsx)
- [webhooks.app.uninstalled.jsx](file://app/routes/webhooks.app.uninstalled.jsx)
- [webhooks.app.scopes_update.jsx](file://app/routes/webhooks.app.scopes_update.jsx)
- [db.server.js](file://app/db.server.js)
- [schema.prisma](file://prisma/schema.prisma)

## Testing in Development Stores
- Use the development command to run the app locally
- Install the app in a development store and enable the theme extension
- Test product card attachment, toggling, and drawer interactions
- Verify multi-tab synchronization and persistent state
- Confirm cart integration and error handling

**Section sources**
- [package.json](file://package.json)
- [shopify.app.toml](file://shopify.app.toml)

## Troubleshooting Guide
Common issues and resolutions:
- Block not rendering: Ensure the “Wishlist” block is added to the theme and published
- Product card selector mismatch: Adjust the selector setting to match the theme’s card wrapper class
- Styling conflicts: Override CSS variables or adjust theme styles carefully
- Storage errors: The engine falls back to sessionStorage; check browser privacy settings
- Cart add failures: Verify network connectivity and product availability
- Multi-tab desync: Wait for the debounce period; ensure storage events are firing

**Section sources**
- [app-embed.liquid](file://extensions/wishlist-embed/blocks/app-embed.liquid)
- [wishlist.js](file://extensions/wishlist-embed/assets/wishlist.js)
- [wishlist.css](file://extensions/wishlist-embed/assets/wishlist.css)

## Conclusion
The theme extension provides a robust, customizable wishlist solution that integrates seamlessly with Shopify themes. Its modular design, strong localization support, and careful performance considerations make it suitable for production storefronts. Use the provided configuration and testing guidance to ensure reliable deployment and maintenance.