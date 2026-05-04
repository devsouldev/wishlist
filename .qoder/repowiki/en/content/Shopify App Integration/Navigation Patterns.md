# Navigation Patterns

<cite>
**Referenced Files in This Document**
- [routes.js](file://app/routes.js)
- [root.jsx](file://app/root.jsx)
- [shopify.server.js](file://app/shopify.server.js)
- [app.jsx](file://app/routes/app.jsx)
- [app._index.jsx](file://app/routes/app._index.jsx)
- [app.additional.jsx](file://app/routes/app.additional.jsx)
- [_index/route.jsx](file://app/routes/_index/route.jsx)
- [auth.login/route.jsx](file://app/routes/auth.login/route.jsx)
- [entry.server.jsx](file://app/entry.server.jsx)
- [package.json](file://package.json)
- [shopify.app.toml](file://shopify.app.toml)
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
10. [Appendices](#appendices)

## Introduction
This document explains navigation patterns for Shopify embedded apps built with React Router and Shopify’s React Router adapter. It focuses on:
- Maintaining proper navigation within the Shopify admin context
- Aligning app routes with Shopify admin navigation elements
- Programmatic navigation and route guards
- Preserving session state during navigation
- Handling navigation conflicts and ensuring a smooth UX
- Best practices for breadcrumbs and context awareness
- Managing navigation errors and fallback strategies
- Integrating with Shopify’s native navigation components and maintaining consistent UX patterns

## Project Structure
The app uses React Router v7 with file-based routing and the Shopify React Router adapter. The server integrates Shopify authentication and session storage, and the UI leverages Shopify Polaris web components and App Bridge for admin navigation and UX.

```mermaid
graph TB
subgraph "Routing Layer"
RoutesJS["app/routes.js"]
Root["app/root.jsx"]
EntryServer["app/entry.server.jsx"]
end
subgraph "Shopify Integration"
ShopifyServer["app/shopify.server.js"]
AppToml["shopify.app.toml"]
end
subgraph "App Routes"
AppRoot["app/routes/app.jsx"]
Home["app/routes/app._index.jsx"]
Additional["app/routes/app.additional.jsx"]
Landing["app/routes/_index/route.jsx"]
Login["app/routes/auth.login/route.jsx"]
end
RoutesJS --> Root
Root --> EntryServer
EntryServer --> ShopifyServer
ShopifyServer --> AppRoot
AppRoot --> Home
AppRoot --> Additional
Landing --> Login
AppToml --> ShopifyServer
```

**Diagram sources**
- [routes.js:1-4](file://app/routes.js#L1-L4)
- [root.jsx:1-25](file://app/root.jsx#L1-L25)
- [entry.server.jsx:10-52](file://app/entry.server.jsx#L10-L52)
- [shopify.server.js:10-35](file://app/shopify.server.js#L10-L35)
- [app.jsx:1-35](file://app/routes/app.jsx#L1-L35)
- [app._index.jsx:1-332](file://app/routes/app._index.jsx#L1-L332)
- [app.additional.jsx:1-38](file://app/routes/app.additional.jsx#L1-L38)
- [_index/route.jsx:1-55](file://app/routes/_index/route.jsx#L1-L55)
- [auth.login/route.jsx:1-48](file://app/routes/auth.login/route.jsx#L1-L48)
- [shopify.app.toml:1-53](file://shopify.app.toml#L1-L53)

**Section sources**
- [routes.js:1-4](file://app/routes.js#L1-L4)
- [root.jsx:1-25](file://app/root.jsx#L1-L25)
- [entry.server.jsx:10-52](file://app/entry.server.jsx#L10-L52)
- [shopify.server.js:10-35](file://app/shopify.server.js#L10-L35)
- [app.jsx:1-35](file://app/routes/app.jsx#L1-L35)
- [app._index.jsx:1-332](file://app/routes/app._index.jsx#L1-L332)
- [app.additional.jsx:1-38](file://app/routes/app.additional.jsx#L1-L38)
- [_index/route.jsx:1-55](file://app/routes/_index/route.jsx#L1-L55)
- [auth.login/route.jsx:1-48](file://app/routes/auth.login/route.jsx#L1-L48)
- [shopify.app.toml:1-53](file://shopify.app.toml#L1-L53)

## Core Components
- File-based routing: Routes are auto-generated from the filesystem using the adapter’s flat routes utility.
- Root layout: Provides HTML shell, meta tags, and the outlet for nested routes.
- Shopify server integration: Initializes the Shopify app adapter, session storage, and authentication helpers.
- App shell: Wraps the app with an embedded provider and defines the app navigation bar with links.
- Authentication flow: Separate login route that renders a form and handles login actions.
- Server rendering: Streams HTML with Shopify headers and handles bot detection.

**Section sources**
- [routes.js:1-4](file://app/routes.js#L1-L4)
- [root.jsx:1-25](file://app/root.jsx#L1-L25)
- [shopify.server.js:10-35](file://app/shopify.server.js#L10-L35)
- [app.jsx:13-25](file://app/routes/app.jsx#L13-L25)
- [auth.login/route.jsx:1-48](file://app/routes/auth.login/route.jsx#L1-L48)
- [entry.server.jsx:10-52](file://app/entry.server.jsx#L10-L52)

## Architecture Overview
The app runs as an embedded Shopify app. Navigation is handled within the Shopify admin via:
- App navigation bar defined in the app shell
- React Router for client-side routing
- Shopify’s App Bridge for admin UX integrations
- Shopify server adapter for authentication and headers

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Entry as "entry.server.jsx"
participant Shopify as "shopify.server.js"
participant Router as "React Router"
participant AppShell as "app/routes/app.jsx"
participant Page as "app/routes/app._index.jsx"
Browser->>Entry : "HTTP request"
Entry->>Shopify : "Add document response headers"
Entry->>Router : "Render ServerRouter(url)"
Router->>AppShell : "Match /app"
AppShell->>AppShell : "Authenticate admin"
AppShell->>Page : "Render child route"
Page-->>Browser : "HTML with embedded UX"
```

**Diagram sources**
- [entry.server.jsx:10-52](file://app/entry.server.jsx#L10-L52)
- [shopify.server.js:29-34](file://app/shopify.server.js#L29-L34)
- [app.jsx:6-11](file://app/routes/app.jsx#L6-L11)
- [app._index.jsx:7-11](file://app/routes/app._index.jsx#L7-L11)

## Detailed Component Analysis

### App Shell and Admin Navigation
The app shell sets up the embedded admin context and defines the app navigation bar with links to internal pages. It authenticates admin requests and passes the API key to the embedded provider.

```mermaid
flowchart TD
Start(["App shell loader"]) --> Authenticate["Authenticate admin request"]
Authenticate --> Check{"Authenticated?"}
Check --> |Yes| ProvideAPI["Provide API key to AppProvider(embedded)"]
Check --> |No| RedirectAuth["Redirect to auth or throw error"]
ProvideAPI --> RenderNav["Render s-app-nav with s-link items"]
RenderNav --> Outlet["Render child route via Outlet"]
```

**Diagram sources**
- [app.jsx:6-11](file://app/routes/app.jsx#L6-L11)
- [app.jsx:13-25](file://app/routes/app.jsx#L13-L25)

**Section sources**
- [app.jsx:1-35](file://app/routes/app.jsx#L1-L35)

### Programmatic Navigation and Route Guards
- Route guards: Admin authentication occurs in the app shell loader. If unauthenticated, the adapter’s error boundary ensures appropriate headers are returned.
- Programmatic navigation: The home page demonstrates invoking admin intents and editing a product via App Bridge. While direct React Router navigation hooks are not used here, App Bridge can navigate within the admin context.

```mermaid
sequenceDiagram
participant Home as "app/routes/app._index.jsx"
participant AppBridge as "@shopify/app-bridge-react"
participant Admin as "Admin UI"
Home->>AppBridge : "Invoke edit intent for product"
AppBridge->>Admin : "Open product editor"
Admin-->>Home : "Toast feedback (success)"
```

**Diagram sources**
- [app._index.jsx:129-215](file://app/routes/app._index.jsx#L129-L215)

**Section sources**
- [app._index.jsx:129-215](file://app/routes/app._index.jsx#L129-L215)
- [app.jsx:28-34](file://app/routes/app.jsx#L28-L34)

### Session State and Navigation
- Session storage: The adapter uses Prisma-backed session storage to persist sessions across requests.
- Headers: The server adds Shopify-specific response headers during SSR to ensure admin context is preserved.
- Redirects: The landing route conditionally redirects authenticated users to the app shell.

```mermaid
flowchart TD
Load(["_index/route.jsx loader"]) --> HasShop{"Has shop param?"}
HasShop --> |Yes| DoRedirect["Throw redirect to /app with params"]
HasShop --> |No| ReturnData["Return showForm flag"]
DoRedirect --> End(["Handled by React Router"])
ReturnData --> End
```

**Diagram sources**
- [_index/route.jsx:5-13](file://app/routes/_index/route.jsx#L5-L13)

**Section sources**
- [shopify.server.js:17-17](file://app/shopify.server.js#L17-L17)
- [entry.server.jsx:16-16](file://app/entry.server.jsx#L16-L16)
- [_index/route.jsx:5-13](file://app/routes/_index/route.jsx#L5-L13)

### Authentication Flow and Login
The login route renders a form and delegates authentication to the server. It surfaces errors and supports both loader and action contexts.

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Login as "auth.login/route.jsx"
participant Server as "shopify.server.js"
Browser->>Login : "GET /auth/login"
Login->>Server : "login(request)"
Server-->>Login : "Result with errors"
Login-->>Browser : "Render form with errors"
Browser->>Login : "POST /auth/login"
Login->>Server : "login(request)"
Server-->>Login : "Result"
Login-->>Browser : "Redirect or render with errors"
```

**Diagram sources**
- [auth.login/route.jsx:7-19](file://app/routes/auth.login/route.jsx#L7-L19)
- [shopify.server.js:32-32](file://app/shopify.server.js#L32-L32)

**Section sources**
- [auth.login/route.jsx:1-48](file://app/routes/auth.login/route.jsx#L1-L48)
- [shopify.server.js:32-32](file://app/shopify.server.js#L32-L32)

### Breadcrumb Navigation and Context Awareness
- Breadcrumbs: The additional page comments guide adding links to the app navigation menu, which acts as the primary breadcrumb navigation surface in the Shopify admin.
- Context awareness: The app shell sets the embedded context and provides the API key, ensuring UI components behave consistently within the admin.

```mermaid
flowchart TD
Nav["s-app-nav in app.jsx"] --> Link1["s-link to /app"]
Nav --> Link2["s-link to /app/additional"]
Link1 --> Home["app._index.jsx"]
Link2 --> Additional["app.additional.jsx"]
```

**Diagram sources**
- [app.jsx:18-21](file://app/routes/app.jsx#L18-L21)
- [app.additional.jsx:17-21](file://app/routes/app.additional.jsx#L17-L21)

**Section sources**
- [app.jsx:18-21](file://app/routes/app.jsx#L18-L21)
- [app.additional.jsx:17-21](file://app/routes/app.additional.jsx#L17-L21)

### Handling Navigation Conflicts and Fallback Strategies
- Conflict prevention: The app shell authenticates before rendering child routes, minimizing conflicts with admin navigation.
- Fallback strategies: The server-side error boundary ensures errors are surfaced with correct headers. The landing route redirects authenticated users to the app shell.

**Section sources**
- [app.jsx:28-34](file://app/routes/app.jsx#L28-L34)
- [_index/route.jsx:8-10](file://app/routes/_index/route.jsx#L8-L10)

### Integrating with Shopify’s Native Navigation Components
- App navigation: Use the app shell’s navigation bar to define top-level app pages.
- Polaris web components: Pages use s-* components for consistent UX.
- App Bridge: Use intents and navigation helpers for admin-integrated actions.

**Section sources**
- [app.jsx:17-24](file://app/routes/app.jsx#L17-L24)
- [app._index.jsx:144-215](file://app/routes/app._index.jsx#L144-L215)

## Dependency Analysis
The app depends on the Shopify React Router adapter and related packages for authentication, session storage, and UI components. The routing system relies on file-based routes and the server renderer.

```mermaid
graph LR
Pkg["package.json deps"] --> RR["react-router"]
Pkg --> SRR["@shopify/shopify-app-react-router"]
Pkg --> AB["@shopify/app-bridge-react"]
Pkg --> PRISMA["@shopify/shopify-app-session-storage-prisma"]
SRR --> ShopifyServer["app/shopify.server.js"]
ShopifyServer --> AppShell["app/routes/app.jsx"]
AppShell --> Home["app/routes/app._index.jsx"]
AppShell --> Additional["app/routes/app.additional.jsx"]
```

**Diagram sources**
- [package.json:26-40](file://package.json#L26-L40)
- [shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [app.jsx:1-4](file://app/routes/app.jsx#L1-L4)

**Section sources**
- [package.json:26-40](file://package.json#L26-L40)
- [shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)

## Performance Considerations
- Server-side rendering: The server renderer streams HTML and applies timeouts to avoid long render stalls.
- Bot detection: The renderer distinguishes bots and adjusts callbacks accordingly.
- Minimal re-renders: Keep navigation logic in loaders and avoid heavy computations in components.

**Section sources**
- [entry.server.jsx:17-18](file://app/entry.server.jsx#L17-L18)
- [entry.server.jsx:47-49](file://app/entry.server.jsx#L47-L49)

## Troubleshooting Guide
- Authentication failures: Ensure the app shell loader calls admin authentication and that the error boundary is present.
- Missing headers: Verify the server adds document response headers during SSR.
- Redirect loops: Confirm the landing route does not redirect indefinitely when parameters are missing.
- Session persistence: Validate session storage configuration and environment variables.

**Section sources**
- [app.jsx:28-34](file://app/routes/app.jsx#L28-L34)
- [entry.server.jsx:16-16](file://app/entry.server.jsx#L16-L16)
- [_index/route.jsx:8-10](file://app/routes/_index/route.jsx#L8-L10)
- [shopify.server.js:17-17](file://app/shopify.server.js#L17-L17)

## Conclusion
By combining the Shopify React Router adapter, file-based routing, and the embedded admin context, this app achieves consistent navigation within the Shopify admin. The app shell authenticates early, the server adds required headers, and UI components integrate with App Bridge and Polaris for a cohesive UX. Following the patterns documented here helps prevent navigation conflicts, preserve session state, and deliver a smooth user experience.

## Appendices
- Embedded app configuration: The app is configured as embedded and includes webhook subscriptions and access scopes.
- Extension metadata: The theme extension manifest is present but separate from the admin app navigation.

**Section sources**
- [shopify.app.toml:6-6](file://shopify.app.toml#L6-L6)
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- [shopify.app.toml:23-25](file://shopify.app.toml#L23-L25)
- [shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)