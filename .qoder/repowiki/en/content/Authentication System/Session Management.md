# Session Management

<cite>
**Referenced Files in This Document**
- [schema.prisma](file://prisma/schema.prisma)
- [migration.sql](file://prisma/migrations/20240530213853_create_session_table/migration.sql)
- [shopify.server.js](file://app/shopify.server.js)
- [db.server.js](file://app/db.server.js)
- [package.json](file://package.json)
- [auth.$.jsx](file://app/routes/auth.$.jsx)
- [auth.login/route.jsx](file://app/routes/auth.login/route.jsx)
- [_index/route.jsx](file://app/routes/_index/route.jsx)
- [webhooks.app.scopes_update.jsx](file://app/routes/webhooks.app.scopes_update.jsx)
- [webhooks.app.uninstalled.jsx](file://app/routes/webhooks.app.uninstalled.jsx)
- [shopify.app.toml](file://shopify.app.toml)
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
This document explains how session management is implemented using PrismaSessionStorage in the application. It covers how sessions are created, stored, and retrieved per Shopify shop, the Prisma schema and migration for the session table, the session lifecycle from OAuth to expiration and cleanup, validation and renewal processes, multi-tenant isolation, concurrency handling, encryption, persistence across restarts, and scaling considerations.

## Project Structure
The session management implementation centers around three areas:
- Shopify app configuration and session storage binding
- Prisma schema and migration for the Session model
- Route handlers for authentication and webhooks that interact with sessions

```mermaid
graph TB
subgraph "Shopify App"
SJS["app/shopify.server.js"]
RAuth["app/routes/auth.$.jsx"]
RLogin["app/routes/auth.login/route.jsx"]
RIndex["_index/route.jsx"]
end
subgraph "Session Storage"
PSS["@shopify/shopify-app-session-storage-prisma<br/>PrismaSessionStorage"]
PRISMA["prisma/schema.prisma"]
MIG["prisma/migrations/.../migration.sql"]
end
subgraph "Database"
DB["SQLite (dev)<br/>or external DB in prod"]
end
SJS --> PSS
PSS --> PRISMA
PRISMA --> MIG
PRISMA --> DB
RAuth --> SJS
RLogin --> SJS
RIndex --> SJS
```

**Diagram sources**
- [shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)
- [migration.sql:1-20](file://prisma/migrations/20240530213853_create_session_table/migration.sql#L1-L20)

**Section sources**
- [shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)
- [migration.sql:1-20](file://prisma/migrations/20240530213853_create_session_table/migration.sql#L1-L20)

## Core Components
- Shopify app initialization binds PrismaSessionStorage to the Shopify app runtime, enabling automatic session persistence for each shop.
- The Session model defines the schema for storing shop-specific tokens, metadata, and optional refresh tokens.
- Authentication routes trigger the OAuth flow and rely on the session storage to persist state and tokens.
- Webhooks update or remove sessions based on platform events.

Key responsibilities:
- Creating and storing sessions during OAuth
- Retrieving sessions for authenticated requests
- Updating session scopes and tokens via webhooks
- Cleaning up sessions on uninstall
- Supporting multi-tenant isolation via the shop field

**Section sources**
- [shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)
- [auth.$.jsx:4-8](file://app/routes/auth.$.jsx#L4-L8)
- [webhooks.app.scopes_update.jsx:10-19](file://app/routes/webhooks.app.scopes_update.jsx#L10-L19)
- [webhooks.app.uninstalled.jsx:11-13](file://app/routes/webhooks.app.uninstalled.jsx#L11-L13)

## Architecture Overview
The session lifecycle integrates the Shopify app runtime with Prisma-backed session storage. The flow begins with authentication routes, proceeds through the Shopify app’s OAuth handler, and persists sessions via PrismaSessionStorage. Subsequent authenticated requests retrieve sessions from storage. Platform webhooks update or remove sessions as needed.

```mermaid
sequenceDiagram
participant U as "User"
participant IDX as "_index/route.jsx"
participant L as "auth.login/route.jsx"
participant AUTH as "auth.$.jsx"
participant SH as "shopify.server.js"
participant PSS as "PrismaSessionStorage"
participant PRISMA as "Prisma Client"
participant DB as "Database"
U->>IDX : "Open app"
IDX-->>U : "Render login form"
U->>L : "Submit shop domain"
L-->>AUTH : "Redirect to /auth"
AUTH->>SH : "authenticate.admin(request)"
SH->>PSS : "Load/create session for shop"
PSS->>PRISMA : "Query/Create session"
PRISMA->>DB : "Read/Write Session row"
DB-->>PRISMA : "Result"
PRISMA-->>PSS : "Session data"
PSS-->>SH : "Session object"
SH-->>AUTH : "Authenticated"
AUTH-->>U : "Proceed to app"
```

**Diagram sources**
- [_index/route.jsx:25-36](file://app/routes/_index/route.jsx#L25-L36)
- [auth.login/route.jsx:13-19](file://app/routes/auth.login/route.jsx#L13-L19)
- [auth.$.jsx:4-8](file://app/routes/auth.$.jsx#L4-L8)
- [shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)

## Detailed Component Analysis

### Prisma Session Schema and Migration
The Session model stores shop-specific authentication data and optional user profile fields. It includes identifiers, OAuth state, token fields, and optional refresh token metadata. The migration creates the physical table with appropriate columns and defaults.

- Primary keys and identifiers:
  - id: Unique session identifier
  - shop: The Shopify shop domain or identifier
- OAuth and token fields:
  - state: Anti-CSRF state for OAuth
  - isOnline: Online/offline mode flag
  - scope: Comma-separated scopes granted
  - expires: Access token expiry timestamp
  - accessToken: Access token value
  - refreshToken and refreshTokenExpires: Optional refresh token and expiry
- User profile fields:
  - userId, firstName, lastName, email, accountOwner, locale, collaborator, emailVerified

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
- [schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)
- [migration.sql:2-19](file://prisma/migrations/20240530213853_create_session_table/migration.sql#L2-L19)

**Section sources**
- [schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)
- [migration.sql:1-20](file://prisma/migrations/20240530213853_create_session_table/migration.sql#L1-L20)

### Shopify App Initialization and PrismaSessionStorage Binding
The Shopify app is initialized with PrismaSessionStorage, which implements the session storage interface for the app runtime. This enables automatic loading and saving of sessions keyed by shop. Additional configuration includes API version, scopes, app URL, auth path prefix, and offline access token expiration support.

- Session storage binding:
  - sessionStorage: new PrismaSessionStorage(prisma)
- OAuth and app configuration:
  - apiKey, apiSecretKey, apiVersion, scopes, appUrl
  - authPathPrefix, distribution, future flags

```mermaid
flowchart TD
Start(["Initialize Shopify App"]) --> Bind["Bind PrismaSessionStorage to app"]
Bind --> Configure["Configure API version, scopes, URLs"]
Configure --> Ready(["App Ready with Persistent Sessions"])
```

**Diagram sources**
- [shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)

**Section sources**
- [shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)

### Authentication Routes and Session Creation
Authentication routes trigger the OAuth flow and rely on the Shopify app’s authenticate middleware to load or create sessions. The index route renders a login form that posts to the login route, which delegates to the login action. The login action and loader call the server-side login function, which internally uses the Shopify app’s authentication pipeline and PrismaSessionStorage to persist the session.

- Index route:
  - Renders a login form and posts to /auth/login
- Login route:
  - Uses the server-side login function to initiate OAuth
- Auth route:
  - Calls authenticate.admin(request) to handle OAuth callbacks and persist sessions

```mermaid
sequenceDiagram
participant U as "User"
participant IDX as "_index/route.jsx"
participant LR as "auth.login/route.jsx"
participant AR as "auth.$.jsx"
participant SA as "shopify.server.js"
U->>IDX : "Click Login"
IDX-->>U : "POST /auth/login"
U->>LR : "POST /auth/login"
LR->>SA : "login(request)"
SA-->>LR : "Initiate OAuth"
LR-->>AR : "Redirect to /auth"
AR->>SA : "authenticate.admin(request)"
SA-->>AR : "Authenticated with session persisted"
```

**Diagram sources**
- [_index/route.jsx:25-36](file://app/routes/_index/route.jsx#L25-L36)
- [auth.login/route.jsx:13-19](file://app/routes/auth.login/route.jsx#L13-L19)
- [auth.$.jsx:4-8](file://app/routes/auth.$.jsx#L4-L8)
- [shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)

**Section sources**
- [_index/route.jsx:25-36](file://app/routes/_index/route.jsx#L25-L36)
- [auth.login/route.jsx:13-19](file://app/routes/auth.login/route.jsx#L13-L19)
- [auth.$.jsx:4-8](file://app/routes/auth.$.jsx#L4-L8)

### Session Lifecycle: Creation, Validation, Renewal, Expiration, Cleanup
- Creation:
  - During OAuth callback, the Shopify app runtime creates a session via PrismaSessionStorage and stores it in the database.
- Validation:
  - Subsequent authenticated requests use authenticate.admin(request) to load the session for the shop and validate it.
- Renewal:
  - Offline access token expiration is enabled. When tokens expire, the app re-authenticates the shop to renew access.
- Expiration:
  - Access tokens may have an expires timestamp; refresh tokens may be present with their own expiry.
- Cleanup:
  - On uninstall webhook, all sessions for the shop are deleted to prevent orphaned records.

```mermaid
flowchart TD
A["OAuth Callback"] --> B["Create Session in DB"]
B --> C["Authenticated Requests"]
C --> D{"Session Valid?"}
D --> |Yes| E["Use Access Token"]
D --> |No| F["Re-authenticate Shop"]
F --> G["Renew Tokens"]
G --> E
E --> H{"Uninstall Event?"}
H --> |Yes| I["Delete All Shop Sessions"]
H --> |No| J["Continue Normal Operation"]
```

**Diagram sources**
- [shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [webhooks.app.uninstalled.jsx:11-13](file://app/routes/webhooks.app.uninstalled.jsx#L11-L13)

**Section sources**
- [shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [webhooks.app.uninstalled.jsx:11-13](file://app/routes/webhooks.app.uninstalled.jsx#L11-L13)

### Multi-Tenant Session Isolation
Sessions are isolated by shop. The Session model includes a shop field, ensuring that each Shopify shop maintains its own session record. This prevents cross-shop token leakage and ensures correct tenant separation.

- shop field as tenant discriminator
- Prisma queries scoped by shop for updates and deletions

**Section sources**
- [schema.prisma:18](file://prisma/schema.prisma#L18)
- [webhooks.app.uninstalled.jsx:12](file://app/routes/webhooks.app.uninstalled.jsx#L12)

### Concurrent Sessions Across Multiple Shops
- Each shop has a separate session record, allowing independent sessions for multiple shops.
- The Shopify app runtime loads the correct session per request based on the shop context.
- Webhooks operate per shop and update/delete only the relevant session(s).

**Section sources**
- [schema.prisma:18](file://prisma/schema.prisma#L18)
- [webhooks.app.scopes_update.jsx:10-19](file://app/routes/webhooks.app.scopes_update.jsx#L10-L19)
- [webhooks.app.uninstalled.jsx:11-13](file://app/routes/webhooks.app.uninstalled.jsx#L11-L13)

### Session Data Encryption
- The Session model does not define explicit encryption directives in the schema.
- Consider encrypting sensitive fields (such as accessToken and refreshToken) at rest using database-level encryption or application-level encryption before persisting to the database.
- Ensure encryption keys are managed securely and rotated periodically.

[No sources needed since this section provides general guidance]

### Persistence Across Application Restarts and Scaling
- Sessions are persisted in the database via PrismaSessionStorage, ensuring continuity across restarts.
- For horizontal scaling, use a shared database backend (e.g., PostgreSQL or MySQL) instead of SQLite to ensure all instances can access the same session data.
- The Prisma client connection pattern supports production environments with proper connection pooling.

**Section sources**
- [db.server.js:1-12](file://app/db.server.js#L1-L12)
- [schema.prisma:11-14](file://prisma/schema.prisma#L11-L14)

### Webhook Handling for Session Updates and Cleanup
- Scopes update webhook:
  - Updates the session’s scope field to reflect current permissions.
- Uninstall webhook:
  - Deletes all sessions associated with the shop to clean up stale data.

```mermaid
sequenceDiagram
participant SH as "Shopify Platform"
participant WH as "webhooks.app.scopes_update.jsx"
participant DB as "db.server.js"
participant PRISMA as "Prisma Client"
SH->>WH : "POST /webhooks/app/scopes_update"
WH->>PRISMA : "Update session.scope"
PRISMA->>DB : "Persist change"
DB-->>PRISMA : "OK"
```

**Diagram sources**
- [webhooks.app.scopes_update.jsx:10-19](file://app/routes/webhooks.app.scopes_update.jsx#L10-L19)

**Section sources**
- [webhooks.app.scopes_update.jsx:10-19](file://app/routes/webhooks.app.scopes_update.jsx#L10-L19)
- [webhooks.app.uninstalled.jsx:11-13](file://app/routes/webhooks.app.uninstalled.jsx#L11-L13)

## Dependency Analysis
The session management stack depends on:
- Shopify app runtime for OAuth and authentication
- PrismaSessionStorage for session persistence
- Prisma client and database for storage
- Webhooks for lifecycle updates

```mermaid
graph LR
SA["shopify.server.js"] --> PSS["@shopify/shopify-app-session-storage-prisma"]
PSS --> PRISMA["Prisma Client"]
PRISMA --> SCHEMA["prisma/schema.prisma"]
SCHEMA --> MIG["migration.sql"]
PRISMA --> DB["Database"]
WH1["webhooks.app.scopes_update.jsx"] --> PRISMA
WH2["webhooks.app.uninstalled.jsx"] --> PRISMA
```

**Diagram sources**
- [shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)
- [migration.sql:1-20](file://prisma/migrations/20240530213853_create_session_table/migration.sql#L1-L20)
- [webhooks.app.scopes_update.jsx:10-19](file://app/routes/webhooks.app.scopes_update.jsx#L10-L19)
- [webhooks.app.uninstalled.jsx:11-13](file://app/routes/webhooks.app.uninstalled.jsx#L11-L13)

**Section sources**
- [shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)
- [migration.sql:1-20](file://prisma/migrations/20240530213853_create_session_table/migration.sql#L1-L20)
- [webhooks.app.scopes_update.jsx:10-19](file://app/routes/webhooks.app.scopes_update.jsx#L10-L19)
- [webhooks.app.uninstalled.jsx:11-13](file://app/routes/webhooks.app.uninstalled.jsx#L11-L13)

## Performance Considerations
- Use a production-grade database (PostgreSQL/MySQL) for horizontal scaling and connection pooling.
- Ensure indexes on frequently queried fields (e.g., shop) to optimize lookups.
- Batch or defer non-critical webhook processing to reduce latency.
- Monitor token lifecycles and proactively refresh tokens before expiry to minimize re-authentication overhead.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Session not found or invalid:
  - Verify the shop parameter and ensure the session exists in the database.
  - Confirm the auth path prefix and redirect URLs match the app configuration.
- Scope mismatches:
  - Confirm the scopes update webhook updated the session’s scope field.
- Uninstall cleanup:
  - Ensure uninstall webhook deletes all sessions for the shop.
- Database connectivity:
  - Confirm Prisma client initialization and datasource configuration.

**Section sources**
- [shopify.app.toml:27-28](file://shopify.app.toml#L27-L28)
- [webhooks.app.scopes_update.jsx:10-19](file://app/routes/webhooks.app.scopes_update.jsx#L10-L19)
- [webhooks.app.uninstalled.jsx:11-13](file://app/routes/webhooks.app.uninstalled.jsx#L11-L13)
- [db.server.js:1-12](file://app/db.server.js#L1-L12)

## Conclusion
The application uses PrismaSessionStorage to persist Shopify app sessions per shop, enabling secure, multi-tenant session management. The Session model captures OAuth state, tokens, and user metadata, while webhooks keep sessions synchronized with platform events. For production, use a scalable database backend, consider encrypting sensitive fields, and monitor token lifecycles to ensure reliable, secure operation across restarts and scale.