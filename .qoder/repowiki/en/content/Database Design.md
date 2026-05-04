# Database Design

<cite>
**Referenced Files in This Document**
- [schema.prisma](file://prisma/schema.prisma)
- [migration.sql](file://prisma/migrations/20240530213853_create_session_table/migration.sql)
- [db.server.js](file://app/db.server.js)
- [shopify.server.js](file://app/shopify.server.js)
- [package.json](file://package.json)
- [README.md](file://README.md)
- [route.jsx](file://app/routes/auth.login/route.jsx)
- [auth.$.jsx](file://app/routes/auth.$.jsx)
- [scopes_update.jsx](file://app/routes/webhooks.app.scopes_update.jsx)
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
10. [Appendices](#appendices)

## Introduction
This document provides comprehensive database design documentation for the Prisma schema used by the application. It focuses on the Session model that stores authentication state for Shopify app sessions, explains the database schema, migration management, data access patterns, and operational guidance for production deployments. It also covers performance considerations, security and privacy requirements, and scaling recommendations.

## Project Structure
The database layer is centered around Prisma with a single model (Session) and a generated client. Authentication state is persisted using a Prisma-backed session storage adapter integrated with the Shopify app framework. The setup includes:
- Prisma schema defining the Session model and datasource configuration
- A single migration that creates the Session table
- A Prisma client wrapper for Node.js environments
- Shopify app configuration wiring Prisma session storage
- Scripts to generate Prisma client and apply migrations during setup

```mermaid
graph TB
subgraph "Application Layer"
A["Routes<br/>auth.login/route.jsx"]
B["Routes<br/>auth.$.jsx"]
C["Webhooks<br/>webhooks.app.scopes_update.jsx"]
end
subgraph "Authentication & Session"
D["shopify.server.js<br/>PrismaSessionStorage(prisma)"]
E["Prisma Client<br/>db.server.js"]
end
subgraph "Database Layer"
F["Prisma Schema<br/>schema.prisma"]
G["Migration<br/>20240530213853_create_session_table/migration.sql"]
H["SQLite Database<br/>dev.sqlite"]
end
A --> D
B --> D
C --> E
D --> E
E --> F
F --> G
G --> H
```

**Diagram sources**
- [schema.prisma:11-34](file://prisma/schema.prisma#L11-L34)
- [migration.sql:1-21](file://prisma/migrations/20240530213853_create_session_table/migration.sql#L1-L21)
- [db.server.js:1-12](file://app/db.server.js#L1-L12)
- [shopify.server.js:7-17](file://app/shopify.server.js#L7-L17)
- [route.jsx:1-48](file://app/routes/auth.login/route.jsx#L1-L48)
- [auth.$.jsx:1-13](file://app/routes/auth.$.jsx#L1-L13)
- [scopes_update.jsx:1-22](file://app/routes/webhooks.app.scopes_update.jsx#L1-L22)

**Section sources**
- [schema.prisma:11-34](file://prisma/schema.prisma#L11-L34)
- [migration.sql:1-21](file://prisma/migrations/20240530213853_create_session_table/migration.sql#L1-L21)
- [db.server.js:1-12](file://app/db.server.js#L1-L12)
- [shopify.server.js:7-17](file://app/shopify.server.js#L7-L17)
- [package.json:14](file://package.json#L14)
- [README.md:80-96](file://README.md#L80-L96)

## Core Components
- Prisma Schema: Defines the Session model and datasource provider. The schema currently targets SQLite with a local file URL for development.
- Session Model: Represents authenticated sessions for Shopify app users, storing identifiers, tokens, user attributes, and optional metadata.
- Prisma Client Wrapper: Provides a singleton PrismaClient instance with environment-aware initialization.
- PrismaSessionStorage: Integrates the Shopify app authentication flow with the Session model for secure, durable session persistence.
- Migration: A single SQL migration that creates the Session table with appropriate columns and defaults.

Key responsibilities:
- Persist OAuth state and tokens for authenticated shops
- Store user profile and access scope information
- Enable secure retrieval and updates during authentication and webhook processing

**Section sources**
- [schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)
- [db.server.js:1-12](file://app/db.server.js#L1-L12)
- [shopify.server.js:7-17](file://app/shopify.server.js#L7-L17)
- [migration.sql:2-20](file://prisma/migrations/20240530213853_create_session_table/migration.sql#L2-L20)

## Architecture Overview
The authentication and session architecture integrates the Shopify app framework with Prisma-backed session storage. The flow below illustrates how routes and webhooks interact with the session store.

```mermaid
sequenceDiagram
participant U as "User Browser"
participant RL as "Route : auth.login/route.jsx"
participant RA as "Route : auth.$.jsx"
participant S as "shopify.server.js"
participant PS as "PrismaSessionStorage"
participant P as "Prisma Client"
participant DB as "SQLite/Production DB"
U->>RL : Submit shop domain
RL->>S : login(request)
S->>S : Redirect to Shopify OAuth
U->>RA : Callback after OAuth
RA->>S : authenticate.admin(request)
S->>PS : Load/create session
PS->>P : Read/Write Session
P->>DB : Execute queries
DB-->>P : Results
P-->>PS : Session data
PS-->>S : Authenticated session
S-->>RA : Continue rendering
```

**Diagram sources**
- [route.jsx:13-19](file://app/routes/auth.login/route.jsx#L13-L19)
- [auth.$.jsx:4-8](file://app/routes/auth.$.jsx#L4-L8)
- [shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [shopify.server.js:32-34](file://app/shopify.server.js#L32-L34)
- [db.server.js:1-12](file://app/db.server.js#L1-L12)
- [schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)

## Detailed Component Analysis

### Session Model
The Session model encapsulates all authentication state and user attributes required for Shopify app operations. Below is the model definition and column-level breakdown.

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

- Identity and OAuth: id, shop, state, accessToken, expires
- User Profile: userId, firstName, lastName, email, accountOwner, locale, collaborator, emailVerified
- Refresh Tokens: refreshToken, refreshTokenExpires
- Online Presence: isOnline

Data types and defaults:
- String: id, shop, state, accessToken, scope, firstName, lastName, email, locale, refreshToken
- Boolean: isOnline, accountOwner, collaborator, emailVerified (with defaults where applicable)
- BigInt: userId
- DateTime: expires, refreshTokenExpires (nullable)

Constraints and relationships:
- Single primary key: id
- No explicit foreign keys; relies on Shopify app session storage semantics

**Diagram sources**
- [schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)
- [migration.sql:2-20](file://prisma/migrations/20240530213853_create_session_table/migration.sql#L2-L20)

**Section sources**
- [schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)
- [migration.sql:2-20](file://prisma/migrations/20240530213853_create_session_table/migration.sql#L2-L20)

### Authentication State Management with Session Storage
The application uses Prisma-backed session storage to manage authentication state. The integration is configured in the Shopify app setup and leverages the Prisma client for persistence.

```mermaid
classDiagram
class PrismaSessionStorage {
+loadSession(id)
+storeSession(session)
+deleteSession(id)
+deleteSessionsByShop(shop)
}
class PrismaClient {
+session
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
PrismaClient --> SessionModel : "persists"
```

Operational behavior:
- Loading sessions by id during authentication callbacks
- Storing sessions after successful OAuth
- Deleting sessions on uninstall or scope changes via webhooks

**Diagram sources**
- [shopify.server.js:7-17](file://app/shopify.server.js#L7-L17)
- [db.server.js:1-12](file://app/db.server.js#L1-L12)
- [schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)

**Section sources**
- [shopify.server.js:7-17](file://app/shopify.server.js#L7-L17)
- [db.server.js:1-12](file://app/db.server.js#L1-L12)
- [auth.$.jsx:4-8](file://app/routes/auth.$.jsx#L4-L8)

### Data Access Patterns
Common operations observed in the codebase:
- Route-based authentication:
  - Login route initiates the OAuth flow and handles errors
  - Auth callback route authenticates the admin session and proceeds to protected content
- Webhook-driven updates:
  - Scopes update webhook updates the stored scope for the associated session
- Direct database access:
  - Webhook handler performs a targeted update to the Session model

```mermaid
sequenceDiagram
participant W as "Webhook Handler<br/>scopes_update.jsx"
participant A as "authenticate.webhook(request)"
participant D as "db.session.update"
participant P as "Prisma Client"
participant DB as "Database"
W->>A : Parse webhook payload
A-->>W : { session, topic, shop, payload }
W->>D : Update scope for session.id
D->>P : session.update(...)
P->>DB : Write change
DB-->>P : Ack
P-->>D : Result
D-->>W : Done
```

**Diagram sources**
- [scopes_update.jsx:4-19](file://app/routes/webhooks.app.scopes_update.jsx#L4-L19)
- [schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)
- [db.server.js:1-12](file://app/db.server.js#L1-L12)

**Section sources**
- [route.jsx:7-18](file://app/routes/auth.login/route.jsx#L7-L18)
- [auth.$.jsx:4-8](file://app/routes/auth.$.jsx#L4-L8)
- [scopes_update.jsx:4-19](file://app/routes/webhooks.app.scopes_update.jsx#L4-L19)

### Migration Management
The repository includes a single migration that creates the Session table. Migrations are applied during the setup phase using the project’s scripts.

```mermaid
flowchart TD
Start(["Setup"]) --> Gen["Generate Prisma Client"]
Gen --> Mig["Apply Migrations"]
Mig --> DBInit["Create Session Table"]
DBInit --> Ready(["Ready"])
```

- Migration file: Creates the Session table with primary key and nullable/optional columns as defined
- Setup script: Generates client and deploys migrations in one step

Operational notes:
- Ensure migrations are applied before runtime to avoid table-not-found errors
- For production, switch datasource provider and connection URL accordingly

**Diagram sources**
- [migration.sql:1-21](file://prisma/migrations/20240530213853_create_session_table/migration.sql#L1-L21)
- [package.json:14](file://package.json#L14)
- [README.md:133-141](file://README.md#L133-L141)

**Section sources**
- [migration.sql:1-21](file://prisma/migrations/20240530213853_create_session_table/migration.sql#L1-L21)
- [package.json:14](file://package.json#L14)
- [README.md:133-141](file://README.md#L133-L141)

### Data Lifecycle, Retention, and Cleanup
Observed lifecycle behaviors:
- Creation: Sessions are created during OAuth and stored in the Session model
- Updates: Scope updates are reflected via webhooks
- Cleanup: Uninstall webhook handler indicates removal of app data; session deletion can be performed by shop or on uninstall

Retention and cleanup guidance:
- Implement scheduled jobs to remove expired sessions based on expires and refreshTokenExpires timestamps
- On app uninstall, delete sessions for the affected shop
- Enforce data minimization: avoid storing unnecessary fields beyond what is required for authentication and minimal user profile

[No sources needed since this section provides general guidance]

### Security, Privacy, and Access Control
Security considerations derived from the codebase:
- Token storage: Access and refresh tokens are persisted; treat them as sensitive data
- Scope awareness: Store and update scopes to limit API access appropriately
- Environment separation: Use distinct datasource URLs for development and production
- Access control: Restrict access to administrative routes and webhook handlers

Privacy considerations:
- Minimize stored personal data; only persist what is necessary for authentication and user experience
- Respect user consent and compliance requirements for data processing

[No sources needed since this section provides general guidance]

### Scaling and Production Database Providers
Current configuration:
- Development: SQLite with a local file URL
- Production note: Single-instance SQLite is acceptable; otherwise choose a scalable provider

Recommended production providers (from repository guidance):
- SQL: MySQL, PostgreSQL
- Key-value: Redis
- NoSQL: MongoDB

Scaling recommendations:
- Use a managed database with replication and backups
- Consider read replicas for high-read workloads
- Implement connection pooling and circuit breakers
- Monitor query performance and index as needed

**Section sources**
- [schema.prisma:11-14](file://prisma/schema.prisma#L11-L14)
- [README.md:85-96](file://README.md#L85-L96)

## Dependency Analysis
The following diagram shows the relationships among the key components involved in session storage and authentication.

```mermaid
graph LR
R1["routes/auth.login/route.jsx"] --> S["shopify.server.js"]
R2["routes/auth.$.jsx"] --> S
WH["routes/webhooks.app.scopes_update.jsx"] --> DB["db.server.js"]
S --> PS["PrismaSessionStorage"]
PS --> P["Prisma Client"]
P --> PR["prisma/schema.prisma"]
PR --> MIG["Migration SQL"]
MIG --> DBF["SQLite/Production DB"]
```

**Diagram sources**
- [route.jsx:1-48](file://app/routes/auth.login/route.jsx#L1-L48)
- [auth.$.jsx:1-13](file://app/routes/auth.$.jsx#L1-L13)
- [scopes_update.jsx:1-22](file://app/routes/webhooks.app.scopes_update.jsx#L1-L22)
- [shopify.server.js:7-17](file://app/shopify.server.js#L7-L17)
- [db.server.js:1-12](file://app/db.server.js#L1-L12)
- [schema.prisma:11-34](file://prisma/schema.prisma#L11-L34)
- [migration.sql:1-21](file://prisma/migrations/20240530213853_create_session_table/migration.sql#L1-L21)

**Section sources**
- [shopify.server.js:7-17](file://app/shopify.server.js#L7-L17)
- [db.server.js:1-12](file://app/db.server.js#L1-L12)
- [schema.prisma:11-34](file://prisma/schema.prisma#L11-L34)
- [migration.sql:1-21](file://prisma/migrations/20240530213853_create_session_table/migration.sql#L1-L21)

## Performance Considerations
- Indexing: Consider adding indexes on frequently queried columns (e.g., shop, expires) to optimize lookups and cleanup operations
- Connection management: Use the provided Prisma client wrapper to reuse connections efficiently
- Query patterns: Prefer targeted updates (as seen in webhook handlers) to minimize overhead
- Caching: Integrate application-level caches for hot paths (e.g., recent sessions) while ensuring cache invalidation aligns with session lifecycle events
- Monitoring: Track slow queries and migration apply times during setup

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Database tables do not exist: Apply migrations using the setup script to create the Session table
- SQLite engine compatibility on Windows: Set the environment variable to force binary engine mode if encountering engine-related errors
- Embedded app navigation: Follow the documented guidance to maintain sessions within iframes

**Section sources**
- [README.md:133-141](file://README.md#L133-L141)
- [README.md:204-217](file://README.md#L204-L217)
- [README.md:143-151](file://README.md#L143-L151)

## Conclusion
The database design centers on a single, well-defined Session model that supports the Shopify app authentication lifecycle. The Prisma-backed session storage ensures durable, structured persistence of OAuth state and user attributes. With proper migration management, security hardening, and production-grade database selection, the system can scale effectively while maintaining robust authentication state management.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Appendix A: Environment Variables and Configuration
- Datasource provider and URL are defined in the Prisma schema; adjust for production environments
- The setup script generates the Prisma client and applies migrations
- Webhook subscriptions are declared in the app configuration TOML

**Section sources**
- [schema.prisma:11-14](file://prisma/schema.prisma#L11-L14)
- [package.json:14](file://package.json#L14)
- [shopify.app.toml:12-21](file://shopify.app.toml#L12-L21)