# GraphQL API

<cite>
**Referenced Files in This Document**
- [README.md](file://README.md)
- [.graphqlrc.js](file://.graphqlrc.js)
- [app/shopify.server.js](file://app/shopify.server.js)
- [app/routes/app._index.jsx](file://app/routes/app._index.jsx)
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
This document provides comprehensive GraphQL API documentation for the Shopify Admin GraphQL integration used in the application. It explains how the Admin GraphQL client is initialized, how to authenticate requests, and how to perform common operations such as creating products, managing variants, and working with metafields and metaobjects. It also covers the Oct2025 API version specifics, schema generation, and practical examples mapped to the repository’s implementation.

## Project Structure
The GraphQL integration is centered around the Admin GraphQL client initialization and a demonstration route that executes mutations and queries against the Shopify Admin API. The key files are:
- Admin GraphQL client configuration and API version selection
- GraphQL schema generation configuration for code generation
- A route that performs product creation, variant bulk update, and metaobject upsert
- App configuration that defines scopes and metafield/metaobject definitions

```mermaid
graph TB
subgraph "Application"
A[".graphqlrc.js<br/>Schema & Documents"]
B["app/shopify.server.js<br/>Admin GraphQL Client"]
C["app/routes/app._index.jsx<br/>GraphQL Operations Demo"]
D["shopify.app.toml<br/>Scopes & Definitions"]
end
A --> B
B --> C
D --> B
D --> C
```

**Diagram sources**
- [.graphqlrc.js:1-39](file://.graphqlrc.js#L1-L39)
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [app/routes/app._index.jsx:1-332](file://app/routes/app._index.jsx#L1-L332)
- [shopify.app.toml:1-53](file://shopify.app.toml#L1-L53)

**Section sources**
- [.graphqlrc.js:1-39](file://.graphqlrc.js#L1-L39)
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [app/routes/app._index.jsx:1-332](file://app/routes/app._index.jsx#L1-L332)
- [shopify.app.toml:1-53](file://shopify.app.toml#L1-L53)

## Core Components
- Admin GraphQL client: Initialized with the Oct2025 API version and configured session storage. It exposes an authenticated admin context for issuing GraphQL requests.
- GraphQL schema configuration: Uses the @shopify/api-codegen-preset to generate typed Admin GraphQL artifacts for the Oct2025 version, scanning application sources and optional extension schemas.
- Route-level operations: Demonstrates product creation, variant bulk update, and metaobject upsert with variables and response handling.

Key implementation references:
- Admin GraphQL client initialization and API version: [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- Oct2025 API version selection in schema config: [.graphqlrc.js:8-10](file://.graphqlrc.js#L8-L10)
- Product creation and metafields: [app/routes/app._index.jsx:18-57](file://app/routes/app._index.jsx#L18-L57)
- Variant bulk update: [app/routes/app._index.jsx:61-79](file://app/routes/app._index.jsx#L61-L79)
- Metaobject upsert: [app/routes/app._index.jsx:81-119](file://app/routes/app._index.jsx#L81-L119)

**Section sources**
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [.graphqlrc.js:8-10](file://.graphqlrc.js#L8-L10)
- [app/routes/app._index.jsx:18-57](file://app/routes/app._index.jsx#L18-L57)
- [app/routes/app._index.jsx:61-79](file://app/routes/app._index.jsx#L61-L79)
- [app/routes/app._index.jsx:81-119](file://app/routes/app._index.jsx#L81-L119)

## Architecture Overview
The Admin GraphQL client is authenticated per request using the app’s authentication flow. The route composes three operations:
1. Product creation with metafields
2. Bulk variant update
3. Metaobject upsert

```mermaid
sequenceDiagram
participant Client as "Client"
participant Route as "Route Action"
participant Auth as "Authenticate Admin"
participant Admin as "Admin GraphQL Client"
participant Shopify as "Shopify Admin API"
Client->>Route : "POST /app"
Route->>Auth : "authenticate.admin(request)"
Auth-->>Route : "{ admin }"
Route->>Admin : "admin.graphql(mutation productCreate)"
Admin->>Shopify : "Mutate Product"
Shopify-->>Admin : "ProductCreateResponse"
Admin-->>Route : "JSON Response"
Route->>Admin : "admin.graphql(mutation productVariantsBulkUpdate)"
Admin->>Shopify : "Mutate Variants"
Shopify-->>Admin : "VariantsBulkUpdateResponse"
Admin-->>Route : "JSON Response"
Route->>Admin : "admin.graphql(mutation metaobjectUpsert)"
Admin->>Shopify : "Upsert Metaobject"
Shopify-->>Admin : "MetaobjectUpsertResponse"
Admin-->>Route : "JSON Response"
Route-->>Client : "Combined Operation Results"
```

**Diagram sources**
- [app/routes/app._index.jsx:13-127](file://app/routes/app._index.jsx#L13-L127)
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)

## Detailed Component Analysis

### Admin GraphQL Client Initialization
- API version: Oct2025 is selected for both the runtime client and schema generation.
- Session storage: Uses Prisma-backed session storage to persist tokens.
- Authentication: The client provides an authenticate.admin(request) method to obtain an authenticated admin context for each request.

References:
- Client initialization and API version: [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- Exported authenticate and related helpers: [app/shopify.server.js:30-35](file://app/shopify.server.js#L30-L35)

**Section sources**
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [app/shopify.server.js:30-35](file://app/shopify.server.js#L30-L35)

### GraphQL Schema Generation (Oct2025)
- Schema source: Admin GraphQL schema for October 2025.
- Documents scanned: Application sources under app and app/.server.
- Output: Generated TypeScript types for Admin GraphQL operations and fragments.

References:
- Schema project configuration: [.graphqlrc.js:7-16](file://.graphqlrc.js#L7-L16)
- API version selection: [.graphqlrc.js:9](file://.graphqlrc.js#L9)
- Documents scanning: [.graphqlrc.js:10-14](file://.graphqlrc.js#L10-L14)

**Section sources**
- [.graphqlrc.js:7-16](file://.graphqlrc.js#L7-L16)
- [.graphqlrc.js:9](file://.graphqlrc.js#L9)
- [.graphqlrc.js:10-14](file://.graphqlrc.js#L10-L14)

### Product Creation with Metafields
- Mutation: productCreate with ProductCreateInput.
- Variables: product title and metafields array.
- Response: product id, title, handle, status, variants, and a metafield query by namespace and key.

References:
- Mutation and variables: [app/routes/app._index.jsx:18-57](file://app/routes/app._index.jsx#L18-L57)
- Metafield query: [app/routes/app._index.jsx:37-39](file://app/routes/app._index.jsx#L37-L39)

```mermaid
sequenceDiagram
participant Route as "Route Action"
participant Admin as "Admin GraphQL Client"
participant Shopify as "Shopify Admin API"
Route->>Admin : "admin.graphql(productCreate)"
Admin->>Shopify : "Mutate Product"
Shopify-->>Admin : "ProductCreateResponse"
Admin-->>Route : "JSON Response"
Route->>Route : "Extract product.id and variants"
```

**Diagram sources**
- [app/routes/app._index.jsx:18-57](file://app/routes/app._index.jsx#L18-L57)

**Section sources**
- [app/routes/app._index.jsx:18-57](file://app/routes/app._index.jsx#L18-L57)

### Variant Management (Bulk Update)
- Mutation: productVariantsBulkUpdate with ProductVariantsBulkInput array.
- Variables: productId and variants array containing variant identifiers and updated fields.
- Response: updated variants list.

References:
- Mutation and variables: [app/routes/app._index.jsx:61-79](file://app/routes/app._index.jsx#L61-L79)

```mermaid
sequenceDiagram
participant Route as "Route Action"
participant Admin as "Admin GraphQL Client"
participant Shopify as "Shopify Admin API"
Route->>Admin : "admin.graphql(productVariantsBulkUpdate)"
Admin->>Shopify : "Mutate Variants"
Shopify-->>Admin : "VariantsBulkUpdateResponse"
Admin-->>Route : "JSON Response"
```

**Diagram sources**
- [app/routes/app._index.jsx:61-79](file://app/routes/app._index.jsx#L61-L79)

**Section sources**
- [app/routes/app._index.jsx:61-79](file://app/routes/app._index.jsx#L61-L79)

### Metaobject Upsert
- Mutation: metaobjectUpsert with MetaobjectHandleInput and MetaobjectUpsertInput.
- Variables: handle (type and handle) and fields array.
- Response: metaobject id, handle, and field lookups; includes userErrors for validation feedback.

References:
- Mutation and variables: [app/routes/app._index.jsx:81-119](file://app/routes/app._index.jsx#L81-L119)

```mermaid
sequenceDiagram
participant Route as "Route Action"
participant Admin as "Admin GraphQL Client"
participant Shopify as "Shopify Admin API"
Route->>Admin : "admin.graphql(metaobjectUpsert)"
Admin->>Shopify : "Upsert Metaobject"
Shopify-->>Admin : "MetaobjectUpsertResponse"
Admin-->>Route : "JSON Response"
```

**Diagram sources**
- [app/routes/app._index.jsx:81-119](file://app/routes/app._index.jsx#L81-L119)

**Section sources**
- [app/routes/app._index.jsx:81-119](file://app/routes/app._index.jsx#L81-L119)

### Authentication Requirements
- Each GraphQL operation requires an authenticated admin context.
- The authenticate.admin(request) method is used to obtain the admin client for the current request.
- The README demonstrates the pattern for authenticating and issuing GraphQL queries.

References:
- Authentication usage in route: [app/routes/app._index.jsx:14](file://app/routes/app._index.jsx#L14)
- Authentication usage in loader: [app/routes/app._index.jsx:8](file://app/routes/app._index.jsx#L8)
- Example from README: [README.md:35-61](file://README.md#L35-L61)

**Section sources**
- [app/routes/app._index.jsx:14](file://app/routes/app._index.jsx#L14)
- [app/routes/app._index.jsx:8](file://app/routes/app._index.jsx#L8)
- [README.md:35-61](file://README.md#L35-L61)

### Error Handling Patterns
- The metaobjectUpsert mutation response includes a userErrors array for validation feedback.
- The route collects results from all operations and returns them to the UI.

References:
- userErrors handling: [app/routes/app._index.jsx:95-99](file://app/routes/app._index.jsx#L95-L99)
- Combined response composition: [app/routes/app._index.jsx:122-127](file://app/routes/app._index.jsx#L122-L127)

**Section sources**
- [app/routes/app._index.jsx:95-99](file://app/routes/app._index.jsx#L95-L99)
- [app/routes/app._index.jsx:122-127](file://app/routes/app._index.jsx#L122-L127)

### Oct2025 API Version Specifics
- The Admin GraphQL client and schema generation are configured to use the October 2025 API version.
- The README also references Oct2025 in the GraphQL configuration context.

References:
- Client API version: [app/shopify.server.js:13](file://app/shopify.server.js#L13)
- Schema project API version: [.graphqlrc.js:9](file://.graphqlrc.js#L9)
- README reference: [README.md:183](file://README.md#L183)

**Section sources**
- [app/shopify.server.js:13](file://app/shopify.server.js#L13)
- [.graphqlrc.js:9](file://.graphqlrc.js#L9)
- [README.md:183](file://README.md#L183)

### Practical Examples
Common operations demonstrated in the route:
- Creating a product with metafields and retrieving variants and metafield values.
- Performing a bulk update on product variants.
- Upserting a metaobject with fields and handling user errors.

References:
- Product creation and metafields: [app/routes/app._index.jsx:18-57](file://app/routes/app._index.jsx#L18-L57)
- Variant bulk update: [app/routes/app._index.jsx:61-79](file://app/routes/app._index.jsx#L61-L79)
- Metaobject upsert: [app/routes/app._index.jsx:81-119](file://app/routes/app._index.jsx#L81-L119)

**Section sources**
- [app/routes/app._index.jsx:18-57](file://app/routes/app._index.jsx#L18-L57)
- [app/routes/app._index.jsx:61-79](file://app/routes/app._index.jsx#L61-L79)
- [app/routes/app._index.jsx:81-119](file://app/routes/app._index.jsx#L81-L119)

## Dependency Analysis
The route depends on the Admin GraphQL client for authenticated operations. The client is configured with the Oct2025 API version and Prisma session storage. The app configuration defines required scopes and metafield/metaobject definitions.

```mermaid
graph LR
Route["app/routes/app._index.jsx"] --> ShopifyServer["app/shopify.server.js"]
ShopifyServer --> Prisma["Prisma Session Storage"]
Route --> Scopes["shopify.app.toml Scopes"]
Route --> Definitions["shopify.app.toml Definitions"]
```

**Diagram sources**
- [app/routes/app._index.jsx:1-332](file://app/routes/app._index.jsx#L1-L332)
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [shopify.app.toml:23-53](file://shopify.app.toml#L23-L53)

**Section sources**
- [app/routes/app._index.jsx:1-332](file://app/routes/app._index.jsx#L1-L332)
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [shopify.app.toml:23-53](file://shopify.app.toml#L23-L53)

## Performance Considerations
- Pagination: The product query in the template uses a first: limit on connections. Adjust limits based on your needs while respecting rate limits.
- Batch operations: Use bulk mutations (e.g., productVariantsBulkUpdate) to reduce round-trips.
- Schema generation: Keep generated types synchronized with the Oct2025 schema to leverage type-safe queries and avoid unnecessary fields.
- Rate limiting: Monitor and adapt to Shopify Admin GraphQL rate limits; implement retries with backoff and consider batching where appropriate.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Authentication failures: Ensure authenticate.admin(request) is called before issuing GraphQL requests.
- Schema mismatches: Verify the Oct2025 schema configuration and regenerate types if fields change.
- Validation errors: Inspect userErrors in metaobjectUpsert responses for field-level validation feedback.
- Scope issues: Confirm required scopes are granted and declared in the app configuration.

References:
- Authentication usage: [app/routes/app._index.jsx:14](file://app/routes/app._index.jsx#L14)
- Schema configuration: [.graphqlrc.js:9](file://.graphqlrc.js#L9)
- userErrors handling: [app/routes/app._index.jsx:95-99](file://app/routes/app._index.jsx#L95-L99)
- Scopes declaration: [shopify.app.toml:25](file://shopify.app.toml#L25)

**Section sources**
- [app/routes/app._index.jsx:14](file://app/routes/app._index.jsx#L14)
- [.graphqlrc.js:9](file://.graphqlrc.js#L9)
- [app/routes/app._index.jsx:95-99](file://app/routes/app._index.jsx#L95-L99)
- [shopify.app.toml:25](file://shopify.app.toml#L25)

## Conclusion
The application integrates Shopify Admin GraphQL using the Oct2025 API version, with an authenticated client and schema-driven code generation. The route demonstrates end-to-end workflows for product creation with metafields, variant bulk updates, and metaobject upserts. By following the authentication and error handling patterns shown here, and leveraging the schema configuration, developers can reliably build Admin GraphQL-powered features.