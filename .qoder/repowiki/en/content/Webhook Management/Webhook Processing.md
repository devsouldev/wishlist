# Webhook Processing

<cite>
**Referenced Files in This Document**
- [webhooks.app.uninstalled.jsx](file://app/routes/webhooks.app.uninstalled.jsx)
- [webhooks.app.scopes_update.jsx](file://app/routes/webhooks.app.scopes_update.jsx)
- [shopify.server.js](file://app/shopify.server.js)
- [db.server.js](file://app/db.server.js)
- [shopify.app.toml](file://shopify.app.toml)
- [shopify.web.toml](file://shopify.web.toml)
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
This document explains the webhook processing implementation for app lifecycle events in this Shopify application. It focuses on two webhook routes:
- App uninstallation notification
- App scope update notification

It documents the authentication flow using authenticate.webhook(), payload processing patterns, idempotency considerations, error handling, response requirements, and validation processes. It also provides implementation patterns for handling different webhook event types.

## Project Structure
The webhook routes are implemented as React Router action routes under app/routes/. They rely on the Shopify app configuration and session storage to authenticate incoming webhook requests and persist state changes.

```mermaid
graph TB
subgraph "Routes"
U["webhooks.app.uninstalled.jsx"]
S["webhooks.app.scopes_update.jsx"]
end
subgraph "App Config"
CFG["shopify.server.js"]
APP["shopify.app.toml"]
WEB["shopify.web.toml"]
end
subgraph "Persistence"
DB["db.server.js"]
end
U --> CFG
S --> CFG
CFG --> DB
APP --> CFG
WEB --> CFG
```

**Diagram sources**
- [webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)
- [webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)
- [shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [db.server.js:1-12](file://app/db.server.js#L1-L12)
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- [shopify.web.toml:3-3](file://shopify.web.toml#L3-L3)

**Section sources**
- [webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)
- [webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)
- [shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [db.server.js:1-12](file://app/db.server.js#L1-L12)
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- [shopify.web.toml:3-3](file://shopify.web.toml#L3-L3)

## Core Components
- Webhook route for app uninstallation:
  - Authenticates the webhook via authenticate.webhook().
  - Logs the event topic and shop.
  - Idempotently deletes sessions for the shop if a session exists.
  - Returns an empty HTTP 200 response.
- Webhook route for app scope updates:
  - Authenticates the webhook and extracts payload, session, topic, and shop.
  - Logs the event.
  - Updates the stored session scope to the current scope from the payload.
  - Returns an empty HTTP 200 response.

Key behaviors:
- Authentication: Both routes call authenticate.webhook(request) to validate the request signature and extract metadata.
- Payload access: The scopes update route reads payload.current to derive the updated scope string.
- Persistence: Both routes use db.session operations to delete or update session records.
- Response: Both routes return a plain Response() (HTTP 200) to acknowledge receipt.

**Section sources**
- [webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)
- [webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)
- [shopify.server.js:30-30](file://app/shopify.server.js#L30-L30)
- [db.server.js:1-12](file://app/db.server.js#L1-L12)

## Architecture Overview
The webhook processing pipeline authenticates incoming HTTP callbacks, validates signatures, and executes event-specific handlers. The handlers operate against the session store to maintain accurate state.

```mermaid
sequenceDiagram
participant Shopify as "Shopify"
participant Route as "Route Action"
participant Auth as "authenticate.webhook()"
participant DB as "db.session"
Shopify->>Route : "POST webhook callback"
Route->>Auth : "Authenticate and parse payload"
Auth-->>Route : "{ topic, shop, session, payload }"
alt "Event : app/uninstalled"
Route->>DB : "deleteMany({ where : { shop } })"
else "Event : app/scopes_update"
Route->>DB : "update({ where : { id : session.id }, data : { scope : payload.current.toString() } })"
end
Route-->>Shopify : "HTTP 200 OK"
```

**Diagram sources**
- [webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)
- [webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)
- [shopify.server.js:30-30](file://app/shopify.server.js#L30-L30)
- [db.server.js:1-12](file://app/db.server.js#L1-L12)

## Detailed Component Analysis

### Webhook Route: App Uninstalled
Purpose:
- Remove persisted sessions for a shop upon uninstallation to prevent stale data and ensure idempotent cleanup.

Processing logic:
- Authenticate webhook to obtain shop, session, and topic.
- If a session exists, delete all sessions for the shop.
- Return HTTP 200.

Idempotency:
- The handler checks whether a session exists before deleting. This prevents errors if the webhook fires multiple times after uninstallation.

Response requirement:
- Return a successful HTTP 200 response to acknowledge receipt.

```mermaid
flowchart TD
Start(["Action Entry"]) --> Auth["Call authenticate.webhook(request)"]
Auth --> Extract["Extract { shop, session, topic }"]
Extract --> Log["Log topic and shop"]
Log --> HasSession{"session exists?"}
HasSession --> |Yes| Delete["Delete sessions for shop"]
HasSession --> |No| Skip["Skip deletion"]
Delete --> Done(["Return Response()"])
Skip --> Done
```

**Diagram sources**
- [webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)

**Section sources**
- [webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)

### Webhook Route: App Scope Update
Purpose:
- Keep the stored session scope synchronized with the latest granted scopes after a permissions change.

Processing logic:
- Authenticate webhook to obtain payload, session, topic, and shop.
- If a session exists, update the stored scope field to the current scope string from the payload.
- Return HTTP 200.

Payload extraction:
- payload.current is used to derive the updated scope string.

Response requirement:
- Return a successful HTTP 200 response.

```mermaid
flowchart TD
Start(["Action Entry"]) --> Auth["Call authenticate.webhook(request)"]
Auth --> Extract["Extract { payload, session, topic, shop }"]
Extract --> Log["Log topic and shop"]
Log --> HasSession{"session exists?"}
HasSession --> |Yes| Update["Update session.scope = payload.current.toString()"]
HasSession --> |No| Skip["Skip update"]
Update --> Done(["Return Response()"])
Skip --> Done
```

**Diagram sources**
- [webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)

**Section sources**
- [webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)

### Authentication Flow Using authenticate.webhook()
- The routes import authenticate from the central Shopify configuration.
- authenticate.webhook(request) validates the webhook signature, decodes the payload, and returns:
  - topic: The webhook topic string
  - shop: The shop domain
  - session: The session object if available
  - payload: The parsed webhook payload (for supported topics)
- The implementation relies on the configured session storage and API version.

```mermaid
sequenceDiagram
participant Route as "Route Action"
participant Auth as "authenticate.webhook"
participant Shopify as "Shopify"
Route->>Auth : "request"
Auth->>Shopify : "Verify HMAC/signature"
Shopify-->>Auth : "Validated context"
Auth-->>Route : "{ topic, shop, session, payload }"
```

**Diagram sources**
- [shopify.server.js:30-30](file://app/shopify.server.js#L30-L30)
- [webhooks.app.uninstalled.jsx:5-5](file://app/routes/webhooks.app.uninstalled.jsx#L5-L5)
- [webhooks.app.scopes_update.jsx:5-5](file://app/routes/webhooks.app.scopes_update.jsx#L5-L5)

**Section sources**
- [shopify.server.js:30-30](file://app/shopify.server.js#L30-L30)
- [webhooks.app.uninstalled.jsx:5-5](file://app/routes/webhooks.app.uninstalled.jsx#L5-L5)
- [webhooks.app.scopes_update.jsx:5-5](file://app/routes/webhooks.app.scopes_update.jsx#L5-L5)

### Request Validation and Payload Verification
- Signature verification: authenticate.webhook(request) validates the webhook signature using the app’s secret key and the delivered payload.
- Topic routing: The app-specific webhook subscriptions in shopify.app.toml ensure that only the configured topics reach these routes.
- Payload shape: The scopes update route expects payload.current to be present and serializable to a string.

Notes:
- Admin-created webhooks in the Shopify admin will fail HMAC validation. Use app-specific webhooks defined in shopify.app.toml.
- When testing via the CLI, the admin object may be undefined for webhook events triggered against a non-existent shop.

**Section sources**
- [README.md:169-186](file://README.md#L169-L186)
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)

### Response Requirements
- Both routes return a Response() with an empty body and HTTP 200 status.
- Returning HTTP 200 signals successful receipt to Shopify and prevents retries.

**Section sources**
- [webhooks.app.uninstalled.jsx:15-15](file://app/routes/webhooks.app.uninstalled.jsx#L15-L15)
- [webhooks.app.scopes_update.jsx:21-21](file://app/routes/webhooks.app.scopes_update.jsx#L21-L21)

### Implementation Patterns for Different Webhook Event Types
- App uninstallation:
  - Use authenticate.webhook() to confirm identity.
  - Idempotently clean up persisted data for the shop.
  - Return HTTP 200.
- App scope updates:
  - Use authenticate.webhook() to confirm identity.
  - Persist the updated scope string to the session record.
  - Return HTTP 200.

These patterns emphasize:
- Early authentication and extraction of topic/shop/session/payload.
- Conditional logic based on session presence to handle post-uninstall events gracefully.
- Minimal, deterministic persistence operations per event.

**Section sources**
- [webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)
- [webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)

## Dependency Analysis
- Routes depend on:
  - authenticate.webhook() from shopify.server.js for authentication and payload parsing.
  - db.session operations from db.server.js for persistence.
- Configuration dependencies:
  - shopify.app.toml defines app-specific webhook subscriptions and API version.
  - shopify.web.toml sets the webhook path prefix used by the deployment tooling.

```mermaid
graph LR
R1["webhooks.app.uninstalled.jsx"] --> A["authenticate.webhook()"]
R2["webhooks.app.scopes_update.jsx"] --> A
A --> C["shopify.server.js"]
R1 --> D["db.session (deleteMany)"]
R2 --> D
D --> P["db.server.js"]
W["shopify.app.toml"] --> C
T["shopify.web.toml"] --> C
```

**Diagram sources**
- [webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)
- [webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)
- [shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [db.server.js:1-12](file://app/db.server.js#L1-L12)
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- [shopify.web.toml:3-3](file://shopify.web.toml#L3-L3)

**Section sources**
- [webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)
- [webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)
- [shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [db.server.js:1-12](file://app/db.server.js#L1-L12)
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- [shopify.web.toml:3-3](file://shopify.web.toml#L3-L3)

## Performance Considerations
- Keep webhook handlers synchronous and lightweight to minimize latency.
- Use targeted database operations (deleteMany/update) to reduce overhead.
- Avoid heavy computations or external API calls in webhook routes; defer to background jobs if needed.
- Ensure idempotency to prevent redundant work during retries.

## Troubleshooting Guide
Common issues and resolutions:
- Admin-created webhook failing HMAC validation:
  - Use app-specific webhooks defined in shopify.app.toml instead of admin-created ones.
- Admin object undefined on webhook events triggered by the CLI:
  - This is expected behavior for non-existent shops; test with a real installation.
- Unexpected missing session on uninstall:
  - The handler already guards against missing sessions; ensure idempotency by checking session presence before deletion.
- Response not acknowledged:
  - Ensure the route returns HTTP 200. Returning other statuses may cause Shopify to retry.

**Section sources**
- [README.md:169-186](file://README.md#L169-L186)
- [webhooks.app.uninstalled.jsx:9-13](file://app/routes/webhooks.app.uninstalled.jsx#L9-L13)
- [webhooks.app.scopes_update.jsx:10-19](file://app/routes/webhooks.app.scopes_update.jsx#L10-L19)

## Conclusion
The webhook processing implementation follows a concise, secure pattern:
- Authenticate all incoming requests using authenticate.webhook().
- Handle event-specific logic with minimal persistence operations.
- Ensure idempotency and return HTTP 200 responses.
- Configure app-specific webhooks via shopify.app.toml to guarantee proper delivery and validation.