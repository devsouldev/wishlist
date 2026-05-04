# Authentication APIs

<cite>
**Referenced Files in This Document**
- [app/shopify.server.js](file://app/shopify.server.js)
- [app/db.server.js](file://app/db.server.js)
- [prisma/schema.prisma](file://prisma/schema.prisma)
- [prisma/migrations/20240530213853_create_session_table/migration.sql](file://prisma/migrations/20240530213853_create_session_table/migration.sql)
- [app/routes/_index/route.jsx](file://app/routes/_index/route.jsx)
- [app/routes/auth.login/route.jsx](file://app/routes/auth.login/route.jsx)
- [app/routes/auth.login/error.server.jsx](file://app/routes/auth.login/error.server.jsx)
- [app/routes/auth.$/route.jsx](file://app/routes/auth.$/route.jsx)
- [app/routes/app.jsx](file://app/routes/app.jsx)
- [app/routes/webhooks.app.scopes_update.jsx](file://app/routes/webhooks.app.scopes_update.jsx)
- [app/routes/webhooks.app.uninstalled.jsx](file://app/routes/webhooks.app.uninstalled.jsx)
- [app/routes.js](file://app/routes.js)
- [package.json](file://package.json)
- [README.md](file://README.md)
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
This document provides comprehensive authentication API documentation for a Shopify app built with React Router and the Shopify App React Router package. It covers the OAuth login flow, session management via Prisma, authentication middleware usage, OAuth callback handling, state verification, and security best practices. It also documents login/logout endpoints, session persistence across app reloads, multi-tenant considerations, and troubleshooting guidance for common authentication issues.

## Project Structure
The authentication system is centered around a single server module that configures Shopify App SDK, session storage, and authentication middleware. Routes define login, logout/callback, and protected application pages. Sessions are persisted in a Prisma-managed SQLite database by default, with support for migrating to production-grade databases.

```mermaid
graph TB
subgraph "Server"
Shopify["app/shopify.server.js"]
DB["app/db.server.js"]
end
subgraph "Routes"
Index["app/routes/_index/route.jsx"]
Login["app/routes/auth.login/route.jsx"]
Callback["app/routes/auth.$/route.jsx"]
AppShell["app/routes/app.jsx"]
ScopesHook["app/routes/webhooks.app.scopes_update.jsx"]
UninstallHook["app/routes/webhooks.app.uninstalled.jsx"]
end
subgraph "Persistence"
PrismaSchema["prisma/schema.prisma"]
Migration["prisma/migrations/.../migration.sql"]
end
Index --> Login
Login --> Shopify
Callback --> Shopify
AppShell --> Shopify
Shopify --> DB
DB --> PrismaSchema
PrismaSchema --> Migration
ScopesHook --> Shopify
UninstallHook --> Shopify
```

**Diagram sources**
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [prisma/schema.prisma:1-35](file://prisma/schema.prisma#L1-L35)
- [prisma/migrations/20240530213853_create_session_table/migration.sql:1-20](file://prisma/migrations/20240530213853_create_session_table/migration.sql#L1-L20)
- [app/routes/_index/route.jsx:1-55](file://app/routes/_index/route.jsx#L1-L55)
- [app/routes/auth.login/route.jsx:1-48](file://app/routes/auth.login/route.jsx#L1-L48)
- [app/routes/auth.$/route.jsx:1-13](file://app/routes/auth.$/route.jsx#L1-L13)
- [app/routes/app.jsx:1-35](file://app/routes/app.jsx#L1-L35)
- [app/routes/webhooks.app.scopes_update.jsx:1-22](file://app/routes/webhooks.app.scopes_update.jsx#L1-L22)
- [app/routes/webhooks.app.uninstalled.jsx:1-16](file://app/routes/webhooks.app.uninstalled.jsx#L1-L16)

**Section sources**
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [prisma/schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)
- [prisma/migrations/20240530213853_create_session_table/migration.sql:1-20](file://prisma/migrations/20240530213853_create_session_table/migration.sql#L1-L20)
- [app/routes/_index/route.jsx:1-55](file://app/routes/_index/route.jsx#L1-L55)
- [app/routes/auth.login/route.jsx:1-48](file://app/routes/auth.login/route.jsx#L1-L48)
- [app/routes/auth.$/route.jsx:1-13](file://app/routes/auth.$/route.jsx#L1-L13)
- [app/routes/app.jsx:1-35](file://app/routes/app.jsx#L1-L35)
- [app/routes/webhooks.app.scopes_update.jsx:1-22](file://app/routes/webhooks.app.scopes_update.jsx#L1-L22)
- [app/routes/webhooks.app.uninstalled.jsx:1-16](file://app/routes/webhooks.app.uninstalled.jsx#L1-L16)
- [app/routes.js:1-4](file://app/routes.js#L1-L4)

## Core Components
- Shopify App configuration and authentication middleware:
  - Exports authentication helpers and session storage integration.
  - Configures OAuth path prefix, scopes, API version, and offline access token behavior.
- Prisma session storage:
  - Session model persists shop, state, tokens, and user attributes.
  - Migration defines the Session table schema.
- Login route:
  - Accepts shop domain input and initiates OAuth login.
  - Handles login errors and displays user-friendly messages.
- OAuth callback route:
  - Verifies and completes OAuth callback via admin authentication.
- Protected application shell:
  - Enforces admin authentication for app routes.
- Webhook handlers:
  - Update scopes on scope change.
  - Clean up sessions on uninstall.

**Section sources**
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [app/shopify.server.js:30-34](file://app/shopify.server.js#L30-L34)
- [prisma/schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)
- [prisma/migrations/20240530213853_create_session_table/migration.sql:1-20](file://prisma/migrations/20240530213853_create_session_table/migration.sql#L1-L20)
- [app/routes/auth.login/route.jsx:7-19](file://app/routes/auth.login/route.jsx#L7-L19)
- [app/routes/auth.login/error.server.jsx:3-11](file://app/routes/auth.login/error.server.jsx#L3-L11)
- [app/routes/auth.$/route.jsx:4-8](file://app/routes/auth.$/route.jsx#L4-L8)
- [app/routes/app.jsx:6-11](file://app/routes/app.jsx#L6-L11)
- [app/routes/webhooks.app.scopes_update.jsx:4-21](file://app/routes/webhooks.app.scopes_update.jsx#L4-L21)
- [app/routes/webhooks.app.uninstalled.jsx:4-15](file://app/routes/webhooks.app.uninstalled.jsx#L4-L15)

## Architecture Overview
The authentication flow integrates React Router routes with Shopify’s authentication middleware and Prisma-backed session storage. The flow begins with the login route posting the shop domain, which redirects to Shopify for consent. Upon callback, the callback route validates the OAuth state and stores session data. Subsequent requests to protected routes are authenticated using stored sessions.

```mermaid
sequenceDiagram
participant Client as "Browser"
participant Index as "Index Route (/)"
participant Login as "Login Route (/auth/login)"
participant Shopify as "Shopify App SDK"
participant Callback as "OAuth Callback (/auth/*)"
participant AppShell as "Protected App Shell (/app*)"
participant DB as "Prisma Session Store"
Client->>Index : GET /
Index-->>Client : Render login form
Client->>Login : POST /auth/login (shop)
Login->>Shopify : login(request)
Shopify-->>Client : Redirect to Shopify OAuth
Client->>Callback : GET /auth/* (oauth params)
Callback->>Shopify : authenticate.admin(request)
Shopify->>DB : Persist session
DB-->>Shopify : OK
Shopify-->>Client : Redirect to /app
Client->>AppShell : GET /app
AppShell->>Shopify : authenticate.admin(request)
Shopify-->>AppShell : Authenticated admin context
AppShell-->>Client : Render protected content
```

**Diagram sources**
- [app/routes/_index/route.jsx:5-13](file://app/routes/_index/route.jsx#L5-L13)
- [app/routes/auth.login/route.jsx:13-18](file://app/routes/auth.login/route.jsx#L13-L18)
- [app/routes/auth.$/route.jsx:4-8](file://app/routes/auth.$/route.jsx#L4-L8)
- [app/routes/app.jsx:6-11](file://app/routes/app.jsx#L6-L11)
- [app/shopify.server.js:30-34](file://app/shopify.server.js#L30-L34)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)

## Detailed Component Analysis

### Shopify App Configuration and Authentication Middleware
- Configuration:
  - API key, secret, API version, scopes, app URL, auth path prefix, session storage adapter, distribution, and future flags.
  - Enables expiring offline access tokens for improved security.
- Exported helpers:
  - authenticate.admin(request) for protected routes.
  - login(request) for initiating OAuth.
  - sessionStorage for low-level session operations.
- Security:
  - OAuth state verification is handled internally by the SDK.
  - Token refresh and offline access are managed by the SDK and session storage.

```mermaid
classDiagram
class ShopifyApp {
+apiKey
+apiSecretKey
+apiVersion
+scopes
+appUrl
+authPathPrefix
+sessionStorage
+distribution
+future
+authenticate
+login
+registerWebhooks
+sessionStorage
}
class PrismaSessionStorage {
+storeSession(session)
+loadSession(id)
+deleteSession(id)
+deleteSessions(ids)
+storeSessions(sessions)
}
ShopifyApp --> PrismaSessionStorage : "uses"
```

**Diagram sources**
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [app/shopify.server.js:7](file://app/shopify.server.js#L7)

**Section sources**
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [app/shopify.server.js:30-34](file://app/shopify.server.js#L30-L34)

### Session Storage with Prisma
- Schema:
  - Session model includes identifiers, shop domain, OAuth state, online/offline flag, scopes, expiration, access/refresh tokens, and user metadata.
- Migration:
  - Defines the Session table with appropriate columns and defaults.
- Persistence:
  - PrismaSessionStorage writes and reads sessions to/from the database.
- Multi-tenancy:
  - Sessions are keyed by shop domain, ensuring tenant isolation.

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
- [prisma/migrations/20240530213853_create_session_table/migration.sql:1-20](file://prisma/migrations/20240530213853_create_session_table/migration.sql#L1-L20)

**Section sources**
- [prisma/schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)
- [prisma/migrations/20240530213853_create_session_table/migration.sql:1-20](file://prisma/migrations/20240530213853_create_session_table/migration.sql#L1-L20)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)

### Login Endpoint and Error Handling
- Endpoint:
  - POST /auth/login accepts a shop domain and invokes login(request).
- Validation:
  - Errors are mapped to user-facing messages for missing or invalid shop domains.
- UX:
  - Renders a form to capture the shop domain and submits to the login endpoint.

```mermaid
flowchart TD
Start(["POST /auth/login"]) --> Validate["Validate shop parameter"]
Validate --> Valid{"Valid shop?"}
Valid --> |No| ShowError["Return login error message"]
Valid --> |Yes| Initiate["Invoke login(request)"]
Initiate --> Redirect["Redirect to Shopify OAuth"]
ShowError --> End(["Render form with error"])
Redirect --> End
```

**Diagram sources**
- [app/routes/auth.login/route.jsx:13-18](file://app/routes/auth.login/route.jsx#L13-L18)
- [app/routes/auth.login/error.server.jsx:3-11](file://app/routes/auth.login/error.server.jsx#L3-L11)

**Section sources**
- [app/routes/auth.login/route.jsx:7-19](file://app/routes/auth.login/route.jsx#L7-L19)
- [app/routes/auth.login/error.server.jsx:3-11](file://app/routes/auth.login/error.server.jsx#L3-L11)

### OAuth Callback and State Verification
- Endpoint:
  - GET /auth/* handles the OAuth callback.
- Authentication:
  - authenticate.admin(request) verifies OAuth state and loads/creates the session.
- Headers:
  - boundary.headers ensures SDK headers are included.

```mermaid
sequenceDiagram
participant Shopify as "Shopify OAuth"
participant Callback as "GET /auth/*"
participant Auth as "authenticate.admin"
participant DB as "Prisma Session Store"
Shopify-->>Callback : Redirect with code/state
Callback->>Auth : authenticate.admin(request)
Auth->>DB : Load/create session
DB-->>Auth : Session data
Auth-->>Callback : Auth result
Callback-->>Shopify : Redirect to /app
```

**Diagram sources**
- [app/routes/auth.$/route.jsx:4-8](file://app/routes/auth.$/route.jsx#L4-L8)
- [app/shopify.server.js:30](file://app/shopify.server.js#L30)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)

**Section sources**
- [app/routes/auth.$/route.jsx:4-12](file://app/routes/auth.$/route.jsx#L4-L12)
- [app/shopify.server.js:30](file://app/shopify.server.js#L30)

### Protected Application Routes and Session Persistence
- Authentication:
  - authenticate.admin(request) is called in the app shell loader to ensure all protected routes are authenticated.
- Error Boundary:
  - boundary.error and boundary.headers propagate SDK-required headers and errors.
- Session persistence:
  - Sessions persist across reloads via Prisma storage, enabling seamless navigation.

```mermaid
sequenceDiagram
participant Client as "Client"
participant AppShell as "App Shell (/app)"
participant Auth as "authenticate.admin"
participant DB as "Prisma Session Store"
Client->>AppShell : GET /app
AppShell->>Auth : authenticate.admin(request)
Auth->>DB : Load session by shop
DB-->>Auth : Session data
Auth-->>AppShell : Admin context
AppShell-->>Client : Render protected UI
```

**Diagram sources**
- [app/routes/app.jsx:6-11](file://app/routes/app.jsx#L6-L11)
- [app/shopify.server.js:30](file://app/shopify.server.js#L30)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)

**Section sources**
- [app/routes/app.jsx:6-11](file://app/routes/app.jsx#L6-L11)
- [app/routes/app.jsx:28-34](file://app/routes/app.jsx#L28-L34)

### Logout and Session Cleanup
- Logout:
  - The SDK provides logout capabilities via the authentication middleware; sessions are removed from storage upon uninstallation.
- Uninstall webhook:
  - On app uninstall, sessions for the shop are deleted to prevent stale data.

```mermaid
flowchart TD
Uninstall["Uninstall Webhook Received"] --> LoadSession["Load/Delete Sessions for shop"]
LoadSession --> Delete["Delete sessions from DB"]
Delete --> Done(["Cleanup Complete"])
```

**Diagram sources**
- [app/routes/webhooks.app.uninstalled.jsx:4-15](file://app/routes/webhooks.app.uninstalled.jsx#L4-L15)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)

**Section sources**
- [app/routes/webhooks.app.uninstalled.jsx:4-15](file://app/routes/webhooks.app.uninstalled.jsx#L4-L15)

### Scope Updates and Token Refresh
- Scope updates:
  - On scope change webhook, the current scope is persisted to the session record.
- Token refresh:
  - Offline access tokens are configured to expire; the SDK manages refresh and persistence transparently via session storage.

```mermaid
sequenceDiagram
participant Shopify as "Shopify"
participant Hook as "Scopes Update Webhook"
participant Auth as "authenticate.webhook"
participant DB as "Prisma Session Store"
Shopify-->>Hook : Send scopes update
Hook->>Auth : authenticate.webhook(request)
Auth-->>Hook : { session, topic, shop }
Hook->>DB : Update session.scope
DB-->>Hook : OK
```

**Diagram sources**
- [app/routes/webhooks.app.scopes_update.jsx:4-21](file://app/routes/webhooks.app.scopes_update.jsx#L4-L21)
- [app/shopify.server.js:30](file://app/shopify.server.js#L30)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)

**Section sources**
- [app/routes/webhooks.app.scopes_update.jsx:4-21](file://app/routes/webhooks.app.scopes_update.jsx#L4-L21)
- [app/shopify.server.js:19-21](file://app/shopify.server.js#L19-L21)

### Multi-Tenant Authentication and Session Isolation
- Tenant isolation:
  - Sessions are stored per shop domain, ensuring data separation across tenants.
- Session retrieval:
  - authenticate.admin(request) loads the correct session for the shop, preventing cross-tenant access.

**Section sources**
- [prisma/schema.prisma:18](file://prisma/schema.prisma#L18)
- [app/routes/webhooks.app.uninstalled.jsx:11-13](file://app/routes/webhooks.app.uninstalled.jsx#L11-L13)

## Dependency Analysis
- Internal dependencies:
  - Routes depend on shopify.server.js for authentication and session storage.
  - Webhooks depend on authenticate.webhook and db.server for persistence.
- External dependencies:
  - Shopify App SDK for OAuth and authentication.
  - Prisma for session storage.
  - React Router for routing and UI.

```mermaid
graph LR
Routes["React Router Routes"] --> Shopify["Shopify App SDK"]
Routes --> DB["Prisma Client"]
Shopify --> DB
Webhooks["Webhook Handlers"] --> Shopify
Webhooks --> DB
```

**Diagram sources**
- [app/routes/auth.login/route.jsx:4](file://app/routes/auth.login/route.jsx#L4)
- [app/routes/auth.$/route.jsx:2](file://app/routes/auth.$/route.jsx#L2)
- [app/routes/app.jsx:4](file://app/routes/app.jsx#L4)
- [app/routes/webhooks.app.scopes_update.jsx:1](file://app/routes/webhooks.app.scopes_update.jsx#L1)
- [app/routes/webhooks.app.uninstalled.jsx:1](file://app/routes/webhooks.app.uninstalled.jsx#L1)
- [app/shopify.server.js:7](file://app/shopify.server.js#L7)
- [app/db.server.js:1](file://app/db.server.js#L1)

**Section sources**
- [app/routes/auth.login/route.jsx:4](file://app/routes/auth.login/route.jsx#L4)
- [app/routes/auth.$/route.jsx:2](file://app/routes/auth.$/route.jsx#L2)
- [app/routes/app.jsx:4](file://app/routes/app.jsx#L4)
- [app/routes/webhooks.app.scopes_update.jsx:1](file://app/routes/webhooks.app.scopes_update.jsx#L1)
- [app/routes/webhooks.app.uninstalled.jsx:1](file://app/routes/webhooks.app.uninstalled.jsx#L1)
- [app/shopify.server.js:7](file://app/shopify.server.js#L7)
- [app/db.server.js:1](file://app/db.server.js#L1)

## Performance Considerations
- Database selection:
  - SQLite is suitable for single-instance development; migrate to production-grade databases for scale.
- Session storage:
  - Ensure Prisma client reuse and connection pooling for performance.
- Token lifecycle:
  - Expired offline access tokens are refreshed automatically; monitor token rotation and storage overhead.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Database tables do not exist:
  - Run the setup script to generate Prisma client and apply migrations.
- Embedded app navigation breaks:
  - Use SDK-provided redirect from authenticate.admin and React Router Link/Polaris components.
- Webhooks: admin-created subscriptions failing HMAC validation:
  - Prefer app-specific webhooks defined in the app configuration file.
- JWT “nbf” claim timestamp error:
  - Ensure system clock is synchronized.

**Section sources**
- [README.md:133-141](file://README.md#L133-L141)
- [README.md:143-151](file://README.md#L143-L151)
- [README.md:169-177](file://README.md#L169-L177)
- [README.md:196-198](file://README.md#L196-L198)

## Conclusion
The authentication system leverages Shopify’s App SDK for secure OAuth, state verification, and session management, backed by Prisma for reliable persistence. The provided routes demonstrate login, callback, and protected access patterns, while webhook handlers maintain session integrity. By following the documented best practices and troubleshooting steps, developers can implement robust, multi-tenant authentication that persists across app reloads and scales to production environments.