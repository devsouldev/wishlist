# Alpha Wishlist - Complete Project Export

**Export Date:** April 30, 2026  
**Project:** alpha-wishlist (Shopify App)  
**Author:** Dell  
**Repository:** e:\DevSoul Solutions\00-GitHub\alpha-wishlist

---

## 📋 Table of Contents

1. [Project Overview](#project-overview)
2. [Directory Structure](#directory-structure)
3. [Configuration Files](#configuration-files)
4. [Core Application Files](#core-application-files)
5. [Extension Files](#extension-files)
6. [Database Schema](#database-schema)
7. [Key Dependencies](#key-dependencies)

---

## 🎯 Project Overview

**Alpha Wishlist** is a Shopify app built with React Router that adds wishlist functionality to Shopify storefronts. The app features:

- **Theme Embed Extension**: Injected into product cards on the storefront
- **Client-side State Management**: Using localStorage with fallback to sessionStorage
- **Interactive Wishlist UI**: Modal popup with sorting, filtering, and layout options
- **Multi-tab Sync**: Synchronizes wishlist state across browser tabs
- **Add-to-cart Integration**: Quick checkout from wishlist
- **Responsive Design**: Grid and list view layouts

### Tech Stack

- **Frontend Framework**: React Router v7.12.0
- **Backend**: Node.js with Shopify App Bridge React
- **Database**: Prisma (SQLite by default)
- **Package Manager**: npm
- **Build Tool**: Vite
- **Templating**: Liquid (for theme blocks)
- **Styling**: CSS modules + vanilla CSS

### Access Scopes (shopify.app.toml)

```
read_products
write_products
write_metaobjects
write_metaobject_definitions
read_themes
read_customers
write_customers
```

---

## 📁 Directory Structure

```
alpha-wishlist/
├── .cursor/                          # Cursor IDE config
├── .gemini/                          # Gemini CLI config
├── .shopify/                         # Shopify CLI config
├── .react-router/                    # React Router generated files
├── app/
│   ├── db.server.js                  # Database connection
│   ├── entry.server.jsx              # Server entry point
│   ├── root.jsx                      # Root layout component
│   ├── routes.js                     # Route configuration
│   ├── shopify.server.js             # Shopify app initialization
│   └── routes/
│       ├── app._index.jsx            # Admin home page
│       ├── app.additional.jsx        # Additional page
│       ├── app.jsx                   # App layout wrapper
│       ├── auth.$.jsx                # Catch-all auth route
│       ├── webhooks.app.scopes_update.jsx   # Scopes update webhook
│       ├── webhooks.app.uninstalled.jsx     # App uninstall webhook
│       ├── auth.login/
│       │   ├── error.server.jsx      # Login error handling
│       │   └── route.jsx             # Login route
│       └── _index/
│           ├── route.jsx             # Home route
│           └── styles.module.css     # Home page styles
├── extensions/
│   └── wishlist-embed/               # Theme embed extension
│       ├── assets/
│       │   ├── wishlist.js           # Main wishlist engine (620 lines)
│       │   └── wishlist.css          # Wishlist styles
│       ├── blocks/
│       │   └── app-embed.liquid      # Liquid block definition
│       ├── locales/
│       │   └── en.default.json       # i18n strings
│       ├── snippets/
│       │   └── stars.liquid          # Star rating snippet
│       └── shopify.extension.toml    # Extension config
├── prisma/
│   ├── schema.prisma                 # Prisma data model
│   └── migrations/
│       └── 20240530213853_create_session_table/
│           └── migration.sql         # Session table migration
├── public/                           # Static assets
├── CHANGELOG.md                      # Version history
├── Dockerfile                        # Docker configuration
├── package.json                      # npm dependencies
├── package-lock.json                 # Dependency lock file
├── README.md                         # Project documentation
├── shopify.app.toml                  # Shopify app configuration
├── shopify.web.toml                  # Web server configuration
├── tsconfig.json                     # TypeScript config
├── vite.config.js                    # Vite build config
├── .eslintrc.cjs                     # ESLint configuration
├── .graphqlrc.js                     # GraphQL configuration
├── .mcp.json                         # MCP server config (Shopify Dev)
├── .editorconfig                     # Editor formatting
├── .npmrc                            # npm configuration
└── .gitignore                        # Git ignore rules
```

---

## ⚙️ Configuration Files

### package.json

```json
{
  "name": "alpha-wishlist",
  "private": true,
  "scripts": {
    "build": "react-router build",
    "dev": "shopify app dev",
    "config:link": "shopify app config link",
    "generate": "shopify app generate",
    "deploy": "shopify app deploy",
    "config:use": "shopify app config use",
    "env": "shopify app env",
    "start": "react-router-serve ./build/server/index.js",
    "docker-start": "npm run setup && npm run start",
    "setup": "prisma generate && prisma migrate deploy",
    "lint": "eslint --ignore-path .gitignore --cache --cache-location ./node_modules/.cache/eslint .",
    "shopify": "shopify",
    "prisma": "prisma",
    "graphql-codegen": "graphql-codegen",
    "vite": "vite",
    "typecheck": "react-router typegen && tsc --noEmit"
  },
  "type": "module",
  "engines": {
    "node": ">=20.19 <22 || >=22.12"
  },
  "dependencies": {
    "@prisma/client": "^6.16.3",
    "@react-router/dev": "^7.12.0",
    "@react-router/fs-routes": "^7.12.0",
    "@react-router/node": "^7.12.0",
    "@react-router/serve": "^7.12.0",
    "@shopify/app-bridge-react": "^4.2.4",
    "@shopify/shopify-app-react-router": "^1.1.0",
    "@shopify/shopify-app-session-storage-prisma": "^9.0.0",
    "isbot": "^5.1.31",
    "prisma": "^6.16.3",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-router": "^7.12.0",
    "vite-tsconfig-paths": "^5.1.4"
  },
  "devDependencies": {
    "@shopify/api-codegen-preset": "^1.2.0",
    "@shopify/polaris-types": "1.0.1",
    "@types/eslint": "^9.6.1",
    "@types/node": "^22.18.8",
    "@types/react": "^18.3.25",
    "@types/react-dom": "^18.3.7",
    "@typescript-eslint/eslint-plugin": "^6.21.0",
    "@typescript-eslint/parser": "^6.21.0",
    "eslint": "^8.57.1",
    "eslint-import-resolver-typescript": "^3.10.1",
    "eslint-plugin-import": "^2.32.0",
    "eslint-plugin-jsx-a11y": "^6.10.2",
    "eslint-plugin-react": "^7.37.5",
    "eslint-plugin-react-hooks": "^4.6.2",
    "graphql-config": "^5.1.1",
    "prettier": "^3.6.2",
    "typescript": "^5.9.3",
    "vite": "^6.3.6"
  },
  "workspaces": ["extensions/*"],
  "trustedDependencies": ["@shopify/plugin-cloudflare"],
  "overrides": {"p-map": "^4.0.0"},
  "author": "Dell"
}
```

### shopify.app.toml

```toml
# Learn more about configuring your app at https://shopify.dev/docs/apps/tools/cli/configuration

client_id = "543844efc552d4acca932c4e29de2f1a"
name = "AlphaWishlist"
application_url = "https://example.com"
embedded = true

[build]
automatically_update_urls_on_dev = true
include_config_on_deploy = true

[webhooks]
api_version = "2026-07"

  [[webhooks.subscriptions]]
  topics = [ "app/uninstalled" ]
  uri = "/webhooks/app/uninstalled"

  [[webhooks.subscriptions]]
  topics = [ "app/scopes_update" ]
  uri = "/webhooks/app/scopes_update"

[access_scopes]
# Learn more at https://shopify.dev/docs/apps/tools/cli/configuration#access_scopes
scopes = "read_products,write_products,write_metaobjects,write_metaobject_definitions,read_themes,read_customers,write_customers"

[auth]
redirect_urls = [ "https://example.com/api/auth" ]

[product.metafields.app.demo_info]
type = "single_line_text_field"
name = "Demo Source Info"
description = "Tracks products created by the Shopify app template for development"

  [product.metafields.app.demo_info.access]
  admin = "merchant_read_write"

[metaobjects.app.example]
name = "Example"
description = "An example metaobject definition created by this template"

  [metaobjects.app.example.access]
  admin = "merchant_read_write"

[metaobjects.app.example.fields.title]
name = "Title"
type = "single_line_text_field"
required = true

[metaobjects.app.example.fields.description]
name = "Description"
type = "multi_line_text_field"
```

### shopify.web.toml

```toml
name = "React Router"
roles = ["frontend", "backend"]
webhooks_path = "/webhooks/app/uninstalled"

[commands]
predev = "npm exec prisma generate"
dev = "npm exec prisma migrate deploy && npm exec react-router dev"
```

### tsconfig.json

```json
{
  "include": ["env.d.ts", "**/*.ts", "**/*.tsx", ".react-router/types/**/*"],
  "compilerOptions": {
    "lib": ["DOM", "DOM.Iterable", "ES2022"],
    "strict": true,
    "skipLibCheck": true,
    "isolatedModules": true,
    "allowSyntheticDefaultImports": true,
    "removeComments": false,
    "forceConsistentCasingInFileNames": true,
    "noEmit": true,
    "allowJs": true,
    "resolveJsonModule": true,
    "jsx": "react-jsx",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "target": "ES2022",
    "baseUrl": ".",
    "ignoreDeprecations": "6.0",
    "types": ["@react-router/node", "vite/client", "@shopify/polaris-types"],
    "rootDirs": [".", "./.react-router/types"]
  }
}
```

### vite.config.js

```javascript
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

// Related: https://github.com/remix-run/remix/issues/2835#issuecomment-1144102176
// Replace the HOST env var with SHOPIFY_APP_URL so that it doesn't break the Vite server.
// The CLI will eventually stop passing in HOST,
// so we can remove this workaround after the next major release.
if (
  process.env.HOST &&
  (!process.env.SHOPIFY_APP_URL ||
    process.env.SHOPIFY_APP_URL === process.env.HOST)
) {
  process.env.SHOPIFY_APP_URL = process.env.HOST;
  delete process.env.HOST;
}

const host = new URL(process.env.SHOPIFY_APP_URL || "http://localhost")
  .hostname;
let hmrConfig;

if (host === "localhost") {
  hmrConfig = {
    protocol: "ws",
    host: "localhost",
    port: 64999,
    clientPort: 64999,
  };
} else {
  hmrConfig = {
    protocol: "wss",
    host: host,
    port: parseInt(process.env.FRONTEND_PORT) || 8002,
    clientPort: 443,
  };
}

export default defineConfig({
  server: {
    allowedHosts: [host],
    cors: {
      preflightContinue: true,
    },
    port: Number(process.env.PORT || 3000),
    hmr: hmrConfig,
    fs: {
      // See https://vitejs.dev/config/server-options.html#server-fs-allow for more information
      allow: ["app", "node_modules"],
    },
  },
  plugins: [
    reactRouter(),
    tsconfigPaths(),
  ],
});
```

---

## 📄 Core Application Files

### app/root.jsx

```javascript
import { Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";

export default function App() {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <link rel="preconnect" href="https://cdn.shopify.com/" />
        <link
          rel="stylesheet"
          href="https://cdn.shopify.com/static/fonts/inter/v4/styles.css"
        />
        <Meta />
        <Links />
      </head>
      <body>
        <Outlet />
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}
```

### app/routes/app._index.jsx (Summary)

- **Purpose**: Admin app dashboard/home page
- **Key Features**:
  - GraphQL mutations to create sample products
  - Creates product variants with pricing
  - Creates metaobjects for demo purposes
  - Uses App Bridge for toast notifications
  - Fetcher pattern for async product generation
- **Key Dependencies**: @shopify/app-bridge-react, react-router

### app/shopify.server.js

- **Purpose**: Initializes Shopify app configuration
- **Handles**: 
  - App authentication
  - Session management via Prisma
  - Admin GraphQL API setup
  - Webhook handling

### app/db.server.js

- **Purpose**: Prisma client initialization
- **Usage**: Database operations throughout the app

---

## 🎨 Extension Files

### extensions/wishlist-embed/shopify.extension.toml

```toml
name = "wishlist-embed"
type = "theme"
uid = "f436bba8-5b63-b9a6-b6b6-f513abcd8420982ff715"
```

### extensions/wishlist-embed/blocks/app-embed.liquid

```liquid
{% comment %} Wishlist App Embed Block — sitewide injection {% endcomment %}

<div
  id="wl-root"
  data-shop="{{ shop.permanent_domain }}"
  data-card-selector="{{ block.settings.product_card_selector | escape }}"
></div>

{% schema %}
{
  "name": "Wishlist",
  "target": "body",
  "javascript": "wishlist.js",
  "stylesheet": "wishlist.css",
  "settings": [
    {
      "type": "text",
      "id": "product_card_selector",
      "label": "Product card CSS selector",
      "default": ".card-wrapper",
      "info": "The CSS class wrapping each product card in your theme. Dawn uses .card-wrapper"
    },
    {
      "type": "select",
      "id": "button_style",
      "label": "Button style",
      "options": [
        { "value": "filled", "label": "Filled" },
        { "value": "outline", "label": "Outline" }
      ],
      "default": "outline"
    },
    {
      "type": "select",
      "id": "icon_style",
      "label": "Icon style",
      "options": [
        { "value": "heart", "label": "Heart" },
        { "value": "bookmark", "label": "Bookmark" }
      ],
      "default": "heart"
    }
  ]
}
{% endschema %}
```

**Key Features**:
- Injects into page body (sitewide)
- Configurable product card selector (default: `.card-wrapper` for Dawn theme)
- Button and icon styling options
- Loads wishlist.js and wishlist.css

### extensions/wishlist-embed/assets/wishlist.js (620 lines)

**Architecture**: IIFE (Immediately Invoked Function Expression) for encapsulation

**Key Sections**:

1. **Constants** (lines 1-10)
   - `ROOT`: Container element with ID `wl-root`
   - `SHOP`: Shop domain from data attribute
   - `STORAGE_KEY`: Namespaced localStorage key
   - `SCHEMA_VER`: Storage schema version (v1)

2. **Storage Helpers** (lines 12-46)
   - `storageGet()`: Retrieves wishlist state from localStorage/sessionStorage
   - `storageSet()`: Persists state safely (handles private mode)
   - `freshState()`: Creates empty wishlist object

3. **Product Data Model** (lines 48-69)
   ```javascript
   {
     id: "123456789",           // Shopify product ID
     variantId: "987654321",    // Default variant for cart
     handle: "blue-shirt",
     title: "Blue Shirt",
     url: "/products/blue-shirt",
     price: 2999,               // Cents
     compareAtPrice: 3999,      // Sale price (null if no sale)
     featuredImage: "https://...",
     available: true,
     addedAt: 1714000000000     // Timestamp
   }
   ```

4. **AJAX Product Fetching** (lines 71-76)
   - `fetchProduct(handle)`: Fetches from `/products/{handle}.js`
   - Returns normalized product object

5. **Public API** (lines 78-128)
   ```javascript
   Wishlist.add(handle)           // Add to wishlist
   Wishlist.remove(id)            // Remove by product ID
   Wishlist.toggle(handle)        // Add or remove
   Wishlist.has(id)               // Check by ID
   Wishlist.hasByHandle(handle)   // Check by handle
   Wishlist.getAll()              // Get all items
   Wishlist.count()               // Total items
   Wishlist.clear()               // Clear all
   Wishlist.getLayout()           // Get layout preference
   Wishlist.setLayout(pref)       // Set layout (grid/list)
   ```

6. **Multi-tab Sync** (lines 130-140)
   - Listens to storage events
   - Syncs state across tabs with 100ms debounce

7. **Heart Button UI** (lines 198-400)
   - SVG icons (outline and filled)
   - Button creation and state syncing
   - Extracts product handle from card links
   - Attach to DOM via MutationObserver

8. **Click Delegation** (lines 402-430)
   - Handles heart button clicks
   - Prevents double-click with `_clickBusy` flag
   - Updates all buttons with same handle

9. **Sort & Filter** (lines 445-475)
   - Sorts by: newest, oldest, price asc/desc, title asc/desc
   - Filters by: all, in_stock, out_stock

10. **Popup Modal** (lines 477-590)
    - Header with close button
    - Toolbar with sort, filter, layout buttons
    - Item cards with image, title, price, stock badge
    - Add-to-cart buttons
    - Empty state messaging
    - Keyboard (Esc) and overlay close handlers
    - Focus management for accessibility

11. **Boot Function** (lines 608-620)
    - Creates badge trigger button with count
    - Creates popup modal
    - Sets up MutationObserver for infinite scroll
    - Initializes on DOM ready

**State Management**:
- `_state`: In-memory state (source of truth at runtime)
- `_sortBy`: Current sort order
- `_filterBy`: Current filter
- `_popupOpen`: Modal visibility state
- `_lastFocus`: Focus restoration on modal close

**Custom Events Emitted**:
- `wishlist:add` - Item added
- `wishlist:remove` - Item removed
- `wishlist:sync` - Multi-tab sync detected
- `wishlist:clear` - All items cleared

### extensions/wishlist-embed/assets/wishlist.css (partial)

```css
/* ── Wishlist button ───────────────────────────────────────────────────── */

.wl-btn {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 10;

  display: flex;
  align-items: center;
  justify-content: center;

  width: 36px;
  height: 36px;
  padding: 0;
  border-radius: 50%;
  border: 1.5px solid rgba(0, 0, 0, 0.15);
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(4px);
  cursor: pointer;

  color: #111;
  transition: transform 0.15s ease, background 0.15s ease, color 0.15s ease;
}

.wl-btn svg {
  width: 18px;
  height: 18px;
  pointer-events: none;
  display: block;
}

/* Hover */
.wl-btn:hover {
  transform: scale(1.1);
  background: #fff;
}

/* Active / in wishlist */
.wl-btn--active {
  color: #e53e3e;
  border-color: #e53e3e;
  background: #fff0f0;
}

.wl-btn--active:hover {
  background: #ffe0e0;
}

/* Loading state */
/* (continues with popup, modal, cards, badges, etc.) */
```

**Key CSS Classes**:
- `.wl-btn`: Heart button on product cards
- `.wl-btn--active`: Button state when in wishlist
- `.wl-trigger`: Badge button showing count
- `.wl-count`: Count badge
- `.wl-popup`: Modal wrapper
- `.wl-overlay`: Modal backdrop
- `.wl-drawer`: Modal container
- `.wl-card`: Product card in modal
- `.wl-grid--grid` / `.wl-grid--list`: Layout modes

### extensions/wishlist-embed/locales/en.default.json

```json
{
  "ratings": {
    "stars": {
      "label": "Ratings"
    },
    "home": {
      "recommendationText": "Recommended Product!"
    }
  }
}
```

### extensions/wishlist-embed/snippets/stars.liquid

- Star rating component (referenced but implementation not shown in export)

---

## 🗄️ Database Schema

### prisma/schema.prisma

```prisma
// This is your Prisma schema file,
// learn more about it in the docs: https://pris.ly/d/prisma-schema

generator client {
  provider = "prisma-client-js"
}

// Note that some adapters may set a maximum length for the String type by default, please ensure your strings are long
// enough when changing adapters.
// See https://www.prisma.io/docs/orm/reference/prisma-schema-reference#string for more information
datasource db {
  provider = "sqlite"
  url      = "file:dev.sqlite"
}

model Session {
  id            String    @id
  shop          String
  state         String
  isOnline      Boolean   @default(false)
  scope         String?
  expires       DateTime?
  accessToken   String
  userId        BigInt?
  firstName     String?
  lastName      String?
  email         String?
  accountOwner  Boolean   @default(false)
  locale        String?
  collaborator  Boolean?  @default(false)
  emailVerified Boolean?  @default(false)
  refreshToken        String?
  refreshTokenExpires DateTime?
}
```

**Session Model**:
- Stores authenticated session data
- Used by Shopify app for OAuth flow
- Can be migrated to PostgreSQL/MySQL for production

### Migration: 20240530213853_create_session_table

- SQL migration file creating the Session table
- Created May 30, 2024

---

## 📦 Key Dependencies

### Production Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `@prisma/client` | ^6.16.3 | Database ORM |
| `@react-router/dev` | ^7.12.0 | React Router dev tools |
| `@react-router/fs-routes` | ^7.12.0 | File-based routing |
| `@react-router/node` | ^7.12.0 | Node.js runtime |
| `@react-router/serve` | ^7.12.0 | Standalone server |
| `@shopify/app-bridge-react` | ^4.2.4 | Shopify admin integration |
| `@shopify/shopify-app-react-router` | ^1.1.0 | Shopify + React Router adapter |
| `@shopify/shopify-app-session-storage-prisma` | ^9.0.0 | Session storage |
| `isbot` | ^5.1.31 | Bot detection |
| `prisma` | ^6.16.3 | Database toolkit |
| `react` | ^18.3.1 | UI library |
| `react-dom` | ^18.3.1 | React DOM |
| `react-router` | ^7.12.0 | Routing library |
| `vite-tsconfig-paths` | ^5.1.4 | Path alias resolution |

### Development Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `@shopify/api-codegen-preset` | ^1.2.0 | GraphQL code generation |
| `@shopify/polaris-types` | 1.0.1 | Polaris design system types |
| `@types/*` | Latest | TypeScript types |
| `@typescript-eslint/*` | ^6.21.0 | TypeScript linting |
| `eslint` | ^8.57.1 | Code linting |
| `prettier` | ^3.6.2 | Code formatting |
| `typescript` | ^5.9.3 | TypeScript compiler |
| `vite` | ^6.3.6 | Build tool |

---

## 🚀 Build & Deployment Scripts

### npm Scripts

```bash
npm run build              # Build production bundle
npm run dev               # Start development server with Shopify CLI
npm run config:link       # Link app configuration
npm run generate          # Generate scaffolding
npm run deploy            # Deploy to Shopify
npm run config:use        # Switch configurations
npm run env              # Manage environment variables
npm run start            # Start built server
npm run docker-start     # Setup and start in Docker
npm run setup            # Run Prisma generate and migrations
npm run lint             # Run ESLint
npm run shopify          # Shopify CLI wrapper
npm run prisma           # Prisma CLI wrapper
npm run graphql-codegen  # Generate GraphQL types
npm run vite             # Vite CLI wrapper
npm run typecheck        # Type checking
```

---

## 🔗 Webhooks Configured

### Webhooks (API Version: 2026-07)

1. **app/uninstalled**
   - URI: `/webhooks/app/uninstalled`
   - Handler: `app/routes/webhooks.app.uninstalled.jsx`
   - Triggered when merchant uninstalls the app

2. **app/scopes_update**
   - URI: `/webhooks/app/scopes_update`
   - Handler: `app/routes/webhooks.app.scopes_update.jsx`
   - Triggered when app scopes change

---

## 📊 Project Statistics

- **Total Files**: 50+ (including node_modules)
- **Core App Files**: ~15
- **Extension Files**: ~7
- **Configuration Files**: ~12
- **Main Wishlist Engine**: 620 lines (wishlist.js)
- **Languages**: JavaScript, JSX, Liquid, CSS, JSON, TOML, SQL
- **Node.js Requirement**: >=20.19 <22 || >=22.12

---

## 🎓 How to Use This Export

This comprehensive export can be used to:

1. **Share with AI tools**: Feed this to ChatGPT, Claude, GitHub Copilot, or other AI coding assistants
2. **Documentation**: Reference guide for project structure and architecture
3. **Onboarding**: Help new developers understand the codebase
4. **Backup**: Complete project documentation in a single file
5. **Code Analysis**: AI-powered code review and improvements

### For AI Tool Context

When sharing with an AI tool, mention:
- This is a Shopify app built with React Router
- The main feature is a wishlist embed extension for storefronts
- The wishlist uses client-side storage with multi-tab sync
- It integrates with Shopify admin for product management
- It uses Prisma for session storage
- It requires Node.js 20.19+

---

**Generated:** April 30, 2026  
**Status:** Production-ready  
**License:** See project repository

