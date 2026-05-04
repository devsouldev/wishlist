# OAuth Flow Implementation

<cite>
**Referenced Files in This Document**
- [app/shopify.server.js](file://app/shopify.server.js)
- [app/routes/auth.login/route.jsx](file://app/routes/auth.login/route.jsx)
- [app/routes/auth.login/error.server.jsx](file://app/routes/auth.login/error.server.jsx)
- [app/routes/auth.$/route.jsx](file://app/routes/auth.$/route.jsx)
- [app/routes/_index/route.jsx](file://app/routes/_index/route.jsx)
- [app/routes/app.jsx](file://app/routes/app.jsx)
- [app/routes/webhooks.app.scopes_update.jsx](file://app/routes/webhooks.app.scopes_update.jsx)
- [app/routes/webhooks.app.uninstalled.jsx](file://app/routes/webhooks.app.uninstalled.jsx)
- [app/routes.js](file://app/routes.js)
- [app/root.jsx](file://app/root.jsx)
- [app/db.server.js](file://app/db.server.js)
- [prisma/schema.prisma](file://prisma/schema.prisma)
- [shopify.app.toml](file://shopify.app.toml)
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
This document explains the OAuth 2.0 authentication flow implementation for a Shopify app built with React Router and the Shopify App React Router adapter. It covers how the application generates authorization URLs, handles callbacks, exchanges tokens, and integrates with React Router. It also documents the shopifyApp() configuration, authentication routes, session storage, and error handling mechanisms. Practical examples illustrate typical flows, and troubleshooting guidance addresses common issues such as invalid redirects, scope mismatches, and token validation failures.

## Project Structure
The authentication system spans several key areas:
- Application configuration and authentication setup in the server module
- React Router routes for login, callback handling, and protected app pages
- Webhook handlers for app lifecycle events
- Session storage via Prisma
- Configuration files for the Shopify app and environment

```mermaid
graph TB
subgraph "React Router Routes"
Index["Index Route<br/>app/routes/_index/route.jsx"]
Login["Login Route<br/>app/routes/auth.login/route.jsx"]
Callback["Callback Route<br/>app/routes/auth.$/route.jsx"]
AppShell["App Shell<br/>app/routes/app.jsx"]
end
subgraph "Server Module"
ShopifyServer["Shopify Server Config<br/>app/shopify.server.js"]
Root["Root Layout<br/>app/root.jsx"]
end
subgraph "Session Storage"
PrismaSchema["Prisma Schema<br/>prisma/schema.prisma"]
DBServer["DB Client<br/>app/db.server.js"]
end
subgraph "Configuration"
AppToml["Shopify App Config<br/>shopify.app.toml"]
PackageJSON["Dependencies & Scripts<br/>package.json"]
end
Index --> Login
Login --> ShopifyServer
Callback --> ShopifyServer
AppShell --> ShopifyServer
ShopifyServer --> DBServer
DBServer --> PrismaSchema
ShopifyServer --> AppToml
Root --> AppShell
PackageJSON --> ShopifyServer
```

**Diagram sources**
- [app/routes/_index/route.jsx:1-55](file://app/routes/_index/route.jsx#L1-L55)
- [app/routes/auth.login/route.jsx:1-48](file://app/routes/auth.login/route.jsx#L1-L48)
- [app/routes/auth.$/route.jsx:1-13](file://app/routes/auth.$/route.jsx#L1-L13)
- [app/routes/app.jsx:1-35](file://app/routes/app.jsx#L1-L35)
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [app/root.jsx:1-25](file://app/root.jsx#L1-L25)
- [prisma/schema.prisma:1-35](file://prisma/schema.prisma#L1-L35)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [shopify.app.toml:1-53](file://shopify.app.toml#L1-L53)
- [package.json:1-72](file://package.json#L1-L72)

**Section sources**
- [app/routes.js:1-4](file://app/routes.js#L1-L4)
- [app/root.jsx:1-25](file://app/root.jsx#L1-L25)
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [prisma/schema.prisma:1-35](file://prisma/schema.prisma#L1-L35)
- [shopify.app.toml:1-53](file://shopify.app.toml#L1-L53)
- [package.json:1-72](file://package.json#L1-L72)

## Core Components
- Authentication configuration and helpers:
  - shopifyApp() sets API keys, scopes, app URL, auth path prefix, session storage, distribution, and future flags.
  - Exposed helpers: authenticate.admin(), login(), sessionStorage, registerWebhooks, addDocumentResponseHeaders.
- Login route:
  - Accepts shop domain input, posts to the login endpoint, and surfaces validation errors.
- Callback route:
  - Handles OAuth callback, authenticates the request, and returns null to continue routing.
- Protected app shell:
  - Ensures admin authentication for all app routes and provides the Shopify App Bridge provider.
- Session storage:
  - Uses PrismaSessionStorage with a SQLite database model for sessions.
- Webhooks:
  - Scopes update webhook updates stored scopes.
  - Uninstall webhook cleans up sessions.

**Section sources**
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [app/routes/auth.login/route.jsx:1-48](file://app/routes/auth.login/route.jsx#L1-L48)
- [app/routes/auth.$/route.jsx:1-13](file://app/routes/auth.$/route.jsx#L1-L13)
- [app/routes/app.jsx:1-35](file://app/routes/app.jsx#L1-L35)
- [app/routes/webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)
- [app/routes/webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)
- [prisma/schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)

## Architecture Overview
The OAuth flow integrates React Router with the Shopify App React Router adapter. The flow begins when a merchant attempts to install or log in, navigates to the login form, submits the shop domain, and is redirected to Shopify for authorization. After approval, Shopify redirects back to the app’s callback route, which validates the callback and establishes a session. Subsequent requests to protected routes are authenticated automatically.

```mermaid
sequenceDiagram
participant Merchant as "Merchant Browser"
participant Index as "Index Route<br/>app/routes/_index/route.jsx"
participant Login as "Login Route<br/>app/routes/auth.login/route.jsx"
participant Shopify as "Shopify OAuth"
participant Callback as "Callback Route<br/>app/routes/auth.$/route.jsx"
participant AppShell as "App Shell<br/>app/routes/app.jsx"
Merchant->>Index : "Open app landing"
Index-->>Merchant : "Show login form"
Merchant->>Login : "Submit shop domain"
Login->>Shopify : "Redirect to authorization URL"
Shopify-->>Callback : "POST /auth?code&state&shop..."
Callback->>Callback : "Authenticate callback"
Callback-->>Merchant : "Redirect to /app"
Merchant->>AppShell : "Navigate to app"
AppShell->>AppShell : "Authenticate admin session"
AppShell-->>Merchant : "Render protected app"
```

**Diagram sources**
- [app/routes/_index/route.jsx:1-55](file://app/routes/_index/route.jsx#L1-L55)
- [app/routes/auth.login/route.jsx:1-48](file://app/routes/auth.login/route.jsx#L1-L48)
- [app/routes/auth.$/route.jsx:1-13](file://app/routes/auth.$/route.jsx#L1-L13)
- [app/routes/app.jsx:1-35](file://app/routes/app.jsx#L1-L35)

## Detailed Component Analysis

### Authentication Configuration (shopifyApp)
The server module initializes the Shopify app with:
- API credentials and version
- Scopes from environment
- App URL and auth path prefix
- Session storage backed by Prisma
- Distribution and future flags
- Optional custom shop domains

```mermaid
flowchart TD
Start(["Initialize shopifyApp"]) --> LoadEnv["Load environment variables"]
LoadEnv --> BuildConfig["Build configuration object"]
BuildConfig --> SetKeys["Set apiKey, apiSecretKey"]
BuildConfig --> SetScopes["Set scopes from SCOPES"]
BuildConfig --> SetURLs["Set appUrl, authPathPrefix"]
BuildConfig --> SetStorage["Configure PrismaSessionStorage"]
BuildConfig --> SetFlags["Set distribution, future flags"]
SetFlags --> ExportHelpers["Export helpers:<br/>authenticate, login, sessionStorage"]
ExportHelpers --> End(["Ready"])
```

**Diagram sources**
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)

**Section sources**
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)

### Login Route and Form Handling
The login route:
- Provides a form to submit the shop domain
- Calls the login helper to generate an authorization URL
- Displays validation errors for missing or invalid shop domains
- Posts to the login endpoint and redirects appropriately

```mermaid
flowchart TD
Enter(["User enters shop domain"]) --> Submit["POST to login endpoint"]
Submit --> Validate{"Shop domain present?"}
Validate --> |No| ShowMissing["Show 'missing shop' error"]
Validate --> |Yes| ValidateFormat{"Valid shop format?"}
ValidateFormat --> |No| ShowInvalid["Show 'invalid shop' error"]
ValidateFormat --> |Yes| Redirect["Generate authorization URL and redirect"]
ShowMissing --> Submit
ShowInvalid --> Submit
Redirect --> End(["Redirect to Shopify authorization"])
```

**Diagram sources**
- [app/routes/auth.login/route.jsx:7-19](file://app/routes/auth.login/route.jsx#L7-L19)
- [app/routes/auth.login/error.server.jsx:1-12](file://app/routes/auth.login/error.server.jsx#L1-L12)

**Section sources**
- [app/routes/auth.login/route.jsx:1-48](file://app/routes/auth.login/route.jsx#L1-L48)
- [app/routes/auth.login/error.server.jsx:1-12](file://app/routes/auth.login/error.server.jsx#L1-L12)

### Callback Route and Token Exchange
The callback route:
- Authenticates the incoming request as an admin session
- Returns null to continue routing
- Integrates with the Shopify adapter to finalize OAuth

```mermaid
sequenceDiagram
participant Shopify as "Shopify"
participant Callback as "Callback Route"
participant Auth as "authenticate.admin()"
participant Router as "React Router"
Shopify-->>Callback : "GET /auth?code&state&shop..."
Callback->>Auth : "await authenticate.admin(request)"
Auth-->>Callback : "Authenticated session"
Callback-->>Router : "null (continue)"
Router-->>Shopify : "Proceed to protected routes"
```

**Diagram sources**
- [app/routes/auth.$/route.jsx:4-8](file://app/routes/auth.$/route.jsx#L4-L8)

**Section sources**
- [app/routes/auth.$/route.jsx:1-13](file://app/routes/auth.$/route.jsx#L1-L13)

### Protected App Shell and Provider Setup
The app shell:
- Requires admin authentication for all child routes
- Wraps the UI with the AppProvider for embedded mode
- Exposes the API key to the frontend

```mermaid
flowchart TD
Navigate["User navigates to /app"] --> Loader["loader()<br/>authenticate.admin(request)"]
Loader --> AuthOK{"Authenticated?"}
AuthOK --> |Yes| Render["Render AppProvider and children"]
AuthOK --> |No| Redirect["Redirect to login"]
Render --> End(["Protected app rendered"])
Redirect --> End
```

**Diagram sources**
- [app/routes/app.jsx:6-11](file://app/routes/app.jsx#L6-L11)

**Section sources**
- [app/routes/app.jsx:1-35](file://app/routes/app.jsx#L1-L35)

### Session Storage Model
Sessions are persisted using Prisma with fields for shop, state, scopes, tokens, and user metadata. The adapter stores and retrieves sessions during OAuth and subsequent authenticated requests.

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

**Section sources**
- [prisma/schema.prisma:1-35](file://prisma/schema.prisma#L1-L35)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)

### Webhook Handlers
- Scopes update webhook:
  - Receives webhook payload
  - Updates the session’s scope field with the current scopes
- Uninstall webhook:
  - Receives uninstallation notice
  - Deletes all sessions for the shop

```mermaid
sequenceDiagram
participant Shopify as "Shopify"
participant Scopes as "Scopes Update Handler"
participant Uninstall as "Uninstall Handler"
participant DB as "Prisma DB"
Shopify-->>Scopes : "POST /webhooks/app/scopes_update"
Scopes->>DB : "Update session.scope"
DB-->>Scopes : "Success"
Shopify-->>Uninstall : "POST /webhooks/app/uninstalled"
Uninstall->>DB : "Delete sessions for shop"
DB-->>Uninstall : "Success"
```

**Diagram sources**
- [app/routes/webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)
- [app/routes/webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)

**Section sources**
- [app/routes/webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)
- [app/routes/webhooks.app.uninstalled.jsx:1-17](file://app/routes/webhooks.app.uninstalled.jsx#L1-L17)

## Dependency Analysis
The authentication stack depends on:
- Shopify App React Router adapter for OAuth and session management
- Prisma for session persistence
- React Router for routing and navigation
- Environment variables for API keys, scopes, and app URLs

```mermaid
graph LR
Env["Environment Variables"] --> Shopify["shopifyApp()"]
Shopify --> Adapter["@shopify/shopify-app-react-router"]
Adapter --> Router["React Router"]
Adapter --> Storage["@shopify/shopify-app-session-storage-prisma"]
Storage --> Prisma["@prisma/client"]
Prisma --> DB["SQLite Database"]
Router --> UI["App UI"]
```

**Diagram sources**
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [package.json:26-40](file://package.json#L26-L40)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [prisma/schema.prisma:1-35](file://prisma/schema.prisma#L1-L35)

**Section sources**
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [package.json:1-72](file://package.json#L1-L72)

## Performance Considerations
- Minimize unnecessary re-authentication by leveraging cached sessions and offline access tokens.
- Keep redirect URIs and custom shop domains aligned with configuration to avoid extra redirects.
- Monitor webhook processing latency and ensure database writes are efficient.
- Use production-ready session storage and consider scaling strategies for high traffic.

## Troubleshooting Guide
Common OAuth issues and resolutions:
- Invalid redirect URI:
  - Ensure the redirect URL configured in the Shopify app matches the auth redirect configured in the adapter and the app’s environment.
  - Verify the auth path prefix and redirect URLs in the configuration files.
- Scope mismatch:
  - Confirm the scopes in environment variables match the scopes declared in the app configuration.
  - Use the scopes update webhook handler to keep stored scopes synchronized.
- Token validation failures:
  - Validate API credentials and ensure the app is installed in the target shop.
  - Check session storage integrity and ensure sessions are being created and retrieved correctly.
- Missing or invalid shop domain:
  - Validate input on the login route and surface appropriate error messages.
  - Ensure the shop domain format is correct and accessible.

Concrete examples:
- Authorization URL generation:
  - Triggered by the login route; the adapter constructs the URL using configured scopes, app URL, and auth path prefix.
- Callback handling:
  - The callback route authenticates the request and finalizes the OAuth handshake.
- Token exchange:
  - Managed by the adapter; sessions are stored via PrismaSessionStorage.

**Section sources**
- [app/routes/auth.login/route.jsx:1-48](file://app/routes/auth.login/route.jsx#L1-L48)
- [app/routes/auth.$/route.jsx:1-13](file://app/routes/auth.$/route.jsx#L1-L13)
- [app/routes/webhooks.app.scopes_update.jsx:1-23](file://app/routes/webhooks.app.scopes_update.jsx#L1-L23)
- [shopify.app.toml:27-28](file://shopify.app.toml#L27-L28)

## Conclusion
The OAuth implementation integrates React Router with the Shopify App React Router adapter to provide a secure, stateful authentication flow. Configuration via shopifyApp() centralizes OAuth parameters, while routes handle login, callback, and protected app rendering. Session storage persists tokens and metadata, and webhook handlers maintain data consistency. Following the troubleshooting steps and ensuring alignment between configuration and environment variables will help prevent common OAuth pitfalls.