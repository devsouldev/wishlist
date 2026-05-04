# Authentication System

<cite>
**Referenced Files in This Document**
- [app/shopify.server.js](file://app/shopify.server.js)
- [app/db.server.js](file://app/db.server.js)
- [prisma/schema.prisma](file://prisma/schema.prisma)
- [app/routes/auth.login/route.jsx](file://app/routes/auth.login/route.jsx)
- [app/routes/auth.$/_index.route.jsx](file://app/routes/auth.$/_index.route.jsx)
- [app/routes/app.jsx](file://app/routes/app.jsx)
- [app/routes/app._index.jsx](file://app/routes/app._index.jsx)
- [app/routes/webhooks.app.scopes_update.jsx](file://app/routes/webhooks.app.scopes_update.jsx)
- [app/routes/webhooks.app.uninstalled.jsx](file://app/routes/webhooks.app.uninstalled.jsx)
- [app/entry.server.jsx](file://app/entry.server.jsx)
- [app/routes/auth.login/error.server.jsx](file://app/routes/auth.login/error.server.jsx)
- [package.json](file://package.json)
- [shopify.app.toml](file://shopify.app.toml)
- [shopify.web.toml](file://shopify.web.toml)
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
This document explains the authentication system for the Shopify app, focusing on:
- OAuth flow with Shopify and session management via Prisma
- Token refresh handling and offline access
- Authentication middleware pattern and integration with React Router
- Multi-tenant support per shop
- Relationship between Shopify App Bridge and authentication state
- Security considerations around session storage and validation
- Troubleshooting common authentication issues
- Environment and deployment configuration options

## Project Structure
The authentication system spans server-side configuration, route loaders/actions, database schema, and frontend integration. Key areas:
- Server configuration and middleware exports
- Login route and error handling
- Admin route protection and App Bridge integration
- Webhook handlers for lifecycle events
- Prisma session storage model
- SSR entry for response header propagation

```mermaid
graph TB
subgraph "Server Config"
CFG["app/shopify.server.js"]
DB["app/db.server.js"]
PRISMA["prisma/schema.prisma"]
end
subgraph "Routes"
LOGIN["routes/auth.login/route.jsx"]
AUTHIDX["routes/auth.$/_index.route.jsx"]
APP["routes/app.jsx"]
APPIDX["routes/app._index.jsx"]
WH_UNINSTALL["routes/webhooks.app.uninstalled.jsx"]
WH_SCOPE["routes/webhooks.app.scopes_update.jsx"]
end
subgraph "Frontend"
ENTRY["entry.server.jsx"]
BRIDGE["useAppBridge (in app._index.jsx)"]
end
CFG --> DB
DB --> PRISMA
LOGIN --> CFG
AUTHIDX --> CFG
APP --> CFG
APPIDX --> CFG
WH_UNINSTALL --> CFG
WH_SCOPE --> CFG
ENTRY --> CFG
APPIDX --> BRIDGE
```

**Diagram sources**
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [prisma/schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)
- [app/routes/auth.login/route.jsx:1-48](file://app/routes/auth.login/route.jsx#L1-L48)
- [app/routes/auth.$/_index.route.jsx:1-13](file://app/routes/auth.$/_index.route.jsx#L1-L13)
- [app/routes/app.jsx:1-35](file://app/routes/app.jsx#L1-L35)
- [app/routes/app._index.jsx:1-332](file://app/routes/app._index.jsx#L1-L332)
- [app/routes/webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)
- [app/routes/webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)
- [app/entry.server.jsx:1-52](file://app/entry.server.jsx#L1-L52)

**Section sources**
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [app/routes/auth.login/route.jsx:1-48](file://app/routes/auth.login/route.jsx#L1-L48)
- [app/routes/auth.$/_index.route.jsx:1-13](file://app/routes/auth.$/_index.route.jsx#L1-L13)
- [app/routes/app.jsx:1-35](file://app/routes/app.jsx#L1-L35)
- [app/routes/app._index.jsx:1-332](file://app/routes/app._index.jsx#L1-L332)
- [app/routes/webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)
- [app/routes/webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)
- [app/entry.server.jsx:10-16](file://app/entry.server.jsx#L10-L16)
- [prisma/schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)

## Core Components
- Shopify server configuration with Prisma session storage and OAuth middleware exports
- Login route handling shop domain submission and redirect to Shopify OAuth
- Admin route protection enforced by middleware in loaders
- Webhook handlers for uninstall and scopes update to keep sessions synchronized
- Prisma schema modeling per-shop sessions with token and metadata fields
- SSR entry ensuring authentication headers are attached to responses

**Section sources**
- [app/shopify.server.js:10-35](file://app/shopify.server.js#L10-L35)
- [app/routes/auth.login/route.jsx:7-19](file://app/routes/auth.login/route.jsx#L7-L19)
- [app/routes/app.jsx:6-11](file://app/routes/app.jsx#L6-L11)
- [prisma/schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)
- [app/entry.server.jsx:16](file://app/entry.server.jsx#L16)

## Architecture Overview
The authentication architecture combines Shopify’s React Router adapter, Prisma-backed session storage, and React Router’s loader/action model. The flow:
- User submits shop domain on the login route
- The server initiates Shopify OAuth and redirects to Shopify
- After consent, Shopify redirects back to the auth boundary route
- The boundary route validates the callback and establishes a session
- Subsequent admin routes enforce authentication via middleware
- App Bridge is initialized in the admin shell and used for UI intents

```mermaid
sequenceDiagram
participant U as "User"
participant LR as "Login Route<br/>routes/auth.login/route.jsx"
participant SH as "Shopify Server<br/>app/shopify.server.js"
participant S as "Shopify OAuth"
participant AB as "Auth Boundary<br/>routes/auth.$/_index.route.jsx"
participant AR as "Admin Route<br/>routes/app.jsx"
participant DB as "Prisma Sessions<br/>prisma/schema.prisma"
U->>LR : "Submit shop domain"
LR->>SH : "login(request)"
SH->>S : "Redirect to Shopify install/consent"
S-->>AB : "Callback with code/session"
AB->>SH : "authenticate.admin(request)"
SH->>DB : "Create/validate session"
AB-->>U : "Authenticated"
U->>AR : "Navigate to admin"
AR->>SH : "authenticate.admin(request)"
SH->>DB : "Load session"
AR-->>U : "Render protected UI"
```

**Diagram sources**
- [app/routes/auth.login/route.jsx:7-19](file://app/routes/auth.login/route.jsx#L7-L19)
- [app/shopify.server.js:30-35](file://app/shopify.server.js#L30-L35)
- [app/routes/auth.$/_index.route.jsx:4-8](file://app/routes/auth.$/_index.route.jsx#L4-L8)
- [app/routes/app.jsx:6-11](file://app/routes/app.jsx#L6-L11)
- [prisma/schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)

## Detailed Component Analysis

### Shopify Server Configuration and Middleware
- Initializes the Shopify app with API credentials, scopes, app URL, auth path prefix, and Prisma session storage
- Exports middleware functions for authentication, unauthenticated checks, login, and webhook registration
- Enables expiring offline access tokens for improved security and automatic refresh behavior

```mermaid
classDiagram
class ShopifyConfig {
+apiKey
+apiSecretKey
+apiVersion
+scopes
+appUrl
+authPathPrefix
+sessionStorage
+distribution
+future.expiringOfflineAccessTokens
+customShopDomains?
}
class MiddlewareExports {
+authenticate
+unauthenticated
+login
+registerWebhooks
+sessionStorage
}
ShopifyConfig --> MiddlewareExports : "exports"
```

**Diagram sources**
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [app/shopify.server.js:30-35](file://app/shopify.server.js#L30-L35)

**Section sources**
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [app/shopify.server.js:30-35](file://app/shopify.server.js#L30-L35)

### Login Route and OAuth Initiation
- Provides a form to capture the shop domain
- Uses the exported login function to initiate OAuth
- Displays user-facing validation messages for missing or invalid shop domains

```mermaid
flowchart TD
Start(["GET /auth/login"]) --> Submit["POST shop domain"]
Submit --> CallLogin["Call login(request)"]
CallLogin --> Redirect["Redirect to Shopify install/consent"]
Redirect --> End(["User completes OAuth"])
```

**Diagram sources**
- [app/routes/auth.login/route.jsx:7-19](file://app/routes/auth.login/route.jsx#L7-L19)
- [app/routes/auth.login/route.jsx:21-47](file://app/routes/auth.login/route.jsx#L21-L47)
- [app/routes/auth.login/error.server.jsx:3-11](file://app/routes/auth.login/error.server.jsx#L3-L11)

**Section sources**
- [app/routes/auth.login/route.jsx:7-19](file://app/routes/auth.login/route.jsx#L7-L19)
- [app/routes/auth.login/route.jsx:21-47](file://app/routes/auth.login/route.jsx#L21-L47)
- [app/routes/auth.login/error.server.jsx:3-11](file://app/routes/auth.login/error.server.jsx#L3-L11)

### Authentication Boundary Route
- Enforces admin authentication for the OAuth callback path
- Returns boundary headers to ensure Shopify’s routing and error handling work correctly

**Section sources**
- [app/routes/auth.$/_index.route.jsx:4-12](file://app/routes/auth.$/_index.route.jsx#L4-L12)

### Admin Route Protection and App Bridge Integration
- Admin routes enforce authentication in their loaders
- The main admin layout initializes App Bridge with the app’s API key
- The index route demonstrates App Bridge usage for UI intents and toast notifications

```mermaid
sequenceDiagram
participant R as "React Router"
participant L as "Admin Loader<br/>routes/app.jsx"
participant M as "Middleware<br/>app/shopify.server.js"
participant P as "AppProvider<br/>App Bridge"
participant I as "Index Route<br/>app._index.jsx"
R->>L : "loader(request)"
L->>M : "authenticate.admin(request)"
M-->>L : "Authenticated"
L-->>R : "{ apiKey }"
R->>P : "Initialize with apiKey"
P->>I : "Render Index"
I->>P : "useAppBridge()"
```

**Diagram sources**
- [app/routes/app.jsx:6-11](file://app/routes/app.jsx#L6-L11)
- [app/routes/app.jsx:13-25](file://app/routes/app.jsx#L13-L25)
- [app/routes/app._index.jsx:1-332](file://app/routes/app._index.jsx#L1-L332)

**Section sources**
- [app/routes/app.jsx:6-11](file://app/routes/app.jsx#L6-L11)
- [app/routes/app.jsx:13-25](file://app/routes/app.jsx#L13-L25)
- [app/routes/app._index.jsx:1-332](file://app/routes/app._index.jsx#L1-L332)

### Session Storage with Prisma
- Session model stores shop-specific identifiers, state, online flag, scopes, expiration, access/refresh tokens, and user metadata
- Prisma client is configured for non-production environments with a global singleton to avoid multiple clients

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
- [prisma/schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)

### Webhook Handlers for Lifecycle Events
- Uninstall webhook deletes all sessions for a shop to prevent stale data
- Scopes update webhook synchronizes stored scopes with the latest values

```mermaid
flowchart TD
WHStart(["Webhook Received"]) --> Topic{"Topic"}
Topic --> |app/uninstalled| Delete["Delete sessions for shop"]
Topic --> |app/scopes_update| Update["Update session.scope"]
Delete --> WHEnd(["200 OK"])
Update --> WHEnd
```

**Diagram sources**
- [app/routes/webhooks.app.uninstalled.jsx:4-15](file://app/routes/webhooks.app.uninstalled.jsx#L4-L15)
- [app/routes/webhooks.app.scopes_update.jsx:4-21](file://app/routes/webhooks.app.scopes_update.jsx#L4-L21)

**Section sources**
- [app/routes/webhooks.app.uninstalled.jsx:4-15](file://app/routes/webhooks.app.uninstalled.jsx#L4-L15)
- [app/routes/webhooks.app.scopes_update.jsx:4-21](file://app/routes/webhooks.app.scopes_update.jsx#L4-L21)

### SSR Header Propagation
- The SSR entry adds authentication-related response headers to ensure proper routing and error boundaries

**Section sources**
- [app/entry.server.jsx:16](file://app/entry.server.jsx#L16)

## Dependency Analysis
- The server configuration depends on Prisma client and session storage adapter
- Routes depend on the exported middleware for authentication and boundary handling
- Webhooks depend on authentication for webhook context and Prisma for persistence updates
- Frontend depends on App Bridge initialization and admin route loaders

```mermaid
graph LR
CFG["app/shopify.server.js"] --> DB["app/db.server.js"]
DB --> PRISMA["prisma/schema.prisma"]
LOGIN["routes/auth.login/route.jsx"] --> CFG
AUTHIDX["routes/auth.$/_index.route.jsx"] --> CFG
APP["routes/app.jsx"] --> CFG
APPIDX["routes/app._index.jsx"] --> CFG
WH_UN["routes/webhooks.app.uninstalled.jsx"] --> CFG
WH_SCOPE["routes/webhooks.app.scopes_update.jsx"] --> CFG
ENTRY["entry.server.jsx"] --> CFG
```

**Diagram sources**
- [app/shopify.server.js:7-8](file://app/shopify.server.js#L7-L8)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [prisma/schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)
- [app/routes/auth.login/route.jsx:4](file://app/routes/auth.login/route.jsx#L4)
- [app/routes/auth.$/_index.route.jsx:2](file://app/routes/auth.$/_index.route.jsx#L2)
- [app/routes/app.jsx:4](file://app/routes/app.jsx#L4)
- [app/routes/app._index.jsx:5](file://app/routes/app._index.jsx#L5)
- [app/routes/webhooks.app.uninstalled.jsx:1](file://app/routes/webhooks.app.uninstalled.jsx#L1)
- [app/routes/webhooks.app.scopes_update.jsx:1](file://app/routes/webhooks.app.scopes_update.jsx#L1)
- [app/entry.server.jsx:6](file://app/entry.server.jsx#L6)

**Section sources**
- [app/shopify.server.js:7-8](file://app/shopify.server.js#L7-L8)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [prisma/schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)
- [app/routes/auth.login/route.jsx:4](file://app/routes/auth.login/route.jsx#L4)
- [app/routes/auth.$/_index.route.jsx:2](file://app/routes/auth.$/_index.route.jsx#L2)
- [app/routes/app.jsx:4](file://app/routes/app.jsx#L4)
- [app/routes/app._index.jsx:5](file://app/routes/app._index.jsx#L5)
- [app/routes/webhooks.app.uninstalled.jsx:1](file://app/routes/webhooks.app.uninstalled.jsx#L1)
- [app/routes/webhooks.app.scopes_update.jsx:1](file://app/routes/webhooks.app.scopes_update.jsx#L1)
- [app/entry.server.jsx:6](file://app/entry.server.jsx#L6)

## Performance Considerations
- Use Prisma client singleton in non-production to avoid connection overhead
- Keep scopes minimal to reduce token refresh frequency and payload sizes
- Offload heavy GraphQL operations to background jobs when possible
- Cache static assets and leverage CDN for frontend resources

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Missing or invalid shop domain during login
  - The login route returns structured errors; surface user-friendly messages
  - Verify the shop domain format and presence
  - Reference: [app/routes/auth.login/error.server.jsx:3-11](file://app/routes/auth.login/error.server.jsx#L3-L11)
- OAuth callback not completing
  - Ensure the auth boundary route is present and calls admin authentication
  - Confirm redirect URLs match the app configuration
  - Reference: [app/routes/auth.$/_index.route.jsx:4-8](file://app/routes/auth.$/_index.route.jsx#L4-L8), [shopify.app.toml:27-28](file://shopify.app.toml#L27-L28)
- Expired or missing access tokens
  - The server enables expiring offline access tokens; rely on automatic refresh
  - Verify session model fields for tokens and expiry
  - Reference: [app/shopify.server.js:20](file://app/shopify.server.js#L20), [prisma/schema.prisma:22-33](file://prisma/schema.prisma#L22-L33)
- Stale scopes after permission changes
  - Scopes update webhook updates stored scopes
  - Reference: [app/routes/webhooks.app.scopes_update.jsx:4-21](file://app/routes/webhooks.app.scopes_update.jsx#L4-L21)
- Session cleanup after uninstall
  - Uninstall webhook deletes all sessions for a shop
  - Reference: [app/routes/webhooks.app.uninstalled.jsx:4-15](file://app/routes/webhooks.app.uninstalled.jsx#L4-L15)
- Authentication headers missing in SSR
  - Ensure the SSR entry adds document response headers
  - Reference: [app/entry.server.jsx:16](file://app/entry.server.jsx#L16)

**Section sources**
- [app/routes/auth.login/error.server.jsx:3-11](file://app/routes/auth.login/error.server.jsx#L3-L11)
- [app/routes/auth.$/_index.route.jsx:4-8](file://app/routes/auth.$/_index.route.jsx#L4-L8)
- [shopify.app.toml:27-28](file://shopify.app.toml#L27-L28)
- [app/shopify.server.js:20](file://app/shopify.server.js#L20)
- [prisma/schema.prisma:22-33](file://prisma/schema.prisma#L22-L33)
- [app/routes/webhooks.app.scopes_update.jsx:4-21](file://app/routes/webhooks.app.scopes_update.jsx#L4-L21)
- [app/routes/webhooks.app.uninstalled.jsx:4-15](file://app/routes/webhooks.app.uninstalled.jsx#L4-L15)
- [app/entry.server.jsx:16](file://app/entry.server.jsx#L16)

## Conclusion
The authentication system leverages Shopify’s React Router adapter with Prisma-backed sessions to provide secure, multi-tenant access per shop. Admin routes enforce authentication via middleware, while App Bridge integrates seamlessly into the admin shell. Webhooks maintain session integrity post-installation. The configuration supports offline access token expiration and custom shop domains, enabling robust deployments across environments.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Configuration Options and Deployment Notes
- Environment variables
  - API keys and secrets are loaded from environment variables
  - Scopes and app URL are configurable
  - Reference: [app/shopify.server.js:11-15](file://app/shopify.server.js#L11-L15)
- Custom shop domains
  - Optional custom shop domains can be configured
  - Reference: [app/shopify.server.js:22-24](file://app/shopify.server.js#L22-L24)
- Redirect URLs
  - OAuth redirect URLs must match the app configuration
  - Reference: [shopify.app.toml:27-28](file://shopify.app.toml#L27-L28)
- Webhook subscriptions
  - Uninstall and scopes update webhooks are registered
  - Reference: [shopify.app.toml:15-21](file://shopify.app.toml#L15-L21)
- Prisma setup
  - Prisma client generation and migrations are part of scripts
  - Reference: [package.json:14](file://package.json#L14), [shopify.web.toml:5-6](file://shopify.web.toml#L5-L6)

**Section sources**
- [app/shopify.server.js:11-15](file://app/shopify.server.js#L11-L15)
- [app/shopify.server.js:22-24](file://app/shopify.server.js#L22-L24)
- [shopify.app.toml:27-28](file://shopify.app.toml#L27-L28)
- [shopify.app.toml:15-21](file://shopify.app.toml#L15-L21)
- [package.json:14](file://package.json#L14)
- [shopify.web.toml:5-6](file://shopify.web.toml#L5-L6)