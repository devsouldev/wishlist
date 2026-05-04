# Development Workflow

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [vite.config.js](file://vite.config.js)
- [tsconfig.json](file://tsconfig.json)
- [.graphqlrc.js](file://.graphqlrc.js)
- [.eslintrc.cjs](file://.eslintrc.cjs)
- [.editorconfig](file://.editorconfig)
- [shopify.app.toml](file://shopify.app.toml)
- [shopify.web.toml](file://shopify.web.toml)
- [prisma/schema.prisma](file://prisma/schema.prisma)
- [app/shopify.server.js](file://app/shopify.server.js)
- [app/db.server.js](file://app/db.server.js)
- [app/root.jsx](file://app/root.jsx)
- [app/routes.js](file://app/routes.js)
- [app/entry.server.jsx](file://app/entry.server.jsx)
- [extensions/wishlist-embed/shopify.extension.toml](file://extensions/wishlist-embed/shopify.extension.toml)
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
This document explains the development workflow and build process for the project, focusing on local development with Vite and hot module replacement (HMR), production builds and asset optimization, TypeScript configuration and compilation, GraphQL schema configuration and IDE integration, testing and debugging strategies, development best practices, and working with Shopify CLI commands and development store management. It also provides troubleshooting guidance for common setup and runtime issues.

## Project Structure
The project combines a React Router server-side rendered application with a Shopify app scaffold, Prisma ORM for session storage, and a theme extension. Key areas:
- Frontend: React Router app under app/, served via Vite during development and built for production.
- Backend: Shopify app server configuration and session storage using Prisma.
- Extension: Theme extension under extensions/wishlist-embed/.
- Tooling: ESLint, Prettier, TypeScript, GraphQL codegen, and Shopify CLI configuration.

```mermaid
graph TB
subgraph "Frontend"
VR["React Router App<br/>app/"]
RT["Routes Discovery<br/>app/routes.js"]
ROOT["Root Layout<br/>app/root.jsx"]
ENTRY["Server Entry<br/>app/entry.server.jsx"]
VCFG["Vite Config<br/>vite.config.js"]
TSCFG["TypeScript Config<br/>tsconfig.json"]
end
subgraph "Backend"
SAPP["Shopify App Server<br/>app/shopify.server.js"]
DB["Prisma Client<br/>app/db.server.js"]
PRISMA["Schema & Migrations<br/>prisma/schema.prisma"]
end
subgraph "Extension"
EXT["Theme Extension TOML<br/>extensions/wishlist-embed/shopify.extension.toml"]
end
subgraph "Tooling"
ESL["ESLint Config<br/>.eslintrc.cjs"]
GQL["GraphQL Config<br/>.graphqlrc.js"]
ECFG["EditorConfig<br/>.editorconfig"]
PKG["NPM Scripts & Deps<br/>package.json"]
end
VR --> RT
VR --> ROOT
VR --> ENTRY
VR -. dev server .-> VCFG
VR -. type checks .-> TSCFG
SAPP --> DB
DB --> PRISMA
EXT --> SAPP
ESL -. lint .-> VR
ESL -. lint .-> SAPP
GQL -. codegen .-> VR
ECFG -. formatting .-> VR
PKG -. scripts .-> VR
PKG -. scripts .-> SAPP
```

**Diagram sources**
- [vite.config.js:1-59](file://vite.config.js#L1-L59)
- [tsconfig.json:1-24](file://tsconfig.json#L1-L24)
- [app/root.jsx:1-25](file://app/root.jsx#L1-L25)
- [app/routes.js:1-4](file://app/routes.js#L1-L4)
- [app/entry.server.jsx:1-52](file://app/entry.server.jsx#L1-L52)
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [prisma/schema.prisma:1-35](file://prisma/schema.prisma#L1-L35)
- [extensions/wishlist-embed/shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)
- [.eslintrc.cjs:1-97](file://.eslintrc.cjs#L1-L97)
- [.graphqlrc.js:1-39](file://.graphqlrc.js#L1-L39)
- [.editorconfig:1-16](file://.editorconfig#L1-L16)
- [package.json:1-72](file://package.json#L1-L72)

**Section sources**
- [package.json:1-72](file://package.json#L1-L72)
- [vite.config.js:1-59](file://vite.config.js#L1-L59)
- [tsconfig.json:1-24](file://tsconfig.json#L1-L24)
- [.graphqlrc.js:1-39](file://.graphqlrc.js#L1-L39)
- [.eslintrc.cjs:1-97](file://.eslintrc.cjs#L1-L97)
- [.editorconfig:1-16](file://.editorconfig#L1-L16)
- [shopify.app.toml:1-53](file://shopify.app.toml#L1-L53)
- [shopify.web.toml:1-7](file://shopify.web.toml#L1-L7)
- [prisma/schema.prisma:1-35](file://prisma/schema.prisma#L1-L35)
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [app/root.jsx:1-25](file://app/root.jsx#L1-L25)
- [app/routes.js:1-4](file://app/routes.js#L1-L4)
- [app/entry.server.jsx:1-52](file://app/entry.server.jsx#L1-L52)
- [extensions/wishlist-embed/shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)

## Core Components
- Local development server: Vite with React Router plugin, TypeScript path resolution, and HMR tailored for localhost and remote dev stores.
- Build pipeline: React Router build for SSR and static assets, with Vite’s build defaults and explicit asset inlining policy.
- Type safety: Strict TypeScript configuration with JSX runtime, Bundler module resolution, and generated types integration.
- GraphQL: Admin API code generation and per-extension GraphQL schema discovery for IDE support.
- Linting and formatting: ESLint with React, TypeScript, import, and JSX accessibility presets; EditorConfig for consistent formatting.
- Backend and persistence: Shopify app server configured with Prisma session storage and SQLite by default.
- Extension scaffolding: Theme extension manifest for embedding UI into Shopify themes.

**Section sources**
- [vite.config.js:1-59](file://vite.config.js#L1-L59)
- [package.json:4-21](file://package.json#L4-L21)
- [tsconfig.json:1-24](file://tsconfig.json#L1-L24)
- [.graphqlrc.js:1-39](file://.graphqlrc.js#L1-L39)
- [.eslintrc.cjs:1-97](file://.eslintrc.cjs#L1-L97)
- [.editorconfig:1-16](file://.editorconfig#L1-L16)
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [prisma/schema.prisma:1-35](file://prisma/schema.prisma#L1-L35)
- [extensions/wishlist-embed/shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)

## Architecture Overview
The development stack integrates Vite for fast iteration, React Router for routing and SSR, Shopify app server for authentication and session management, Prisma for database-backed sessions, and a theme extension for UI embedding.

```mermaid
graph TB
Dev["Developer"]
Vite["Vite Dev Server<br/>vite.config.js"]
RR["React Router Runtime<br/>app/routes.js, app/root.jsx"]
SSR["SSR Handler<br/>app/entry.server.jsx"]
Shopify["Shopify App Server<br/>app/shopify.server.js"]
Storage["Prisma Session Storage<br/>app/db.server.js, prisma/schema.prisma"]
Ext["Theme Extension<br/>extensions/wishlist-embed"]
Dev --> Vite
Vite --> RR
RR --> SSR
SSR --> Shopify
Shopify --> Storage
Shopify --> Ext
```

**Diagram sources**
- [vite.config.js:1-59](file://vite.config.js#L1-L59)
- [app/routes.js:1-4](file://app/routes.js#L1-L4)
- [app/root.jsx:1-25](file://app/root.jsx#L1-L25)
- [app/entry.server.jsx:1-52](file://app/entry.server.jsx#L1-L52)
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [prisma/schema.prisma:1-35](file://prisma/schema.prisma#L1-L35)
- [extensions/wishlist-embed/shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)

## Detailed Component Analysis

### Local Development Setup with Vite and Hot Reloading
- Vite server configuration:
  - Host and HMR selection: On localhost, HMR uses ws on a fixed port; for remote dev stores, HMR uses wss with configurable ports and clientPort set to 443.
  - Allowed hosts and CORS: Ensures safe exposure for embedded contexts.
  - Port and filesystem access: Allows serving from app and node_modules, with explicit port preference.
  - Plugins: React Router plugin and TypeScript path resolution.
- Environment handling:
  - Host-to-SHOPIFY_APP_URL normalization to keep Vite/HMR working with Shopify CLI-provided environment variables.
- Asset inlining policy:
  - Disables small asset inlining to simplify caching and asset management in production builds.

```mermaid
flowchart TD
Start(["Start Vite Dev"]) --> Env["Normalize HOST to SHOPIFY_APP_URL"]
Env --> HostCheck{"Hostname == 'localhost'?"}
HostCheck --> |Yes| HMR_WS["Configure HMR ws://localhost:64999"]
HostCheck --> |No| HMR_WSS["Configure HMR wss://{host}:{FRONTEND_PORT||8002}<br/>clientPort=443"]
HMR_WS --> Server["Start Vite Server<br/>port, cors, fs.allow"]
HMR_WSS --> Server
Server --> Plugins["Load Plugins<br/>react-router + tsconfig-paths"]
Plugins --> Ready(["Dev Server Ready"])
```

**Diagram sources**
- [vite.config.js:9-36](file://vite.config.js#L9-L36)
- [vite.config.js:38-51](file://vite.config.js#L38-L51)

**Section sources**
- [vite.config.js:1-59](file://vite.config.js#L1-L59)

### Production Build and Asset Optimization
- Build command:
  - Uses React Router build to compile the SSR app and static assets.
- Asset handling:
  - Explicitly sets assetsInlineLimit to zero to avoid base64 inlining, enabling better CDN and cache strategies.
- Serving:
  - The start script runs the React Router server for production serving.

```mermaid
flowchart TD
DevBuild["Run 'npm run build'"] --> RRBuild["React Router Build<br/>SSR + static assets"]
RRBuild --> Out["Output to build/"]
Out --> Serve["Run 'npm start'<br/>react-router-serve"]
Serve --> Prod["Production SSR App Running"]
```

**Diagram sources**
- [package.json:5-12](file://package.json#L5-L12)
- [vite.config.js:52-54](file://vite.config.js#L52-L54)

**Section sources**
- [package.json:5-12](file://package.json#L5-L12)
- [vite.config.js:52-54](file://vite.config.js#L52-L54)

### TypeScript Configuration and Compilation
- Strictness and targets:
  - DOM and DOM.Iterable libraries, ES2022 target, strict mode, isolated modules, and JSX runtime.
- Module resolution:
  - Bundler module resolution with ESNext module and JSON module support.
- Type generation:
  - Generated types included via .react-router/types and rootDirs configuration.
- No emit:
  - TypeScript is used for type checking only; emitted JS comes from React Router/Vite.

```mermaid
flowchart TD
TS["tsconfig.json"] --> Lib["DOM/DOM.Iterable/ES2022"]
TS --> Strict["Strict Mode + isolatedModules"]
TS --> JSX["JSX: react-jsx"]
TS --> Mod["module: ESNext<br/>moduleResolution: Bundler"]
TS --> Gen[".react-router/types + rootDirs"]
TS --> NoEmit["noEmit: true"]
```

**Diagram sources**
- [tsconfig.json:3-22](file://tsconfig.json#L3-L22)

**Section sources**
- [tsconfig.json:1-24](file://tsconfig.json#L1-L24)

### GraphQL Schema Configuration and IDE Integration
- Admin API code generation:
  - Admin API type generation configured with a specific API version and documents globbing across app sources.
  - Output directory for generated types is app/types.
- Extension-specific schemas:
  - Iterates over extensions to detect schema.graphql and associate GraphQL documents for each extension.
- IDE integration:
  - VS Code and compatible editors can leverage graphql-config to enable schema-aware editing and validation.

```mermaid
flowchart TD
Load["Load .graphqlrc.js"] --> Admin["Admin API Project<br/>version + documents + outputDir"]
Load --> ExtScan["Scan ./extensions for schema.graphql"]
ExtScan --> ExtProj["Add extension projects<br/>documents: *.graphql"]
Admin --> IDE["IDE GraphQL Support"]
ExtProj --> IDE
```

**Diagram sources**
- [.graphqlrc.js:4-35](file://.graphqlrc.js#L4-L35)

**Section sources**
- [.graphqlrc.js:1-39](file://.graphqlrc.js#L1-L39)

### Testing Strategies and Debugging Techniques
- Type checking:
  - Use the typecheck script to run React Router typegen and TypeScript compiler in check-only mode.
- Linting:
  - Run ESLint with cache and location configured; override configurations apply React, TypeScript, import, and accessibility rules.
- Debugging SSR:
  - The SSR entry logs errors and sets appropriate response status codes; inspect server logs for rendering issues.
- Backend debugging:
  - Shopify app server exports authentication helpers and session storage; verify environment variables and scopes.
- Extension debugging:
  - Confirm extension manifest and schema presence; ensure schema.graphql exists for IDE features.

```mermaid
flowchart TD
TC["npm run typecheck"] --> TSRun["Typegen + tsc --noEmit"]
Lint["npm run lint"] --> ESL["ESLint cache + overrides"]
SSR["SSR Entry"] --> Logs["Console errors + 500 on error"]
Srv["Shopify App Server"] --> Env["Verify env vars + scopes"]
Ext["Extension"] --> Schema["Ensure schema.graphql present"]
```

**Diagram sources**
- [package.json:15-20](file://package.json#L15-L20)
- [.eslintrc.cjs:27-96](file://.eslintrc.cjs#L27-L96)
- [app/entry.server.jsx:37-43](file://app/entry.server.jsx#L37-L43)
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [extensions/wishlist-embed/shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)

**Section sources**
- [package.json:15-20](file://package.json#L15-L20)
- [.eslintrc.cjs:1-97](file://.eslintrc.cjs#L1-L97)
- [app/entry.server.jsx:1-52](file://app/entry.server.jsx#L1-L52)
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [extensions/wishlist-embed/shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)

### Development Best Practices
- Formatting:
  - EditorConfig enforces UTF-8, 2-space indent, final newline, and trailing whitespace trimming except for Markdown.
- Linting:
  - ESLint overrides for React, TypeScript, import, and accessibility rules; TypeScript parser and resolver configured.
- Quality assurance:
  - Strict TypeScript settings, isolated modules, and no emit for type-only checks.
  - React Router typegen integrated into typecheck workflow.

```mermaid
flowchart TD
EC["EditorConfig"] --> Consistency["Consistent formatting across files"]
ESL["ESLint Overrides"] --> Quality["Enforced rules for React/TS/Import/A11y"]
TS["TypeScript Strict Settings"] --> Safety["Type safety without emitting JS"]
TG["React Router Typegen"] --> QA["Integrated type checks"]
```

**Diagram sources**
- [.editorconfig:1-16](file://.editorconfig#L1-L16)
- [.eslintrc.cjs:27-96](file://.eslintrc.cjs#L27-L96)
- [tsconfig.json:3-11](file://tsconfig.json#L3-L11)
- [package.json:20](file://package.json#L20)

**Section sources**
- [.editorconfig:1-16](file://.editorconfig#L1-L16)
- [.eslintrc.cjs:1-97](file://.eslintrc.cjs#L1-L97)
- [tsconfig.json:1-24](file://tsconfig.json#L1-L24)
- [package.json:20](file://package.json#L20)

### Working with Shopify CLI Commands and Development Store Management
- Development:
  - Use the dev script to start the Shopify app development server; it orchestrates auth, webhooks, and app URLs.
  - Pre-development steps in web.toml run Prisma code generation and migrations prior to starting the dev server.
- Configuration linking:
  - Link local configuration to a development store using the config link script.
- Deployment:
  - Deploy the app using the deploy script; the app configuration includes automatic URL updates and config inclusion on deploy.
- Webhooks:
  - Webhook subscriptions are declared in app configuration; ensure endpoints are reachable in development.

```mermaid
sequenceDiagram
participant Dev as "Developer"
participant CLI as "Shopify CLI"
participant WG as "Web Server<br/>shopify.web.toml"
participant DB as "Prisma"
participant App as "App Server"
Dev->>CLI : "npm run dev"
CLI->>WG : "predev : prisma generate"
WG->>DB : "generate client"
CLI->>WG : "dev : prisma migrate deploy + react-router dev"
WG->>App : "start dev server"
App-->>Dev : "ready with auth/webhooks"
```

**Diagram sources**
- [package.json:6-11](file://package.json#L6-L11)
- [shopify.web.toml:4-6](file://shopify.web.toml#L4-L6)
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)

**Section sources**
- [package.json:6-11](file://package.json#L6-L11)
- [shopify.web.toml:1-7](file://shopify.web.toml#L1-L7)
- [shopify.app.toml:1-53](file://shopify.app.toml#L1-L53)

## Dependency Analysis
- NPM scripts orchestrate development, building, deployment, Prisma setup, linting, and type checking.
- Vite depends on React Router plugin and TypeScript path resolution; HMR configuration adapts to local vs remote environments.
- TypeScript configuration integrates with React Router type generation and Vite’s client types.
- ESLint applies layered configurations for React, TypeScript, imports, and accessibility.
- Shopify app server integrates with Prisma session storage and exposes authentication utilities.
- GraphQL codegen reads schema and documents to produce typed APIs.

```mermaid
graph LR
PKG["package.json scripts"] --> VITE["vite.config.js"]
PKG --> TS["tsconfig.json"]
PKG --> ESL["eslint config"]
PKG --> GQL[".graphqlrc.js"]
VITE --> RR["React Router Plugin"]
TS --> RR
ESL --> SRC["Source Files"]
GQL --> TYPES["Generated Types"]
RR --> APP["App Server"]
APP --> PRISMA["Prisma Client"]
```

**Diagram sources**
- [package.json:1-72](file://package.json#L1-L72)
- [vite.config.js:1-59](file://vite.config.js#L1-L59)
- [tsconfig.json:1-24](file://tsconfig.json#L1-L24)
- [.eslintrc.cjs:1-97](file://.eslintrc.cjs#L1-L97)
- [.graphqlrc.js:1-39](file://.graphqlrc.js#L1-L39)
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)

**Section sources**
- [package.json:1-72](file://package.json#L1-L72)
- [vite.config.js:1-59](file://vite.config.js#L1-L59)
- [tsconfig.json:1-24](file://tsconfig.json#L1-L24)
- [.eslintrc.cjs:1-97](file://.eslintrc.cjs#L1-L97)
- [.graphqlrc.js:1-39](file://.graphqlrc.js#L1-L39)
- [app/shopify.server.js:1-35](file://app/shopify.server.js#L1-L35)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)

## Performance Considerations
- Asset inlining disabled to improve caching and CDN effectiveness.
- Strict TypeScript settings and isolated modules reduce type-check overhead while maintaining safety.
- HMR optimized for localhost and secure remote connections to minimize reload cycles.
- Prisma client instantiated once in non-production environments to avoid reconnect churn.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Vite HMR not connecting:
  - Verify SHOPIFY_APP_URL and HOST environment variables; ensure HMR protocol/port matches the environment (ws vs wss).
- Build fails with asset inlining issues:
  - Confirm assetsInlineLimit is set to zero in Vite config.
- TypeScript errors after route changes:
  - Re-run typegen and typecheck scripts to regenerate types and re-validate.
- ESLint errors in shared files:
  - Check overrides for React, TypeScript, and import resolvers; ensure TypeScript resolver is enabled.
- Prisma client not found:
  - Run setup script to generate Prisma client and apply migrations.
- Shopify app auth failures:
  - Confirm API credentials, scopes, and redirect URLs in app configuration; verify sessionStorage setup.
- Extension schema not recognized:
  - Ensure schema.graphql exists in the extension directory and is picked up by GraphQL config.

**Section sources**
- [vite.config.js:9-36](file://vite.config.js#L9-L36)
- [vite.config.js:52-54](file://vite.config.js#L52-L54)
- [package.json:14-20](file://package.json#L14-L20)
- [.eslintrc.cjs:27-96](file://.eslintrc.cjs#L27-L96)
- [package.json:14](file://package.json#L14)
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [.graphqlrc.js:24-35](file://.graphqlrc.js#L24-L35)

## Conclusion
The project’s development workflow leverages Vite for rapid iteration, React Router for SSR and routing, TypeScript for type safety, and Shopify CLI for app scaffolding and deployment. GraphQL code generation and IDE integration streamline API usage, while ESLint and EditorConfig maintain code quality. Prisma-backed session storage provides robust backend persistence. Following the scripts and configurations outlined here ensures smooth local development, reliable builds, and efficient debugging.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices
- Environment variables commonly used:
  - SHOPIFY_APP_URL, HOST, PORT, FRONTEND_PORT, NODE_ENV, SCOPES, SHOPIFY_API_KEY, SHOPIFY_API_SECRET, SHOP_CUSTOM_DOMAIN.
- Key directories and files:
  - app/, extensions/, prisma/, vite.config.js, tsconfig.json, .graphqlrc.js, .eslintrc.cjs, .editorconfig, shopify.app.toml, shopify.web.toml.

[No sources needed since this section provides general guidance]