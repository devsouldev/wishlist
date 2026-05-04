# UI Integration

<cite>
**Referenced Files in This Document**
- [root.jsx](file://app/root.jsx)
- [app.jsx](file://app/routes/app.jsx)
- [app._index.jsx](file://app/routes/app._index.jsx)
- [app.additional.jsx](file://app/routes/app.additional.jsx)
- [_index/route.jsx](file://app/routes/_index/route.jsx)
- [_index/styles.module.css](file://app/routes/_index/styles.module.css)
- [shopify.server.js](file://app/shopify.server.js)
- [shopify.app.toml](file://shopify.app.toml)
- [package.json](file://package.json)
- [wishlist-embed/shopify.extension.toml](file://extensions/wishlist-embed/shopify.extension.toml)
- [wishlist-embed/assets/wishlist.css](file://extensions/wishlist-embed/assets/wishlist.css)
- [wishlist-embed/assets/wishlist.js](file://extensions/wishlist-embed/assets/wishlist.js)
- [wishlist-embed/blocks/app-embed.liquid](file://extensions/wishlist-embed/blocks/app-embed.liquid)
- [wishlist-embed/snippets/stars.liquid](file://extensions/wishlist-embed/snippets/stars.liquid)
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
This document explains how the project integrates Shopify’s Polaris design system and UI components within a React application, and how to maintain Shopify’s design language. It also documents the use of App Bridge components for embedded app context and navigation, common UI patterns such as modals, notifications, and loading states, responsive design and mobile compatibility within the Shopify admin, best practices for form handling and validation, theming and visual consistency, and guidance on integrating with Shopify’s native UI components and customizing the embedded app appearance.

## Project Structure
The project is a Shopify embedded app built with React Router and App Bridge. The server-side SDK is configured via a dedicated module, and the front end uses Shopify’s Polaris web components (native HTML elements prefixed with s-) for consistent admin UI. An extension bundle provides a theme-level embed with customizable colors and a drawer UI.

```mermaid
graph TB
subgraph "Server"
SRV["React Router Server<br/>app/shopify.server.js"]
CFG["Shopify App Config<br/>shopify.app.toml"]
end
subgraph "Frontend"
ROOT["Root HTML + Fonts<br/>app/root.jsx"]
APP["App Shell with App Bridge Provider<br/>app/routes/app.jsx"]
HOME["Main App Page<br/>app/routes/app._index.jsx"]
ADD["Additional Page<br/>app/routes/app.additional.jsx"]
IDX["Public Landing Page<br/>app/routes/_index/route.jsx"]
end
subgraph "Extension"
EXT["Extension Manifest<br/>extensions/wishlist-embed/shopify.extension.toml"]
LIQ["Theme Block + Settings<br/>extensions/wishlist-embed/blocks/app-embed.liquid"]
CSS["Styling + CSS Variables<br/>extensions/wishlist-embed/assets/wishlist.css"]
JS["Behavior + Theming Injection<br/>extensions/wishlist-embed/assets/wishlist.js"]
SNIP["Theme Snippet<br/>extensions/wishlist-embed/snippets/stars.liquid"]
end
CFG --> SRV
SRV --> ROOT
ROOT --> APP
APP --> HOME
APP --> ADD
APP --> IDX
EXT --> LIQ
LIQ --> CSS
LIQ --> JS
LIQ --> SNIP
```

**Diagram sources**
- [root.jsx:1-25](file://app/root.jsx#L1-L25)
- [app.jsx:1-35](file://app/routes/app.jsx#L1-L35)
- [app._index.jsx:1-332](file://app/routes/app._index.jsx#L1-L332)
- [app.additional.jsx:1-38](file://app/routes/app.additional.jsx#L1-L38)
- [_index/route.jsx:1-55](file://app/routes/_index/route.jsx#L1-L55)
- [shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [shopify.app.toml:1-53](file://shopify.app.toml#L1-L53)
- [wishlist-embed/shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)
- [wishlist-embed/blocks/app-embed.liquid:1-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L1-L174)
- [wishlist-embed/assets/wishlist.css:1-462](file://extensions/wishlist-embed/assets/wishlist.css#L1-L462)
- [wishlist-embed/assets/wishlist.js:1-265](file://extensions/wishlist-embed/assets/wishlist.js#L1-L265)
- [wishlist-embed/snippets/stars.liquid:1-11](file://extensions/wishlist-embed/snippets/stars.liquid#L1-L11)

**Section sources**
- [root.jsx:1-25](file://app/root.jsx#L1-L25)
- [app.jsx:1-35](file://app/routes/app.jsx#L1-L35)
- [app._index.jsx:1-332](file://app/routes/app._index.jsx#L1-L332)
- [app.additional.jsx:1-38](file://app/routes/app.additional.jsx#L1-L38)
- [_index/route.jsx:1-55](file://app/routes/_index/route.jsx#L1-L55)
- [shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [shopify.app.toml:1-53](file://shopify.app.toml#L1-L53)
- [package.json:1-72](file://package.json#L1-L72)
- [wishlist-embed/shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)
- [wishlist-embed/blocks/app-embed.liquid:1-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L1-L174)
- [wishlist-embed/assets/wishlist.css:1-462](file://extensions/wishlist-embed/assets/wishlist.css#L1-L462)
- [wishlist-embed/assets/wishlist.js:1-265](file://extensions/wishlist-embed/assets/wishlist.js#L1-L265)
- [wishlist-embed/snippets/stars.liquid:1-11](file://extensions/wishlist-embed/snippets/stars.liquid#L1-L11)

## Core Components
- App shell and provider
  - The app wraps the UI in an App Bridge provider and renders a Polaris navigation element for embedded navigation.
  - See [app.jsx:16-24](file://app/routes/app.jsx#L16-L24).
- Polaris web components in pages
  - Pages use s-page, s-section, s-button, s-stack, s-box, s-link, s-paragraph, s-heading, s-text, s-unordered-list, s-list-item, and others to render Shopify admin-consistent UI.
  - See [app._index.jsx:144-326](file://app/routes/app._index.jsx#L144-L326) and [app.additional.jsx:3-35](file://app/routes/app.additional.jsx#L3-L35).
- Notifications and toasts
  - Toast notifications are shown via App Bridge after successful actions.
  - See [app._index.jsx:136-140](file://app/routes/app._index.jsx#L136-L140).
- Loading states
  - Buttons reflect loading state during fetcher submissions.
  - See [app._index.jsx:196-202](file://app/routes/app._index.jsx#L196-L202).
- Embedded navigation
  - Navigation links are rendered using native elements that integrate with App Bridge.
  - See [app.jsx:18-21](file://app/routes/app.jsx#L18-L21).
- Theme-level embed extension
  - A theme extension injects a floating drawer and product card buttons with configurable colors and layouts.
  - See [wishlist-embed/blocks/app-embed.liquid:1-21](file://extensions/wishlist-embed/blocks/app-embed.liquid#L1-L21), [wishlist-embed/assets/wishlist.css:100-118](file://extensions/wishlist-embed/assets/wishlist.css#L100-L118), and [wishlist-embed/assets/wishlist.js:13-31](file://extensions/wishlist-embed/assets/wishlist.js#L13-L31).

**Section sources**
- [app.jsx:16-24](file://app/routes/app.jsx#L16-L24)
- [app._index.jsx:136-140](file://app/routes/app._index.jsx#L136-L140)
- [app._index.jsx:196-202](file://app/routes/app._index.jsx#L196-L202)
- [app._index.jsx:144-326](file://app/routes/app._index.jsx#L144-L326)
- [app.additional.jsx:3-35](file://app/routes/app.additional.jsx#L3-L35)
- [app.jsx:18-21](file://app/routes/app.jsx#L18-L21)
- [wishlist-embed/blocks/app-embed.liquid:1-21](file://extensions/wishlist-embed/blocks/app-embed.liquid#L1-L21)
- [wishlist-embed/assets/wishlist.css:100-118](file://extensions/wishlist-embed/assets/wishlist.css#L100-L118)
- [wishlist-embed/assets/wishlist.js:13-31](file://extensions/wishlist-embed/assets/wishlist.js#L13-L31)

## Architecture Overview
The app uses App Bridge to embed into the Shopify admin and Polaris web components to match the admin UI. The server authenticates requests and exposes the API key to the client. The theme extension injects a drawer UI into the storefront with customizable colors.

```mermaid
sequenceDiagram
participant Admin as "Shopify Admin"
participant AppShell as "App Shell (app.jsx)"
participant Page as "Page (app._index.jsx)"
participant Bridge as "App Bridge"
participant Storefront as "Storefront Extension"
Admin->>AppShell : Load embedded app
AppShell->>Bridge : Initialize AppProvider(embedded)
Admin->>Page : Render page with Polaris web components
Page->>Bridge : toast.show(...) on success
Storefront->>Storefront : Inject extension UI (drawer, buttons)
Storefront->>Storefront : Apply CSS variables from settings
```

**Diagram sources**
- [app.jsx:17-24](file://app/routes/app.jsx#L17-L24)
- [app._index.jsx:136-140](file://app/routes/app._index.jsx#L136-L140)
- [wishlist-embed/blocks/app-embed.liquid:1-21](file://extensions/wishlist-embed/blocks/app-embed.liquid#L1-L21)
- [wishlist-embed/assets/wishlist.css:100-118](file://extensions/wishlist-embed/assets/wishlist.css#L100-L118)

**Section sources**
- [app.jsx:17-24](file://app/routes/app.jsx#L17-L24)
- [app._index.jsx:136-140](file://app/routes/app._index.jsx#L136-L140)
- [wishlist-embed/blocks/app-embed.liquid:1-21](file://extensions/wishlist-embed/blocks/app-embed.liquid#L1-L21)
- [wishlist-embed/assets/wishlist.css:100-118](file://extensions/wishlist-embed/assets/wishlist.css#L100-L118)

## Detailed Component Analysis

### App Shell and Navigation
- The app initializes App Bridge with embedded mode and renders a Polaris navigation element for internal links.
- The Error Boundary ensures Shopify’s headers are preserved for thrown responses.

```mermaid
flowchart TD
Start(["Render App Shell"]) --> Init["Initialize App Bridge Provider<br/>embedded=true"]
Init --> Nav["Render s-app-nav with s-link items"]
Nav --> Outlet["Render Outlet for nested routes"]
Outlet --> End(["Ready"])
```

**Diagram sources**
- [app.jsx:17-24](file://app/routes/app.jsx#L17-L24)

**Section sources**
- [app.jsx:17-24](file://app/routes/app.jsx#L17-L24)

### Main App Page (Polaris Web Components)
- Uses s-page, s-section, s-button, s-stack, s-box, s-link, s-paragraph, s-heading, s-text, s-unordered-list, s-list-item.
- Demonstrates:
  - Modals/overlays via drawer classes and open state.
  - Notifications via toast.
  - Loading states via button attributes.
  - Navigation to admin edit intents.

```mermaid
sequenceDiagram
participant User as "User"
participant Page as "app._index.jsx"
participant Bridge as "App Bridge"
participant Admin as "Admin Product Editor"
User->>Page : Click "Generate a product"
Page->>Page : Set fetcher state to loading
Page->>Bridge : toast.show("Product created")
alt Has product ID
User->>Page : Click "Edit product"
Page->>Bridge : intents.invoke("edit : shopify/Product", { value })
Bridge-->>Admin : Open editor
end
```

**Diagram sources**
- [app._index.jsx:136-140](file://app/routes/app._index.jsx#L136-L140)
- [app._index.jsx:196-202](file://app/routes/app._index.jsx#L196-L202)
- [app._index.jsx:204-215](file://app/routes/app._index.jsx#L204-L215)

**Section sources**
- [app._index.jsx:144-326](file://app/routes/app._index.jsx#L144-L326)

### Additional Page
- Demonstrates how to add another page and link it in the app navigation.

```mermaid
flowchart TD
Nav["s-app-nav in app.jsx"] --> Link["s-link to /app/additional"]
Link --> Page["app.additional.jsx renders s-page/s-section"]
```

**Diagram sources**
- [app.jsx:18-21](file://app/routes/app.jsx#L18-L21)
- [app.additional.jsx:3-35](file://app/routes/app.additional.jsx#L3-L35)

**Section sources**
- [app.jsx:18-21](file://app/routes/app.jsx#L18-L21)
- [app.additional.jsx:3-35](file://app/routes/app.additional.jsx#L3-L35)

### Public Landing Page (Non-Embedded)
- Provides a simple landing page with a login form and responsive layout.

```mermaid
flowchart TD
Request["HTTP Request"] --> Check["Check URL params"]
Check --> |Has shop param| Redirect["Redirect to /app with params"]
Check --> |No shop param| Render["Render index page with Form"]
Render --> Responsive["Apply responsive styles"]
```

**Diagram sources**
- [_index/route.jsx:5-13](file://app/routes/_index/route.jsx#L5-L13)
- [_index/styles.module.css:65-73](file://app/routes/_index/styles.module.css#L65-L73)

**Section sources**
- [_index/route.jsx:15-54](file://app/routes/_index/route.jsx#L15-L54)
- [_index/styles.module.css:1-73](file://app/routes/_index/styles.module.css#L1-L73)

### Theme Extension Embed (Drawer UI and Theming)
- The extension injects a floating trigger and a drawer with configurable colors via CSS variables.
- Colors are injected from dataset attributes into :root variables and applied across components.

```mermaid
flowchart TD
Block["app-embed.liquid"] --> Dataset["Read dataset attributes"]
Dataset --> JS["wishlist.js injectColorSettings()"]
JS --> CSSVars["Define :root CSS variables"]
CSSVars --> Styles["wishlist.css uses --wl-* variables"]
Styles --> UI["Drawer, buttons, badges, cards"]
```

**Diagram sources**
- [wishlist-embed/blocks/app-embed.liquid:1-21](file://extensions/wishlist-embed/blocks/app-embed.liquid#L1-L21)
- [wishlist-embed/assets/wishlist.js:13-31](file://extensions/wishlist-embed/assets/wishlist.js#L13-L31)
- [wishlist-embed/assets/wishlist.css:100-118](file://extensions/wishlist-embed/assets/wishlist.css#L100-L118)

**Section sources**
- [wishlist-embed/blocks/app-embed.liquid:1-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L1-L174)
- [wishlist-embed/assets/wishlist.js:13-31](file://extensions/wishlist-embed/assets/wishlist.js#L13-L31)
- [wishlist-embed/assets/wishlist.css:100-118](file://extensions/wishlist-embed/assets/wishlist.css#L100-L118)

### Polaris Font and Base Setup
- The root sets up the Inter font and viewport meta for admin compatibility.

**Section sources**
- [root.jsx:8-13](file://app/root.jsx#L8-L13)

## Dependency Analysis
- App Bridge provider and components
  - The app uses @shopify/app-bridge-react and @shopify/shopify-app-react-router for authentication and embedding.
  - See [app.jsx:3-4](file://app/routes/app.jsx#L3-L4) and [package.json:32-33](file://package.json#L32-L33).
- Server SDK
  - The server uses @shopify/shopify-app-react-router/server and Prisma session storage.
  - See [shopify.server.js:10-25](file://app/shopify.server.js#L10-L25) and [package.json:34](file://package.json#L34).
- Polaris web components
  - Pages render native s-* elements for consistent admin UI.
  - See [app._index.jsx:144-326](file://app/routes/app._index.jsx#L144-L326).
- Extension manifest and assets
  - The extension manifest defines the extension type and uid.
  - See [wishlist-embed/shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4).

```mermaid
graph LR
Pkg["package.json deps"] --> AB["@shopify/app-bridge-react"]
Pkg --> SAR["@shopify/shopify-app-react-router"]
Pkg --> SSR["@shopify/shopify-app-react-router/server"]
Pkg --> SSS["@shopify/shopify-app-session-storage-prisma"]
App["app.jsx"] --> AB
App --> SAR
Page["app._index.jsx"] --> PageComps["Polaris s-* components"]
Ext["wishlist-embed"] --> CSS["wishlist.css"]
Ext --> JS["wishlist.js"]
Ext --> LIQ["app-embed.liquid"]
```

**Diagram sources**
- [package.json:32-34](file://package.json#L32-L34)
- [app.jsx:3-4](file://app/routes/app.jsx#L3-L4)
- [app._index.jsx:144-326](file://app/routes/app._index.jsx#L144-L326)
- [wishlist-embed/assets/wishlist.css:1-462](file://extensions/wishlist-embed/assets/wishlist.css#L1-L462)
- [wishlist-embed/assets/wishlist.js:1-265](file://extensions/wishlist-embed/assets/wishlist.js#L1-L265)
- [wishlist-embed/blocks/app-embed.liquid:1-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L1-L174)

**Section sources**
- [package.json:32-34](file://package.json#L32-L34)
- [app.jsx:3-4](file://app/routes/app.jsx#L3-L4)
- [app._index.jsx:144-326](file://app/routes/app._index.jsx#L144-L326)
- [wishlist-embed/assets/wishlist.css:1-462](file://extensions/wishlist-embed/assets/wishlist.css#L1-L462)
- [wishlist-embed/assets/wishlist.js:1-265](file://extensions/wishlist-embed/assets/wishlist.js#L1-L265)
- [wishlist-embed/blocks/app-embed.liquid:1-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L1-L174)

## Performance Considerations
- Prefer lightweight Polaris web components for rendering lists and forms to minimize DOM overhead.
- Defer heavy computations to the server or background threads; keep UI updates minimal during fetcher submissions.
- Use CSS variables for theming to avoid expensive reflows and to enable smooth transitions.
- Keep extension assets scoped to the injected container to reduce global style conflicts.

## Troubleshooting Guide
- App Bridge provider missing
  - Ensure the App Bridge provider is initialized with embedded mode and the API key is passed to the client.
  - See [app.jsx:17](file://app/routes/app.jsx#L17).
- Toast not appearing
  - Verify that the toast is triggered after successful fetcher data is received.
  - See [app._index.jsx:136-140](file://app/routes/app._index.jsx#L136-L140).
- Navigation links not working
  - Confirm that s-app-nav and s-link elements are present and that the Error Boundary is in place.
  - See [app.jsx:18-21](file://app/routes/app.jsx#L18-L21) and [app.jsx:28-30](file://app/routes/app.jsx#L28-L30).
- Extension colors not applying
  - Check that dataset attributes are set in the theme block and that CSS variables are defined in :root.
  - See [wishlist-embed/blocks/app-embed.liquid:1-21](file://extensions/wishlist-embed/blocks/app-embed.liquid#L1-L21) and [wishlist-embed/assets/wishlist.css:100-118](file://extensions/wishlist-embed/assets/wishlist.css#L100-L118).

**Section sources**
- [app.jsx:17](file://app/routes/app.jsx#L17)
- [app._index.jsx:136-140](file://app/routes/app._index.jsx#L136-L140)
- [app.jsx:18-21](file://app/routes/app.jsx#L18-L21)
- [app.jsx:28-30](file://app/routes/app.jsx#L28-L30)
- [wishlist-embed/blocks/app-embed.liquid:1-21](file://extensions/wishlist-embed/blocks/app-embed.liquid#L1-L21)
- [wishlist-embed/assets/wishlist.css:100-118](file://extensions/wishlist-embed/assets/wishlist.css#L100-L118)

## Conclusion
The project integrates Shopify’s Polaris design language through native Polaris web components and App Bridge to deliver a consistent embedded app experience. Notifications, loading states, and navigation are handled using App Bridge APIs and React Router. The theme extension adds a customizable drawer UI with CSS variables for branding. Following the patterns documented here ensures visual consistency, responsive behavior, and a seamless user experience across the Shopify admin and storefront.

## Appendices

### UI Patterns and Examples
- Modals and overlays
  - Use drawer classes and open state to manage overlay visibility.
  - See [wishlist-embed/assets/wishlist.css:148-180](file://extensions/wishlist-embed/assets/wishlist.css#L148-L180).
- Notifications
  - Trigger toasts after successful actions.
  - See [app._index.jsx:136-140](file://app/routes/app._index.jsx#L136-L140).
- Loading states
  - Reflect loading on buttons during fetcher submissions.
  - See [app._index.jsx:196-202](file://app/routes/app._index.jsx#L196-L202).
- Responsive design
  - Apply media queries for smaller screens.
  - See [_index/styles.module.css:65-73](file://app/routes/_index/styles.module.css#L65-L73).
- Form handling and validation
  - Use React Router Form actions and loaders; surface errors via the Error Boundary.
  - See [_index/route.jsx:1-13](file://app/routes/_index/route.jsx#L1-L13) and [app.jsx:28-30](file://app/routes/app.jsx#L28-L30).
- Theming and consistency
  - Use CSS variables for colors and apply them across components.
  - See [wishlist-embed/assets/wishlist.css:100-118](file://extensions/wishlist-embed/assets/wishlist.css#L100-L118).
- Integrating with Shopify’s native UI
  - Render s-* components for pages and use App Bridge intents for admin navigation.
  - See [app._index.jsx:144-326](file://app/routes/app._index.jsx#L144-L326) and [app._index.jsx:204-215](file://app/routes/app._index.jsx#L204-L215).