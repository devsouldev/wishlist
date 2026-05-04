# API Reference

<cite>
**Referenced Files in This Document**
- [app/shopify.server.js](file://app/shopify.server.js)
- [app/routes.js](file://app/routes.js)
- [shopify.app.toml](file://shopify.app.toml)
- [shopify.web.toml](file://shopify.web.toml)
- [extensions/wishlist-embed/shopify.extension.toml](file://extensions/wishlist-embed/shopify.extension.toml)
- [app/routes/auth.login/route.jsx](file://app/routes/auth.login/route.jsx)
- [app/routes/webhooks.app.uninstalled.jsx](file://app/routes/webhooks.app.uninstalled.jsx)
- [app/routes/webhooks.app.scopes_update.jsx](file://app/routes/webhooks.app.scopes_update.jsx)
- [app/routes/app._index.jsx](file://app/routes/app._index.jsx)
- [app/routes/app.jsx](file://app/routes/app.jsx)
- [app/db.server.js](file://app/db.server.js)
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
This document describes the public interfaces and endpoints exposed by the Shopify application, focusing on:
- Authentication and session management
- Shopify Admin GraphQL integration patterns
- Theme extension APIs and their interaction with storefront Liquid templates
- Webhook endpoints and payload formats
- Configuration APIs and metaobject management
- Request/response schemas, examples, authentication methods, rate limiting, error codes, API versioning, and backward compatibility
- Client implementation guidelines and SDK usage

## Project Structure
The application is a Shopify app built with React Router and the Shopify App React Router adapter. It integrates with the Shopify Admin GraphQL API, manages sessions via Prisma, and exposes:
- Authentication routes under /auth
- Embedded app pages under /app
- Webhook endpoints configured in app configuration

```mermaid
graph TB
subgraph "App Runtime"
SRV["Server"]
ROUTES["React Router Routes"]
AUTH["Auth Routes (/auth/*)"]
APP["Embedded App (/app/*)"]
WEBHOOKS["Webhook Handlers (/webhooks/*)"]
end
subgraph "Shopify Integration"
SA["@shopify/shopify-app-react-router/server"]
ADMIN["Admin GraphQL API"]
WEBHOOKS_CFG["Webhook Config (shopify.app.toml)"]
end
subgraph "Persistence"
PRISMA["Prisma Client"]
DB["SQLite (dev)"]
end
SRV --> ROUTES
ROUTES --> AUTH
ROUTES --> APP
ROUTES --> WEBHOOKS
AUTH --> SA
APP --> SA
WEBHOOKS --> SA
SA --> ADMIN
SA --> PRISMA
PRISMA --> DB
WEBHOOKS_CFG --> WEBHOOKS
```

**Diagram sources**
- [app/routes.js:1-4](file://app/routes.js#L1-L4)
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)

**Section sources**
- [app/routes.js:1-4](file://app/routes.js#L1-L4)
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [shopify.app.toml:1-53](file://shopify.app.toml#L1-L53)

## Core Components
- Shopify App Configuration and Authentication
  - API version, scopes, auth path prefix, session storage, and distribution are configured in the Shopify app server initializer.
  - Exports include authentication helpers, session storage, and webhook registration utilities.

- Webhook Configuration
  - Webhooks are declared in the app configuration with topics and URIs.
  - Two webhook handlers are present: app/uninstalled and app/scopes_update.

- Admin GraphQL Integration
  - The embedded app demonstrates Admin GraphQL mutations for product creation, bulk variant updates, and metaobject upsert.

- Theme Extension
  - A theme extension is defined with a type and uid, enabling integration with storefront Liquid templates.

**Section sources**
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- [app/routes/webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)
- [app/routes/webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)
- [app/routes/app._index.jsx:13-127](file://app/routes/app._index.jsx#L13-L127)
- [extensions/wishlist-embed/shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)

## Architecture Overview
The app orchestrates authentication, session management, Admin GraphQL operations, and webhook handling. The following sequence illustrates a typical Admin GraphQL mutation flow executed by the embedded app.

```mermaid
sequenceDiagram
participant Client as "Embedded App UI"
participant Route as "app._index.jsx"
participant Auth as "authenticate.admin"
participant Admin as "Admin GraphQL API"
Client->>Route : "POST /app" (Generate Product)
Route->>Auth : "Authenticate Admin Session"
Auth-->>Route : "Authenticated Admin Context"
Route->>Admin : "GraphQL Mutation (productCreate)"
Admin-->>Route : "Product Response"
Route->>Admin : "GraphQL Mutation (productVariantsBulkUpdate)"
Admin-->>Route : "Variant Response"
Route->>Admin : "GraphQL Mutation (metaobjectUpsert)"
Admin-->>Route : "Metaobject Response"
Route-->>Client : "Structured JSON Results"
```

**Diagram sources**
- [app/routes/app._index.jsx:7-127](file://app/routes/app._index.jsx#L7-L127)
- [app/shopify.server.js:30-31](file://app/shopify.server.js#L30-L31)

## Detailed Component Analysis

### Authentication and Session Management APIs
- Purpose
  - Authenticate and authorize requests to protected app routes and Admin GraphQL operations.
  - Manage persistent sessions for shops, including scopes, tokens, and user metadata.

- Configuration
  - API version: October 2025
  - Auth path prefix: /auth
  - Session storage: Prisma-backed
  - Scopes: read_products, write_products, write_metaobjects, write_metaobject_definitions, read_themes, read_customers, write_customers
  - Distribution: App Store

- Endpoints
  - GET /auth/login
    - Purpose: Initiate the OAuth login flow for a shop.
    - Method: GET
    - Authentication: None (redirects to Shopify OAuth)
    - Response: Redirect to Shopify OAuth consent flow
    - Notes: The route handler delegates to the Shopify authentication helper.

  - POST /auth/login
    - Purpose: Handle OAuth callback and finalize login.
    - Method: POST
    - Authentication: None (processed by Shopify auth middleware)
    - Response: Redirect to embedded app home
    - Notes: The route handler delegates to the Shopify authentication helper and surfaces errors.

- Session Storage Model
  - Fields include identifiers, shop domain, state, online/offline flags, scopes, expiration timestamps, access tokens, user profile attributes, and refresh tokens.

- Example Requests and Responses
  - GET /auth/login
    - Request: No body
    - Response: 302 Found to Shopify OAuth URL
  - POST /auth/login
    - Request: Form-encoded shop domain
    - Response: 302 Found to app home or error payload

- Error Codes
  - 401 Unauthorized: Missing or invalid session
  - 403 Forbidden: Insufficient scopes
  - 422 Unprocessable Entity: Malformed shop domain
  - 500 Internal Server Error: Session storage failure

- Rate Limiting
  - Not explicitly configured in code; rely on Shopify platform limits.

- Backward Compatibility
  - API version set to October 2025; ensure Admin GraphQL queries align with this version.

**Section sources**
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [app/routes/auth.login/route.jsx:7-19](file://app/routes/auth.login/route.jsx#L7-L19)
- [prisma/schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)
- [shopify.app.toml:23-25](file://shopify.app.toml#L23-L25)

### Admin GraphQL Integration Patterns
- Purpose
  - Demonstrate Admin GraphQL mutations for product creation, bulk variant updates, and metaobject management.

- Endpoints
  - POST /app (action)
    - Purpose: Execute Admin GraphQL mutations and return structured JSON.
    - Method: POST
    - Authentication: Requires admin session
    - Request Body: None (mutation variables are constructed in-code)
    - Response: JSON containing product, variants, and metaobject results
    - Notes: Uses the Admin context from authentication

- Example Requests and Responses
  - POST /app
    - Request: No body; executes multiple Admin GraphQL mutations
    - Response: JSON with nested product, variants, and metaobject data

- Error Handling
  - User errors from metaobjectUpsert are captured and returned alongside successful data.

- Backward Compatibility
  - Queries use explicit Admin GraphQL API versioning via the app configuration.

**Section sources**
- [app/routes/app._index.jsx:13-127](file://app/routes/app._index.jsx#L13-L127)
- [app/shopify.server.js:13-13](file://app/shopify.server.js#L13-L13)

### Webhook Endpoints
- Configuration
  - Webhook API version: 2026-07
  - Topics and URIs:
    - app/uninstalled → /webhooks/app/uninstalled
    - app/scopes_update → /webhooks/app/scopes_update

- Endpoint: POST /webhooks/app/uninstalled
  - Purpose: Clean up sessions when a shop uninstalls the app.
  - Method: POST
  - Authentication: Shopify-signed webhook verified by authenticate.webhook
  - Request Body: Shopify webhook payload (JSON)
  - Response: 200 OK empty body
  - Behavior: Deletes all sessions for the shop if the session still exists

- Endpoint: POST /webhooks/app/scopes_update
  - Purpose: Update stored scopes when merchant grants or revokes permissions.
  - Method: POST
  - Authentication: Shopify-signed webhook verified by authenticate.webhook
  - Request Body: Shopify webhook payload (JSON)
  - Response: 200 OK empty body
  - Behavior: Updates the session’s scope field to the current scope string

- Payload Formats
  - app/uninstalled
    - Fields: shop, session, topic, payload (not used)
  - app/scopes_update
    - Fields: shop, session, topic, payload (contains current scope)

- Error Handling
  - Idempotent behavior: Repeated deliveries are safe; handler checks for existing session before updating/deleting.

**Section sources**
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- [app/routes/webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)
- [app/routes/webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)

### Theme Extension APIs
- Purpose
  - Extend the Shopify theme to render content via Liquid templates and embed assets.

- Configuration
  - Extension type: theme
  - UID: unique identifier for the extension

- Interaction with Storefront Liquid Templates
  - Blocks and snippets under the extension define rendering logic and reusable components for the theme.
  - Assets (CSS/JS) are bundled and served by Shopify.

- Example Usage
  - Embed a block or snippet in a theme template to render dynamic content.

**Section sources**
- [extensions/wishlist-embed/shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)

### Configuration APIs and Metaobject Management
- Configuration
  - Access scopes: read_products, write_products, write_metaobjects, write_metaobject_definitions, read_themes, read_customers, write_customers
  - Metaobject definitions and fields are declared in the app configuration.

- Metaobject Management Endpoints
  - POST /app (action)
    - Purpose: Upsert a metaobject entry using Admin GraphQL.
    - Method: POST
    - Authentication: Requires admin session
    - Request Body: None (variables constructed in-code)
    - Response: JSON with metaobject data and userErrors if any

- Example Requests and Responses
  - POST /app
    - Request: No body; constructs variables for metaobjectUpsert
    - Response: JSON with metaobject fields and optional userErrors

- Error Handling
  - userErrors array captures validation or constraint failures during upsert.

**Section sources**
- [shopify.app.toml:23-53](file://shopify.app.toml#L23-L53)
- [app/routes/app._index.jsx:81-120](file://app/routes/app._index.jsx#L81-L120)

## Dependency Analysis
The following diagram shows key dependencies among components and external systems.

```mermaid
graph LR
A["app/shopify.server.js"] --> B["@shopify/shopify-app-react-router/server"]
A --> C["PrismaSessionStorage"]
C --> D["prisma/schema.prisma"]
D --> E["app/db.server.js"]
F["app/routes/app._index.jsx"] --> A
F --> G["Admin GraphQL API"]
H["app/routes/webhooks.app.uninstalled.jsx"] --> A
I["app/routes/webhooks.app.scopes_update.jsx"] --> A
J["shopify.app.toml"] --> H
J --> I
K["extensions/wishlist-embed/shopify.extension.toml"] --> L["Theme Blocks/Assets"]
```

**Diagram sources**
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [prisma/schema.prisma:1-35](file://prisma/schema.prisma#L1-L35)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [app/routes/app._index.jsx:1-127](file://app/routes/app._index.jsx#L1-L127)
- [app/routes/webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)
- [app/routes/webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- [extensions/wishlist-embed/shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)

**Section sources**
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [prisma/schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [app/routes/app._index.jsx:1-127](file://app/routes/app._index.jsx#L1-L127)
- [app/routes/webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)
- [app/routes/webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- [extensions/wishlist-embed/shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)

## Performance Considerations
- Minimize Admin GraphQL round-trips by batching operations where possible.
- Cache non-sensitive data locally in the embedded app to reduce repeated network calls.
- Use pagination for large datasets when extending queries.
- Monitor webhook delivery latency and implement idempotency to avoid redundant work.

## Troubleshooting Guide
- Authentication Failures
  - Symptom: 401 Unauthorized on /app routes
  - Cause: Missing or expired admin session
  - Resolution: Trigger /auth/login again; verify scopes and session storage

- Webhook Delivery Issues
  - Symptom: Repeated invocations or missing session cleanup
  - Cause: Idempotent design; handler expects potential duplicates
  - Resolution: Confirm session deletion/update logic; verify webhook signatures

- GraphQL Errors
  - Symptom: userErrors in metaobjectUpsert
  - Cause: Validation or constraint violations
  - Resolution: Inspect userErrors and adjust metaobject fields accordingly

- Database Errors
  - Symptom: 500 Internal Server Error during session operations
  - Cause: SQLite or Prisma client issues
  - Resolution: Check Prisma schema and migration status; verify connection string

**Section sources**
- [app/routes/webhooks.app.uninstalled.jsx:9-13](file://app/routes/webhooks.app.uninstalled.jsx#L9-L13)
- [app/routes/webhooks.app.scopes_update.jsx:10-19](file://app/routes/webhooks.app.scopes_update.jsx#L10-L19)
- [app/routes/app._index.jsx:95-99](file://app/routes/app._index.jsx#L95-L99)
- [prisma/schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)

## Conclusion
This API reference outlines the public interfaces of the Shopify application, including authentication, Admin GraphQL operations, webhooks, and theme extension integration. By adhering to the documented patterns and configurations, developers can build reliable integrations and maintain backward compatibility with the chosen API version.

## Appendices

### API Versioning and Backward Compatibility
- Admin GraphQL API version: October 2025
- Webhook API version: 2026-07
- Recommendations:
  - Pin API versions in production
  - Test Admin GraphQL queries against the configured version
  - Monitor breaking changes in Shopify release notes

**Section sources**
- [app/shopify.server.js:13-13](file://app/shopify.server.js#L13-L13)
- [shopify.app.toml:13-13](file://shopify.app.toml#L13-L13)

### Client Implementation Guidelines and SDK Usage
- Use the Shopify App React Router adapter for authentication and Admin GraphQL access.
- For embedded apps, wrap UI with AppProvider and leverage App Bridge for navigation and intents.
- For webhooks, ensure signature verification via the provided authenticate.webhook helper.
- For session persistence, configure PrismaSessionStorage with the app’s Prisma client.

**Section sources**
- [app/routes/app.jsx:13-24](file://app/routes/app.jsx#L13-L24)
- [app/routes/webhooks.app.uninstalled.jsx:5-5](file://app/routes/webhooks.app.uninstalled.jsx#L5-L5)
- [app/routes/webhooks.app.scopes_update.jsx:5-5](file://app/routes/webhooks.app.scopes_update.jsx#L5-L5)