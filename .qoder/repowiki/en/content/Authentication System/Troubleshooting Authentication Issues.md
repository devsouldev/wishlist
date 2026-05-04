# Troubleshooting Authentication Issues

<cite>
**Referenced Files in This Document**
- [app/shopify.server.js](file://app/shopify.server.js)
- [app/db.server.js](file://app/db.server.js)
- [prisma/schema.prisma](file://prisma/schema.prisma)
- [app/routes/auth.login/route.jsx](file://app/routes/auth.login/route.jsx)
- [app/routes/auth.login/error.server.jsx](file://app/routes/auth.login/error.server.jsx)
- [app/routes/auth.$/route.jsx](file://app/routes/auth.$/route.jsx)
- [app/routes/webhooks.app.scopes_update.jsx](file://app/routes/webhooks.app.scopes_update.jsx)
- [app/routes/webhooks.app.uninstalled.jsx](file://app/routes/webhooks.app.uninstalled.jsx)
- [app/entry.server.jsx](file://app/entry.server.jsx)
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
10. [Appendices](#appendices)

## Introduction
This document provides comprehensive troubleshooting guidance for authentication issues in the Alpha Wishlist application. It focuses on diagnosing and resolving OAuth failures, session validation errors, token expiration issues, invalid API credentials, scope configuration problems, and redirect URI mismatches. It also covers debugging procedures, log analysis, error monitoring, automated detection of authentication failures, recovery procedures for corrupted sessions and expired tokens, and performance optimization recommendations.

## Project Structure
The authentication system is built on the Shopify App React Router server framework with Prisma-backed session storage. Key components include:
- Authentication initialization and configuration
- Login route and error handling
- Admin authentication boundary
- Webhook handlers for scopes and uninstallation
- Database schema for session persistence
- Application configuration for scopes and redirect URIs

```mermaid
graph TB
subgraph "App Runtime"
SRV["React Server<br/>entry.server.jsx"]
ROUTES["Routes<br/>auth.login, auth.$, webhooks"]
CFG["App Config<br/>shopify.app.toml"]
end
subgraph "Auth Layer"
SHOPIFY["Shopify App Server<br/>shopify.server.js"]
AUTH_ROUTE["Login Route<br/>auth.login.route.jsx"]
ERRORS["Login Error Mapping<br/>auth.login.error.server.jsx"]
BOUNDARY["Admin Boundary<br/>auth.$.route.jsx"]
end
subgraph "Persistence"
PRISMA["Prisma Client<br/>db.server.js"]
SCHEMA["Schema & Migration<br/>prisma/schema.prisma"]
end
subgraph "External"
SHOPIFY_API["Shopify OAuth/Webhooks"]
end
SRV --> ROUTES
ROUTES --> SHOPIFY
AUTH_ROUTE --> ERRORS
BOUNDARY --> SHOPIFY
SHOPIFY --> PRISMA
PRISMA --> SCHEMA
CFG --> SHOPIFY
SHOPIFY --> SHOPIFY_API
```

**Diagram sources**
- [app/entry.server.jsx:1-52](file://app/entry.server.jsx#L1-L52)
- [app/routes/auth.login/route.jsx:1-48](file://app/routes/auth.login/route.jsx#L1-L48)
- [app/routes/auth.login/error.server.jsx:1-12](file://app/routes/auth.login/error.server.jsx#L1-L12)
- [app/routes/auth.$/route.jsx:1-13](file://app/routes/auth.$/route.jsx#L1-L13)
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [prisma/schema.prisma:1-35](file://prisma/schema.prisma#L1-L35)
- [shopify.app.toml:1-53](file://shopify.app.toml#L1-L53)

**Section sources**
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [app/routes/auth.login/route.jsx:1-48](file://app/routes/auth.login/route.jsx#L1-L48)
- [app/routes/auth.login/error.server.jsx:1-12](file://app/routes/auth.login/error.server.jsx#L1-L12)
- [app/routes/auth.$/route.jsx:1-13](file://app/routes/auth.$/route.jsx#L1-L13)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [prisma/schema.prisma:1-35](file://prisma/schema.prisma#L1-L35)
- [shopify.app.toml:1-53](file://shopify.app.toml#L1-L53)
- [app/entry.server.jsx:1-52](file://app/entry.server.jsx#L1-L52)

## Core Components
- Shopify App Server: Initializes OAuth, session storage, scopes, and authentication boundaries.
- Login Route: Handles shop domain submission and displays login errors.
- Admin Boundary: Enforces admin authentication for protected routes.
- Webhooks: Updates scopes and cleans up sessions on uninstall.
- Session Storage: Persists sessions to SQLite via Prisma.

Key implementation references:
- Authentication initialization and session storage: [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- Login route and error mapping: [app/routes/auth.login/route.jsx:7-19](file://app/routes/auth.login/route.jsx#L7-L19), [app/routes/auth.login/error.server.jsx:3-11](file://app/routes/auth.login/error.server.jsx#L3-L11)
- Admin boundary: [app/routes/auth.$/route.jsx:4-8](file://app/routes/auth.$/route.jsx#L4-L8)
- Webhook for scopes update: [app/routes/webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)
- Uninstall cleanup: [app/routes/webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)
- Session schema: [prisma/schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)

**Section sources**
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [app/routes/auth.login/route.jsx:7-19](file://app/routes/auth.login/route.jsx#L7-L19)
- [app/routes/auth.login/error.server.jsx:3-11](file://app/routes/auth.login/error.server.jsx#L3-L11)
- [app/routes/auth.$/route.jsx:4-8](file://app/routes/auth.$/route.jsx#L4-L8)
- [app/routes/webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)
- [app/routes/webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)
- [prisma/schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)

## Architecture Overview
The authentication flow integrates React Router with Shopify’s authentication middleware. The flow begins at the login route, proceeds through Shopify’s OAuth, and establishes a session stored in the database. Admin-protected routes enforce authentication using the boundary loader.

```mermaid
sequenceDiagram
participant U as "User"
participant R as "Login Route<br/>auth.login.route.jsx"
participant S as "Shopify Server<br/>shopify.server.js"
participant P as "Prisma Session Storage"
participant DB as "SQLite DB"
U->>R : Submit shop domain
R->>S : login(request)
S->>S : Validate shop domain
S-->>R : { errors? }
alt errors present
R-->>U : Render form with mapped error
else success
S->>P : Store session
P->>DB : INSERT/UPDATE Session
S-->>R : Redirect to admin boundary
end
```

**Diagram sources**
- [app/routes/auth.login/route.jsx:7-19](file://app/routes/auth.login/route.jsx#L7-L19)
- [app/routes/auth.login/error.server.jsx:3-11](file://app/routes/auth.login/error.server.jsx#L3-L11)
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [prisma/schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)

## Detailed Component Analysis

### Authentication Initialization and Session Storage
- Initializes API key, secret, API version, scopes, app URL, auth path prefix, session storage, distribution, and offline access token settings.
- Uses PrismaSessionStorage backed by SQLite for session persistence.
- Exposes authenticate, login, registerWebhooks, and sessionStorage utilities.

```mermaid
classDiagram
class ShopifyServer {
+apiKey
+apiSecretKey
+apiVersion
+scopes
+appUrl
+authPathPrefix
+sessionStorage
+distribution
+future.expiringOfflineAccessTokens
+customShopDomains
+authenticate()
+login()
+registerWebhooks()
+sessionStorage
}
class PrismaSessionStorage {
+storeSession(session)
+loadSession(id)
+deleteSession(id)
+storeNewSession(session)
}
ShopifyServer --> PrismaSessionStorage : "uses"
```

**Diagram sources**
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [prisma/schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)

**Section sources**
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [prisma/schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)

### Login Route and Error Handling
- The loader/action invokes the login function and maps errors to user-friendly messages.
- Supported login errors include missing or invalid shop domain.

```mermaid
flowchart TD
Start(["Login Route Entry"]) --> CallLogin["Call login(request)"]
CallLogin --> HasErrors{"Errors returned?"}
HasErrors --> |Yes| MapErrors["Map LoginErrorType to message"]
HasErrors --> |No| Success["Proceed to admin boundary"]
MapErrors --> RenderForm["Render form with error"]
Success --> End(["Exit"])
RenderForm --> End
```

**Diagram sources**
- [app/routes/auth.login/route.jsx:7-19](file://app/routes/auth.login/route.jsx#L7-L19)
- [app/routes/auth.login/error.server.jsx:3-11](file://app/routes/auth.login/error.server.jsx#L3-L11)

**Section sources**
- [app/routes/auth.login/route.jsx:7-19](file://app/routes/auth.login/route.jsx#L7-L19)
- [app/routes/auth.login/error.server.jsx:3-11](file://app/routes/auth.login/error.server.jsx#L3-L11)

### Admin Boundary and Session Validation
- The admin boundary loader enforces admin authentication for protected routes.
- On failure, the framework handles redirects and boundary headers.

```mermaid
sequenceDiagram
participant R as "Route Loader<br/>auth.$.route.jsx"
participant S as "Shopify Server<br/>shopify.server.js"
R->>S : authenticate.admin(request)
alt valid session
S-->>R : Continue
else invalid/expired
S-->>R : Redirect to auth/login
end
```

**Diagram sources**
- [app/routes/auth.$/route.jsx:4-8](file://app/routes/auth.$/route.jsx#L4-L8)
- [app/shopify.server.js:30-31](file://app/shopify.server.js#L30-L31)

**Section sources**
- [app/routes/auth.$/route.jsx:4-8](file://app/routes/auth.$/route.jsx#L4-L8)
- [app/shopify.server.js:30-31](file://app/shopify.server.js#L30-L31)

### Webhooks: Scopes Update and Uninstall Cleanup
- Scopes update webhook updates the session scope in the database.
- Uninstall webhook deletes all sessions for a shop to clean up state.

```mermaid
sequenceDiagram
participant WH as "Webhook Handler"
participant S as "Shopify Server"
participant DB as "Database"
WH->>S : authenticate.webhook(request)
alt topic == "app/scopes_update"
S-->>WH : { session, payload }
WH->>DB : UPDATE Session.scope
else topic == "app/uninstalled"
S-->>WH : { session, shop }
WH->>DB : DELETE Session(s) for shop
end
```

**Diagram sources**
- [app/routes/webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)
- [app/routes/webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)
- [prisma/schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)

**Section sources**
- [app/routes/webhooks.app.scopes_update.jsx:4-22](file://app/routes/webhooks.app.scopes_update.jsx#L4-L22)
- [app/routes/webhooks.app.uninstalled.jsx:4-16](file://app/routes/webhooks.app.uninstalled.jsx#L4-L16)
- [prisma/schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)

## Dependency Analysis
- Shopify App Server depends on PrismaSessionStorage and Prisma client.
- Routes depend on Shopify server for authentication and session storage.
- Webhooks depend on authentication and database updates.
- Configuration (shopify.app.toml) defines scopes and redirect URIs.

```mermaid
graph LR
CFG["shopify.app.toml"] --> SHOPIFY["shopify.server.js"]
SHOPIFY --> PRISMA["Prisma Session Storage"]
PRISMA --> DB["SQLite DB"]
ROUTE_LOGIN["auth.login.route.jsx"] --> SHOPIFY
ROUTE_BOUND["auth.$.route.jsx"] --> SHOPIFY
WEB_SCOPES["webhooks.app.scopes_update.jsx"] --> SHOPIFY
WEB_UNINSTALL["webhooks.app.uninstalled.jsx"] --> SHOPIFY
WEB_SCOPES --> DB
WEB_UNINSTALL --> DB
```

**Diagram sources**
- [shopify.app.toml:23-28](file://shopify.app.toml#L23-L28)
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [prisma/schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)
- [app/routes/auth.login/route.jsx:4-5](file://app/routes/auth.login/route.jsx#L4-L5)
- [app/routes/auth.$/route.jsx:2-3](file://app/routes/auth.$/route.jsx#L2-L3)
- [app/routes/webhooks.app.scopes_update.jsx:1-2](file://app/routes/webhooks.app.scopes_update.jsx#L1-L2)
- [app/routes/webhooks.app.uninstalled.jsx:1-2](file://app/routes/webhooks.app.uninstalled.jsx#L1-L2)

**Section sources**
- [shopify.app.toml:23-28](file://shopify.app.toml#L23-L28)
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [prisma/schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)
- [app/routes/auth.login/route.jsx:4-5](file://app/routes/auth.login/route.jsx#L4-L5)
- [app/routes/auth.$/route.jsx:2-3](file://app/routes/auth.$/route.jsx#L2-L3)
- [app/routes/webhooks.app.scopes_update.jsx:1-2](file://app/routes/webhooks.app.scopes_update.jsx#L1-L2)
- [app/routes/webhooks.app.uninstalled.jsx:1-2](file://app/routes/webhooks.app.uninstalled.jsx#L1-L2)

## Performance Considerations
- Session storage overhead: SQLite is lightweight but may become a bottleneck under heavy load. Consider migrating to a managed database for production.
- Token lifecycle: Offline access tokens are enabled; ensure proper refresh and rotation to minimize repeated re-authentication.
- Webhook processing: Keep webhook handlers fast and idempotent; rely on Shopify to retry delivery.
- Rendering and timeouts: The server renderer sets a stream timeout; ensure authentication-bound routes complete quickly to avoid timeouts.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide

### OAuth Failures
Symptoms:
- Redirect loops to login
- “Invalid shop” or “Missing shop” errors
- Scope mismatch warnings during installation

Common causes and fixes:
- Missing or invalid shop domain:
  - Verify the shop domain input in the login form and ensure it matches the expected format.
  - References: [app/routes/auth.login/route.jsx:21-47](file://app/routes/auth.login/route.jsx#L21-L47), [app/routes/auth.login/error.server.jsx:3-11](file://app/routes/auth.login/error.server.jsx#L3-L11)
- Invalid API credentials:
  - Confirm API key and secret are set and match the Shopify App configuration.
  - References: [app/shopify.server.js:11-12](file://app/shopify.server.js#L11-L12)
- Redirect URI mismatch:
  - Ensure the configured redirect URL matches the app configuration.
  - References: [shopify.app.toml:27-28](file://shopify.app.toml#L27-L28), [app/shopify.server.js:14-16](file://app/shopify.server.js#L14-L16)

Step-by-step debugging:
1. Validate environment variables for API key and secret.
2. Confirm scopes in configuration match the app’s intended permissions.
3. Verify redirect URLs in the app configuration.
4. Test login with a valid shop domain and review error mapping.
5. Inspect network tab for OAuth redirect and error responses.

Recovery:
- Clear browser cookies and cache for the app domain.
- Reinstall the app to reset OAuth state if necessary.

**Section sources**
- [app/routes/auth.login/route.jsx:21-47](file://app/routes/auth.login/route.jsx#L21-L47)
- [app/routes/auth.login/error.server.jsx:3-11](file://app/routes/auth.login/error.server.jsx#L3-L11)
- [app/shopify.server.js:11-16](file://app/shopify.server.js#L11-L16)
- [shopify.app.toml:23-28](file://shopify.app.toml#L23-L28)

### Session Validation Errors
Symptoms:
- Unauthorized access to admin routes
- Frequent redirects to login

Causes and fixes:
- Corrupted or expired session:
  - Check session records in the database for validity and expiry.
  - References: [prisma/schema.prisma:16-34](file://prisma/schema.prisma#L16-L34), [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- Improper boundary usage:
  - Ensure admin routes use the boundary loader and avoid manual redirects that break embedded sessions.
  - References: [app/routes/auth.$/route.jsx:4-8](file://app/routes/auth.$/route.jsx#L4-L8)

Debugging steps:
1. Inspect session entries for the affected shop.
2. Confirm the session is marked online/offline appropriately.
3. Validate that the boundary loader is invoked for admin routes.

Recovery:
- Delete stale sessions for the shop via the uninstall webhook or manually in the database.
- References: [app/routes/webhooks.app.uninstalled.jsx:10-13](file://app/routes/webhooks.app.uninstalled.jsx#L10-L13)

**Section sources**
- [prisma/schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [app/routes/auth.$/route.jsx:4-8](file://app/routes/auth.$/route.jsx#L4-L8)
- [app/routes/webhooks.app.uninstalled.jsx:10-13](file://app/routes/webhooks.app.uninstalled.jsx#L10-L13)

### Token Expiration Issues
Symptoms:
- API calls fail with unauthorized errors
- Need for frequent re-authentication

Causes and fixes:
- Offline access tokens enabled:
  - The app is configured to use expiring offline access tokens; ensure proper handling of refresh and expiry.
  - References: [app/shopify.server.js:19-21](file://app/shopify.server.js#L19-L21)
- Scope drift:
  - Scopes may change post-install; update session scope accordingly.
  - References: [app/routes/webhooks.app.scopes_update.jsx:10-19](file://app/routes/webhooks.app.scopes_update.jsx#L10-L19)

Debugging steps:
1. Check session expiry timestamps and refresh token fields.
2. Monitor webhook events for scope updates.
3. Validate that API calls include the correct access token.

Recovery:
- Trigger a re-authentication flow to refresh tokens.
- Update session scope from webhook payload.

**Section sources**
- [app/shopify.server.js:19-21](file://app/shopify.server.js#L19-L21)
- [app/routes/webhooks.app.scopes_update.jsx:10-19](file://app/routes/webhooks.app.scopes_update.jsx#L10-L19)
- [prisma/schema.prisma:22-33](file://prisma/schema.prisma#L22-L33)

### Invalid API Credentials
Symptoms:
- OAuth failures or immediate rejections
- Errors during initial login

Fixes:
- Confirm API key and secret are set and correct.
- Ensure the app is registered and active in the Shopify Partner Dashboard.

References:
- [app/shopify.server.js:11-12](file://app/shopify.server.js#L11-L12)

**Section sources**
- [app/shopify.server.js:11-12](file://app/shopify.server.js#L11-L12)

### Scope Configuration Problems
Symptoms:
- Permission errors when accessing resources
- Scope mismatch warnings

Fixes:
- Align scopes in configuration with required permissions.
- Update scopes via app configuration and redeploy.

References:
- [shopify.app.toml:23-25](file://shopify.app.toml#L23-L25)
- [app/routes/webhooks.app.scopes_update.jsx:10-19](file://app/routes/webhooks.app.scopes_update.jsx#L10-L19)

**Section sources**
- [shopify.app.toml:23-25](file://shopify.app.toml#L23-L25)
- [app/routes/webhooks.app.scopes_update.jsx:10-19](file://app/routes/webhooks.app.scopes_update.jsx#L10-L19)

### Redirect URI Mismatches
Symptoms:
- OAuth redirect errors or loopbacks
- Installation failures

Fixes:
- Ensure redirect URL matches the configured value.
- Update app configuration if changed.

References:
- [shopify.app.toml:27-28](file://shopify.app.toml#L27-L28)
- [app/shopify.server.js:14-16](file://app/shopify.server.js#L14-L16)

**Section sources**
- [shopify.app.toml:27-28](file://shopify.app.toml#L27-L28)
- [app/shopify.server.js:14-16](file://app/shopify.server.js#L14-L16)

### Log Analysis and Error Monitoring
Recommended practices:
- Enable structured logging around authentication boundaries and login actions.
- Capture request IDs and session IDs for correlation.
- Monitor webhook delivery logs and database writes.

References:
- [app/entry.server.jsx:40-43](file://app/entry.server.jsx#L40-L43)
- [app/routes/webhooks.app.scopes_update.jsx:6-7](file://app/routes/webhooks.app.scopes_update.jsx#L6-L7)
- [app/routes/webhooks.app.uninstalled.jsx:7-8](file://app/routes/webhooks.app.uninstalled.jsx#L7-L8)

Automated detection ideas:
- Alert on repeated login failures for the same shop.
- Track scope update frequency and discrepancies.
- Monitor session expiry thresholds.

**Section sources**
- [app/entry.server.jsx:40-43](file://app/entry.server.jsx#L40-L43)
- [app/routes/webhooks.app.scopes_update.jsx:6-7](file://app/routes/webhooks.app.scopes_update.jsx#L6-L7)
- [app/routes/webhooks.app.uninstalled.jsx:7-8](file://app/routes/webhooks.app.uninstalled.jsx#L7-L8)

### Recovery Procedures
- Corrupted sessions:
  - Delete sessions for the affected shop using the uninstall webhook or database operations.
  - References: [app/routes/webhooks.app.uninstalled.jsx:10-13](file://app/routes/webhooks.app.uninstalled.jsx#L10-L13)
- Expired tokens:
  - Trigger re-authentication; ensure offline access token handling is active.
  - References: [app/shopify.server.js:19-21](file://app/shopify.server.js#L19-L21)
- Failed authentications:
  - Clear browser cookies, re-check credentials and redirect URIs, and retry.

**Section sources**
- [app/routes/webhooks.app.uninstalled.jsx:10-13](file://app/routes/webhooks.app.uninstalled.jsx#L10-L13)
- [app/shopify.server.js:19-21](file://app/shopify.server.js#L19-L21)

## Conclusion
This guide consolidates practical troubleshooting steps for authentication issues in the Alpha Wishlist application. By validating configuration, inspecting session state, monitoring logs, and following recovery procedures, most OAuth, session, and token-related problems can be resolved efficiently. For production deployments, consider scaling session storage and optimizing webhook processing to improve reliability and performance.

## Appendices

### Environment Variables and Configuration Checklist
- Required environment variables:
  - SHOPIFY_API_KEY
  - SHOPIFY_API_SECRET
  - SCOPES
  - SHOP_CUSTOM_DOMAIN (optional)
  - SHOPIFY_APP_URL (optional)
- Configuration file locations:
  - [shopify.app.toml:1-53](file://shopify.app.toml#L1-L53)
  - [app/shopify.server.js:11-16](file://app/shopify.server.js#L11-L16)

**Section sources**
- [shopify.app.toml:1-53](file://shopify.app.toml#L1-L53)
- [app/shopify.server.js:11-16](file://app/shopify.server.js#L11-L16)

### Database Schema Overview
Key session fields for diagnostics:
- shop, state, isOnline, scope, expires, accessToken, refreshToken, refreshTokenExpires

References:
- [prisma/schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)

**Section sources**
- [prisma/schema.prisma:16-34](file://prisma/schema.prisma#L16-L34)