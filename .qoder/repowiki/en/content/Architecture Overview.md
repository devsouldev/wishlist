# Architecture Overview

<cite>
**Referenced Files in This Document**
- [README.md](file://README.md)
- [package.json](file://package.json)
- [Dockerfile](file://Dockerfile)
- [app/shopify.server.js](file://app/shopify.server.js)
- [app/db.server.js](file://app/db.server.js)
- [app/routes.js](file://app/routes.js)
- [app/root.jsx](file://app/root.jsx)
- [app/routes/_index/route.jsx](file://app/routes/_index/route.jsx)
- [app/routes/auth.login/route.jsx](file://app/routes/auth.login/route.jsx)
- [app/routes/app.jsx](file://app/routes/app.jsx)
- [app/routes/webhooks.app.scopes_update.jsx](file://app/routes/webhooks.app.scopes_update.jsx)
- [app/routes/webhooks.app.uninstalled.jsx](file://app/routes/webhooks.app.uninstalled.jsx)
- [shopify.app.toml](file://shopify.app.toml)
- [extensions/wishlist-embed/shopify.extension.toml](file://extensions/wishlist-embed/shopify.extension.toml)
- [extensions/wishlist-embed/blocks/app-embed.liquid](file://extensions/wishlist-embed/blocks/app-embed.liquid)
- [extensions/wishlist-embed/assets/wishlist.js](file://extensions/wishlist-embed/assets/wishlist.js)
- [prisma/schema.prisma](file://prisma/schema.prisma)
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
This document presents the architecture of the Alpha Wishlist application, a Shopify embedded app built with a React Router frontend, Node.js backend, Prisma database layer, and Shopify App Bridge integration. The system is organized as a modular monolith with clear separation between authentication, routing, database, and extension layers. It supports embedded deployment in the Shopify admin, manages session state within an iframe, and includes a theme extension that injects a wishlist experience into storefront pages.

## Project Structure
The repository follows a conventional Shopify app layout with:
- Frontend: React Router application under app/
- Backend: Node.js server with authentication and routing
- Database: Prisma ORM with a session table
- Extensions: Shopify theme extension under extensions/

```mermaid
graph TB
subgraph "Frontend (React Router)"
Root["app/root.jsx"]
Routes["_index route<br/>app/routes/_index/route.jsx"]
AuthRoute["auth.login route<br/>app/routes/auth.login/route.jsx"]
AppShell["app shell<br/>app/routes/app.jsx"]
end
subgraph "Backend (Node.js)"
ShopifyServer["Authentication & config<br/>app/shopify.server.js"]
RoutesFile["Route discovery<br/>app/routes.js"]
DBServer["Prisma client<br/>app/db.server.js"]
end
subgraph "Database"
PrismaSchema["Prisma schema<br/>prisma/schema.prisma"]
end
subgraph "Shopify Integration"
AppToml["App config<br/>shopify.app.toml"]
WebhooksScopes["Webhook: scopes_update<br/>app/routes/webhooks.app.scopes_update.jsx"]
WebhooksUninstalled["Webhook: uninstalled<br/>app/routes/webhooks.app.uninstalled.jsx"]
end
subgraph "Theme Extension"
ExtToml["Extension manifest<br/>extensions/wishlist-embed/shopify.extension.toml"]
LiquidBlock["Embed block<br/>extensions/wishlist-embed/blocks/app-embed.liquid"]
JSAsset["Wishlist JS<br/>extensions/wishlist-embed/assets/wishlist.js"]
end
Root --> Routes
Root --> AuthRoute
Root --> AppShell
RoutesFile --> Routes
RoutesFile --> AuthRoute
RoutesFile --> AppShell
AppShell --> ShopifyServer
ShopifyServer --> DBServer
DBServer --> PrismaSchema
AppToml --> ShopifyServer
WebhooksScopes --> DBServer
WebhooksUninstalled --> DBServer
ExtToml --> LiquidBlock
LiquidBlock --> JSAsset
```

**Diagram sources**
- [app/root.jsx:1-25](file://app/root.jsx#L1-L25)
- [app/routes/_index/route.jsx:1-55](file://app/routes/_index/route.jsx#L1-L55)
- [app/routes/auth.login/route.jsx:1-48](file://app/routes/auth.login/route.jsx#L1-L48)
- [app/routes/app.jsx:1-35](file://app/routes/app.jsx#L1-L35)
- [app/routes.js:1-4](file://app/routes.js#L1-L4)
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [prisma/schema.prisma:1-35](file://prisma/schema.prisma#L1-L35)
- [shopify.app.toml:1-53](file://shopify.app.toml#L1-L53)
- [app/routes/webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)
- [app/routes/webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)
- [extensions/wishlist-embed/shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)
- [extensions/wishlist-embed/blocks/app-embed.liquid:1-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L1-L174)
- [extensions/wishlist-embed/assets/wishlist.js:1-670](file://extensions/wishlist-embed/assets/wishlist.js#L1-L670)

**Section sources**
- [README.md:13-31](file://README.md#L13-L31)
- [app/routes.js:1-4](file://app/routes.js#L1-L4)
- [app/root.jsx:1-25](file://app/root.jsx#L1-L25)

## Core Components
- Authentication and Shopify integration: Centralized in app/shopify.server.js, providing authentication, session storage, and webhook registration.
- Routing: React Router routes under app/routes/, with automatic discovery via app/routes.js.
- Database: Prisma client initialization and session model in prisma/schema.prisma.
- Theme extension: Shopify theme extension that injects a wishlist UI into storefront pages via a Liquid block and JavaScript asset.
- Backend webhooks: Handlers for app-specific webhooks to manage session scopes and cleanup on uninstall.

**Section sources**
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [app/routes.js:1-4](file://app/routes.js#L1-L4)
- [prisma/schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- [app/routes/webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)
- [app/routes/webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)

## Architecture Overview
The system is designed as an embedded Shopify app:
- Embedded app bridge: The frontend uses AppProvider with embedded enabled to integrate with the Shopify admin.
- Authentication flow: The app authenticates via Shopify’s OAuth and stores sessions using Prisma-backed session storage.
- Theme extension: A Shopify theme extension injects a wishlist experience into storefront pages, maintaining state locally and communicating with Shopify APIs.

```mermaid
graph TB
Client["Shopify Admin / Storefront"]
AppBridge["AppProvider (embedded)<br/>app/routes/app.jsx"]
Auth["Authentication<br/>app/shopify.server.js"]
Router["React Router<br/>app/routes.js"]
Webhooks["Webhooks<br/>app/routes/webhooks.*.jsx"]
DB["Prisma Session Storage<br/>app/db.server.js + prisma/schema.prisma"]
ShopifyAPI["Shopify Admin API"]
ThemeExt["Theme Extension<br/>extensions/wishlist-embed/*"]
Client --> AppBridge
AppBridge --> Auth
Auth --> DB
Auth --> ShopifyAPI
Router --> AppBridge
Webhooks --> DB
ThemeExt --> ShopifyAPI
```

**Diagram sources**
- [app/routes/app.jsx:13-24](file://app/routes/app.jsx#L13-L24)
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [app/routes.js:1-4](file://app/routes.js#L1-L4)
- [app/routes/webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)
- [app/routes/webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [prisma/schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)
- [extensions/wishlist-embed/blocks/app-embed.liquid:1-21](file://extensions/wishlist-embed/blocks/app-embed.liquid#L1-L21)

## Detailed Component Analysis

### Authentication and Session Management
The authentication layer is configured in app/shopify.server.js using the Shopify App React Router adapter. It sets the API version, scopes, session storage, and optional custom shop domains. Sessions are persisted via PrismaSessionStorage backed by prisma/schema.prisma.

```mermaid
sequenceDiagram
participant Merchant as "Merchant Browser"
participant Admin as "Shopify Admin"
participant App as "React Router App"
participant Shopify as "Shopify OAuth"
participant DB as "Prisma Session Storage"
Merchant->>Admin : "Install app"
Admin->>Shopify : "Redirect to OAuth"
Shopify-->>App : "Callback with shop & code"
App->>Shopify : "Exchange code for tokens"
Shopify-->>App : "Access tokens"
App->>DB : "Persist session"
App-->>Merchant : "Authenticated app UI"
```

**Diagram sources**
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [prisma/schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)

**Section sources**
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [prisma/schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)

### Routing and Navigation
Routing is handled by React Router with automatic route discovery. The root layout sets up meta tags and CDN links. The main app route initializes AppProvider with embedded enabled and defines navigation links. Login and index routes provide entry points for authentication and landing.

```mermaid
flowchart TD
Start(["Request"]) --> DetectRoute["Match route via app/routes.js"]
DetectRoute --> IndexRoute["/_index -> render landing"]
DetectRoute --> AuthRoute["/auth.login -> render login form"]
DetectRoute --> AppShell["/app -> initialize AppProvider(embedded)"]
AppShell --> AuthCheck["Authenticate admin session"]
AuthCheck --> |Success| Outlet["Render nested routes"]
AuthCheck --> |Failure| Redirect["Redirect to login"]
```

**Diagram sources**
- [app/routes.js:1-4](file://app/routes.js#L1-L4)
- [app/root.jsx:1-25](file://app/root.jsx#L1-L25)
- [app/routes/_index/route.jsx:5-13](file://app/routes/_index/route.jsx#L5-L13)
- [app/routes/auth.login/route.jsx:7-19](file://app/routes/auth.login/route.jsx#L7-L19)
- [app/routes/app.jsx:6-11](file://app/routes/app.jsx#L6-L11)

**Section sources**
- [app/routes.js:1-4](file://app/routes.js#L1-L4)
- [app/root.jsx:1-25](file://app/root.jsx#L1-L25)
- [app/routes/_index/route.jsx:1-55](file://app/routes/_index/route.jsx#L1-L55)
- [app/routes/auth.login/route.jsx:1-48](file://app/routes/auth.login/route.jsx#L1-L48)
- [app/routes/app.jsx:1-35](file://app/routes/app.jsx#L1-L35)

### Database Layer and Session Storage
The database layer uses Prisma with a SQLite datasource by default. The Session model stores shop, state, online status, scopes, tokens, and user metadata. The Prisma client is initialized in app/db.server.js and used by the authentication layer for session persistence.

```mermaid
erDiagram
SESSION {
string id PK
string shop
string state
boolean isOnline
string scope
datetime expires
string accessToken
bigint userId
string firstName
string lastName
string email
boolean accountOwner
string locale
boolean collaborator
boolean emailVerified
string refreshToken
datetime refreshTokenExpires
}
```

**Diagram sources**
- [prisma/schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)

**Section sources**
- [prisma/schema.prisma:11-14](file://prisma/schema.prisma#L11-L14)
- [prisma/schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)

### Theme Extension and Embedded Experience
The theme extension injects a wishlist experience into storefront pages. The Liquid block (app-embed.liquid) renders a root container with data attributes for configuration and registers the JavaScript asset (wishlist.js). The JavaScript engine manages local state, scans product cards, attaches wishlist buttons, and opens a modal drawer with sorting and filtering.

```mermaid
sequenceDiagram
participant Theme as "Theme Page"
participant Liquid as "Liquid Block<br/>app-embed.liquid"
participant JS as "Wishlist JS<br/>wishlist.js"
participant Shopify as "Shopify Storefront API"
Theme->>Liquid : "Render embed block"
Liquid->>JS : "Load wishlist.js"
JS->>JS : "Inject color settings"
JS->>JS : "Scan DOM for product cards"
JS->>JS : "Attach wishlist buttons"
JS->>Shopify : "Fetch product data (.js)"
Shopify-->>JS : "Product JSON"
JS->>JS : "Normalize product data"
JS->>JS : "Open modal drawer on trigger"
JS->>Shopify : "Add to cart (/cart/add.js)"
Shopify-->>JS : "Cart response"
```

**Diagram sources**
- [extensions/wishlist-embed/blocks/app-embed.liquid:1-21](file://extensions/wishlist-embed/blocks/app-embed.liquid#L1-L21)
- [extensions/wishlist-embed/assets/wishlist.js:138-143](file://extensions/wishlist-embed/assets/wishlist.js#L138-L143)
- [extensions/wishlist-embed/assets/wishlist.js:629-645](file://extensions/wishlist-embed/assets/wishlist.js#L629-L645)

**Section sources**
- [extensions/wishlist-embed/shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)
- [extensions/wishlist-embed/blocks/app-embed.liquid:1-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L1-L174)
- [extensions/wishlist-embed/assets/wishlist.js:1-670](file://extensions/wishlist-embed/assets/wishlist.js#L1-L670)

### Webhooks and Lifecycle Management
The app registers app-specific webhooks in shopify.app.toml and handles lifecycle events via dedicated actions. On uninstall, sessions are cleaned up. On scopes updates, the session scope field is updated in the database.

```mermaid
flowchart TD
Install["App Installed"] --> Register["Register app-specific webhooks"]
Register --> ScopesUpdate["Receive scopes_update webhook"]
ScopesUpdate --> UpdateScope["Update session.scope in DB"]
Uninstall["App Uninstalled"] --> Cleanup["Delete sessions for shop"]
ScopesUpdate --> Done["Done"]
Cleanup --> Done
```

**Diagram sources**
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- [app/routes/webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)
- [app/routes/webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)

**Section sources**
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- [app/routes/webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)
- [app/routes/webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)

## Dependency Analysis
The application relies on several key dependencies:
- React Router and related packages for routing and SSR
- Shopify App React Router for authentication and admin API access
- Prisma for database client generation and ORM
- App Bridge React for embedded UI components
- Theme extension assets for storefront integration

```mermaid
graph LR
ReactRouter["react-router + @react-router/*"]
ShopifyApp["@shopify/shopify-app-react-router"]
Prisma["@prisma/client + prisma"]
AppBridge["@shopify/app-bridge-react"]
Polaris["@shopify/polaris-types"]
Types["TypeScript types"]
RootPkg["package.json scripts & engines"]
RootPkg --> ReactRouter
RootPkg --> ShopifyApp
RootPkg --> Prisma
RootPkg --> AppBridge
RootPkg --> Polaris
RootPkg --> Types
```

**Diagram sources**
- [package.json:26-40](file://package.json#L26-L40)
- [package.json:42-60](file://package.json#L42-L60)

**Section sources**
- [package.json:1-72](file://package.json#L1-L72)

## Performance Considerations
- Database scaling: SQLite is suitable for single-instance deployments. For horizontal scaling, consider migrating to a managed Postgres or MySQL database provider with connection pooling and read replicas.
- Caching: Introduce caching for frequently accessed product data and admin GraphQL responses to reduce latency.
- Asset optimization: Minimize and bundle extension assets; consider lazy-loading where appropriate.
- Webhook throughput: Ensure webhook handlers are idempotent and resilient to retries.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Database tables missing: Run the setup script to generate Prisma client and apply migrations.
- Embedded navigation pitfalls: Use React Router Link or Polaris components and the redirect returned by authenticate.admin to preserve session state.
- Webhook subscriptions: Prefer app-specific webhooks defined in shopify.app.toml; use the CLI to trigger and test webhooks safely.
- Time synchronization: Ensure system clock is accurate to avoid JWT “nbf” claim errors.

**Section sources**
- [README.md:133-151](file://README.md#L133-L151)
- [README.md:153-177](file://README.md#L153-L177)
- [README.md:196-198](file://README.md#L196-L198)

## Conclusion
The Alpha Wishlist application employs a modular monolith architecture that cleanly separates concerns across authentication, routing, database, and extension layers. Its embedded design leverages Shopify App Bridge and theme extensions to deliver a seamless experience within the Shopify admin and storefront. With Prisma for session storage and app-specific webhooks for lifecycle management, the system balances simplicity with extensibility while remaining mindful of scalability and operational concerns.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Technology Stack Decisions and Rationale
- React Router: Provides robust client-side routing and SSR capabilities tailored for Shopify apps.
- Shopify App React Router: Offers integrated authentication, session storage, and admin API access.
- Prisma: Streamlines database operations and schema evolution with strong TypeScript support.
- App Bridge React: Enables embedding within the Shopify admin with native UI components.
- Theme Extension: Delivers a performant, customizable wishlist experience directly on storefront pages.

**Section sources**
- [README.md:78-128](file://README.md#L78-L128)
- [package.json:26-40](file://package.json#L26-L40)

### Deployment Topology and Infrastructure
- Single-instance deployment: Suitable for development and small production loads using SQLite.
- Multi-instance deployment: Requires a scalable database provider and stateless application servers.
- Containerization: Dockerfile builds and runs the production server with Node.js 20 Alpine.
- Environment variables: Configure API keys, scopes, and URLs via environment variables and app configuration files.

**Section sources**
- [README.md:80-96](file://README.md#L80-L96)
- [Dockerfile:1-19](file://Dockerfile#L1-L19)
- [shopify.app.toml:23-28](file://shopify.app.toml#L23-L28)