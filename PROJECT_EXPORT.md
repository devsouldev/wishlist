# Alpha Wishlist - Complete Project Export

**Export Date:** February 6, 2026  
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
8. [Development & Deployment](#development--deployment)
9. [AI/IDE Reference Guide](#aiide-reference-guide)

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

- **Frontend Framework**: React Router v7.12.0 (JavaScript/JSX only - NO TypeScript)
- **Backend**: Node.js with Shopify App Bridge React
- **Database**: Prisma ORM with SQLite (development)
- **Package Manager**: npm
- **Build Tool**: Vite v6.3.6
- **Templating**: Liquid (for theme extensions)
- **Styling**: Vanilla CSS with CSS custom properties
- **UI Components**: Polaris Web Components (s- prefixed components)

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
│   ├── db.server.js                  # Prisma client initialization
│   ├── entry.server.jsx              # Server entry point
│   ├── root.jsx                      # Root HTML layout component
│   ├── routes.js                     # Flat file-based routing config
│   ├── shopify.server.js             # Shopify app initialization & auth
│   └── routes/
│       ├── app._index.jsx            # Admin dashboard (product/metaobject demos)
│       ├── app.additional.jsx        # Additional admin page
│       ├── app.jsx                   # App layout with navigation
│       ├── auth.$.jsx                # Catch-all auth route
│       ├── webhooks.app.scopes_update.jsx   # Scopes update webhook handler
│       ├── webhooks.app.uninstalled.jsx     # App uninstall webhook handler
│       ├── auth.login/
│       │   ├── error.server.jsx      # Login error server utilities
│       │   └── route.jsx             # Login page for shop domain
│       └── _index/
│           ├── route.jsx             # Public home route
│           └── styles.module.css     # Home page styles
├── extensions/
│   └── wishlist-embed/               # Theme embed extension (Theme App Extension)
│       ├── assets/
│       │   ├── wishlist.js           # Main wishlist engine (760 lines, IIFE)
│       │   └── wishlist.css          # Wishlist styles (676 lines)
│       ├── blocks/
│       │   └── app-embed.liquid      # Liquid block definition (201 lines)
│       ├── locales/
│       │   └── en.default.json       # i18n strings
│       ├── snippets/
│       │   └── stars.liquid          # Star rating component
│       └── shopify.extension.toml    # Extension configuration
├── prisma/
│   ├── schema.prisma                 # Prisma data model
│   └── migrations/
│       └── 20240530213853_create_session_table/
│           └── migration.sql         # Session table migration
├── public/                           # Static assets (favicon.ico)
├── prisma/
│   ├── dev.sqlite                    # SQLite database (development)
│   ├── schema.prisma                 # Prisma data model
│   └── migrations/
│       └── 20240530213853_create_session_table/
│           └── migration.sql         # Session table migration
├── CHANGELOG.md                      # Version history
├── Dockerfile                        # Docker container config
├── package.json                      # npm dependencies & scripts
├── package-lock.json                 # Dependency lock file
├── README.md                         # Project documentation
├── shopify.app.toml                  # Shopify app configuration
├── shopify.web.toml                  # Web server configuration
├── vite.config.js                    # Vite build configuration
├── .eslintrc.cjs                     # ESLint configuration (JavaScript only)
├── .graphqlrc.js                     # GraphQL configuration
├── .mcp.json                         # MCP server config (Shopify Dev)
├── .editorconfig                     # Editor formatting rules
├── .npmrc                            # npm configuration
├── .prettierignore                   # Prettier ignore patterns
├── .dockerignore                     # Docker ignore rules
├── .gitignore                        # Git ignore rules
└── PROJECT_EXPORT.md                 # This file - project reference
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
    "vite": "vite"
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
    "@types/eslint": "^9.6.1",
    "@types/node": "^22.18.8",
    "@types/react": "^18.3.25",
    "@types/react-dom": "^18.3.7",
    "eslint": "^8.57.1",
    "eslint-plugin-import": "^2.32.0",
    "eslint-plugin-jsx-a11y": "^6.10.2",
    "eslint-plugin-react": "^7.37.5",
    "eslint-plugin-react-hooks": "^4.6.2",
    "graphql-config": "^5.1.1",
    "prettier": "^3.6.2",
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

**Note**: TypeScript has been completely removed from this project. All files use .js/.jsx extensions only. No tsconfig.json exists.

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

### app/routes/app._index.jsx (22 lines)

- **Purpose**: Admin app dashboard/home page
- **Key Features**:
  - **Simple Message**: "Start adding your settings"
  - **Authentication**: Loader with `authenticate.admin(request)`
  - **Polaris Web Components**: Uses s-page, s-section, s-paragraph
- **Server Methods**:
  - `loader`: Authenticates admin request, returns null
- **Structure**: Clean placeholder ready for custom wishlist settings UI

### app/routes/app.additional.jsx (11 lines)

- **Purpose**: Additional admin page
- **Key Features**:
  - **Simple Message**: "Start adding your settings"
  - **Authentication**: Inherited from parent app.jsx layout
  - **Polaris Web Components**: Uses s-page, s-section, s-paragraph
- **Structure**: Clean placeholder ready for additional features

### app/shopify.server.js

- **Purpose**: Initializes Shopify app configuration and authentication
- **Key Exports**:
  - `shopify`: Main app instance with configuration
  - `authenticate`: Authentication helpers for admin/webhook requests
  - `unauthenticated`: Unauthenticated API access
  - `login`: Login flow handler
  - `registerWebhooks`: Webhook registration utility
  - `sessionStorage`: Prisma-based session storage
- **Configuration**:
  - API Version: October25 (2025-10)
  - Distribution: AppStore
  - Session Storage: Prisma with SQLite
  - Future Flags: expiringOfflineAccessTokens enabled

### app/db.server.js

- **Purpose**: Prisma client initialization with singleton pattern
- **Implementation**: 
  - Uses global.prismaGlobal in development to prevent multiple instances
  - Exports configured PrismaClient instance
  - Used throughout the app for database operations

---

## 🎨 Extension Files

### extensions/wishlist-embed/shopify.extension.toml

```toml
name = "wishlist-embed"
type = "theme"
uid = "f436bba8-5b63-b9a6-b6b6-f513abcd8420982ff715"
```

**Extension Type**: Theme App Extension (injected into storefront themes)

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
- Injects into page body (sitewide availability)
- Configurable product card selector (default: `.card-wrapper` for Dawn theme)
- Button and icon styling options (heart/bookmark, filled/outline)
- **Toast Notifications**: Configurable enable/disable and 6 position options
- **Extensive Color Customization**: 13 color settings for different UI elements
  - Product card button colors (normal, active, text)
  - Floating button colors (normal, hover, text)
  - Drawer UI colors (buttons, toolbar, text)
  - General button colors (normal, hover, text)
- Loads wishlist.js and wishlist.css assets

### extensions/wishlist-embed/assets/wishlist.js (760 lines)

**Architecture**: IIFE (Immediately Invoked Function Expression) for encapsulation

**Key Sections**:

1. **Constants** (lines 1-10)
   - `ROOT`: Container element with ID `wl-root`
   - `SHOP`: Shop domain from data attribute
   - `STORAGE_KEY`: Namespaced localStorage key
   - `SCHEMA_VER`: Storage schema version (v1)

2. **Color Settings Injection** (lines 11-56)
   - Reads CSS custom properties from data attributes
   - Injects :root CSS variables dynamically
   - Supports 13 different color customization points

3. **Toast Notification System** (lines 57-145)
   - Configurable enable/disable and position (6 options)
   - Toast container with auto-positioning
   - Success/error/info toast types with icons
   - Two-stage animation: slide-in + fade-out
   - Auto-dismiss after 3 seconds
   - Manual close button support

4. **Storage Helpers** (lines 147-181)
   - `storageGet()`: Retrieves wishlist state from localStorage/sessionStorage
   - `storageSet()`: Persists state safely (handles private browsing mode)
   - `freshState()`: Creates empty wishlist object

5. **Product Data Model** (lines 183-204)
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

6. **AJAX Product Fetching** (lines 206-211)
   - `fetchProduct(handle)`: Fetches from `/products/{handle}.js`
   - Returns normalized product object

7. **Public API** (lines 213-263)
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

8. **Multi-tab Sync** (lines 265-275)
   - Listens to storage events
   - Syncs state across browser tabs with 100ms debounce

9. **Heart Button UI** (lines 333-535)
   - SVG icons (outline and filled states)
   - Button creation and state syncing
   - Extracts product handle from card links
   - Attach to DOM via MutationObserver
   - Supports infinite scroll scenarios

10. **Click Delegation** (lines 537-565)
    - Handles heart button clicks with event delegation
    - Prevents double-click with `_clickBusy` flag
    - Updates all buttons with same handle across page

11. **Sort & Filter** (lines 580-610)
    - Sorts by: newest, oldest, price asc/desc, title asc/desc
    - Filters by: all, in_stock, out_stock

12. **Popup Modal/Drawer** (lines 612-725)
    - Header with close button
    - Toolbar with sort, filter, layout buttons
    - Item cards with image, title, price, stock badge
    - Add-to-cart buttons
    - Empty state messaging
    - Keyboard (Esc) and overlay close handlers
    - Focus management for accessibility

13. **Boot Function** (lines 743-760)
    - Creates floating trigger button with count badge
    - Creates popup modal
    - Sets up MutationObserver for infinite scroll
    - Initializes on DOM ready

**State Management**:
- `_state`: In-memory state (source of truth at runtime)
- `_sortBy`: Current sort order
- `_filterBy`: Current filter
- `_popupOpen`: Modal visibility state
- `_lastFocus`: Focus restoration on modal close
- `_clickBusy`: Double-click prevention flag
- `_toastEnabled`: Toast notification toggle
- `_toastPosition`: Toast position setting

**Custom Events Emitted**:
- `wishlist:add` - Item added (with product data)
- `wishlist:remove` - Item removed (with product ID)
- `wishlist:sync` - Multi-tab sync detected
- `wishlist:clear` - All items cleared

**Toast System Features**:
- 6 position options: top/bottom × left/right/center
- 3 types: success (checkmark), error (X), info (circle)
- Two-stage animation: slide-in-fade + fade-out
- Auto-dismiss after 3000ms
- Manual close button
- Stacked toast support

### extensions/wishlist-embed/assets/wishlist.css (676 lines)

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
  background: var(--wl-product-card-button-color);
  backdrop-filter: blur(4px);
  cursor: pointer;

  color: var(--wl-product-card-button-text-color);
  transition: transform 0.15s ease, background 0.15s ease, color 0.15s ease;
}
```

**Key CSS Classes**:
- `.wl-btn`: Heart/bookmark button on product cards
- `.wl-btn--active`: Button state when item is in wishlist
- `.wl-btn--loading`: Disabled state during async operations
- `.wl-trigger`: Floating button showing wishlist count
- `.wl-count`: Count badge on trigger button
- `.wl-popup`: Modal wrapper
- `.wl-overlay`: Modal backdrop
- `.wl-drawer`: Modal container with max-width/height
- `.wl-card`: Product card in modal
- `.wl-grid--grid` / `.wl-grid--list`: Layout modes
- `.wl-toast-container`: Toast notification container
- `.wl-toast--success/error/info`: Toast type styles

**CSS Custom Properties** (dynamically injected):
- `--wl-button-color`, `--wl-button-hover-color`, `--wl-button-text-color`
- `--wl-drawer-button-color`, `--wl-drawer-button-text-color`
- `--wl-drawer-toolbar-color`, `--wl-drawer-toolbar-text-color`
- `--wl-floating-button-color`, `--wl-floating-button-text-color`, `--wl-floating-button-hover-color`
- `--wl-product-card-button-color`, `--wl-product-card-button-text-color`
- `--wl-product-card-button-active-color`, `--wl-product-card-button-active-text-color`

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
| `@shopify/polaris-types` | REMOVED | Polaris design system types (no longer needed - JS only) |
| `@typescript-eslint/*` | REMOVED | TypeScript linting (removed) |
| `@types/*` | Partial | Only eslint/node/react types kept for editor support |
| `eslint` | ^8.57.1 | Code linting |
| `prettier` | ^3.6.2 | Code formatting |
| `vite` | ^6.3.6 | Build tool |

**Note**: TypeScript (`typescript` package) and all TypeScript ESLint tooling have been completely removed. The project uses JavaScript (.js/.jsx) exclusively.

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
```

### Environment Variables Required

- `SHOPIFY_API_KEY`: Shopify app API key
- `SHOPIFY_API_SECRET`: Shopify app API secret
- `SHOPIFY_APP_URL`: App URL (for development)
- `SCOPES`: Comma-separated list of OAuth scopes
- `SHOP_CUSTOM_DOMAIN`: Optional custom shop domain

### Docker Deployment

```dockerfile
FROM node:20-alpine
RUN apk add --no-cache openssl
EXPOSE 3000
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev && npm cache clean --force
COPY . .
RUN npm run build
CMD ["npm", "run", "docker-start"]
```

**Production Considerations**:
- SQLite works for single-instance deployments
- For production, consider PostgreSQL/MySQL/PlanetScale
- Set `NODE_ENV=production` in deployment
- Configure persistent database storage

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

- **Total Files**: ~50+ (excluding node_modules)
- **Core App Files**: 12 route files + 3 server files
  - `app._index.jsx`: 22 lines
  - `app.additional.jsx`: 11 lines
- **Extension Files**: 7 files (wishlist-embed)
  - `wishlist.js`: 760 lines
  - `wishlist.css`: 676 lines
  - `app-embed.liquid`: 201 lines
- **Configuration Files**: 10 files
- **Languages**: JavaScript (.js), JSX (.jsx), Liquid (.liquid), CSS (.css), JSON (.json), TOML (.toml), SQL (.sql)
- **Node.js Requirement**: >=20.19 <22 || >=22.12
- **TypeScript**: ❌ Not used (JavaScript only)
- **Database**: SQLite (development), configurable for production

---

## 🎓 How to Use This Export

This comprehensive export serves as a complete reference for another AI or IDE to understand and work with this project.

### For AI Tools & IDEs

When sharing this file with an AI coding assistant or new IDE, highlight these key points:

1. **Language**: JavaScript ONLY - NO TypeScript files or tooling
2. **Framework**: React Router v7 (file-based routing with flatRoutes)
3. **Shopify Integration**: 
   - Embedded app using App Bridge React
   - Polaris Web Components (s- prefixed components)
   - Theme App Extension for storefront wishlist
4. **Database**: Prisma ORM with SQLite (Session model only)
5. **Build System**: Vite with React Router plugin
6. **Main Feature**: Wishlist functionality via theme extension
   - Client-side localStorage with multi-tab sync
   - Customizable colors and toast notifications
   - Product card buttons + floating wishlist drawer
7. **Authentication**: Shopify OAuth with Prisma session storage
8. **Admin UI**: Clean placeholders ready for custom settings

### Development Workflow

```bash
# 1. Install dependencies
npm install

# 2. Setup database (first time)
npm run setup

# 3. Start development server
npm run dev

# 4. Deploy changes
npm run deploy
```

### Important Architecture Notes

1. **Server-Client Separation**:
   - Files ending in `.server.js` run only on the server
   - Route files export `loader` (GET) and `action` (POST)
   - Client components use React hooks (useState, useEffect, useFetcher)

2. **Shopify Authentication**:
   - Use `authenticate.admin(request)` in loaders/actions
   - Use `authenticate.webhook(request)` for webhook handlers
   - Session stored in Prisma database

3. **Theme Extension**:
   - Lives in `extensions/wishlist-embed/`
   - Injected into storefront via app-embed.liquid block
   - All JS/CSS isolated in IIFE to avoid conflicts
   - Uses CSS custom properties for theming

4. **GraphQL Operations** (for future use):
   - Admin API queries use `admin.graphql()`
   - API version: October25 (2025-10)
   - Currently not used in admin routes (clean placeholders)

### Common Patterns

**Adding a new route**:
```javascript
// app/routes/app.new-page.jsx
export const loader = async ({ request }) => {
  const { admin } = await authenticate.admin(request);
  // Query data
  return { data };
};

export default function NewPage() {
  const { data } = useLoaderData();
  return <s-page heading="New Page">...</s-page>;
}
```

**Using the Wishlist API (in theme extension)**:
```javascript
Wishlist.add('product-handle');
Wishlist.remove('123456');
const items = Wishlist.getAll();
Wishlist.count(); // Returns number of items
```

### Known Limitations & Gotchas

1. **No TypeScript**: Project deliberately uses JavaScript only
2. **SQLite in Dev**: Switch to PostgreSQL/MySQL for production
3. **Webhook Testing**: CLI webhooks use non-existent shop (admin will be undefined)
4. **Embedded App Navigation**: Use `<s-link>` not `<a>` tags
5. **iFrame Session**: Must use Shopify redirect utilities, not window.location
6. **Prisma on Windows ARM**: May need `PRISMA_CLIENT_ENGINE_TYPE=binary`

---

**Generated:** February 6, 2026  
**Status:** Production-ready  
**License:** See project repository  
**Author:** Dell

---

## 🔑 Quick Reference for AI/IDE

### File Naming Conventions
- `*.server.js` - Server-only code (not bundled to client)
- `route.jsx` - React Router route component
- `app-embed.liquid` - Theme extension block
- `*.css` - Scoped styles (no CSS modules needed)

### Import Patterns
```javascript
// From shopify.server.js (use relative paths, no .js extension)
import { authenticate } from "../shopify.server";

// From db.server.js
import prisma from "../db.server";

// React Router hooks
import { useLoaderData, useFetcher, useNavigate } from "react-router";

// Shopify App Bridge
import { useAppBridge } from "@shopify/app-bridge-react";
```

### Key APIs to Know
- `Wishlist.getAll()` - NOT `Wishlist.items()`
- `authenticate.admin(request)` - NOT `shopify.authenticate.admin()`
- `admin.graphql(query, { variables })` - GraphQL execution
- `fetcher.submit(data, { method: 'POST' })` - Client-side actions

### Shopify Polaris Web Components
All components use `s-` prefix:
- `<s-page>`, `<s-button>`, `<s-section>`, `<s-link>`
- `<s-text-field>`, `<s-heading>`, `<s-paragraph>`
- `<s-app-nav>`, `<s-stack>`, `<s-box>`, `<s-text>`
- `<s-unordered-list>`, `<s-list-item>`

