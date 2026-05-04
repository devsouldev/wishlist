# Webhook Troubleshooting

<cite>
**Referenced Files in This Document**
- [app/routes/webhooks.app.scopes_update.jsx](file://app/routes/webhooks.app.scopes_update.jsx)
- [app/routes/webhooks.app.uninstalled.jsx](file://app/routes/webhooks.app.uninstalled.jsx)
- [app/shopify.server.js](file://app/shopify.server.js)
- [app/db.server.js](file://app/db.server.js)
- [shopify.app.toml](file://shopify.app.toml)
- [shopify.web.toml](file://shopify.web.toml)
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
10. [Appendices](#appendices)

## Introduction
This document provides a comprehensive guide to troubleshooting webhooks in this Shopify app. It focuses on diagnosing failed deliveries, timeouts, validation errors, and authentication problems. It also explains how to monitor delivery status, inspect payloads, handle retries, and optimize performance. The guidance is grounded in the actual implementation present in the repository.

## Project Structure
The webhook implementation consists of:
- Shopify app configuration defining app-specific webhooks and API version.
- Route handlers that receive and process webhook events.
- Authentication and session storage integration via the Shopify SDK.
- Database persistence for session scopes and cleanup.

```mermaid
graph TB
subgraph "Shopify Platform"
SP["Shopify Admin / CLI"]
end
subgraph "App Runtime"
SRV["Server"]
AUTH["authenticate.webhook"]
SCOPE_ROUTE["/webhooks/app/scopes_update"]
UNINSTALL_ROUTE["/webhooks/app/uninstalled"]
DB["Prisma Session Storage"]
end
SP --> SRV
SRV --> AUTH
AUTH --> SCOPE_ROUTE
AUTH --> UNINSTALL_ROUTE
SCOPE_ROUTE --> DB
UNINSTALL_ROUTE --> DB
```

**Diagram sources**
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [app/routes/webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)
- [app/routes/webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)

**Section sources**
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- [shopify.web.toml:1-7](file://shopify.web.toml#L1-L7)
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)

## Core Components
- Webhook routes:
  - Scopes update handler receives the event, logs it, and updates the session’s scope field.
  - Uninstall handler receives the event, logs it, and deletes sessions for the affected shop.
- Authentication:
  - The app uses the Shopify SDK to authenticate incoming webhook requests and parse payloads.
- Persistence:
  - Sessions are stored and updated using Prisma-backed session storage.

Key implementation references:
- Scopes update route action and payload handling.
- Uninstall route action and session cleanup.
- Shopify SDK initialization and authentication exports.
- Prisma client initialization and session storage.

**Section sources**
- [app/routes/webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)
- [app/routes/webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)

## Architecture Overview
The webhook flow integrates with Shopify’s delivery mechanism and the app’s authentication middleware. Incoming HTTPS requests are authenticated, parsed, and routed to the appropriate handler. Handlers perform minimal work and return a successful response to acknowledge receipt.

```mermaid
sequenceDiagram
participant SP as "Shopify Platform"
participant SRV as "Server"
participant AUTH as "authenticate.webhook"
participant ROUTE as "Route Handler"
participant DB as "Prisma Session Storage"
SP->>SRV : "HTTPS POST to webhook URI"
SRV->>AUTH : "Authenticate and parse payload"
AUTH-->>SRV : "{ shop, session, topic, payload }"
SRV->>ROUTE : "Dispatch to handler"
ROUTE->>DB : "Read/Write session data"
DB-->>ROUTE : "Operation result"
ROUTE-->>SRV : "Response"
SRV-->>SP : "HTTP 200 OK"
```

**Diagram sources**
- [app/shopify.server.js:30-35](file://app/shopify.server.js#L30-L35)
- [app/routes/webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)
- [app/routes/webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)

## Detailed Component Analysis

### Scopes Update Webhook Handler
Purpose:
- Receive the app/scopes_update event.
- Log the event and update the session’s scope field.

Processing logic:
- Authenticate the webhook request.
- Extract payload and session metadata.
- Update the session’s scope value in the database.
- Return an empty HTTP 200 response.

```mermaid
flowchart TD
Start(["Handler Entry"]) --> Auth["Authenticate webhook"]
Auth --> Parse["Parse payload and metadata"]
Parse --> HasSession{"Has session?"}
HasSession --> |Yes| Update["Update session scope"]
HasSession --> |No| Skip["Skip update"]
Update --> Done(["Return 200 OK"])
Skip --> Done
```

**Diagram sources**
- [app/routes/webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)

**Section sources**
- [app/routes/webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)

### Uninstall Webhook Handler
Purpose:
- Receive the app/uninstalled event.
- Log the event and remove persisted sessions for the shop.

Processing logic:
- Authenticate the webhook request.
- Extract shop and session metadata.
- Delete all sessions associated with the shop.
- Return an empty HTTP 200 response.

```mermaid
flowchart TD
Start(["Handler Entry"]) --> Auth["Authenticate webhook"]
Auth --> Parse["Parse metadata"]
Parse --> HasSession{"Has session?"}
HasSession --> |Yes| Delete["Delete sessions for shop"]
HasSession --> |No| Skip["Skip deletion"]
Delete --> Done(["Return 200 OK"])
Skip --> Done
```

**Diagram sources**
- [app/routes/webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)

**Section sources**
- [app/routes/webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)

### Authentication and Session Storage
- The app initializes the Shopify SDK with API credentials, session storage, and distribution settings.
- The authenticate.webhook method validates HMAC signatures and parses payloads.
- Prisma-backed session storage persists sessions and supports updates/deletes.

```mermaid
classDiagram
class ShopifySDK {
+authenticate.webhook(request)
+registerWebhooks(config)
}
class PrismaSessionStorage {
+storeSession(session)
+loadSession(id)
+deleteSession(id)
+deleteSessionsByShop(shop)
}
ShopifySDK --> PrismaSessionStorage : "uses"
```

**Diagram sources**
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)

**Section sources**
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)

## Dependency Analysis
- Webhook routes depend on the Shopify SDK’s authenticate.webhook for validation and parsing.
- Handlers depend on Prisma session storage for persistence.
- Webhook URIs are declared in the app configuration and mapped to route handlers.

```mermaid
graph LR
SA["shopify.app.toml<br/>webhooks.subscriptions"] --> URI1["/webhooks/app/uninstalled"]
SA --> URI2["/webhooks/app/scopes_update"]
URI1 --> RU["routes/webhooks.app.uninstalled.jsx"]
URI2 --> RS["routes/webhooks.app.scopes_update.jsx"]
RU --> AUTH["authenticate.webhook"]
RS --> AUTH
AUTH --> PRISMA["PrismaSessionStorage"]
```

**Diagram sources**
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- [app/routes/webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)
- [app/routes/webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)
- [app/shopify.server.js:30-35](file://app/shopify.server.js#L30-L35)

**Section sources**
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- [app/routes/webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)
- [app/routes/webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)
- [app/shopify.server.js:30-35](file://app/shopify.server.js#L30-L35)

## Performance Considerations
- Keep handlers lightweight: they currently perform minimal work and return quickly, which helps avoid timeouts.
- Use asynchronous writes and avoid heavy computations in the webhook path.
- Monitor database latency; ensure Prisma client connections are reused.
- Scale horizontally if traffic increases; ensure load balancers distribute requests evenly.
- Validate payload sizes; Shopify webhook payloads are typically small, but confirm with logs.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide

### Step-by-Step Workflows

#### Workflow 1: Webhook Fails HMAC Validation
Symptoms:
- Shopify reports signature verification failure.
- Logs show authentication errors.

Checklist:
- Confirm the webhook subscription is app-specific and defined in the app configuration.
- Verify the app secret key is set and correct.
- Ensure the webhook URI matches the configured subscription.

References:
- App-specific webhook configuration and API version.
- HMAC validation behavior and admin-created webhook limitations.

**Section sources**
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- [README.md:169-174](file://README.md#L169-L174)

#### Workflow 2: Webhook Event Not Received
Symptoms:
- No logs for the event topic.
- Delivery status shows failed or pending.

Checklist:
- Confirm the webhook subscription exists and is deployed.
- Verify the app is installed for the shop.
- Check network connectivity and firewall rules for inbound requests.
- Review platform delivery logs and retry history.

References:
- Webhook subscription declarations.
- Deployment and subscription synchronization notes.

**Section sources**
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- [README.md:153-168](file://README.md#L153-L168)

#### Workflow 3: Handler Times Out or Returns Errors
Symptoms:
- Platform reports timeout or non-200 response.
- Handler appears to hang or throw exceptions.

Checklist:
- Inspect handler logs for uncaught exceptions.
- Ensure the handler returns a response promptly.
- Verify database availability and connection limits.
- Confirm environment variables are loaded.

References:
- Handler actions and response behavior.
- Environment variable usage in SDK initialization.

**Section sources**
- [app/routes/webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)
- [app/routes/webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)

#### Workflow 4: Payload Inspection and Validation
Steps:
- Enable logging around authentication and payload extraction.
- Capture raw request body and headers for the event.
- Validate HMAC signature using the SDK’s built-in authentication.
- Compare payload fields against expected schema.

References:
- Authentication and payload parsing in handlers.
- HMAC validation guidance.

**Section sources**
- [app/routes/webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)
- [app/routes/webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)
- [README.md:169-174](file://README.md#L169-L174)

#### Workflow 5: Monitoring Delivery Status and Tracking Events
Steps:
- Use platform delivery logs to track attempts and failures.
- Correlate logs with handler logs using the shop domain and topic.
- Set up structured logging with unique identifiers per event.
- Track retry counts and last delivery timestamps.

References:
- Subscription configuration and API version.
- Logging statements in handlers.

**Section sources**
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- [app/routes/webhooks.app.scopes_update.jsx:7-7](file://app/routes/webhooks.app.scopes_update.jsx#L7-L7)
- [app/routes/webhooks.app.uninstalled.jsx:7-7](file://app/routes/webhooks.app.uninstalled.jsx#L7-L7)

#### Workflow 6: Handling Retries and Dead Letter Queues
Guidance:
- Rely on platform retries; do not implement custom retry loops in handlers.
- Ensure idempotency in handlers to tolerate duplicate deliveries.
- For persistent failures, investigate root causes (authentication, timeouts, invalid URIs).
- Consider offloading long-running tasks to background jobs.

References:
- Duplicate delivery notes and handler behavior.

**Section sources**
- [app/routes/webhooks.app.uninstalled.jsx:9-13](file://app/routes/webhooks.app.uninstalled.jsx#L9-L13)
- [README.md:169-174](file://README.md#L169-L174)

#### Workflow 7: Authentication Problems
Symptoms:
- Unauthorized or signature errors.
- Missing or incorrect credentials.

Checklist:
- Confirm API key and secret are set.
- Verify app URL and scopes configuration.
- Ensure custom shop domains are configured if applicable.

References:
- SDK initialization and environment variables.

**Section sources**
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [package.json:26-41](file://package.json#L26-L41)

### Common Issues and Fixes
- Admin-created webhooks failing HMAC validation:
  - Use app-specific subscriptions defined in the app configuration.
- Admin object undefined on CLI-triggered webhooks:
  - Expected behavior; test with real shop events.
- Subscriptions not updating during development:
  - Reinstall the app to trigger authentication hooks and resync subscriptions.

**Section sources**
- [README.md:169-179](file://README.md#L169-L179)
- [README.md:153-168](file://README.md#L153-L168)

## Conclusion
This app implements two essential webhook handlers with straightforward authentication and persistence. Troubleshooting primarily involves validating HMAC signatures, ensuring correct subscriptions, confirming handler responsiveness, and maintaining idempotent processing. Use platform delivery logs and structured logs to track and diagnose issues efficiently.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Appendix A: Configuration References
- App-specific webhook subscriptions and API version.
- Webhook path mapping for local development.

**Section sources**
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- [shopify.web.toml:1-7](file://shopify.web.toml#L1-L7)