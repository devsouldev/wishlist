# Getting Started

<cite>
**Referenced Files in This Document**
- [README.md](file://README.md)
- [package.json](file://package.json)
- [shopify.app.toml](file://shopify.app.toml)
- [prisma/schema.prisma](file://prisma/schema.prisma)
- [app/shopify.server.js](file://app/shopify.server.js)
- [app/db.server.js](file://app/db.server.js)
- [app/root.jsx](file://app/root.jsx)
- [app/routes/_index/route.jsx](file://app/routes/_index/route.jsx)
- [app/routes/app.jsx](file://app/routes/app.jsx)
- [app/routes/app._index.jsx](file://app/routes/app._index.jsx)
- [app/routes/auth.login/route.jsx](file://app/routes/auth.login/route.jsx)
- [extensions/wishlist-embed/shopify.extension.toml](file://extensions/wishlist-embed/shopify.extension.toml)
- [vite.config.js](file://vite.config.js)
- [prisma/migrations/20240530213853_create_session_table/migration.sql](file://prisma/migrations/20240530213853_create_session_table/migration.sql)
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
Alpha Wishlist is a Shopify app built with React Router and the Shopify App React Router framework. It demonstrates how to authenticate with the Shopify Admin API, manage sessions with Prisma, embed into the Shopify Admin, and interact with products, metafields, and metaobjects using Admin GraphQL. This guide helps you install prerequisites, initialize the project from the Shopify CLI template, run local development, configure authentication, and perform first-time usage tasks.

## Project Structure
High-level layout of the project and where key pieces live:
- Application runtime and routing: app/
- Authentication and Shopify SDK integration: app/shopify.server.js
- Database client and Prisma integration: app/db.server.js, prisma/schema.prisma
- Frontend entry and root layout: app/root.jsx
- Routes for home, app shell, and authentication: app/routes/*
- App extension definition: extensions/wishlist-embed/shopify.extension.toml
- CLI configuration and environment: shopify.app.toml, vite.config.js
- Package scripts and Node.js engine: package.json

```mermaid
graph TB
subgraph "App Runtime"
Root["app/root.jsx"]
RoutesIndex["app/routes/_index/route.jsx"]
AppShell["app/routes/app.jsx"]
AppIndex["app/routes/app._index.jsx"]
AuthLogin["app/routes/auth.login/route.jsx"]
end
subgraph "Shopify Integration"
ShopifyServer["app/shopify.server.js"]
ShopifyAppToml["shopify.app.toml"]
end
subgraph "Database"
PrismaSchema["prisma/schema.prisma"]
DbServer["app/db.server.js"]
Migration["prisma/migrations/.../migration.sql"]
end
subgraph "CLI and Config"
PackageJson["package.json"]
ViteConfig["vite.config.js"]
end
Root --> AppShell
AppShell --> AppIndex
RoutesIndex --> AuthLogin
AppShell --> ShopifyServer
AppIndex --> ShopifyServer
AuthLogin --> ShopifyServer
ShopifyServer --> DbServer
DbServer --> PrismaSchema
PrismaSchema --> Migration
PackageJson --> ViteConfig
PackageJson --> ShopifyAppToml
```

**Diagram sources**
- [app/root.jsx:1-25](file://app/root.jsx#L1-L25)
- [app/routes/_index/route.jsx:1-55](file://app/routes/_index/route.jsx#L1-L55)
- [app/routes/app.jsx:1-35](file://app/routes/app.jsx#L1-L35)
- [app/routes/app._index.jsx:1-332](file://app/routes/app._index.jsx#L1-L332)
- [app/routes/auth.login/route.jsx:1-48](file://app/routes/auth.login/route.jsx#L1-L48)
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [shopify.app.toml:1-53](file://shopify.app.toml#L1-L53)
- [prisma/schema.prisma:1-35](file://prisma/schema.prisma#L1-L35)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [prisma/migrations/20240530213853_create_session_table/migration.sql:1-21](file://prisma/migrations/20240530213853_create_session_table/migration.sql#L1-L21)
- [package.json:1-72](file://package.json#L1-L72)
- [vite.config.js:1-59](file://vite.config.js#L1-L59)

**Section sources**
- [README.md:13-34](file://README.md#L13-L34)
- [package.json:1-72](file://package.json#L1-L72)
- [shopify.app.toml:1-53](file://shopify.app.toml#L1-L53)
- [prisma/schema.prisma:1-35](file://prisma/schema.prisma#L1-L35)
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [app/root.jsx:1-25](file://app/root.jsx#L1-L25)
- [app/routes/_index/route.jsx:1-55](file://app/routes/_index/route.jsx#L1-L55)
- [app/routes/app.jsx:1-35](file://app/routes/app.jsx#L1-L35)
- [app/routes/app._index.jsx:1-332](file://app/routes/app._index.jsx#L1-L332)
- [app/routes/auth.login/route.jsx:1-48](file://app/routes/auth.login/route.jsx#L1-L48)
- [extensions/wishlist-embed/shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)
- [vite.config.js:1-59](file://vite.config.js#L1-L59)

## Core Components
- Shopify SDK integration and session storage:
  - Initializes the Shopify app with API credentials, scopes, and session storage backed by Prisma.
  - Exposes authentication helpers and webhook registration utilities.
  - References environment variables for keys, scopes, app URL, and optional custom domains.
- Database and Prisma:
  - SQLite by default via Prisma schema; migration defines the Session table for storing shop sessions.
  - Provides a singleton Prisma client instance for development.
- Routing and UI:
  - React Router-based routes for the landing page, app shell, and authentication.
  - Embedded app navigation and Polaris web components integration.
- CLI and configuration:
  - Scripts for dev, build, deploy, and setup.
  - Vite configuration tuned for local development and HMR.
  - Shopify app configuration for scopes, webhooks, and redirect URLs.

**Section sources**
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [prisma/schema.prisma:11-34](file://prisma/schema.prisma#L11-L34)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [app/routes/app.jsx:6-11](file://app/routes/app.jsx#L6-L11)
- [package.json:4-21](file://package.json#L4-L21)
- [vite.config.js:38-58](file://vite.config.js#L38-L58)
- [shopify.app.toml:23-28](file://shopify.app.toml#L23-L28)

## Architecture Overview
The app authenticates via the Shopify Admin, stores sessions with Prisma, and renders an embedded UI using React Router and Polaris web components. Requests to the Admin GraphQL API are executed from loaders/actions within the app routes.

```mermaid
sequenceDiagram
participant Dev as "Developer"
participant CLI as "Shopify CLI"
participant Browser as "Browser"
participant App as "React Router App"
participant Shopify as "Shopify Admin"
participant DB as "Prisma/SQLite"
Dev->>CLI : "shopify app dev"
CLI-->>Browser : "Open app URL and install"
Browser->>App : "GET /"
App->>App : "Authenticate via shopify.authenticate.admin"
App->>DB : "Read/write sessions"
App->>Shopify : "Admin GraphQL requests"
Shopify-->>App : "GraphQL response"
App-->>Browser : "Render dashboard and actions"
```

**Diagram sources**
- [README.md:25-31](file://README.md#L25-L31)
- [app/shopify.server.js:30-34](file://app/shopify.server.js#L30-L34)
- [app/routes/app.jsx:6-11](file://app/routes/app.jsx#L6-L11)
- [app/routes/app._index.jsx:7-11](file://app/routes/app._index.jsx#L7-L11)
- [prisma/schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)

## Detailed Component Analysis

### Authentication Flow and Installation
- Initialize from template and run local development:
  - Use the Shopify CLI to initialize from the template and start development.
  - Press P to open the app URL; install the app in a development store.
- Authentication helpers:
  - The app exposes authentication utilities to guard routes and obtain an authenticated Admin context.
  - Redirect URLs and scopes are configured in the app configuration.
- Login form and redirects:
  - Landing page optionally shows a login form; successful login initiates the OAuth flow.
  - After installation, users land in the app dashboard.

```mermaid
sequenceDiagram
participant User as "User"
participant Home as "routes/_index/route.jsx"
participant Auth as "routes/auth.login/route.jsx"
participant Shopify as "Shopify Admin"
participant App as "app/routes/app.jsx"
User->>Home : "Open app"
Home-->>User : "Show login if needed"
User->>Auth : "Submit shop domain"
Auth->>Shopify : "Start OAuth"
Shopify-->>Auth : "Callback with tokens"
Auth-->>User : "Redirect to /app"
User->>App : "GET /app"
App->>App : "authenticate.admin(request)"
App-->>User : "Dashboard loaded"
```

**Diagram sources**
- [README.md:25-31](file://README.md#L25-L31)
- [app/routes/_index/route.jsx:5-13](file://app/routes/_index/route.jsx#L5-L13)
- [app/routes/auth.login/route.jsx:7-19](file://app/routes/auth.login/route.jsx#L7-L19)
- [app/routes/app.jsx:6-11](file://app/routes/app.jsx#L6-L11)
- [shopify.app.toml:27-28](file://shopify.app.toml#L27-L28)

**Section sources**
- [README.md:15-31](file://README.md#L15-L31)
- [app/routes/_index/route.jsx:5-13](file://app/routes/_index/route.jsx#L5-L13)
- [app/routes/auth.login/route.jsx:7-19](file://app/routes/auth.login/route.jsx#L7-L19)
- [app/routes/app.jsx:6-11](file://app/routes/app.jsx#L6-L11)
- [shopify.app.toml:23-28](file://shopify.app.toml#L23-L28)

### First-Time Usage and Basic Operations
- Access the dashboard:
  - After installation, navigate to the app’s embedded dashboard.
- Perform basic operations:
  - The dashboard route demonstrates Admin GraphQL mutations to create a product, bulk update variants, and upsert a metaobject.
  - Use the “Generate a product” button to trigger the action and observe the results.

```mermaid
sequenceDiagram
participant User as "User"
participant Dashboard as "routes/app._index.jsx"
participant Shopify as "Shopify Admin"
participant App as "app/shopify.server.js"
User->>Dashboard : "Click 'Generate a product'"
Dashboard->>App : "authenticate.admin(request)"
App-->>Dashboard : "Authenticated admin context"
Dashboard->>Shopify : "productCreate mutation"
Shopify-->>Dashboard : "Product created"
Dashboard->>Shopify : "productVariantsBulkUpdate mutation"
Shopify-->>Dashboard : "Variants updated"
Dashboard->>Shopify : "metaobjectUpsert mutation"
Shopify-->>Dashboard : "Metaobject created"
Dashboard-->>User : "Toast + JSON output"
```

**Diagram sources**
- [app/routes/app._index.jsx:13-127](file://app/routes/app._index.jsx#L13-L127)
- [app/shopify.server.js:30-34](file://app/shopify.server.js#L30-L34)

**Section sources**
- [app/routes/app._index.jsx:129-332](file://app/routes/app._index.jsx#L129-L332)

### Environment Variables and Database Setup
- Required environment variables:
  - API key and secret for Shopify.
  - Scopes and app URL.
  - Optional custom shop domains.
- Database:
  - SQLite is used by default via Prisma.
  - Run the setup script to generate Prisma client and apply migrations.
  - The migration creates the Session table used by session storage.

```mermaid
flowchart TD
Start(["Start"]) --> CheckEnv["Check environment variables<br/>SHOPIFY_API_KEY, SHOPIFY_API_SECRET,<br/>SCOPES, SHOPIFY_APP_URL"]
CheckEnv --> EnvOK{"All required vars present?"}
EnvOK --> |No| FixEnv["Set missing variables"]
EnvOK --> |Yes| SetupDB["Run setup script to generate Prisma client<br/>and apply migrations"]
SetupDB --> MigrateOK{"Migration succeeded?"}
MigrateOK --> |No| FixDB["Review Prisma schema and migration"]
MigrateOK --> |Yes| Ready["Ready for development"]
```

**Diagram sources**
- [app/shopify.server.js:11-17](file://app/shopify.server.js#L11-L17)
- [package.json:14](file://package.json#L14)
- [prisma/schema.prisma:11-14](file://prisma/schema.prisma#L11-L14)
- [prisma/migrations/20240530213853_create_session_table/migration.sql:1-21](file://prisma/migrations/20240530213853_create_session_table/migration.sql#L1-L21)

**Section sources**
- [app/shopify.server.js:11-24](file://app/shopify.server.js#L11-L24)
- [package.json:14](file://package.json#L14)
- [prisma/schema.prisma:11-14](file://prisma/schema.prisma#L11-L14)
- [prisma/migrations/20240530213853_create_session_table/migration.sql:1-21](file://prisma/migrations/20240530213853_create_session_table/migration.sql#L1-L21)

### Extension Configuration
- Theme extension:
  - The wishlist embed extension is defined for theme app extensions.
  - Use the CLI to generate or manage extensions as needed.

**Section sources**
- [extensions/wishlist-embed/shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)

## Dependency Analysis
- Node.js engine requirement:
  - The project requires a specific Node.js version range.
- CLI and build scripts:
  - Scripts wrap the Shopify CLI and React Router tooling for dev, build, deploy, and setup.
- Vite configuration:
  - HMR and server settings are adapted for local development and tunneling.

```mermaid
graph LR
Node["Node.js engine<br/>package.json:23-25"] --> Scripts["Package scripts<br/>package.json:4-21"]
Scripts --> CLI["Shopify CLI"]
Scripts --> RRS["React Router Serve"]
Vite["Vite config<br/>vite.config.js:38-58"] --> Dev["Local dev server"]
CLI --> Dev
```

**Diagram sources**
- [package.json:23-25](file://package.json#L23-L25)
- [package.json:4-21](file://package.json#L4-L21)
- [vite.config.js:38-58](file://vite.config.js#L38-L58)

**Section sources**
- [package.json:23-25](file://package.json#L23-L25)
- [package.json:4-21](file://package.json#L4-L21)
- [vite.config.js:38-58](file://vite.config.js#L38-L58)

## Performance Considerations
- Streaming responses:
  - Local development via the CLI tunnel waits for the response stream to finish; use localhost-based development for testing streaming behavior locally.
- Database scaling:
  - SQLite is suitable for single-instance production; consider managed providers for higher availability and scale.

**Section sources**
- [README.md:190-194](file://README.md#L190-L194)
- [README.md:80-96](file://README.md#L80-L96)

## Troubleshooting Guide
- Database tables do not exist:
  - Run the setup script to generate Prisma client and apply migrations.
- Embedded app navigation:
  - Use React Router Link/redirect and submit helpers to preserve session inside the iframe.
- Webhooks:
  - Prefer app-specific webhooks declared in the app configuration; shop-specific subscriptions require reinstalling the app to refresh.
  - Admin-created webhooks may fail HMAC validation; use app-specific subscriptions.
- JWT “nbf” claim timestamp error:
  - Ensure your system clock is synchronized.
- Prisma engine compatibility on Windows:
  - Set the Prisma client engine type to binary to resolve DLL/node module issues.

**Section sources**
- [README.md:133-142](file://README.md#L133-L142)
- [README.md:143-151](file://README.md#L143-L151)
- [README.md:153-178](file://README.md#L153-L178)
- [README.md:196-198](file://README.md#L196-L198)
- [README.md:204-217](file://README.md#L204-L217)

## Conclusion
You now have the essentials to install the Alpha Wishlist app from the Shopify CLI template, run local development, authenticate against the Shopify Admin, and perform basic operations using Admin GraphQL. Use the provided scripts, environment variables, and Prisma setup to get your environment ready, and consult the troubleshooting section for common issues.

## Appendices

### Prerequisites
- Install the Shopify CLI and ensure Node.js meets the required version range.

**Section sources**
- [README.md:15-17](file://README.md#L15-L17)
- [package.json:23-25](file://package.json#L23-L25)

### Step-by-Step Installation
- Initialize the project from the template.
- Start local development and open the app URL.
- Install the app in a development store.

**Section sources**
- [README.md:19-31](file://README.md#L19-L31)

### Local Development and Tunnel Configuration
- Use the development command to start the local server and tunnel.
- Configure Vite server and HMR settings for local and hosted environments.

**Section sources**
- [README.md:25-31](file://README.md#L25-L31)
- [vite.config.js:38-58](file://vite.config.js#L38-L58)

### Environment Variable Reference
- Required variables:
  - API key and secret
  - Scopes
  - App URL
  - Optional custom shop domains

**Section sources**
- [app/shopify.server.js:11-24](file://app/shopify.server.js#L11-L24)
- [shopify.app.toml:23-28](file://shopify.app.toml#L23-L28)

### Database Setup Reference
- Prisma schema uses SQLite by default.
- Apply migrations and generate the client using the setup script.

**Section sources**
- [prisma/schema.prisma:11-14](file://prisma/schema.prisma#L11-L14)
- [package.json:14](file://package.json#L14)
- [prisma/migrations/20240530213853_create_session_table/migration.sql:1-21](file://prisma/migrations/20240530213853_create_session_table/migration.sql#L1-L21)