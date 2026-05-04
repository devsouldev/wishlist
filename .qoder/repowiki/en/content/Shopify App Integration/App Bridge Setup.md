# App Bridge Setup

<cite>
**Referenced Files in This Document**
- [app/shopify.server.js](file://app/shopify.server.js)
- [app/routes/app.jsx](file://app/routes/app.jsx)
- [app/routes/auth.$.jsx](file://app/routes/auth.$.jsx)
- [app/routes/auth.login/route.jsx](file://app/routes/auth.login/route.jsx)
- [app/routes/_index/route.jsx](file://app/routes/_index/route.jsx)
- [app/routes/webhooks.app.scopes_update.jsx](file://app/routes/webhooks.app.scopes_update.jsx)
- [app/routes/webhooks.app.uninstalled.jsx](file://app/routes/webhooks.app.uninstalled.jsx)
- [app/db.server.js](file://app/db.server.js)
- [prisma/schema.prisma](file://prisma/schema.prisma)
- [prisma/migrations/20240530213853_create_session_table/migration.sql](file://prisma/migrations/20240530213853_create_session_table/migration.sql)
- [shopify.app.toml](file://shopify.app.toml)
- [package.json](file://package.json)
- [app/root.jsx](file://app/root.jsx)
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
This document explains how to set up and configure Shopify App Bridge for an embedded application built with the Shopify App React Router server library. It covers the shopifyApp() initialization process, authentication middleware, session storage integration with Prisma, environment configuration, routing via authPathPrefix, sessionStorage configuration, PrismaSessionStorage implementation, custom domain support, offline access token handling, and troubleshooting steps.

## Project Structure
The application follows a React Router-based server architecture with Shopify App Bridge integration. Key areas:
- Initialization and configuration live in the server module that exports the Shopify app instance and authentication helpers.
- Routes define the embedded app shell and authentication flows.
- Prisma manages session storage for shop sessions.
- Webhook routes handle lifecycle events such as scope updates and uninstallation.
- The CLI configuration defines app metadata, scopes, and redirect URLs.

```mermaid
graph TB
subgraph "Server"
Shopify["app/shopify.server.js"]
Root["app/root.jsx"]
end
subgraph "Routes"
AppShell["app/routes/app.jsx"]
AuthIndex["app/routes/auth.$.jsx"]
LoginRoute["app/routes/auth.login/route.jsx"]
IndexRoute["app/routes/_index/route.jsx"]
end
subgraph "Persistence"
PrismaSchema["prisma/schema.prisma"]
Migration["prisma/migrations/.../migration.sql"]
DbServer["app/db.server.js"]
end
subgraph "Config"
AppToml["shopify.app.toml"]
PackageJson["package.json"]
end
subgraph "Webhooks"
ScopesUpdate["app/routes/webhooks.app.scopes_update.jsx"]
Uninstall["app/routes/webhooks.app.uninstalled.jsx"]
end
Root --> AppShell
AppShell --> Shopify
AuthIndex --> Shopify
LoginRoute --> Shopify
IndexRoute --> LoginRoute
Shopify --> DbServer
DbServer --> PrismaSchema
PrismaSchema --> Migration
AppShell --> AppToml
ScopesUpdate --> Shopify
Uninstall --> Shopify
PackageJson --> Shopify
```

**Diagram sources**
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [app/routes/app.jsx:1-35](file://app/routes/app.jsx#L1-L35)
- [app/routes/auth.$.jsx:1-13](file://app/routes/auth.$.jsx#L1-L13)
- [app/routes/auth.login/route.jsx:1-48](file://app/routes/auth.login/route.jsx#L1-L48)
- [app/routes/_index/route.jsx:1-55](file://app/routes/_index/route.jsx#L1-L55)
- [app/routes/webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)
- [app/routes/webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [prisma/schema.prisma:1-35](file://prisma/schema.prisma#L1-L35)
- [prisma/migrations/20240530213853_create_session_table/migration.sql:1-20](file://prisma/migrations/20240530213853_create_session_table/migration.sql#L1-L20)
- [shopify.app.toml:1-53](file://shopify.app.toml#L1-L53)
- [package.json:1-72](file://package.json#L1-L72)

**Section sources**
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [app/routes/app.jsx:1-35](file://app/routes/app.jsx#L1-L35)
- [app/routes/auth.$.jsx:1-13](file://app/routes/auth.$.jsx#L1-L13)
- [app/routes/auth.login/route.jsx:1-48](file://app/routes/auth.login/route.jsx#L1-L48)
- [app/routes/_index/route.jsx:1-55](file://app/routes/_index/route.jsx#L1-L55)
- [app/routes/webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)
- [app/routes/webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [prisma/schema.prisma:1-35](file://prisma/schema.prisma#L1-L35)
- [prisma/migrations/20240530213853_create_session_table/migration.sql:1-20](file://prisma/migrations/20240530213853_create_session_table/migration.sql#L1-L20)
- [shopify.app.toml:1-53](file://shopify.app.toml#L1-L53)
- [package.json:1-72](file://package.json#L1-L72)

## Core Components
- Shopify App Instance: Created via shopifyApp() with API credentials, scopes, app URL, auth path prefix, session storage, distribution, and future flags.
- Authentication Middleware: Exposed as authenticate.admin(), authenticate.webhook(), and login().
- Session Storage: Prisma-backed via PrismaSessionStorage, storing shop sessions and tokens.
- Embedded App Shell: AppProvider configured for embedded mode with apiKey passed from the loader.
- Webhook Handlers: Scope update and uninstall handlers that persist session changes.

**Section sources**
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [app/routes/app.jsx:6-11](file://app/routes/app.jsx#L6-L11)
- [app/routes/auth.$.jsx:4-8](file://app/routes/auth.$.jsx#L4-L8)
- [app/routes/auth.login/route.jsx:4-19](file://app/routes/auth.login/route.jsx#L4-L19)
- [app/routes/webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)
- [app/routes/webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)

## Architecture Overview
The embedded app initializes App Bridge with AppProvider and authenticates admin requests. Authentication is enforced at the route level, and sessions are persisted in a Prisma-managed SQLite database. Webhooks update session scopes and clean up sessions upon uninstall.

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Root as "Root (root.jsx)"
participant AppShell as "App Route (app.jsx)"
participant Shopify as "Shopify App (shopify.server.js)"
participant DB as "Prisma DB (db.server.js)"
Browser->>Root : Load app
Root->>AppShell : Render embedded shell
AppShell->>Shopify : authenticate.admin(request)
Shopify->>DB : Validate/Load session
DB-->>Shopify : Session data
Shopify-->>AppShell : Authenticated context
AppShell-->>Browser : Render embedded UI with apiKey
```

**Diagram sources**
- [app/root.jsx:1-25](file://app/root.jsx#L1-L25)
- [app/routes/app.jsx:1-35](file://app/routes/app.jsx#L1-L35)
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)

## Detailed Component Analysis

### shopifyApp() Initialization and Configuration
- API Keys and Version: API key and secret are loaded from environment variables; API version is set to October 2025.
- Scopes: Comma-separated scopes are parsed from SCOPES.
- App URL: Optional SHOPIFY_APP_URL is used for App Bridge.
- Auth Path Prefix: authPathPrefix is set to "/auth", affecting all authentication routes.
- Session Storage: PrismaSessionStorage wraps the Prisma client for session persistence.
- Distribution: AppStore distribution is configured.
- Future Flags: expiringOfflineAccessTokens is enabled.
- Custom Shop Domains: Optional SHOP_CUSTOM_DOMAIN enables custom domain support.

```mermaid
flowchart TD
Start(["Initialize shopifyApp"]) --> LoadEnv["Load environment variables<br/>apiKey, apiSecretKey, SCOPES,<br/>SHOPIFY_APP_URL, SHOP_CUSTOM_DOMAIN"]
LoadEnv --> Configure["Configure API version, distribution,<br/>authPathPrefix, future flags"]
Configure --> SessionStore["Initialize PrismaSessionStorage(prisma)"]
SessionStore --> Export["Export authenticate, login, registerWebhooks,<br/>addDocumentResponseHeaders"]
Export --> End(["Ready"])
```

**Diagram sources**
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)

**Section sources**
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)

### Authentication Middleware and Routing
- Embedded App Route: The app route calls authenticate.admin() in its loader and renders AppProvider in embedded mode with apiKey.
- Auth Catch-all Route: A catch-all route under "/auth" also calls authenticate.admin() to finalize OAuth callbacks.
- Login Entry Point: The index route posts to "/auth/login" which triggers the login action and redirects to the auth flow.
- Login Route: The dedicated login route calls login(request) and surfaces validation errors.

```mermaid
sequenceDiagram
participant Client as "Client"
participant Index as "_index route.jsx"
participant Login as "auth.login/route.jsx"
participant AuthCatch as "auth.$.jsx"
participant Shopify as "shopify.server.js"
Client->>Index : GET /
Index->>Client : Render login form posting to /auth/login
Client->>Login : POST /auth/login
Login->>Shopify : login(request)
Shopify-->>Login : Redirect to Shopify auth
Client->>AuthCatch : GET /auth/*
AuthCatch->>Shopify : authenticate.admin(request)
Shopify-->>AuthCatch : Authenticated
AuthCatch-->>Client : Continue to app
```

**Diagram sources**
- [app/routes/_index/route.jsx:1-55](file://app/routes/_index/route.jsx#L1-L55)
- [app/routes/auth.login/route.jsx:1-48](file://app/routes/auth.login/route.jsx#L1-L48)
- [app/routes/auth.$.jsx:1-13](file://app/routes/auth.$.jsx#L1-L13)
- [app/routes/app.jsx:1-35](file://app/routes/app.jsx#L1-L35)
- [app/shopify.server.js:30-33](file://app/shopify.server.js#L30-L33)

**Section sources**
- [app/routes/app.jsx:6-11](file://app/routes/app.jsx#L6-L11)
- [app/routes/auth.$.jsx:4-8](file://app/routes/auth.$.jsx#L4-L8)
- [app/routes/auth.login/route.jsx:7-19](file://app/routes/auth.login/route.jsx#L7-L19)
- [app/routes/_index/route.jsx:5-13](file://app/routes/_index/route.jsx#L5-L13)

### Session Storage Integration with Prisma
- Prisma Client: Initialized once globally outside production and exported for reuse.
- Prisma Schema: Defines a Session model with fields for shop, state, online flag, scopes, expiry, access tokens, user info, and refresh tokens.
- Migration: Creates the Session table with appropriate columns and defaults.
- Session Storage Adapter: PrismaSessionStorage is bound to the Prisma client and passed to shopifyApp().

```mermaid
classDiagram
class PrismaClient {
+query()
}
class PrismaSessionStorage {
+storeSession(session)
+loadSession(id)
+deleteSession(id)
+storeNewSession(session)
}
class SessionModel {
+id
+shop
+state
+isOnline
+scope
+expires
+accessToken
+userId
+firstName
+lastName
+email
+accountOwner
+locale
+collaborator
+emailVerified
+refreshToken
+refreshTokenExpires
}
PrismaSessionStorage --> PrismaClient : "uses"
PrismaSessionStorage --> SessionModel : "persists"
```

**Diagram sources**
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [prisma/schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)
- [prisma/migrations/20240530213853_create_session_table/migration.sql:1-20](file://prisma/migrations/20240530213853_create_session_table/migration.sql#L1-L20)
- [app/shopify.server.js:7-8](file://app/shopify.server.js#L7-L8)

**Section sources**
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [prisma/schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)
- [prisma/migrations/20240530213853_create_session_table/migration.sql:1-20](file://prisma/migrations/20240530213853_create_session_table/migration.sql#L1-L20)
- [app/shopify.server.js:7-8](file://app/shopify.server.js#L7-L8)

### Webhook Handling and Session Updates
- Scope Update Webhook: On receiving a scopes update webhook, the handler updates the session’s scope field in the database.
- Uninstall Webhook: On uninstall, deletes all sessions for the affected shop.

```mermaid
sequenceDiagram
participant Shopify as "Shopify Platform"
participant Webhooks as "Webhook Routes"
participant ShopifyAuth as "authenticate.webhook()"
participant DB as "db.server.js"
Shopify->>Webhooks : POST /webhooks/app/scopes_update
Webhooks->>ShopifyAuth : authenticate.webhook(request)
ShopifyAuth-->>Webhooks : { session, payload }
Webhooks->>DB : session.update(scope=current.toString())
DB-->>Webhooks : OK
Shopify->>Webhooks : POST /webhooks/app/uninstalled
Webhooks->>ShopifyAuth : authenticate.webhook(request)
ShopifyAuth-->>Webhooks : { session, shop }
Webhooks->>DB : session.deleteMany({ shop })
DB-->>Webhooks : OK
```

**Diagram sources**
- [app/routes/webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)
- [app/routes/webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)

**Section sources**
- [app/routes/webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)
- [app/routes/webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)

### Environment Variables and Configuration
- API Keys and Secrets: apiKey and apiSecretKey are loaded from environment variables.
- Scopes: SCOPES is split into an array for shopifyApp().
- App URL: SHOPIFY_APP_URL is optional and used by App Bridge.
- Auth Path Prefix: authPathPrefix is set to "/auth".
- Custom Domain: SHOP_CUSTOM_DOMAIN enables custom shop domains.
- CLI Configuration: shopify.app.toml defines application_url, embedded flag, scopes, and redirect_urls.

Recommended environment variables:
- SHOPIFY_API_KEY
- SHOPIFY_API_SECRET
- SCOPES
- SHOPIFY_APP_URL
- SHOP_CUSTOM_DOMAIN

**Section sources**
- [app/shopify.server.js:11-16](file://app/shopify.server.js#L11-L16)
- [app/shopify.server.js:22-24](file://app/shopify.server.js#L22-L24)
- [shopify.app.toml:5, 25, 28:5-28](file://shopify.app.toml#L5-L28)

### App Bridge Embedded Setup
- AppProvider: The embedded app shell uses AppProvider with embedded=true and passes apiKey from the loader.
- Loader: The loader invokes authenticate.admin(request) to ensure the session exists and fetches apiKey for App Bridge.

**Section sources**
- [app/routes/app.jsx:13-25](file://app/routes/app.jsx#L13-L25)
- [app/routes/app.jsx:6-11](file://app/routes/app.jsx#L6-L11)

### Offline Access Token Handling
- Future Flag: expiringOfflineAccessTokens is enabled in shopifyApp(), enabling the use of expiring offline access tokens.

**Section sources**
- [app/shopify.server.js:19-21](file://app/shopify.server.js#L19-L21)

## Dependency Analysis
- Dependencies include the Shopify App React Router server library, Prisma client, and the Prisma session storage adapter.
- The app relies on React Router for routing and App Bridge for embedded UI.

```mermaid
graph LR
ShopifyServer["@shopify/shopify-app-react-router/server"] --> ShopifyApp["shopifyApp()"]
PrismaAdapter["@shopify/shopify-app-session-storage-prisma"] --> ShopifyApp
PrismaClient["@prisma/client"] --> PrismaAdapter
ReactRouter["react-router"] --> AppShell["app.jsx"]
AppBridge["@shopify/app-bridge-react"] --> AppShell
```

**Diagram sources**
- [package.json:32-34](file://package.json#L32-L34)
- [app/shopify.server.js:1-8](file://app/shopify.server.js#L1-L8)
- [app/routes/app.jsx:1-4](file://app/routes/app.jsx#L1-L4)

**Section sources**
- [package.json:26-40](file://package.json#L26-L40)
- [app/shopify.server.js:1-8](file://app/shopify.server.js#L1-L8)
- [app/routes/app.jsx:1-4](file://app/routes/app.jsx#L1-L4)

## Performance Considerations
- Minimize unnecessary re-renders by keeping authentication checks in loaders and avoiding heavy computations in render paths.
- Use Prisma client pooling and connection reuse in production environments.
- Keep SCOPES minimal to reduce token lifetimes and improve performance.
- Prefer expiring offline access tokens for improved security and resource management.

## Troubleshooting Guide
Common issues and resolutions:
- Missing API credentials: Ensure SHOPIFY_API_KEY and SHOPIFY_API_SECRET are set. Verify they match the Shopify App Console.
- Invalid or missing scopes: Confirm SCOPES is a comma-separated string present in environment variables.
- Incorrect app URL: Set SHOPIFY_APP_URL to your production or tunnel URL depending on environment.
- Auth path conflicts: Since authPathPrefix is "/auth", ensure your redirect URLs in shopify.app.toml align with this prefix.
- Custom domain not recognized: Provide SHOP_CUSTOM_DOMAIN to enable custom shop domains.
- Session storage errors: Run Prisma migrations to ensure the Session table exists and matches the schema.
- Webhook delivery failures: Verify webhook endpoints and ensure authenticate.webhook() is called in webhook routes.
- Embedded UI not rendering: Confirm AppProvider is used with embedded=true and apiKey is provided by the loader.

Validation checklist:
- Environment variables are defined and correct.
- shopify.app.toml includes application_url, embedded=true, scopes, and redirect_urls.
- Prisma schema and migration are applied.
- Routes call authenticate.admin() appropriately.
- Webhook routes call authenticate.webhook() and update/delete sessions as needed.

**Section sources**
- [app/shopify.server.js:11-16](file://app/shopify.server.js#L11-L16)
- [app/shopify.server.js:22-24](file://app/shopify.server.js#L22-L24)
- [shopify.app.toml:5, 25, 28:5-28](file://shopify.app.toml#L5-L28)
- [prisma/schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)
- [prisma/migrations/20240530213853_create_session_table/migration.sql:1-20](file://prisma/migrations/20240530213853_create_session_table/migration.sql#L1-L20)
- [app/routes/webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)
- [app/routes/webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)

## Conclusion
This setup integrates Shopify App Bridge with an embedded React Router application. The shopifyApp() initializer configures API credentials, scopes, auth path prefix, session storage, and future flags. Authentication is enforced at the route level, sessions are stored in Prisma, and webhooks keep session state synchronized. Proper environment configuration and schema alignment are essential for reliable operation.

## Appendices
- CLI and Build Scripts: The package.json scripts include commands for development, building, deployment, and Prisma setup.
- Extension Configuration: The theme extension configuration is separate from the admin app but can coexist.

**Section sources**
- [package.json:4-21](file://package.json#L4-L21)
- [extensions/wishlist-embed/shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)