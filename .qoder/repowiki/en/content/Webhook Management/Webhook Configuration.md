# Webhook Configuration

<cite>
**Referenced Files in This Document**
- [shopify.app.toml](file://shopify.app.toml)
- [shopify.web.toml](file://shopify.web.toml)
- [app/shopify.server.js](file://app/shopify.server.js)
- [app/routes/webhooks.app.uninstalled.jsx](file://app/routes/webhooks.app.uninstalled.jsx)
- [app/routes/webhooks.app.scopes_update.jsx](file://app/routes/webhooks.app.scopes_update.jsx)
- [app/db.server.js](file://app/db.server.js)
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
This document explains how to configure and operate webhooks for this Shopify app. It focuses on:
- Defining app-specific webhook subscriptions in the application configuration
- Automatic registration and synchronization of subscriptions
- Endpoint URL patterns and routing
- Security considerations and payload handling
- Validation requirements and best practices

The repository demonstrates app-specific webhooks configured in the application manifest and handled by dedicated route handlers.

## Project Structure
The webhook configuration spans two primary configuration files and several runtime components:
- Application configuration defines topics, delivery URLs, and API version
- Webhook route handlers authenticate incoming requests and process payloads
- Session storage persists app sessions for each shop
- Deployment scripts integrate with the Shopify CLI

```mermaid
graph TB
subgraph "Configuration"
A["shopify.app.toml<br/>Defines webhooks.subscriptions"]
B["shopify.web.toml<br/>Frontend/backend roles"]
end
subgraph "Runtime"
C["app/shopify.server.js<br/>Exports authenticate.webhook"]
D["app/routes/webhooks.app.uninstalled.jsx<br/>Handles app/uninstalled"]
E["app/routes/webhooks.app.scopes_update.jsx<br/>Handles app/scopes_update"]
F["app/db.server.js<br/>Session storage"]
end
subgraph "Deployment"
G["package.json<br/>Scripts: dev, deploy"]
end
A --> D
A --> E
C --> D
C --> E
D --> F
E --> F
G --> A
```

**Diagram sources**
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- [shopify.web.toml:1-7](file://shopify.web.toml#L1-L7)
- [app/shopify.server.js:10-35](file://app/shopify.server.js#L10-L35)
- [app/routes/webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)
- [app/routes/webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [package.json:4-21](file://package.json#L4-L21)

**Section sources**
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- [shopify.web.toml:1-7](file://shopify.web.toml#L1-L7)
- [app/shopify.server.js:10-35](file://app/shopify.server.js#L10-L35)
- [app/routes/webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)
- [app/routes/webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [package.json:4-21](file://package.json#L4-L21)

## Core Components
- Webhook subscriptions configuration
  - Topics: app/uninstalled, app/scopes_update
  - Delivery URLs: /webhooks/app/uninstalled, /webhooks/app/scopes_update
  - API version: 2026-07
- Authentication and registration
  - authenticate.webhook validates HMAC signatures and parses payloads
  - registerWebhooks is exported for programmatic registration (not used in this repo)
- Route handlers
  - app/uninstalled handler deletes sessions for a shop
  - app/scopes_update handler updates stored scopes
- Session storage
  - Prisma-backed session storage for shop sessions

**Section sources**
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- [app/shopify.server.js:30-34](file://app/shopify.server.js#L30-L34)
- [app/routes/webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)
- [app/routes/webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)

## Architecture Overview
The webhook flow integrates configuration, authentication, and handler logic:

```mermaid
sequenceDiagram
participant S as "Shopify"
participant R as "Route Handler"
participant A as "authenticate.webhook"
participant DB as "Session Storage"
S->>R : "HTTP POST to /webhooks/app/uninstalled"
R->>A : "Authenticate and parse payload"
A-->>R : "{ shop, session, topic, payload }"
R->>DB : "Delete sessions for shop"
R-->>S : "200 OK"
Note over R,DB : "Same flow for app/scopes_update"
```

**Diagram sources**
- [shopify.app.toml:15-21](file://shopify.app.toml#L15-L21)
- [app/routes/webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)
- [app/routes/webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)
- [app/shopify.server.js:30](file://app/shopify.server.js#L30)

## Detailed Component Analysis

### Webhook Subscription Configuration
- Topics
  - app/uninstalled: Uninstall event
  - app/scopes_update: Scope change event
- Delivery URLs
  - /webhooks/app/uninstalled
  - /webhooks/app/scopes_update
- API version
  - 2026-07

These subscriptions are declared in the application configuration and synchronized automatically during deployment.

**Section sources**
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)

### Authentication and Payload Handling
- authenticate.webhook
  - Validates HMAC signatures
  - Parses JSON payload
  - Provides shop, session, topic, and payload
- Route handlers
  - app/uninstalled: Logs event and deletes sessions for the shop
  - app/scopes_update: Logs event and updates stored scopes

```mermaid
flowchart TD
Start(["Incoming Webhook"]) --> Auth["authenticate.webhook(request)"]
Auth --> Parse{"Parsed?"}
Parse --> |Yes| Extract["Extract { shop, session, topic, payload }"]
Parse --> |No| Error["Return error response"]
Extract --> Topic{"Topic"}
Topic --> |app/uninstalled| Uninstall["Delete sessions for shop"]
Topic --> |app/scopes_update| Scopes["Update stored scopes"]
Uninstall --> Done(["200 OK"])
Scopes --> Done
Error --> Done
```

**Diagram sources**
- [app/shopify.server.js:30](file://app/shopify.server.js#L30)
- [app/routes/webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)
- [app/routes/webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)

**Section sources**
- [app/shopify.server.js:30](file://app/shopify.server.js#L30)
- [app/routes/webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)
- [app/routes/webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)

### Automatic Registration and Synchronization
- App-specific webhooks are defined in the application configuration
- During deployment, Shopify synchronizes these subscriptions automatically
- The repository recommends using app-specific subscriptions over shop-specific ones managed in hooks

```mermaid
sequenceDiagram
participant Dev as "Developer"
participant CLI as "Shopify CLI"
participant Shopify as "Shopify Platform"
participant Config as "shopify.app.toml"
Dev->>CLI : "Run deploy"
CLI->>Config : "Read webhooks.subscriptions"
CLI->>Shopify : "Sync subscriptions"
Shopify-->>CLI : "Status"
CLI-->>Dev : "Deploy complete"
```

**Diagram sources**
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- [README.md:153-167](file://README.md#L153-L167)
- [package.json:9](file://package.json#L9)

**Section sources**
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- [README.md:153-167](file://README.md#L153-L167)
- [package.json:9](file://package.json#L9)

### Endpoint URL Patterns and Routing
- Delivery URLs are defined in the configuration
- Route handlers are mounted under the configured URIs
- Frontend/backend roles are defined in the web configuration

```mermaid
graph LR
Conf["shopify.app.toml<br/>subscriptions.uri"] --> Routes["React Router Routes"]
Routes --> Handler1["/webhooks/app/uninstalled.jsx"]
Routes --> Handler2["/webhooks/app/scopes_update.jsx"]
WebConf["shopify.web.toml<br/>roles"] --> Routes
```

**Diagram sources**
- [shopify.app.toml:15-21](file://shopify.app.toml#L15-L21)
- [app/routes/webhooks.app.uninstalled.jsx:1](file://app/routes/webhooks.app.uninstalled.jsx#L1)
- [app/routes/webhooks.app.scopes_update.jsx:1](file://app/routes/webhooks.app.scopes_update.jsx#L1)
- [shopify.web.toml:1-7](file://shopify.web.toml#L1-L7)

**Section sources**
- [shopify.app.toml:15-21](file://shopify.app.toml#L15-L21)
- [app/routes/webhooks.app.uninstalled.jsx:1](file://app/routes/webhooks.app.uninstalled.jsx#L1)
- [app/routes/webhooks.app.scopes_update.jsx:1](file://app/routes/webhooks.app.scopes_update.jsx#L1)
- [shopify.web.toml:1-7](file://shopify.web.toml#L1-L7)

### Security Settings and Payload Formats
- HMAC validation
  - Incoming webhooks are validated using authenticate.webhook
  - Admin-created webhooks in the Shopify admin will fail HMAC validation
- Payload format
  - JSON payload parsed by authenticate.webhook
  - Handlers receive structured data including shop, session, topic, and payload
- Best practices
  - Prefer app-specific subscriptions defined in configuration
  - Use the Shopify CLI to trigger events for testing

**Section sources**
- [app/shopify.server.js:30](file://app/shopify.server.js#L30)
- [README.md:169-179](file://README.md#L169-L179)

## Dependency Analysis
- Configuration-to-route mapping
  - shopify.app.toml subscriptions define URIs that match route handler paths
- Runtime dependencies
  - app/shopify.server.js exports authenticate.webhook used by route handlers
  - app/db.server.js provides session storage for shop sessions
- Deployment integration
  - package.json scripts orchestrate development and deployment

```mermaid
graph TB
Conf["shopify.app.toml"] --> Routes["Route Handlers"]
Server["app/shopify.server.js"] --> Routes
DB["app/db.server.js"] --> Routes
Scripts["package.json scripts"] --> Conf
```

**Diagram sources**
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- [app/shopify.server.js:30](file://app/shopify.server.js#L30)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [package.json:4-21](file://package.json#L4-L21)

**Section sources**
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- [app/shopify.server.js:30](file://app/shopify.server.js#L30)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [package.json:4-21](file://package.json#L4-L21)

## Performance Considerations
- Keep webhook handlers lightweight and synchronous where possible
- Avoid heavy computations in webhook handlers; offload to background jobs if needed
- Ensure database connections are efficient and reused

## Troubleshooting Guide
- Admin-created webhooks fail HMAC validation
  - Use app-specific subscriptions defined in configuration
- Shop-specific subscriptions not updating
  - Define subscriptions in shopify.app.toml; they sync on deploy
- Admin object undefined on CLI-triggered events
  - CLI triggers events with a non-existent shop; admin object is unavailable

**Section sources**
- [README.md:169-179](file://README.md#L169-L179)
- [README.md:153-167](file://README.md#L153-L167)

## Conclusion
This repository demonstrates a clean, maintainable webhook setup:
- App-specific subscriptions in configuration
- Secure, authenticated handlers
- Clear separation of concerns between configuration, authentication, and business logic
Follow the configuration and handler patterns shown here to implement robust webhook integrations.

## Appendices

### Configuration Reference
- Webhook topics and delivery URLs are defined in the application configuration
- API version is set at the top level of the webhooks section
- Frontend/backend roles are defined in the web configuration

**Section sources**
- [shopify.app.toml:12-22](file://shopify.app.toml#L12-L22)
- [shopify.web.toml:1-7](file://shopify.web.toml#L1-L7)