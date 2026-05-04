# Webhook Endpoints

<cite>
**Referenced Files in This Document**
- [webhooks.app.uninstalled.jsx](file://app/routes/webhooks.app.uninstalled.jsx)
- [webhooks.app.scopes_update.jsx](file://app/routes/webhooks.app.scopes_update.jsx)
- [shopify.server.js](file://app/shopify.server.js)
- [shopify.app.toml](file://shopify.app.toml)
- [shopify.web.toml](file://shopify.web.toml)
- [db.server.js](file://app/db.server.js)
- [schema.prisma](file://prisma/schema.prisma)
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
This document describes the webhook endpoints configured in the application, focusing on two app-specific webhooks: app uninstallation and scope update. It explains how the endpoints are registered, how payloads are processed, how verification is performed, and how to handle errors and retries. It also provides guidance for debugging and monitoring webhook delivery.

## Project Structure
The webhook endpoints are implemented as React Router action routes under the app routes. They rely on the Shopify App SDK for authentication and verification of incoming webhook requests. Subscriptions are declared in the application configuration files.

```mermaid
graph TB
subgraph "Application Routes"
U["webhooks.app.uninstalled.jsx"]
S["webhooks.app.scopes_update.jsx"]
end
subgraph "Shopify SDK"
A["shopify.server.js<br/>authenticate.webhook()"]
end
subgraph "Configuration"
T1["shopify.app.toml<br/>webhooks.subscriptions"]
T2["shopify.web.toml<br/>webhooks_path"]
end
subgraph "Persistence"
D["db.server.js<br/>Prisma Client"]
P["prisma/schema.prisma<br/>Session model"]
end
U --> A
S --> A
A --> D
D --> P
T1 --> U
T1 --> S
T2 --> U
T2 --> S
```

**Diagram sources**
- [webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)
- [webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)
- [shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- [shopify.web.toml:1-7](file://shopify.web.toml#L1-L7)
- [db.server.js:1-12](file://app/db.server.js#L1-L12)
- [schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)

**Section sources**
- [webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)
- [webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)
- [shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- [shopify.web.toml:1-7](file://shopify.web.toml#L1-L7)
- [db.server.js:1-12](file://app/db.server.js#L1-L12)
- [schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)

## Core Components
- Uninstallation webhook endpoint: Handles app uninstallation events and cleans up sessions.
- Scope update webhook endpoint: Updates stored scopes when the merchant grants or revokes permissions.
- Authentication and verification: Uses the Shopify SDK’s webhook authentication to verify signatures and extract metadata.
- Subscription configuration: Declares app-specific webhook subscriptions in the application configuration.

Key responsibilities:
- Verify incoming webhook authenticity and extract topic, shop, and session context.
- Process uninstallation by removing persisted sessions for the shop.
- Update stored scopes when the current granted scopes change.
- Return HTTP 200 to acknowledge successful receipt.

Security and reliability:
- Webhook authentication ensures the payload is signed by Shopify.
- Idempotency considerations are handled by checking whether a session still exists before acting.
- No explicit retry mechanism is implemented in code; failures are handled by Shopify’s delivery policy.

**Section sources**
- [webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)
- [webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)
- [shopify.server.js:30-33](file://app/shopify.server.js#L30-L33)
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)

## Architecture Overview
The webhook flow begins when Shopify sends an HTTPS POST to the configured endpoint. The request is authenticated and verified by the Shopify SDK, then processed by the route action. The action updates or removes data in the database and returns a response.

```mermaid
sequenceDiagram
participant Shopify as "Shopify Platform"
participant Route as "webhooks.app.scopes_update.jsx"
participant Auth as "authenticate.webhook()"
participant DB as "db.session.update/deleteMany"
participant Prisma as "Prisma Client"
Shopify->>Route : "POST /webhooks/app/scopes_update"
Route->>Auth : "Verify signature and parse payload"
Auth-->>Route : "{ payload, session, topic, shop }"
Route->>DB : "Update session.scope"
DB->>Prisma : "UPDATE Session SET scope=current"
Prisma-->>DB : "OK"
Route-->>Shopify : "200 OK"
Note over Route,Shopify : "Idempotent : repeated deliveries do not cause duplicate updates"
```

**Diagram sources**
- [webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)
- [shopify.server.js:30-33](file://app/shopify.server.js#L30-L33)
- [db.server.js:1-12](file://app/db.server.js#L1-L12)
- [schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)

## Detailed Component Analysis

### Uninstallation Webhook Handler
Purpose:
- On app uninstallation, remove all sessions associated with the shop to prevent stale data.

Processing logic:
- Authenticate the webhook to obtain shop, session, and topic.
- Log the event for observability.
- If a session exists, delete all sessions for the shop.
- Return an empty 200 response.

Idempotency:
- The handler checks whether a session exists before attempting deletion, preventing errors if the webhook fires multiple times after uninstallation.

```mermaid
flowchart TD
Start(["Receive POST"]) --> Auth["Authenticate webhook"]
Auth --> Topic{"Topic == 'app/uninstalled'?"}
Topic --> |Yes| CheckSession{"Session exists?"}
Topic --> |No| Skip["Skip processing"]
CheckSession --> |Yes| Delete["Delete all sessions for shop"]
CheckSession --> |No| Skip
Delete --> Done(["Return 200"])
Skip --> Done
```

**Diagram sources**
- [webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)

**Section sources**
- [webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)

### Scope Update Webhook Handler
Purpose:
- Update the stored scope string for the shop’s session when the merchant grants or revokes permissions.

Processing logic:
- Authenticate the webhook to obtain payload, session, topic, and shop.
- Log the event.
- Extract the current scope(s) from the payload.
- If a session exists, update the session’s scope field to the current value.
- Return an empty 200 response.

Data model:
- The Session model stores the scope as a string, enabling persistence of the latest granted scopes.

```mermaid
flowchart TD
Start(["Receive POST"]) --> Auth["Authenticate webhook"]
Auth --> Parse["Parse payload.current"]
Parse --> CheckSession{"Session exists?"}
CheckSession --> |Yes| Update["Update session.scope"]
CheckSession --> |No| Skip["Skip update"]
Update --> Done(["Return 200"])
Skip --> Done
```

**Diagram sources**
- [webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)
- [schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)

**Section sources**
- [webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)
- [schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)

### Webhook Payload Formats
- app/uninstalled
  - Topic: app/uninstalled
  - Payload: Contains shop and session context; no additional fields are required for processing in this handler.
  - Example payload shape: see [Uninstallation Handler:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)

- app/scopes_update
  - Topic: app/scopes_update
  - Payload: Contains current scope(s) indicating the latest granted permissions.
  - Example payload shape: see [Scope Update Handler:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)

Notes:
- The handlers rely on the Shopify SDK to parse and verify payloads. The SDK extracts the topic, shop, and session context, and exposes the payload object for scope updates.

**Section sources**
- [webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)
- [webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)

### Verification and Security
- Authentication: Incoming requests are authenticated using the Shopify SDK’s webhook authentication. This verifies the request signature and decodes the payload.
- Signature verification: The SDK validates the HMAC signature against the app’s shared secret.
- Delivery method: App-specific webhooks defined in the configuration are delivered via HTTPS to the app’s server.
- Admin-created webhooks: Webhooks created in the Shopify Admin will fail HMAC validation because they are not signed with the app’s secret. Use app-specific webhooks defined in the configuration instead.

References:
- HMAC validation behavior and recommended approach: [README.md:169-173](file://README.md#L169-L173)

**Section sources**
- [shopify.server.js:30-33](file://app/shopify.server.js#L30-L33)
- [README.md:169-173](file://README.md#L169-L173)

### Webhook Registration and Subscription Management
- App-specific subscriptions: Declared in the application configuration file. These are synchronized automatically during deployment.
- Subscription entries:
  - app/uninstalled -> /webhooks/app/uninstalled
  - app/scopes_update -> /webhooks/app/scopes_update
- Webhooks path: The webhooks_path in the web configuration determines the base path for webhook delivery.

Operational guidance:
- To add or modify subscriptions, edit the configuration file and redeploy.
- During development, if shop-specific subscriptions are not updating, uninstall and reinstall the app to trigger the afterAuth hook and refresh subscriptions.

**Section sources**
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- [shopify.web.toml:1-7](file://shopify.web.toml#L1-L7)
- [README.md:153-168](file://README.md#L153-L168)

### Error Handling, Retry Mechanisms, and Delivery Failures
Observed behavior:
- Both handlers return an empty 200 response upon successful processing.
- There is no explicit retry logic in the handlers.
- The uninstallation handler includes an idempotency check to avoid errors if the webhook fires multiple times after uninstallation.

Recommended practices:
- Implement idempotency at the application level (already partially addressed for uninstallation).
- Add logging for failed attempts and consider dead-letter queues for persistent retries.
- Monitor webhook delivery status via Shopify’s admin interface and logs.

References:
- Idempotency note in the uninstallation handler: [webhooks.app.uninstalled.jsx:9-13](file://app/routes/webhooks.app.uninstalled.jsx#L9-L13)
- General webhook guidance: [README.md:169-179](file://README.md#L169-L179)

**Section sources**
- [webhooks.app.uninstalled.jsx:9-13](file://app/routes/webhooks.app.uninstalled.jsx#L9-L13)
- [webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)
- [README.md:169-179](file://README.md#L169-L179)

### Implementation Guidelines
- Always authenticate webhook requests using the SDK’s webhook authentication.
- Extract topic, shop, and session context; use session presence to guard destructive actions.
- For scope updates, persist the current scope(s) to the database.
- For uninstallation, clean up all sessions for the shop.
- Keep handlers idempotent to tolerate multiple deliveries.
- Log events for observability and incident investigation.
- Prefer app-specific webhooks defined in configuration over Admin-created webhooks to ensure HMAC validation.

**Section sources**
- [webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)
- [webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)
- [shopify.server.js:30-33](file://app/shopify.server.js#L30-L33)
- [README.md:169-173](file://README.md#L169-L173)

## Dependency Analysis
The webhook endpoints depend on the Shopify SDK for authentication and on the database layer for persistence. The configuration files define subscription URIs and delivery paths.

```mermaid
graph LR
WU["webhooks.app.uninstalled.jsx"] --> SA["shopify.server.js<br/>authenticate.webhook"]
WS["webhooks.app.scopes_update.jsx"] --> SA
SA --> DB["db.server.js"]
DB --> PRISMA["prisma/schema.prisma"]
CFG1["shopify.app.toml"] --> WU
CFG1 --> WS
CFG2["shopify.web.toml"] --> WU
CFG2 --> WS
```

**Diagram sources**
- [webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)
- [webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)
- [shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [db.server.js:1-12](file://app/db.server.js#L1-L12)
- [schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- [shopify.web.toml:1-7](file://shopify.web.toml#L1-L7)

**Section sources**
- [webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)
- [webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)
- [shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [db.server.js:1-12](file://app/db.server.js#L1-L12)
- [schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- [shopify.web.toml:1-7](file://shopify.web.toml#L1-L7)

## Performance Considerations
- Keep handlers lightweight: perform minimal work (authentication, persistence, logging).
- Use asynchronous database operations to avoid blocking the request thread.
- Avoid heavy computations or external API calls in webhook handlers.
- Scale horizontally: ensure the deployment supports concurrent webhook processing.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Admin-created webhooks failing HMAC validation: Use app-specific webhooks defined in the configuration file instead of Admin-created ones.
- Admin object undefined on webhook events triggered by the CLI: CLI-triggered events simulate non-existent shops; this is expected behavior.
- Shop-specific subscriptions not updating during development: Uninstall and reinstall the app to trigger the afterAuth hook and refresh subscriptions.
- Idempotency concerns: The uninstallation handler already guards against multiple deletions; ensure scope update logic is idempotent by checking existing values before writing.

Debugging techniques:
- Enable logging for webhook events and database updates.
- Use Shopify’s admin interface to monitor webhook delivery status and inspect recent deliveries.
- Trigger events manually in the Shopify Admin to test webhook endpoints.

**Section sources**
- [README.md:153-179](file://README.md#L153-L179)
- [webhooks.app.uninstalled.jsx:9-13](file://app/routes/webhooks.app.uninstalled.jsx#L9-L13)
- [webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)

## Conclusion
The application implements two app-specific webhook endpoints for app uninstallation and scope updates. The Shopify SDK handles authentication and verification, while the handlers perform targeted persistence tasks. Subscriptions are managed declaratively in the configuration files. For robust production operation, ensure idempotency, monitor delivery, and prefer app-specific webhooks for reliable HMAC validation.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Endpoint Reference
- app/uninstalled
  - Path: /webhooks/app/uninstalled
  - Purpose: Remove all sessions for the shop on uninstall
  - Response: 200 OK

- app/scopes_update
  - Path: /webhooks/app/scopes_update
  - Purpose: Persist the latest granted scopes for the shop
  - Response: 200 OK

**Section sources**
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- [shopify.web.toml:1-7](file://shopify.web.toml#L1-L7)
- [webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)
- [webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)

### Data Model Notes
- Session scope is stored as a string in the database. Handlers convert the current scope(s) to a string before persisting.

**Section sources**
- [schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)
- [webhooks.app.scopes_update.jsx:10-19](file://app/routes/webhooks.app.scopes_update.jsx#L10-L19)