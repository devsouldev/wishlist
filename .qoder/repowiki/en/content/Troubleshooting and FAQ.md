# Troubleshooting and FAQ

<cite>
**Referenced Files in This Document**
- [README.md](file://README.md)
- [package.json](file://package.json)
- [shopify.app.toml](file://shopify.app.toml)
- [app/shopify.server.js](file://app/shopify.server.js)
- [app/db.server.js](file://app/db.server.js)
- [prisma/schema.prisma](file://prisma/schema.prisma)
- [prisma/migrations/20240530213853_create_session_table/migration.sql](file://prisma/migrations/20240530213853_create_session_table/migration.sql)
- [app/routes/auth.login/route.jsx](file://app/routes/auth.login/route.jsx)
- [app/routes/auth.login/error.server.jsx](file://app/routes/auth.login/error.server.jsx)
- [app/routes/auth.$/(boundary).jsx](file://app/routes/auth.$/(boundary).jsx)
- [app/routes/webhooks.app.uninstalled.jsx](file://app/routes/webhooks.app.uninstalled.jsx)
- [app/routes/webhooks.app.scopes_update.jsx](file://app/routes/webhooks.app.scopes_update.jsx)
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
This document provides comprehensive troubleshooting guidance and a focused FAQ for a Shopify app built with React Router and the Shopify App React Router server package. It covers database initialization and Prisma engine compatibility, navigation and redirect pitfalls in embedded apps and iframes, webhook configuration and HMAC validation, authentication and session management, GraphQL API troubleshooting, debugging strategies for development and production, platform-specific compatibility notes, and best practices for error handling and user feedback.

## Project Structure
The repository follows a React Router-based Shopify app layout:
- Server-side configuration and authentication are centralized in the Shopify server module.
- Database access is handled via Prisma with a SQLite datasource by default.
- Webhook handlers live under app/routes/webhooks.*.
- Authentication routes handle login and boundary protection for embedded contexts.
- App configuration and scopes are defined in the app configuration files.

```mermaid
graph TB
subgraph "App Runtime"
SRV["Server (React Router)"]
SHOPIFY["Shopify Server Module<br/>app/shopify.server.js"]
DB["Prisma Client<br/>app/db.server.js"]
SCHEMA["Prisma Schema<br/>prisma/schema.prisma"]
end
subgraph "Config"
TOML["App Config<br/>shopify.app.toml"]
PKG["Package Scripts<br/>package.json"]
end
subgraph "Routes"
AUTH_LOGIN["Auth Login Route<br/>app/routes/auth.login/route.jsx"]
AUTH_BOUNDARY["Auth Boundary Route<br/>app/routes/auth.$/(boundary).jsx"]
WH_UNINSTALL["Webhook Uninstall Handler<br/>app/routes/webhooks.app.uninstalled.jsx"]
WH_SCOPES["Webhook Scopes Update Handler<br/>app/routes/webhooks.app.scopes_update.jsx"]
end
SRV --> SHOPIFY
SHOPIFY --> DB
DB --> SCHEMA
SRV --> AUTH_LOGIN
SRV --> AUTH_BOUNDARY
SRV --> WH_UNINSTALL
SRV --> WH_SCOPES
TOML --> SHOPIFY
PKG --> SRV
```

**Diagram sources**
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [prisma/schema.prisma:1-35](file://prisma/schema.prisma#L1-L35)
- [shopify.app.toml:1-53](file://shopify.app.toml#L1-L53)
- [package.json:1-72](file://package.json#L1-L72)
- [app/routes/auth.login/route.jsx:1-48](file://app/routes/auth.login/route.jsx#L1-L48)
- [app/routes/auth.$/(boundary).jsx](file://app/routes/auth.$/(boundary).jsx#L1-L13)
- [app/routes/webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)
- [app/routes/webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)

**Section sources**
- [README.md:1-238](file://README.md#L1-L238)
- [package.json:1-72](file://package.json#L1-L72)
- [shopify.app.toml:1-53](file://shopify.app.toml#L1-L53)
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [prisma/schema.prisma:1-35](file://prisma/schema.prisma#L1-L35)

## Core Components
- Shopify server configuration initializes authentication, session storage, API version, scopes, and optional custom shop domains. It integrates Prisma-backed session storage and sets distribution and future flags.
- Prisma client is initialized with development safeguards and exposes a singleton for consistent usage.
- Prisma schema defines a Session model suitable for storing shop sessions and tokens.
- Authentication routes provide login UI and boundary handling for embedded contexts.
- Webhook routes handle app uninstallation and scopes update events, updating stored sessions accordingly.

**Section sources**
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [prisma/schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)
- [app/routes/auth.login/route.jsx:1-48](file://app/routes/auth.login/route.jsx#L1-L48)
- [app/routes/auth.$/(boundary).jsx](file://app/routes/auth.$/(boundary).jsx#L1-L13)
- [app/routes/webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)
- [app/routes/webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)

## Architecture Overview
The runtime architecture ties together the Shopify server module, Prisma session storage, and route handlers. Authentication and webhook flows rely on the Shopify server module’s authenticate helpers, while database operations are performed via Prisma.

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant RR as "React Router Server"
participant Shopify as "Shopify Server Module"
participant DB as "Prisma Client"
Browser->>RR : "GET /auth/login"
RR->>Shopify : "login(request)"
Shopify-->>RR : "Redirect or error"
RR-->>Browser : "Response"
Browser->>RR : "POST /auth/login"
RR->>Shopify : "login(request)"
Shopify-->>RR : "Result with errors"
RR-->>Browser : "Render form with errors"
Browser->>RR : "Authenticated request"
RR->>Shopify : "authenticate.admin(request)"
Shopify-->>RR : "{ admin, session }"
RR->>DB : "Read/Write session data"
DB-->>RR : "Result"
RR-->>Browser : "Response"
```

**Diagram sources**
- [app/routes/auth.login/route.jsx:7-19](file://app/routes/auth.login/route.jsx#L7-L19)
- [app/routes/auth.$/(boundary).jsx](file://app/routes/auth.$/(boundary).jsx#L4-L12)
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)

## Detailed Component Analysis

### Database Initialization and Session Storage
- The Prisma schema defines a Session model with fields for shop, state, online flag, scopes, expiry, access tokens, user metadata, and refresh tokens.
- The migration SQL confirms the Session table structure, including primary key and optional fields.
- The Prisma client is initialized with development safeguards to prevent multiple instances and is exported for use across the app.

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
- [prisma/migrations/20240530213853_create_session_table/migration.sql:1-21](file://prisma/migrations/20240530213853_create_session_table/migration.sql#L1-L21)

**Section sources**
- [prisma/schema.prisma:1-35](file://prisma/schema.prisma#L1-L35)
- [prisma/migrations/20240530213853_create_session_table/migration.sql:1-21](file://prisma/migrations/20240530213853_create_session_table/migration.sql#L1-L21)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)

### Authentication and Navigation in Embedded Apps
- Embedded apps must preserve the user session within iframes. The guidance emphasizes using React Router Link or Polaris components, the redirect returned by authenticate.admin, and useSubmit for submissions.
- The boundary route ensures proper headers and context for embedded authentication.

```mermaid
flowchart TD
Start(["Embedded Navigation"]) --> UseLink["Use React Router Link or Polaris Link"]
UseLink --> UseAuthRedirect["Use redirect from authenticate.admin"]
UseAuthRedirect --> UseSubmit["Use useSubmit for forms"]
UseSubmit --> End(["Preserves Session"])
```

**Diagram sources**
- [README.md:143-151](file://README.md#L143-L151)
- [app/routes/auth.$/(boundary).jsx](file://app/routes/auth.$/(boundary).jsx#L10-L12)

**Section sources**
- [README.md:143-151](file://README.md#L143-L151)
- [app/routes/auth.$/(boundary).jsx](file://app/routes/auth.$/(boundary).jsx#L1-L13)

### Webhook Configuration and HMAC Validation
- App-specific webhooks defined in the app configuration file are preferred over admin-created ones to ensure HMAC validation succeeds.
- Webhook handlers receive authentication context and update or clean up session data as needed.

```mermaid
sequenceDiagram
participant Shopify as "Shopify Admin"
participant App as "Webhook Endpoint"
participant ShopifyAuth as "Shopify Authenticate"
participant DB as "Prisma Client"
Shopify->>App : "HTTP POST webhook"
App->>ShopifyAuth : "authenticate.webhook(request)"
ShopifyAuth-->>App : "{ shop, session, topic, payload }"
alt "Uninstall"
App->>DB : "deleteMany({ where : { shop } })"
else "Scopes Update"
App->>DB : "update({ where : { id : session.id }, data : { scope } })"
end
App-->>Shopify : "200 OK"
```

**Diagram sources**
- [app/routes/webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)
- [app/routes/webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)
- [app/shopify.server.js:30-33](file://app/shopify.server.js#L30-L33)

**Section sources**
- [README.md:153-179](file://README.md#L153-L179)
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- [app/routes/webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)
- [app/routes/webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)

### Authentication Issues: JWT Expiration and Session Management
- JWT “nbf” timestamp errors indicate clock skew or expired tokens. Ensure automatic time synchronization on developer machines.
- Session storage uses Prisma-backed session storage; ensure the database is initialized and reachable.

**Section sources**
- [README.md:196-198](file://README.md#L196-L198)
- [app/shopify.server.js:7-17](file://app/shopify.server.js#L7-L17)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)

### GraphQL API Troubleshooting
- The GraphQL hints extension defaults to Admin API; adjust configuration if targeting Storefront or third-party APIs.
- Authentication for GraphQL requests relies on the Shopify server authenticate.admin helper.

**Section sources**
- [README.md:181-188](file://README.md#L181-L188)
- [app/shopify.server.js:30-33](file://app/shopify.server.js#L30-L33)

### Platform-Specific Compatibility: Prisma Engine on Windows ARM64
- If Prisma engine binaries are incompatible, switch to binary engine mode via an environment variable.

**Section sources**
- [README.md:204-217](file://README.md#L204-L217)

### Extension Embed Context
- The theme extension configuration indicates the embed type for the wishlist extension.

**Section sources**
- [extensions/wishlist-embed/shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)

## Dependency Analysis
- The app depends on the Shopify server package for authentication and session management, Prisma client for database operations, and React Router for routing.
- Scripts orchestrate setup, build, and deployment, including Prisma generation and migration deployment.

```mermaid
graph LR
PKG["package.json scripts"] --> PRISMA_GEN["prisma generate"]
PKG --> MIGRATE["prisma migrate deploy"]
PKG --> BUILD["react-router build"]
PKG --> DEV["shopify app dev"]
APP["app/shopify.server.js"] --> PRISMA["@shopify/shopify-app-session-storage-prisma"]
APP --> ROUTER["React Router"]
APP --> SHOPIFY_PKG["@shopify/shopify-app-react-router/server"]
DB["app/db.server.js"] --> PRISMA_CLIENT["@prisma/client"]
DB --> SCHEMA["prisma/schema.prisma"]
```

**Diagram sources**
- [package.json:4-20](file://package.json#L4-L20)
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [prisma/schema.prisma:1-35](file://prisma/schema.prisma#L1-L35)

**Section sources**
- [package.json:1-72](file://package.json#L1-L72)
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [prisma/schema.prisma:1-35](file://prisma/schema.prisma#L1-L35)

## Performance Considerations
- Prefer app-specific webhooks declared in the app configuration to reduce per-shop subscription churn and improve reliability.
- Keep database connections efficient; in production, use a scalable database provider and connection pooling.
- Minimize heavy computations in request handlers; cache where appropriate and leverage Shopify API responses judiciously.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide

### Database Initialization and Prisma Engine Compatibility
- Symptom: “table does not exist” errors when querying sessions.
  - Cause: Missing database tables.
  - Fix: Run the setup script to generate Prisma client and apply migrations.
  - References:
    - [README.md:133-142](file://README.md#L133-L142)
    - [package.json:14-14](file://package.json#L14-L14)

- Symptom: Prisma engine binary not compatible (Windows).
  - Cause: Incompatible native engine binary.
  - Fix: Set the environment variable to force binary engine mode.
  - References:
    - [README.md:204-217](file://README.md#L204-L217)

**Section sources**
- [README.md:133-142](file://README.md#L133-L142)
- [README.md:204-217](file://README.md#L204-L217)
- [package.json:14-14](file://package.json#L14-L14)

### Navigation and Redirect Issues in Embedded Apps and iFrames
- Symptom: Navigation or redirects break embedded app behavior.
  - Causes:
    - Using raw anchor links or React Router redirects instead of the redirect returned by authenticate.admin.
    - Not using useSubmit for form submissions in embedded contexts.
  - Fixes:
    - Use Link from React Router or Polaris.
    - Use the redirect from authenticate.admin.
    - Use useSubmit for forms.
  - References:
    - [README.md:143-151](file://README.md#L143-L151)
    - [app/routes/auth.$/(boundary).jsx](file://app/routes/auth.$/(boundary).jsx#L10-L12)

**Section sources**
- [README.md:143-151](file://README.md#L143-L151)
- [app/routes/auth.$/(boundary).jsx](file://app/routes/auth.$/(boundary).jsx#L1-L13)

### Webhook Configuration and HMAC Validation Failures
- Symptom: Admin-created webhooks fail HMAC validation.
  - Cause: Admin-created subscriptions are not signed with the app’s secret key.
  - Fix: Define app-specific webhooks in the app configuration file and redeploy.
  - References:
    - [README.md:169-173](file://README.md#L169-L173)
    - [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)

- Symptom: Admin object undefined when testing with the CLI.
  - Cause: CLI triggers events with a valid but non-existent shop context.
  - Fix: Use CLI-triggered events for initial experimentation; test real scenarios post-install.
  - References:
    - [README.md:175-179](file://README.md#L175-L179)

**Section sources**
- [README.md:169-179](file://README.md#L169-L179)
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)

### Authentication and Session Management Problems
- Symptom: Consistently failing JWT “nbf” timestamp checks.
  - Cause: Clock skew on the developer machine.
  - Fix: Enable automatic time/date synchronization.
  - References:
    - [README.md:196-198](file://README.md#L196-L198)

- Symptom: Login form errors for missing or invalid shop domain.
  - Cause: Missing input or invalid format.
  - Fix: Validate input and surface user-friendly messages.
  - References:
    - [app/routes/auth.login/route.jsx:21-47](file://app/routes/auth.login/route.jsx#L21-L47)
    - [app/routes/auth.login/error.server.jsx:3-11](file://app/routes/auth.login/error.server.jsx#L3-L11)

**Section sources**
- [README.md:196-198](file://README.md#L196-L198)
- [app/routes/auth.login/route.jsx:1-48](file://app/routes/auth.login/route.jsx#L1-L48)
- [app/routes/auth.login/error.server.jsx:1-12](file://app/routes/auth.login/error.server.jsx#L1-L12)

### GraphQL API Troubleshooting
- Symptom: Incorrect GraphQL hints pointing to Admin API.
  - Cause: Default extension behavior.
  - Fix: Adjust GraphQL configuration for Storefront or third-party APIs.
  - References:
    - [README.md:181-188](file://README.md#L181-L188)

**Section sources**
- [README.md:181-188](file://README.md#L181-L188)

### Debugging Strategies: Development and Production
- Development:
  - Use localhost-based development to test streaming responses accurately.
  - Verify environment variables and ensure NODE_ENV is set appropriately for production builds.
  - References:
    - [README.md:190-194](file://README.md#L190-L194)
    - [README.md:129-129](file://README.md#L129-L129)

- Production:
  - Ensure a production-grade database is configured and reachable.
  - Confirm app-specific webhooks are deployed via the app configuration.
  - References:
    - [README.md:80-96](file://README.md#L80-L96)
    - [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)

**Section sources**
- [README.md:129-129](file://README.md#L129-L129)
- [README.md:190-194](file://README.md#L190-L194)
- [README.md:80-96](file://README.md#L80-L96)
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)

### Best Practices for Error Handling and User Feedback
- Surface actionable messages for login errors (e.g., missing or invalid shop domain).
- Log webhook events and handle idempotency gracefully (e.g., repeated uninstall events).
- Validate inputs early and return structured errors to the UI.
- References:
  - [app/routes/auth.login/error.server.jsx:3-11](file://app/routes/auth.login/error.server.jsx#L3-L11)
  - [app/routes/webhooks.app.uninstalled.jsx:9-13](file://app/routes/webhooks.app.uninstalled.jsx#L9-L13)

**Section sources**
- [app/routes/auth.login/error.server.jsx:1-12](file://app/routes/auth.login/error.server.jsx#L1-L12)
- [app/routes/webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)

## Conclusion
This guide consolidates practical solutions for common Shopify app development issues across database initialization, embedded navigation, webhook configuration, authentication, GraphQL, and deployment. By following the referenced configurations and best practices, you can improve reliability, maintainability, and user experience.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Frequently Asked Questions (FAQ)
- How do I initialize the database for the first time?
  - Run the setup script to generate Prisma client and apply migrations.
  - Reference: [README.md:133-142](file://README.md#L133-L142), [package.json:14-14](file://package.json#L14-L14)

- Why do my webhooks fail HMAC validation?
  - Admin-created webhooks are not signed with your app secret. Use app-specific webhooks in the app configuration.
  - Reference: [README.md:169-173](file://README.md#L169-L173), [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)

- How do I keep embedded navigation working in iframes?
  - Use React Router Link/Polaris Link, the redirect from authenticate.admin, and useSubmit for forms.
  - Reference: [README.md:143-151](file://README.md#L143-L151)

- What should I do about JWT “nbf” timestamp errors?
  - Ensure your system clock is synchronized.
  - Reference: [README.md:196-198](file://README.md#L196-L198)

- How do I configure app-specific webhooks?
  - Declare them in the app configuration file and redeploy.
  - Reference: [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)

- How do I handle uninstall and scopes update webhooks?
  - Update or delete session records based on the webhook context.
  - References:
    - [app/routes/webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)
    - [app/routes/webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)

- How do I connect to a production database?
  - Choose a supported provider and update the Prisma datasource accordingly.
  - Reference: [README.md:80-96](file://README.md#L80-L96)

- How do I debug streaming responses locally?
  - Use localhost-based development instead of cloudflare tunnels for accurate streaming behavior.
  - Reference: [README.md:190-194](file://README.md#L190-L194)

**Section sources**
- [README.md:133-142](file://README.md#L133-L142)
- [README.md:143-151](file://README.md#L143-L151)
- [README.md:169-173](file://README.md#L169-L173)
- [README.md:190-194](file://README.md#L190-L194)
- [README.md:196-198](file://README.md#L196-L198)
- [README.md:80-96](file://README.md#L80-L96)
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- [app/routes/webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)
- [app/routes/webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)