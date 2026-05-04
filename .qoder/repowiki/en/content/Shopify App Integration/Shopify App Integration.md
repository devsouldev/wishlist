# Shopify App Integration

<cite>
**Referenced Files in This Document**
- [app/shopify.server.js](file://app/shopify.server.js)
- [app/root.jsx](file://app/root.jsx)
- [app/routes.js](file://app/routes.js)
- [app/routes/app.jsx](file://app/routes/app.jsx)
- [app/routes/app._index.jsx](file://app/routes/app._index.jsx)
- [app/routes/app.additional.jsx](file://app/routes/app.additional.jsx)
- [app/routes/auth.login/route.jsx](file://app/routes/auth.login/route.jsx)
- [app/routes/auth.$.jsx](file://app/routes/auth.$.jsx)
- [app/routes/webhooks.app.scopes_update.jsx](file://app/routes/webhooks.app.scopes_update.jsx)
- [app/db.server.js](file://app/db.server.js)
- [shopify.app.toml](file://shopify.app.toml)
- [shopify.web.toml](file://shopify.web.toml)
- [package.json](file://package.json)
- [extensions/wishlist-embed/blocks/app-embed.liquid](file://extensions/wishlist-embed/blocks/app-embed.liquid)
- [extensions/wishlist-embed/shopify.extension.toml](file://extensions/wishlist-embed/shopify.extension.toml)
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
This document explains how this Shopify App integrates with the Shopify Admin using App Bridge and React Router. It covers authentication flows, embedded app navigation, Admin GraphQL usage, Polaris web components integration, and best practices for maintaining the embedded context. It also outlines common API operations, error handling, and performance considerations.

## Project Structure
The app is a React Router v7 application configured for Shopify’s embedded app environment. Key areas:
- Authentication and session storage via Shopify App React Router adapter and Prisma-backed session storage
- Embedded app shell with AppProvider and App Bridge navigation elements
- Admin GraphQL mutations and actions demonstrating product creation, variant updates, and metaobject operations
- Polaris web components used directly in route components
- Webhook handlers for app lifecycle events
- A theme extension that embeds a separate app UI into the storefront

```mermaid
graph TB
subgraph "Shopify App (Embedded)"
SRV["Server<br/>React Router + Shopify App Adapter"]
AUTH["Auth Routes<br/>/auth.login, /auth/*"]
APP["App Shell<br/>/app"]
HOME["Home Page<br/>/app/_index"]
ADD["Additional Page<br/>/app/additional"]
WH["Webhooks<br/>/webhooks/*"]
end
subgraph "Shopify Admin"
NAV["App Nav Menu<br/>s-app-nav + s-link"]
BRDG["App Bridge<br/>useAppBridge()"]
end
SRV --> AUTH
SRV --> APP
APP --> HOME
APP --> ADD
SRV --> WH
NAV --> BRDG
HOME --> BRDG
ADD --> BRDG
```

**Diagram sources**
- [app/routes/app.jsx:16-24](file://app/routes/app.jsx#L16-L24)
- [app/routes/app._index.jsx:129-327](file://app/routes/app._index.jsx#L129-L327)
- [app/routes/app.additional.jsx:1-38](file://app/routes/app.additional.jsx#L1-L38)
- [app/routes/auth.login/route.jsx:21-47](file://app/routes/auth.login/route.jsx#L21-L47)
- [app/routes/auth.$.jsx:4-8](file://app/routes/auth.$.jsx#L4-L8)
- [app/routes/webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)

**Section sources**
- [app/routes.js:1-4](file://app/routes.js#L1-L4)
- [app/root.jsx:1-25](file://app/root.jsx#L1-L25)
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)

## Core Components
- Shopify App Adapter and Session Storage
  - Configured with API version, scopes, app URL, auth path prefix, and Prisma-backed session storage
  - Provides authenticate.admin, authenticate.webhook, registerWebhooks, and session helpers
- App Shell and Navigation
  - AppProvider wraps the app with embedded mode enabled
  - App navigation built with s-app-nav and s-link elements
- Authentication Routes
  - Login route renders a form to initiate OAuth login
  - Catch-all auth route validates sessions for embedded contexts
- Home and Additional Pages
  - Home page demonstrates Admin GraphQL mutations and Polaris components
  - Additional page shows multi-page navigation patterns
- Webhooks
  - Scopes update webhook updates stored session scopes
- Theme Extension Embed
  - Liquid block injects a dedicated DOM root for an embedded UI

**Section sources**
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [app/routes/app.jsx:6-11](file://app/routes/app.jsx#L6-L11)
- [app/routes/app.jsx:16-24](file://app/routes/app.jsx#L16-L24)
- [app/routes/auth.login/route.jsx:7-19](file://app/routes/auth.login/route.jsx#L7-L19)
- [app/routes/auth.$.jsx:4-8](file://app/routes/auth.$.jsx#L4-L8)
- [app/routes/app._index.jsx:7-127](file://app/routes/app._index.jsx#L7-L127)
- [app/routes/app.additional.jsx:1-38](file://app/routes/app.additional.jsx#L1-L38)
- [app/routes/webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)
- [extensions/wishlist-embed/blocks/app-embed.liquid:3-21](file://extensions/wishlist-embed/blocks/app-embed.liquid#L3-L21)

## Architecture Overview
The app runs as an embedded Shopify App. React Router manages client-side routing and navigation. Shopify App React Router adapter handles server-side authentication and ensures proper response headers for App Bridge. The AppProvider enables embedded mode and App Bridge integrations. Admin GraphQL requests are executed server-side via the authenticated admin client.

```mermaid
sequenceDiagram
participant Admin as "Shopify Admin"
participant Router as "React Router Server"
participant Shopify as "Shopify App Adapter"
participant Session as "Prisma Session Storage"
participant AdminAPI as "Admin GraphQL API"
Admin->>Router : "GET /app"
Router->>Shopify : "authenticate.admin(request)"
Shopify->>Session : "load session"
Session-->>Shopify : "session"
Shopify-->>Router : "authenticated"
Router-->>Admin : "AppProvider(embedded) + App Nav"
Admin->>Router : "POST /app/_index"
Router->>Shopify : "authenticate.admin(request)"
Shopify->>AdminAPI : "admin.graphql(...)"
AdminAPI-->>Shopify : "response"
Shopify-->>Router : "data"
Router-->>Admin : "rendered page with results"
```

**Diagram sources**
- [app/routes/app.jsx:6-11](file://app/routes/app.jsx#L6-L11)
- [app/routes/app.jsx:16-24](file://app/routes/app.jsx#L16-L24)
- [app/routes/app._index.jsx:7-127](file://app/routes/app._index.jsx#L7-L127)
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)

## Detailed Component Analysis

### Authentication and Session Management
- Server initialization sets up the Shopify App adapter with:
  - API version and scopes
  - Auth path prefix and session storage backed by Prisma
  - Optional custom shop domains
- Login route:
  - Uses the login helper to redirect merchants to install/authorize
  - Renders a form with Polaris web components for shop domain input
- Catch-all auth route:
  - Validates admin sessions for embedded contexts
- Webhook handler:
  - Updates stored session scopes after a scopes update webhook

```mermaid
flowchart TD
Start(["Request to /auth.login"]) --> Load["Call login(request)"]
Load --> Redirect{"OAuth redirect?"}
Redirect --> |Yes| ToShopify["Redirect to Shopify OAuth"]
Redirect --> |No| RenderForm["Render login form"]
RenderForm --> PostSubmit["POST submit shop domain"]
PostSubmit --> Reinvoke["login(request) again"]
Reinvoke --> Validate{"Session valid?"}
Validate --> |Yes| Success["Proceed to /app"]
Validate --> |No| Retry["Show error and retry"]
```

**Diagram sources**
- [app/routes/auth.login/route.jsx:7-19](file://app/routes/auth.login/route.jsx#L7-L19)
- [app/routes/auth.$.jsx:4-8](file://app/routes/auth.$.jsx#L4-L8)

**Section sources**
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [app/routes/auth.login/route.jsx:7-19](file://app/routes/auth.login/route.jsx#L7-L19)
- [app/routes/auth.$.jsx:4-8](file://app/routes/auth.$.jsx#L4-L8)
- [app/routes/webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)

### Embedded App Experience and Navigation
- App shell:
  - AppProvider embedded mode enabled
  - App navigation menu built with s-app-nav and s-link
- Error boundary:
  - Ensures App Bridge headers are preserved for thrown responses
- Navigation maintains session state:
  - All navigations occur within the embedded app context
  - No external redirects break the session

```mermaid
sequenceDiagram
participant Admin as "Shopify Admin"
participant AppShell as "App Shell (/app)"
participant Router as "React Router"
participant AppBridge as "App Bridge"
Admin->>AppShell : "Click s-link to /app/additional"
AppShell->>Router : "navigate()"
Router-->>Admin : "Render /app/additional"
AppShell->>AppBridge : "useAppBridge() available"
Admin->>AppShell : "Toast / Intents actions"
AppShell->>AppBridge : "toast.show(), intents.invoke()"
```

**Diagram sources**
- [app/routes/app.jsx:16-24](file://app/routes/app.jsx#L16-L24)
- [app/routes/app.additional.jsx:1-38](file://app/routes/app.additional.jsx#L1-L38)
- [app/routes/app._index.jsx:129-141](file://app/routes/app._index.jsx#L129-L141)

**Section sources**
- [app/routes/app.jsx:6-11](file://app/routes/app.jsx#L6-L11)
- [app/routes/app.jsx:16-24](file://app/routes/app.jsx#L16-L24)
- [app/routes/app.jsx:28-34](file://app/routes/app.jsx#L28-L34)

### Admin GraphQL API Usage and Data Fetching Patterns
- Home page action:
  - Executes productCreate mutation
  - Bulk updates variants
  - Upserts a metaobject
  - Returns structured results for rendering
- Client-side integration:
  - useFetcher triggers server action
  - useAppBridge toast and intents invoked on success
- Polaris components:
  - Used for forms, sections, headings, and lists

```mermaid
sequenceDiagram
participant UI as "Index Page"
participant Action as "Server Action"
participant Shopify as "Admin GraphQL"
participant Render as "UI"
UI->>Action : "fetcher.submit({}, { method : 'POST' })"
Action->>Shopify : "admin.graphql(productCreate)"
Shopify-->>Action : "productCreate result"
Action->>Shopify : "admin.graphql(productVariantsBulkUpdate)"
Shopify-->>Action : "variant update result"
Action->>Shopify : "admin.graphql(metaobjectUpsert)"
Shopify-->>Action : "metaobject result"
Action-->>UI : "return { product, variant, metaobject }"
UI->>Render : "display results and edit intent"
```

**Diagram sources**
- [app/routes/app._index.jsx:13-127](file://app/routes/app._index.jsx#L13-L127)
- [app/routes/app._index.jsx:129-327](file://app/routes/app._index.jsx#L129-L327)

**Section sources**
- [app/routes/app._index.jsx:7-127](file://app/routes/app._index.jsx#L7-L127)
- [app/routes/app._index.jsx:129-327](file://app/routes/app._index.jsx#L129-L327)

### Relationship Between App Routes and Shopify Admin Navigation
- App routes under /app define pages within the embedded app
- App navigation links are declared in the App shell
- Additional pages are added by creating new route files and linking them in the App shell

```mermaid
graph LR
A["/app"] --> B["/app/_index"]
A --> C["/app/additional"]
A -. add new route .-> D["/app/new-page"]
A --> E["App Nav Links"]
```

**Diagram sources**
- [app/routes/app.jsx:18-21](file://app/routes/app.jsx#L18-L21)
- [app/routes/app.additional.jsx:1-38](file://app/routes/app.additional.jsx#L1-L38)

**Section sources**
- [app/routes/app.jsx:18-21](file://app/routes/app.jsx#L18-L21)
- [app/routes/app.additional.jsx:1-38](file://app/routes/app.additional.jsx#L1-L38)

### Best Practices for Maintaining the Embedded App Context
- Keep all navigation within s-link and React Router to preserve session and headers
- Wrap the app with AppProvider embedded to enable App Bridge features
- Use the error boundary export to ensure App Bridge headers are included for thrown responses
- Avoid external redirects or anchor tags that leave the embedded context

**Section sources**
- [app/routes/app.jsx:16-24](file://app/routes/app.jsx#L16-L24)
- [app/routes/app.jsx:28-34](file://app/routes/app.jsx#L28-L34)

### Integrating with Shopify’s Polaris Design System
- Polaris web components are used directly in route components:
  - s-page, s-section, s-button, s-text-field, s-link, s-heading, s-paragraph, s-stack, s-box, s-unordered-list, s-list-item
- Fonts are preconnected in the root layout for performance

**Section sources**
- [app/root.jsx:9-16](file://app/root.jsx#L9-L16)
- [app/routes/auth.login/route.jsx:28-46](file://app/routes/auth.login/route.jsx#L28-L46)
- [app/routes/app._index.jsx:144-327](file://app/routes/app._index.jsx#L144-L327)

### Common Shopify API Operations and Error Handling Strategies
- Admin GraphQL mutations demonstrated:
  - productCreate
  - productVariantsBulkUpdate
  - metaobjectUpsert
- Error handling:
  - Use the adapter’s boundary for thrown responses to preserve headers
  - Validate session in loaders/actions before calling admin APIs
  - Surface user-friendly messages from login route errors

**Section sources**
- [app/routes/app._index.jsx:18-119](file://app/routes/app._index.jsx#L18-L119)
- [app/routes/app.jsx:28-34](file://app/routes/app.jsx#L28-L34)
- [app/routes/auth.login/route.jsx:21-47](file://app/routes/auth.login/route.jsx#L21-L47)

### Theme Extension Embed (Storefront Integration)
- A theme extension injects a dedicated DOM root and passes shop context
- Useful for embedding a separate UI alongside the admin app

**Section sources**
- [extensions/wishlist-embed/blocks/app-embed.liquid:3-21](file://extensions/wishlist-embed/blocks/app-embed.liquid#L3-L21)
- [extensions/wishlist-embed/shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)

## Dependency Analysis
- Core runtime dependencies include React Router, Shopify App React Router adapter, App Bridge React, and Prisma session storage
- Build and dev scripts orchestrate Prisma migrations and React Router dev server
- App configuration defines scopes, webhooks, and metafields/metaobjects

```mermaid
graph TB
PKG["package.json"]
RR["React Router"]
SAR["Shopify App React Router"]
AB["App Bridge React"]
PRISMA["@shopify/shopify-app-session-storage-prisma"]
POL["Polaris Web Components"]
PKG --> RR
PKG --> SAR
PKG --> AB
PKG --> PRISMA
PKG --> POL
```

**Diagram sources**
- [package.json:26-41](file://package.json#L26-L41)

**Section sources**
- [package.json:4-21](file://package.json#L4-L21)
- [package.json:26-41](file://package.json#L26-L41)

## Performance Considerations
- Preconnect fonts in the root layout to reduce render latency
- Minimize Admin GraphQL round trips by batching operations where possible
- Cache non-sensitive data client-side using React Router’s loader/action patterns
- Use App Bridge intents to open Admin pages without leaving the embedded context

**Section sources**
- [app/root.jsx:9-16](file://app/root.jsx#L9-L16)
- [app/routes/app._index.jsx:129-141](file://app/routes/app._index.jsx#L129-L141)

## Troubleshooting Guide
- Authentication failures:
  - Verify scopes and app URL in configuration
  - Ensure session storage is initialized and reachable
- Webhook updates:
  - Confirm webhook subscriptions and endpoint reachability
- Navigation issues:
  - Use s-link for internal navigation to maintain embedded context
- Error boundaries:
  - Ensure the exported ErrorBoundary and headers are present in routes that throw responses

**Section sources**
- [shopify.app.toml:23-28](file://shopify.app.toml#L23-L28)
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [app/routes/webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)
- [app/routes/app.jsx:28-34](file://app/routes/app.jsx#L28-L34)

## Conclusion
This embedded Shopify App leverages React Router and the Shopify App React Router adapter to deliver a seamless Admin experience. App Bridge and Polaris components provide a native feel, while Admin GraphQL enables powerful data operations. Following the outlined patterns ensures robust authentication, predictable navigation, and maintainable code.

## Appendices
- Configuration highlights:
  - App configuration defines scopes, webhooks, and metaobject definitions
  - Web commands orchestrate Prisma and React Router during development

**Section sources**
- [shopify.app.toml:23-53](file://shopify.app.toml#L23-L53)
- [shopify.web.toml:1-7](file://shopify.web.toml#L1-L7)