# Project Overview

<cite>
**Referenced Files in This Document**
- [README.md](file://README.md)
- [package.json](file://package.json)
- [shopify.app.toml](file://shopify.app.toml)
- [shopify.web.toml](file://shopify.web.toml)
- [app/shopify.server.js](file://app/shopify.server.js)
- [app/db.server.js](file://app/db.server.js)
- [prisma/schema.prisma](file://prisma/schema.prisma)
- [app/root.jsx](file://app/root.jsx)
- [app/routes/app.jsx](file://app/routes/app.jsx)
- [app/routes/_index/route.jsx](file://app/routes/_index/route.jsx)
- [app/routes/auth.login/route.jsx](file://app/routes/auth.login/route.jsx)
- [app/routes/webhooks.app.uninstalled.jsx](file://app/routes/webhooks.app.uninstalled.jsx)
- [app/routes/app.additional.jsx](file://app/routes/app.additional.jsx)
- [extensions/wishlist-embed/shopify.extension.toml](file://extensions/wishlist-embed/shopify.extension.toml)
- [extensions/wishlist-embed/blocks/app-embed.liquid](file://extensions/wishlist-embed/blocks/app-embed.liquid)
- [extensions/wishlist-embed/assets/wishlist.js](file://extensions/wishlist-embed/assets/wishlist.js)
- [extensions/wishlist-embed/assets/wishlist.css](file://extensions/wishlist-embed/assets/wishlist.css)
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
Alpha Wishlist is a Shopify embedded application template designed to demonstrate a complete wishlist feature integrated with Shopify’s platform. It serves as both a functional application and a development template for Shopify app developers and merchants. The project showcases:
- Embedded app authentication and navigation using Shopify App React Router and App Bridge
- Theme extension integration that injects a wishlist experience into the storefront
- Persistent session storage using Prisma ORM
- Webhook handling for lifecycle events such as uninstallation
- Modern frontend tooling with React Router v7 and TypeScript

Target audience:
- Shopify app developers seeking a production-ready template for embedded apps
- Merchants who want a customizable wishlist experience on their storefront

Role:
- Functional application: Provides a working wishlist with product toggling, persistence, and UI controls
- Development template: Offers a scaffold for building additional features, integrating more webhooks, and extending the theme extension

## Project Structure
The repository is organized into three primary areas:
- Backend application: React Router-based server with Shopify App React Router integration
- Database layer: Prisma ORM with SQLite by default
- Theme extension: A Shopify theme extension that embeds the wishlist UI into the storefront

```mermaid
graph TB
subgraph "Backend Application"
A["app/shopify.server.js<br/>App configuration and auth"]
B["app/routes/*.jsx<br/>React Router routes"]
C["app/db.server.js<br/>Prisma client"]
D["prisma/schema.prisma<br/>Session model"]
end
subgraph "Theme Extension"
E["extensions/wishlist-embed/shopify.extension.toml<br/>Extension manifest"]
F["extensions/wishlist-embed/blocks/app-embed.liquid<br/>Embed block and settings"]
G["extensions/wishlist-embed/assets/wishlist.js<br/>Wishlist logic"]
H["extensions/wishlist-embed/assets/wishlist.css<br/>Styling and variables"]
end
subgraph "External Services"
I["Shopify Admin API"]
J["Shopify Storefront API"]
K["Shopify Webhooks"]
end
A --> I
A --> J
A --> K
B --> A
C --> D
F --> G
F --> H
G --> J
```

**Diagram sources**
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [app/routes/app.jsx:1-35](file://app/routes/app.jsx#L1-L35)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [prisma/schema.prisma:1-35](file://prisma/schema.prisma#L1-L35)
- [extensions/wishlist-embed/shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)
- [extensions/wishlist-embed/blocks/app-embed.liquid:1-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L1-L174)
- [extensions/wishlist-embed/assets/wishlist.js:1-200](file://extensions/wishlist-embed/assets/wishlist.js#L1-L200)
- [extensions/wishlist-embed/assets/wishlist.css:1-200](file://extensions/wishlist-embed/assets/wishlist.css#L1-L200)

**Section sources**
- [README.md:1-238](file://README.md#L1-L238)
- [package.json:1-72](file://package.json#L1-L72)
- [shopify.app.toml:1-53](file://shopify.app.toml#L1-L53)
- [shopify.web.toml:1-7](file://shopify.web.toml#L1-L7)

## Core Components
- Embedded app foundation
  - Authentication and session management via Shopify App React Router and Prisma-backed session storage
  - Navigation and UI integration using App Bridge components
- Theme extension
  - A theme extension that injects a wishlist UI into product pages and elsewhere via a Liquid block
  - JavaScript and CSS assets that implement wishlist logic and styling
- Database layer
  - Session persistence using Prisma with a SQLite datasource by default
- Webhooks
  - Uninstall and scope update webhooks to manage cleanup and permissions

**Section sources**
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [app/routes/app.jsx:1-35](file://app/routes/app.jsx#L1-L35)
- [app/routes/webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [prisma/schema.prisma:1-35](file://prisma/schema.prisma#L1-L35)
- [extensions/wishlist-embed/blocks/app-embed.liquid:1-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L1-L174)
- [extensions/wishlist-embed/assets/wishlist.js:1-200](file://extensions/wishlist-embed/assets/wishlist.js#L1-L200)
- [extensions/wishlist-embed/assets/wishlist.css:1-200](file://extensions/wishlist-embed/assets/wishlist.css#L1-L200)

## Architecture Overview
The system comprises three layers:
- Backend application: Handles authentication, routing, and data access
- Theme extension: Injects the wishlist UI into the storefront and manages user interactions
- Database layer: Stores sessions and related metadata

```mermaid
graph TB
subgraph "Embedded App"
R["React Router v7<br/>Routes and loaders"]
S["Shopify App React Router<br/>Authentication and App Bridge"]
P["Prisma ORM<br/>Session storage"]
end
subgraph "Storefront Integration"
T["Theme Extension<br/>Liquid block and assets"]
U["Wishlist JS/CSS<br/>UI and state"]
end
subgraph "Shopify APIs"
A["Admin API"]
F["Storefront API"]
W["Webhooks"]
end
R --> S
S --> A
S --> F
S --> W
S --> P
T --> U
U --> F
```

**Diagram sources**
- [app/routes/app.jsx:1-35](file://app/routes/app.jsx#L1-L35)
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [prisma/schema.prisma:1-35](file://prisma/schema.prisma#L1-L35)
- [extensions/wishlist-embed/blocks/app-embed.liquid:1-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L1-L174)
- [extensions/wishlist-embed/assets/wishlist.js:1-200](file://extensions/wishlist-embed/assets/wishlist.js#L1-L200)
- [extensions/wishlist-embed/assets/wishlist.css:1-200](file://extensions/wishlist-embed/assets/wishlist.css#L1-L200)

## Detailed Component Analysis

### Embedded App Authentication and Routing
- Authentication flow
  - The backend initializes Shopify App React Router with Prisma-backed session storage
  - Routes enforce authentication and expose the API key to the frontend
- Navigation
  - Uses App Bridge components for embedded navigation and Polaris-style UI elements
- Error handling
  - Centralized boundaries ensure proper headers and error responses

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant App as "React Router App"
participant Shopify as "Shopify App Server"
participant DB as "Prisma Session Store"
Browser->>App : "Navigate to /app"
App->>Shopify : "Authenticate admin session"
Shopify->>DB : "Load session by shop"
DB-->>Shopify : "Session record"
Shopify-->>App : "Authenticated admin context"
App-->>Browser : "Render embedded UI with App Bridge"
```

**Diagram sources**
- [app/routes/app.jsx:1-35](file://app/routes/app.jsx#L1-L35)
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)

**Section sources**
- [app/routes/app.jsx:1-35](file://app/routes/app.jsx#L1-L35)
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [app/root.jsx:1-25](file://app/root.jsx#L1-L25)

### Theme Extension: Wishlist Embed
- Embed block
  - Injects a container element with dataset attributes for configuration and theme integration
  - Defines settings for selectors, icons, and color customization
- Assets
  - JavaScript implements wishlist logic: adding/removing/toggling items, fetching product data, emitting events, and persisting state
  - CSS defines UI states, animations, and themeable variables mapped to dataset values

```mermaid
flowchart TD
Start(["User clicks wishlist button"]) --> Check["Check if product is in wishlist"]
Check --> |Yes| Remove["Remove product from state"]
Check --> |No| Fetch["Fetch product data from Storefront API"]
Fetch --> Normalize["Normalize product data"]
Normalize --> Add["Add product to state"]
Remove --> Persist["Persist state to storage"]
Add --> Persist
Persist --> Emit["Emit custom event"]
Emit --> UpdateUI["Update UI counters and states"]
UpdateUI --> End(["Done"])
```

**Diagram sources**
- [extensions/wishlist-embed/blocks/app-embed.liquid:1-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L1-L174)
- [extensions/wishlist-embed/assets/wishlist.js:1-200](file://extensions/wishlist-embed/assets/wishlist.js#L1-L200)
- [extensions/wishlist-embed/assets/wishlist.css:1-200](file://extensions/wishlist-embed/assets/wishlist.css#L1-L200)

**Section sources**
- [extensions/wishlist-embed/blocks/app-embed.liquid:1-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L1-L174)
- [extensions/wishlist-embed/assets/wishlist.js:1-200](file://extensions/wishlist-embed/assets/wishlist.js#L1-L200)
- [extensions/wishlist-embed/assets/wishlist.css:1-200](file://extensions/wishlist-embed/assets/wishlist.css#L1-L200)

### Database Layer: Sessions and Persistence
- Prisma configuration
  - SQLite datasource by default; model includes session fields for shop, tokens, and user metadata
- Session storage
  - Backed by Prisma via a dedicated session storage adapter for Shopify App React Router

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
- [prisma/schema.prisma:1-35](file://prisma/schema.prisma#L1-L35)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)

**Section sources**
- [prisma/schema.prisma:1-35](file://prisma/schema.prisma#L1-L35)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)

### Webhooks: Lifecycle Management
- Uninstall webhook
  - On uninstall, the app deletes stored sessions for the shop to clean up data
- Scope update webhook
  - Subscribed to track permission changes

```mermaid
sequenceDiagram
participant Shopify as "Shopify Platform"
participant App as "Webhook Handler"
participant DB as "Prisma Session Store"
Shopify->>App : "POST /webhooks/app/uninstalled"
App->>DB : "Delete sessions for shop"
DB-->>App : "Deletion confirmed"
App-->>Shopify : "200 OK"
```

**Diagram sources**
- [app/routes/webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)

**Section sources**
- [app/routes/webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)

### Additional Pages and Navigation
- Additional page
  - Demonstrates multi-page navigation within the embedded app using App Bridge components
- Login and index routes
  - Provide entry points for authentication and shop domain input

**Section sources**
- [app/routes/app.additional.jsx:1-38](file://app/routes/app.additional.jsx#L1-L38)
- [app/routes/_index/route.jsx:1-55](file://app/routes/_index/route.jsx#L1-L55)
- [app/routes/auth.login/route.jsx:1-48](file://app/routes/auth.login/route.jsx#L1-L48)

## Dependency Analysis
Technology stack and relationships:
- React Router v7: Routing, loaders, and server rendering
- Shopify App React Router: Authentication, session storage, and App Bridge integration
- Prisma ORM: Database client and schema-driven session storage
- Shopify App Bridge: Embedded navigation and UI components
- Theme extension assets: JavaScript and CSS for the wishlist UI

```mermaid
graph LR
RR["React Router v7"] --> SAR["Shopify App React Router"]
SAR --> AB["@shopify/app-bridge-react"]
SAR --> PRISMA["Prisma Client"]
PRISMA --> DB["SQLite (default)"]
EXT["Theme Extension"] --> JS["wishlist.js"]
EXT --> CSS["wishlist.css"]
JS --> SF["Storefront API"]
```

**Diagram sources**
- [package.json:26-41](file://package.json#L26-L41)
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [prisma/schema.prisma:1-35](file://prisma/schema.prisma#L1-L35)
- [extensions/wishlist-embed/assets/wishlist.js:1-200](file://extensions/wishlist-embed/assets/wishlist.js#L1-L200)
- [extensions/wishlist-embed/assets/wishlist.css:1-200](file://extensions/wishlist-embed/assets/wishlist.css#L1-L200)

**Section sources**
- [package.json:26-41](file://package.json#L26-L41)
- [README.md:78-130](file://README.md#L78-L130)

## Performance Considerations
- Prefer app-specific webhooks defined in the app configuration to minimize repeated registration attempts
- Use dataset attributes and CSS variables to customize the theme extension without heavy DOM manipulation
- Keep Storefront API calls minimal; cache product data where appropriate
- Ensure database migrations are applied before scaling to multi-instance deployments

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Database tables missing
  - Run the setup script to generate Prisma client and apply migrations
- Embedded navigation redirects
  - Use React Router Link and submit helpers; avoid anchor tags and router redirects inside iframes
- Webhook subscriptions not updating
  - Define app-specific webhooks in the app configuration; redeploy to synchronize
- Admin-created webhooks failing HMAC validation
  - Use app-specific webhooks defined in the toml file
- JWT “nbf” claim timestamp errors
  - Ensure system clock is synchronized

**Section sources**
- [README.md:131-218](file://README.md#L131-L218)

## Conclusion
Alpha Wishlist demonstrates a robust, production-ready pattern for building Shopify embedded applications with a theme extension. It combines modern frontend tooling, secure authentication, and practical persistence to deliver a real-world wishlist feature. As both a functional application and a development template, it accelerates building and iterating on Shopify app experiences while adhering to Shopify’s embedded app best practices.

[No sources needed since this section summarizes without analyzing specific files]