# Extension Architecture

<cite>
**Referenced Files in This Document**
- [shopify.extension.toml](file://extensions/wishlist-embed/shopify.extension.toml)
- [app-embed.liquid](file://extensions/wishlist-embed/blocks/app-embed.liquid)
- [wishlist.js](file://extensions/wishlist-embed/assets/wishlist.js)
- [wishlist.css](file://extensions/wishlist-embed/assets/wishlist.css)
- [stars.liquid](file://extensions/wishlist-embed/snippets/stars.liquid)
- [shopify.app.toml](file://shopify.app.toml)
- [shopify.web.toml](file://shopify.web.toml)
- [shopify.server.js](file://app/shopify.server.js)
- [package.json](file://package.json)
- [route.jsx](file://app/routes/_index/route.jsx)
- [root.jsx](file://app/root.jsx)
- [webhooks.app.uninstalled.jsx](file://app/routes/webhooks.app.uninstalled.jsx)
- [webhooks.app.scopes_update.jsx](file://app/routes/webhooks.app.scopes_update.jsx)
- [db.server.js](file://app/db.server.js)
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
This document explains the Shopify theme extension architecture used in this project. It focuses on the theme extension configuration, the extension lifecycle, and how the extension integrates with the main Shopify app backend. It also covers permissions, security considerations, and best practices for extension development.

## Project Structure
The project follows a dual-layer architecture:
- A Shopify app backend built with React Router and hosted via the Shopify CLI toolchain.
- A theme extension packaged under the extensions directory, specifically a theme-type extension named "wishlist-embed".

Key structural elements:
- The app backend is configured via shopify.app.toml and shopify.web.toml, with server-side authentication and webhooks handled by the framework.
- The theme extension is defined by shopify.extension.toml and consists of Liquid blocks, snippets, and frontend assets (JavaScript/CSS) that are injected into themes.

```mermaid
graph TB
subgraph "Shopify App Backend"
A["shopify.app.toml<br/>Application configuration"]
B["shopify.web.toml<br/>Frontend/backend roles"]
C["app/shopify.server.js<br/>Authentication & session storage"]
D["app/routes/_index/route.jsx<br/>Entry route"]
E["app/root.jsx<br/>Root HTML shell"]
F["app/routes/webhooks.*<br/>Webhook handlers"]
end
subgraph "Theme Extension"
G["extensions/wishlist-embed/shopify.extension.toml<br/>Extension metadata"]
H["extensions/wishlist-embed/blocks/app-embed.liquid<br/>Block injection"]
I["extensions/wishlist-embed/snippets/stars.liquid<br/>Snippet usage"]
J["extensions/wishlist-embed/assets/wishlist.js<br/>Runtime logic"]
K["extensions/wishlist-embed/assets/wishlist.css<br/>Styling"]
end
A --> C
B --> D
C --> D
D --> E
F --> C
G --> H
H --> J
H --> K
I --> H
```

**Diagram sources**
- [shopify.app.toml:1-53](file://shopify.app.toml#L1-L53)
- [shopify.web.toml:1-7](file://shopify.web.toml#L1-L7)
- [shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [route.jsx:1-55](file://app/routes/_index/route.jsx#L1-L55)
- [root.jsx:1-25](file://app/root.jsx#L1-L25)
- [webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)
- [webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)
- [shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)
- [app-embed.liquid:1-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L1-L174)
- [stars.liquid:1-11](file://extensions/wishlist-embed/snippets/stars.liquid#L1-L11)
- [wishlist.js:1-670](file://extensions/wishlist-embed/assets/wishlist.js#L1-L670)
- [wishlist.css:1-462](file://extensions/wishlist-embed/assets/wishlist.css#L1-L462)

**Section sources**
- [shopify.app.toml:1-53](file://shopify.app.toml#L1-L53)
- [shopify.web.toml:1-7](file://shopify.web.toml#L1-L7)
- [shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [route.jsx:1-55](file://app/routes/_index/route.jsx#L1-L55)
- [root.jsx:1-25](file://app/root.jsx#L1-L25)
- [webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)
- [webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)
- [shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)
- [app-embed.liquid:1-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L1-L174)
- [stars.liquid:1-11](file://extensions/wishlist-embed/snippets/stars.liquid#L1-L11)
- [wishlist.js:1-670](file://extensions/wishlist-embed/assets/wishlist.js#L1-L670)
- [wishlist.css:1-462](file://extensions/wishlist-embed/assets/wishlist.css#L1-L462)

## Core Components
- Theme extension configuration: Defines the extension type, unique identifier, and registration metadata.
- Liquid block: Injects the extension runtime into theme pages and exposes configuration settings.
- Frontend assets: JavaScript engine that manages state, UI interactions, and cart integration; CSS for styling.
- App backend: Provides authentication, session storage, and webhook handling for app lifecycle events.

Key implementation references:
- Extension metadata and registration: [shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)
- Block injection and settings schema: [app-embed.liquid:1-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L1-L174)
- Runtime logic and UI: [wishlist.js:1-670](file://extensions/wishlist-embed/assets/wishlist.js#L1-L670)
- Styles and theming: [wishlist.css:1-462](file://extensions/wishlist-embed/assets/wishlist.css#L1-L462)
- App configuration and scripts: [shopify.app.toml:1-53](file://shopify.app.toml#L1-L53), [package.json:1-72](file://package.json#L1-L72)
- Authentication and session storage: [shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- Webhook handlers: [webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17), [webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)

**Section sources**
- [shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)
- [app-embed.liquid:1-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L1-L174)
- [wishlist.js:1-670](file://extensions/wishlist-embed/assets/wishlist.js#L1-L670)
- [wishlist.css:1-462](file://extensions/wishlist-embed/assets/wishlist.css#L1-L462)
- [shopify.app.toml:1-53](file://shopify.app.toml#L1-L53)
- [package.json:1-72](file://package.json#L1-L72)
- [shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)
- [webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)

## Architecture Overview
The architecture separates concerns between the Shopify app backend and the theme extension:
- The app backend manages authentication, sessions, and webhooks.
- The theme extension injects UI and logic into themes via a Liquid block and uses Shopify APIs for product and cart operations.

```mermaid
sequenceDiagram
participant Shop as "Shop"
participant Theme as "Theme Page"
participant Block as "Liquid Block (app-embed)"
participant JS as "Extension JS (wishlist.js)"
participant Shopify as "Shopify API"
Shop->>Theme : Load page
Theme->>Block : Render block target area
Block->>JS : Initialize runtime with dataset attributes
JS->>JS : Parse settings, inject styles, bind events
JS->>Shopify : Fetch product data (/products/{handle}.js)
JS->>Shopify : Add to cart (/cart/add.js)
JS-->>Theme : Update UI (buttons, badges, modal)
```

**Diagram sources**
- [app-embed.liquid:1-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L1-L174)
- [wishlist.js:1-670](file://extensions/wishlist-embed/assets/wishlist.js#L1-L670)

## Detailed Component Analysis

### Theme Extension Configuration
The extension is declared as a theme-type extension with a unique identifier. This registration enables the extension to be managed and deployed through the Shopify CLI toolchain and distributed to stores.

- Extension type: theme
- Unique identifier: uid
- Registration: Managed via shopify CLI commands and app configuration

References:
- [shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)

**Section sources**
- [shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)

### Liquid Block Injection and Settings Schema
The Liquid block defines:
- Target insertion point in the theme (body)
- JavaScript and stylesheet assets
- A settings schema that exposes configurable options for colors, selectors, and UI preferences

Behavior highlights:
- Uses dataset attributes to pass configuration to the runtime
- Declares settings for product card selectors, button styles, icon styles, and multiple color palettes
- Includes a schema that governs admin configuration

References:
- [app-embed.liquid:24-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L24-L174)

```mermaid
flowchart TD
Start(["Render app-embed block"]) --> SetAttrs["Read dataset attributes<br/>and settings"]
SetAttrs --> InjectCSS["Inject stylesheet"]
SetAttrs --> InjectJS["Load JavaScript asset"]
InjectJS --> InitRuntime["Initialize runtime with settings"]
InitRuntime --> ObserveDOM["Observe DOM mutations"]
ObserveDOM --> AttachButtons["Attach wishlist buttons to product cards"]
AttachButtons --> SyncState["Sync UI state across tabs"]
SyncState --> End(["Ready"])
```

**Diagram sources**
- [app-embed.liquid:1-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L1-L174)
- [wishlist.js:652-668](file://extensions/wishlist-embed/assets/wishlist.js#L652-L668)

**Section sources**
- [app-embed.liquid:1-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L1-L174)

### Frontend Runtime (wishlist.js)
The runtime implements:
- State management with persistence across tabs and modes (localStorage/sessionStorage)
- Product data normalization and retrieval from Shopify
- UI interactions: adding/removing items, toggling buttons, updating badges
- Modal drawer with sorting, filtering, and layout preferences
- Cart integration via AJAX to Shopify’s cart endpoint

Key capabilities:
- Multi-tab synchronization via storage events
- MutationObserver to support dynamic content (e.g., infinite scroll)
- Event-driven UI updates and accessibility features (ARIA attributes)

References:
- [wishlist.js:1-670](file://extensions/wishlist-embed/assets/wishlist.js#L1-L670)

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
+createButton(handle) Element
+syncButtonState(button) void
+createBadge() void
+updateBadge() void
+createPopup() void
+renderPopupItems() void
+openPopup() void
+closePopup() void
}
Wishlist --> Storage : "persists state"
Wishlist --> UI : "updates views"
```

**Diagram sources**
- [wishlist.js:59-213](file://extensions/wishlist-embed/assets/wishlist.js#L59-L213)

**Section sources**
- [wishlist.js:1-670](file://extensions/wishlist-embed/assets/wishlist.js#L1-L670)

### Styles and Theming (wishlist.css)
The stylesheet defines:
- Product card button styles and states
- Floating trigger button and badge
- Modal drawer, toolbar, and item cards
- Grid/list layouts and responsive adjustments
- CSS custom properties driven by block settings

References:
- [wishlist.css:1-462](file://extensions/wishlist-embed/assets/wishlist.css#L1-L462)

**Section sources**
- [wishlist.css:1-462](file://extensions/wishlist-embed/assets/wishlist.css#L1-L462)

### Snippet Usage (stars.liquid)
The snippet renders star ratings for product reviews, demonstrating how theme extension assets can be composed with theme templates.

References:
- [stars.liquid:1-11](file://extensions/wishlist-embed/snippets/stars.liquid#L1-L11)

**Section sources**
- [stars.liquid:1-11](file://extensions/wishlist-embed/snippets/stars.liquid#L1-L11)

### App Backend Integration
The app backend provides:
- Authentication and session storage for merchant sessions
- Webhook subscriptions for app lifecycle events
- Route handlers for authentication and webhooks

References:
- [shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)
- [webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)
- [db.server.js:1-12](file://app/db.server.js#L1-L12)

```mermaid
sequenceDiagram
participant Merchant as "Merchant"
participant App as "App Backend"
participant CLI as "Shopify CLI"
participant Store as "Store Theme"
Merchant->>CLI : Install extension
CLI->>App : Register extension
App->>Store : Deploy extension assets
Store->>App : Request authenticated page
App-->>Store : Serve authenticated response
App->>App : Handle webhooks (uninstall, scopes update)
```

**Diagram sources**
- [shopify.app.toml:1-53](file://shopify.app.toml#L1-L53)
- [shopify.web.toml:1-7](file://shopify.web.toml#L1-L7)
- [shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)
- [webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)

**Section sources**
- [shopify.app.toml:1-53](file://shopify.app.toml#L1-L53)
- [shopify.web.toml:1-7](file://shopify.web.toml#L1-L7)
- [shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)
- [webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)
- [db.server.js:1-12](file://app/db.server.js#L1-L12)

## Dependency Analysis
The extension depends on:
- The Liquid block to initialize and configure the runtime
- The JavaScript engine for state management and UI interactions
- The CSS for styling and theming
- The app backend for authentication and session management

```mermaid
graph LR
Config["shopify.extension.toml"] --> Block["app-embed.liquid"]
Block --> JS["wishlist.js"]
Block --> CSS["wishlist.css"]
JS --> ShopifyAPI["Shopify API (/products/*.js, /cart/add.js)"]
AppConfig["shopify.app.toml"] --> Auth["shopify.server.js"]
Auth --> Webhooks["webhooks.app.*.jsx"]
Webhooks --> DB["db.server.js"]
```

**Diagram sources**
- [shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)
- [app-embed.liquid:1-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L1-L174)
- [wishlist.js:1-670](file://extensions/wishlist-embed/assets/wishlist.js#L1-L670)
- [wishlist.css:1-462](file://extensions/wishlist-embed/assets/wishlist.css#L1-L462)
- [shopify.app.toml:1-53](file://shopify.app.toml#L1-L53)
- [shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)
- [webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)
- [db.server.js:1-12](file://app/db.server.js#L1-L12)

**Section sources**
- [shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)
- [app-embed.liquid:1-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L1-L174)
- [wishlist.js:1-670](file://extensions/wishlist-embed/assets/wishlist.js#L1-L670)
- [wishlist.css:1-462](file://extensions/wishlist-embed/assets/wishlist.css#L1-L462)
- [shopify.app.toml:1-53](file://shopify.app.toml#L1-L53)
- [shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)
- [webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)
- [db.server.js:1-12](file://app/db.server.js#L1-L12)

## Performance Considerations
- DOM observation and button attachment: Debounced scanning and mutation observer help avoid excessive reflows during dynamic content loading.
- Storage fallback: Graceful degradation between localStorage and sessionStorage ensures functionality in private/incognito contexts.
- Network requests: Fetching product data and cart operations are asynchronous; ensure proper error handling and user feedback.
- CSS custom properties: Centralized theming reduces cascade complexity and improves maintainability.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Extension not appearing on pages:
  - Verify the block target and selector settings in the Liquid schema.
  - Confirm the JavaScript and stylesheet assets are loaded.
- Buttons not responding:
  - Check product card selector and ensure it matches the theme’s structure.
  - Inspect event listeners and loading states.
- Cart integration failures:
  - Validate the cart add endpoint and payload format.
  - Review network errors and console logs.
- Session and authentication problems:
  - Ensure the app backend is configured with correct credentials and scopes.
  - Confirm webhook endpoints are reachable and registered.

References:
- [app-embed.liquid:24-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L24-L174)
- [wishlist.js:138-143](file://extensions/wishlist-embed/assets/wishlist.js#L138-L143)
- [wishlist.js:629-645](file://extensions/wishlist-embed/assets/wishlist.js#L629-L645)
- [shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)
- [webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)

**Section sources**
- [app-embed.liquid:24-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L24-L174)
- [wishlist.js:138-143](file://extensions/wishlist-embed/assets/wishlist.js#L138-L143)
- [wishlist.js:629-645](file://extensions/wishlist-embed/assets/wishlist.js#L629-L645)
- [shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)
- [webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)

## Conclusion
This project demonstrates a clean separation between a Shopify app backend and a theme extension. The theme extension is configured as a theme-type extension with a unique identifier, injected into themes via a Liquid block, and powered by a JavaScript runtime that interacts with Shopify APIs. The app backend handles authentication, session storage, and webhooks, while the extension focuses on UI and UX enhancements within the theme. Following the outlined permissions, security practices, and best practices will help ensure a robust and maintainable extension.