# Webhook Management

<cite>
**Referenced Files in This Document**
- [shopify.app.toml](file://shopify.app.toml)
- [shopify.web.toml](file://shopify.web.toml)
- [webhooks.app.uninstalled.jsx](file://app/routes/webhooks.app.uninstalled.jsx)
- [webhooks.app.scopes_update.jsx](file://app/routes/webhooks.app.scopes_update.jsx)
- [shopify.server.js](file://app/shopify.server.js)
- [db.server.js](file://app/db.server.js)
- [README.md](file://README.md)
- [package.json](file://package.json)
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
This document explains webhook management and event handling in the AlphaWishlist Shopify app. It covers how app-specific webhooks are configured in the application manifest, how the runtime authenticates and processes webhook requests, and how the app responds to lifecycle events such as app uninstallation and scope updates. It also provides guidance on webhook security, performance, and troubleshooting.

## Project Structure
The webhook-related implementation spans three areas:
- Manifest configuration defines app-specific webhooks and API version
- Route handlers implement the business logic for each webhook topic
- Authentication and session management integrate with the Shopify SDK

```mermaid
graph TB
subgraph "Manifest"
A["shopify.app.toml<br/>Defines app-specific webhooks"]
B["shopify.web.toml<br/>Frontend/backend roles"]
end
subgraph "Runtime"
C["app/shopify.server.js<br/>SDK initialization"]
D["app/routes/webhooks.*<br/>Route handlers"]
E["app/db.server.js<br/>Session persistence"]
end
A --> C
B --> C
C --> D
D --> E
```

**Diagram sources**
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- [shopify.web.toml:1-7](file://shopify.web.toml#L1-L7)
- [shopify.server.js:10-35](file://app/shopify.server.js#L10-L35)
- [webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)
- [webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)
- [db.server.js:1-12](file://app/db.server.js#L1-L12)

**Section sources**
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- [shopify.web.toml:1-7](file://shopify.web.toml#L1-L7)
- [shopify.server.js:10-35](file://app/shopify.server.js#L10-L35)
- [webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)
- [webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)
- [db.server.js:1-12](file://app/db.server.js#L1-L12)

## Core Components
- Webhook subscriptions configuration: Declared in the app manifest under the webhooks section, specifying topics and URIs
- Route handlers: Individual routes per topic that authenticate the request and execute business logic
- Authentication: Uses the SDK's webhook authentication to validate HMAC and extract topic, shop, and session context
- Session storage: Uses Prisma-backed session storage to persist and update session scopes

Key implementation references:
- Manifest subscriptions: [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- Route handler for app uninstall: [webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)
- Route handler for scope updates: [webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)
- SDK initialization and authentication: [shopify.server.js:10-35](file://app/shopify.server.js#L10-L35)
- Session storage: [db.server.js:1-12](file://app/db.server.js#L1-L12)

**Section sources**
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- [webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)
- [webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)
- [shopify.server.js:10-35](file://app/shopify.server.js#L10-L35)
- [db.server.js:1-12](file://app/db.server.js#L1-L12)

## Architecture Overview
The webhook flow follows a consistent pattern:
- Shopify sends an HTTP request to the configured URI
- The SDK authenticates the request and validates HMAC headers
- The route handler receives topic, shop, session, and optional payload
- Business logic executes (e.g., cleanup or scope updates)
- The handler returns an HTTP 200 response

```mermaid
sequenceDiagram
participant Shopify as "Shopify"
participant Router as "React Router"
participant Auth as "authenticate.webhook"
participant Handler as "Route Handler"
participant DB as "Prisma Session Store"
Shopify->>Router : "HTTP POST to /webhooks/app/uninstalled or /webhooks/app/scopes_update"
Router->>Auth : "Validate HMAC and parse headers"
Auth-->>Router : "{ topic, shop, session, payload }"
Router->>Handler : "Invoke action()"
Handler->>DB : "Perform database operations (optional)"
Handler-->>Router : "Response 200 OK"
Router-->>Shopify : "HTTP 200"
```

**Diagram sources**
- [webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)
- [webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)
- [shopify.server.js:30](file://app/shopify.server.js#L30)

## Detailed Component Analysis

### Webhook Subscription Configuration
- Topics and URIs are declared in the manifest under the webhooks section
- The API version is set centrally for webhook processing
- These subscriptions are app-specific and synchronized automatically when deploying

References:
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- [shopify.app.toml:13](file://shopify.app.toml#L13)

**Section sources**
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)

### Route Handler: App Uninstalled
Purpose:
- On app uninstall, clean up stored sessions for the shop
- The handler checks whether a session exists before attempting deletion

Processing logic:
- Authenticate webhook request
- Log receipt of the uninstall event
- If a session exists, delete all sessions for the shop
- Return HTTP 200

```mermaid
flowchart TD
Start(["Handler Entry"]) --> Auth["Authenticate webhook"]
Auth --> Topic{"Topic is 'app/uninstalled'?"}
Topic --> |Yes| Exists{"Session exists?"}
Topic --> |No| End(["Exit"])
Exists --> |Yes| Delete["Delete all sessions for shop"]
Exists --> |No| Skip["Skip deletion"]
Delete --> Done(["Return 200"])
Skip --> Done
End --> End
```

**Diagram sources**
- [webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)

**Section sources**
- [webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)

### Route Handler: Scope Updates
Purpose:
- Update the stored scope for the shop when app scopes change

Processing logic:
- Authenticate webhook request and extract payload
- Log receipt of the scopes update event
- If a session exists, update the stored scope to the current value
- Return HTTP 200

```mermaid
flowchart TD
Start(["Handler Entry"]) --> Auth["Authenticate webhook"]
Auth --> Topic{"Topic is 'app/scopes_update'?"}
Topic --> |Yes| Exists{"Session exists?"}
Topic --> |No| End(["Exit"])
Exists --> |Yes| Update["Update session.scope to payload.current"]
Exists --> |No| Skip["Skip update"]
Update --> Done(["Return 200"])
Skip --> Done
End --> End
```

**Diagram sources**
- [webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)

**Section sources**
- [webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)

### Authentication and Session Management
- The SDK initializes with API credentials, scopes, and session storage
- The authenticate.webhook function validates HMAC headers and extracts topic, shop, and session
- Session storage uses Prisma to persist and query sessions

References:
- [shopify.server.js:10-35](file://app/shopify.server.js#L10-L35)
- [db.server.js:1-12](file://app/db.server.js#L1-L12)

**Section sources**
- [shopify.server.js:10-35](file://app/shopify.server.js#L10-L35)
- [db.server.js:1-12](file://app/db.server.js#L1-L12)

## Dependency Analysis
- Manifest dependencies: The app manifest declares webhook subscriptions and API version
- Runtime dependencies: The SDK provides authentication and session management
- Database dependencies: Prisma-backed session storage persists session data

```mermaid
graph LR
Manifest["shopify.app.toml"] --> SDK["app/shopify.server.js"]
SDK --> Routes["app/routes/webhooks.*"]
Routes --> DB["app/db.server.js"]
SDK --> WebToml["shopify.web.toml"]
```

**Diagram sources**
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- [shopify.web.toml:1-7](file://shopify.web.toml#L1-L7)
- [shopify.server.js:10-35](file://app/shopify.server.js#L10-L35)
- [webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)
- [webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)
- [db.server.js:1-12](file://app/db.server.js#L1-L12)

**Section sources**
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- [shopify.web.toml:1-7](file://shopify.web.toml#L1-L7)
- [shopify.server.js:10-35](file://app/shopify.server.js#L10-L35)
- [webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)
- [webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)
- [db.server.js:1-12](file://app/db.server.js#L1-L12)

## Performance Considerations
- Idempotency: Webhooks can be delivered multiple times. Handlers should guard against duplicate processing (e.g., checking session existence before deletion)
- Minimal work: Keep webhook handlers lightweight; offload heavy tasks to background jobs or queues
- Retry behavior: Shopify retries failed deliveries; ensure handlers return 200 on success and avoid transient errors
- Concurrency: If scaling horizontally, ensure session storage is shared and consistent

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- HMAC validation failures
  - Cause: Requests not originating from Shopify or tampered headers
  - Resolution: Ensure the app is deployed and reachable; verify webhook URIs match the manifest; confirm HMAC validation is performed by the SDK
  - Reference: [README.md:169-173](file://README.md#L169-L173)

- Admin-created webhooks failing HMAC validation
  - Cause: Admin-created webhooks are not signed with the app's secret
  - Resolution: Prefer app-specific webhooks defined in the manifest; test with CLI-triggered events only for initial setup
  - Reference: [README.md:169-173](file://README.md#L169-L173)

- Admin object undefined on webhook events triggered by CLI
  - Cause: CLI-triggered events target a non-existent shop
  - Resolution: Use real shop events for end-to-end testing; CLI events are for initial experimentation
  - Reference: [README.md:175-179](file://README.md#L175-L179)

- Shop-specific webhook subscriptions not updating
  - Cause: afterAuth hook may not run during normal development
  - Resolution: Use app-specific webhooks in the manifest; uninstall/reinstall app to force subscription refresh if needed
  - Reference: [README.md:153-167](file://README.md#L153-L167)

Security best practices:
- Always authenticate webhook requests using the SDK's webhook authentication
- Verify HMAC headers and topic correctness
- Treat webhook handlers as public endpoints; avoid exposing sensitive operations

[No sources needed since this section provides general guidance]

## Conclusion
The AlphaWishlist app implements app-specific webhooks via the manifest, with dedicated route handlers for lifecycle events. The SDK manages authentication and HMAC validation, while Prisma-backed session storage persists state changes. Following the best practices and troubleshooting guidance ensures reliable, secure, and scalable webhook processing.