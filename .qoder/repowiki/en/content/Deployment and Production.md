# Deployment and Production

<cite>
**Referenced Files in This Document**
- [Dockerfile](file://Dockerfile)
- [package.json](file://package.json)
- [prisma/schema.prisma](file://prisma/schema.prisma)
- [app/db.server.js](file://app/db.server.js)
- [app/shopify.server.js](file://app/shopify.server.js)
- [shopify.app.toml](file://shopify.app.toml)
- [shopify.web.toml](file://shopify.web.toml)
- [vite.config.js](file://vite.config.js)
- [README.md](file://README.md)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Dependency Analysis](#dependency-analysis)
7. [Performance Considerations](#performance-considerations)
8. [Security Considerations](#security-considerations)
9. [Scaling and Load Balancing](#scaling-and-load-balancing)
10. [Monitoring and Logging](#monitoring-and-logging)
11. [Deployment Automation and CI/CD](#deployment-automation-and-cicd)
12. [Rollback Procedures and Disaster Recovery](#rollback-procedures-and-disaster-recovery)
13. [Conclusion](#conclusion)

## Introduction
This document provides comprehensive guidance for deploying and operating the AlphaWishlist Shopify app in production. It covers containerization, build configuration, environment variables, hosting options (Google Cloud Run, Fly.io, Render), database selection and migrations, security hardening, scaling, monitoring/logging, CI/CD automation, and operational resilience including rollbacks and disaster recovery.

## Project Structure
The repository follows a React Router-based Shopify app layout with Prisma for session storage and a Dockerfile for containerized builds. Key production-relevant files include the container build configuration, scripts for production startup and database setup, Prisma schema, and Shopify app configuration.

```mermaid
graph TB
A["Dockerfile"] --> B["Node.js 20 Alpine Image"]
C["package.json"] --> D["Production Scripts<br/>build, docker-start, setup"]
E["prisma/schema.prisma"] --> F["SQLite by default<br/>Session model"]
G["app/db.server.js"] --> H["PrismaClient instance"]
I["app/shopify.server.js"] --> J["Shopify App SDK<br/>PrismaSessionStorage"]
K["shopify.app.toml"] --> L["App metadata, scopes, webhooks"]
M["shopify.web.toml"] --> N["Dev/migrate commands"]
O["vite.config.js"] --> P["Server config, HMR, ports"]
B --> D
D --> H
H --> J
J --> K
M --> K
N --> E
O --> P
```

**Diagram sources**
- [Dockerfile:1-19](file://Dockerfile#L1-L19)
- [package.json:4-21](file://package.json#L4-L21)
- [prisma/schema.prisma:11-14](file://prisma/schema.prisma#L11-L14)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [shopify.app.toml:3-28](file://shopify.app.toml#L3-L28)
- [shopify.web.toml:4-7](file://shopify.web.toml#L4-L7)
- [vite.config.js:38-58](file://vite.config.js#L38-L58)

**Section sources**
- [Dockerfile:1-19](file://Dockerfile#L1-L19)
- [package.json:4-21](file://package.json#L4-L21)
- [prisma/schema.prisma:11-14](file://prisma/schema.prisma#L11-L14)
- [app/db.server.js:1-12](file://app/db.server.js#L1-L12)
- [app/shopify.server.js:10-25](file://app/shopify.server.js#L10-L25)
- [shopify.app.toml:3-28](file://shopify.app.toml#L3-L28)
- [shopify.web.toml:4-7](file://shopify.web.toml#L4-L7)
- [vite.config.js:38-58](file://vite.config.js#L38-L58)

## Core Components
- Container image and runtime
  - The Dockerfile defines a production-ready image, sets the runtime port, installs OpenSSL, and runs a production build before starting the app via a dedicated script.
  - Reference: [Dockerfile:1-19](file://Dockerfile#L1-L19)
- Production startup and database initialization
  - The production start script executes setup tasks (Prisma client generation and migration deployment) followed by serving the built server bundle.
  - Reference: [package.json:13-14](file://package.json#L13-L14)
- Database provider and session storage
  - The Prisma schema defaults to SQLite for sessions. For production, select a scalable provider and configure the datasource URL accordingly.
  - Reference: [prisma/schema.prisma:11-14](file://prisma/schema.prisma#L11-L14)
- Shopify app configuration
  - The Shopify app configuration defines API credentials, scopes, webhooks, and app URLs. These must be set in production environments.
  - Reference: [shopify.app.toml:3-28](file://shopify.app.toml#L3-L28)
- Session storage integration
  - The app integrates Prisma-backed session storage for Shopify app sessions.
  - Reference: [app/shopify.server.js:7-17](file://app/shopify.server.js#L7-L17)
- Development and build server configuration
  - Vite server configuration controls ports, HMR behavior, and allowed hosts; useful for understanding runtime expectations.
  - Reference: [vite.config.js:38-58](file://vite.config.js#L38-L58)

**Section sources**
- [Dockerfile:1-19](file://Dockerfile#L1-L19)
- [package.json:13-14](file://package.json#L13-L14)
- [prisma/schema.prisma:11-14](file://prisma/schema.prisma#L11-L14)
- [shopify.app.toml:3-28](file://shopify.app.toml#L3-L28)
- [app/shopify.server.js:7-17](file://app/shopify.server.js#L7-L17)
- [vite.config.js:38-58](file://vite.config.js#L38-L58)

## Architecture Overview
The production runtime consists of a containerized Node.js server that serves the React Router-built frontend and backend APIs. Authentication and session persistence integrate with the Shopify App SDK and Prisma-backed session storage. Database connectivity is configurable via Prisma datasource.

```mermaid
graph TB
subgraph "Container Runtime"
Srv["Node.js Server<br/>npm run docker-start"]
Build["Built Assets<br/>React Router"]
end
subgraph "Shopify Integration"
SDK["Shopify App SDK"]
Store["PrismaSessionStorage"]
end
DB["Prisma Datasource<br/>SQLite (default)"]
Env["Environment Variables<br/>NODE_ENV, SHOPIFY_*"]
Env --> Srv
Srv --> Build
Srv --> SDK
SDK --> Store
Store --> DB
```

**Diagram sources**
- [Dockerfile:18](file://Dockerfile#L18)
- [package.json:13-14](file://package.json#L13-L14)
- [app/shopify.server.js:7-17](file://app/shopify.server.js#L7-L17)
- [prisma/schema.prisma:11-14](file://prisma/schema.prisma#L11-L14)

## Detailed Component Analysis

### Containerization and Build Pipeline
- Base image and toolchain
  - Uses Node.js 20 Alpine Linux, exposes port 3000, and installs OpenSSL.
  - Reference: [Dockerfile:1-2](file://Dockerfile#L1-L2), [Dockerfile:4](file://Dockerfile#L4)
- Environment and build steps
  - Sets NODE_ENV=production, installs dependencies excluding dev packages, copies source, builds, and starts with the production script.
  - Reference: [Dockerfile:8](file://Dockerfile#L8), [Dockerfile:12](file://Dockerfile#L12), [Dockerfile:16](file://Dockerfile#L16), [Dockerfile:18](file://Dockerfile#L18)
- Production start command
  - The production start script runs setup (Prisma generate and migrate deploy) then serves the built server bundle.
  - Reference: [package.json:13-14](file://package.json#L13-L14)

```mermaid
flowchart TD
Start(["Container Start"]) --> SetEnv["Set NODE_ENV=production"]
SetEnv --> InstallDeps["Install deps (omit dev)"]
InstallDeps --> CopySrc["Copy source"]
CopySrc --> Build["Run build script"]
Build --> Setup["Run setup script<br/>prisma generate + migrate deploy"]
Setup --> Serve["Serve built server bundle"]
Serve --> End(["Ready"])
```

**Diagram sources**
- [Dockerfile:8-16](file://Dockerfile#L8-L16)
- [package.json:13-14](file://package.json#L13-L14)

**Section sources**
- [Dockerfile:1-19](file://Dockerfile#L1-L19)
- [package.json:13-14](file://package.json#L13-L14)

### Database Provider Selection and Migration
- Current state
  - The Prisma schema uses SQLite by default for session storage.
  - Reference: [prisma/schema.prisma:11-14](file://prisma/schema.prisma#L11-L14)
- Production guidance
  - Choose a production-grade provider (e.g., managed PostgreSQL or MySQL) and update the Prisma datasource URL accordingly.
  - Reference: [README.md:82-96](file://README.md#L82-L96)
- Migration strategy
  - Use Prisma migrations to evolve the schema in production. Ensure migrations are applied during the setup phase in production.
  - Reference: [package.json:14](file://package.json#L14), [README.md:129](file://README.md#L129)

```mermaid
flowchart TD
Plan["Select Provider<br/>PostgreSQL/MySQL/etc."] --> UpdateSchema["Update Prisma schema<br/>datasource URL"]
UpdateSchema --> Migrate["Generate and apply migrations"]
Migrate --> Verify["Verify schema and data"]
Verify --> Deploy["Deploy to production"]
```

**Diagram sources**
- [prisma/schema.prisma:11-14](file://prisma/schema.prisma#L11-L14)
- [package.json:14](file://package.json#L14)

**Section sources**
- [prisma/schema.prisma:11-14](file://prisma/schema.prisma#L11-L14)
- [README.md:82-96](file://README.md#L82-L96)
- [README.md:129](file://README.md#L129)
- [package.json:14](file://package.json#L14)

### Environment Variables and Configuration Management
- Required variables for production
  - NODE_ENV must be set to production.
  - Shopify API credentials and scopes must be provided.
  - App URL and redirect URLs must match the production domain.
  - Reference: [README.md:129](file://README.md#L129), [shopify.app.toml:3-28](file://shopify.app.toml#L3-L28)
- Variable usage in code
  - Shopify SDK reads API key, secret, scopes, app URL, and optional custom shop domains from environment variables.
  - Reference: [app/shopify.server.js:11-24](file://app/shopify.server.js#L11-L24)
- Database URL
  - The Prisma datasource URL is defined in the schema; for production, set it to a secure, managed endpoint.
  - Reference: [prisma/schema.prisma:11-14](file://prisma/schema.prisma#L11-L14)

```mermaid
flowchart TD
Vars["Define Environment Variables"] --> Validate["Validate presence:<br/>SHOPIFY_API_KEY,<br/>SHOPIFY_API_SECRET,<br/>SCOPES,<br/>SHOPIFY_APP_URL,<br/>NODE_ENV=production"]
Validate --> Inject["Inject into runtime"]
Inject --> Startup["Startup scripts run"]
Startup --> Auth["Shopify SDK authenticates"]
Startup --> DB["Prisma connects to datasource"]
```

**Diagram sources**
- [app/shopify.server.js:11-24](file://app/shopify.server.js#L11-L24)
- [prisma/schema.prisma:11-14](file://prisma/schema.prisma#L11-L14)
- [README.md:129](file://README.md#L129)

**Section sources**
- [README.md:129](file://README.md#L129)
- [shopify.app.toml:3-28](file://shopify.app.toml#L3-L28)
- [app/shopify.server.js:11-24](file://app/shopify.server.js#L11-L24)
- [prisma/schema.prisma:11-14](file://prisma/schema.prisma#L11-L14)

### Hosting Options: Google Cloud Run, Fly.io, Render
- General guidance
  - The repository links to official deployment tutorials for Google Cloud Run, Fly.io, and Render, along with a manual deployment guide covering environment variables, secrets, and persistent data.
  - Reference: [README.md:120-129](file://README.md#L120-L129)
- Google Cloud Run
  - Follow the hosted tutorial for detailed steps including permissions, secrets, production database setup, and multi-region load balancing.
  - Reference: [README.md:124](file://README.md#L124)
- Fly.io
  - Use the Fly.io CLI to deploy to a single machine for fast iteration.
  - Reference: [README.md:125](file://README.md#L125)
- Render
  - Use Docker to deploy and install the app on a Dev store.
  - Reference: [README.md:126](file://README.md#L126)

**Section sources**
- [README.md:120-129](file://README.md#L120-L129)
- [README.md:124-126](file://README.md#L124-L126)

### Security Considerations
- TLS and HTTPS
  - Ensure traffic is served over HTTPS. Configure SSL termination at the ingress/load balancer and enforce HTTPS redirects where applicable.
  - Reference: [README.md:124](file://README.md#L124)
- Secrets management
  - Store sensitive values (Shopify API secret, database URL) as environment variables/secrets managed by the platform.
  - Reference: [app/shopify.server.js:12](file://app/shopify.server.js#L12), [README.md:129](file://README.md#L129)
- Access control and scopes
  - Limit app scopes to the minimum required for functionality.
  - Reference: [shopify.app.toml:23-25](file://shopify.app.toml#L23-L25)
- Session storage security
  - Use a production database for session storage and ensure transport encryption and access restrictions.
  - Reference: [app/shopify.server.js:7](file://app/shopify.server.js#L7), [prisma/schema.prisma:11-14](file://prisma/schema.prisma#L11-L14)

**Section sources**
- [app/shopify.server.js:12](file://app/shopify.server.js#L12)
- [shopify.app.toml:23-25](file://shopify.app.toml#L23-L25)
- [README.md:124](file://README.md#L124)
- [README.md:129](file://README.md#L129)

### Scaling and Load Balancing
- Single-instance SQLite caveat
  - SQLite is suitable for single-instance deployments. For horizontal scaling, switch to a multi-instance database.
  - Reference: [README.md:85](file://README.md#L85)
- Multi-region and load balancing
  - The Google Cloud Run tutorial includes guidance for load balancing across regions.
  - Reference: [README.md:124](file://README.md#L124)
- Horizontal scaling strategy
  - Use a managed database with read replicas and connection pooling. Ensure stateless application pods behind a load balancer.
  - Reference: [README.md:89-96](file://README.md#L89-L96)

**Section sources**
- [README.md:85](file://README.md#L85)
- [README.md:124](file://README.md#L124)
- [README.md:89-96](file://README.md#L89-L96)

### Monitoring and Logging
- Recommendations
  - Enable structured logging in the Node.js server and export logs to the platform’s logging service.
  - Monitor health endpoints, error rates, latency, and database connection metrics.
  - Reference: [README.md:124](file://README.md#L124)
- Observability hooks
  - Integrate with platform-native observability tools (e.g., Cloud Logging, APM) and set up alerts for critical failures.
  - Reference: [README.md:124](file://README.md#L124)

**Section sources**
- [README.md:124](file://README.md#L124)

### Deployment Automation and CI/CD
- Build and test pipeline
  - Automate dependency installation, linting, type checks, and building the app.
  - Reference: [package.json:15-20](file://package.json#L15-L20)
- Release and rollout
  - Use platform-native deployment mechanisms (e.g., Cloud Run, Fly.io, Render) with automated triggers on successful builds.
  - Reference: [README.md:124-126](file://README.md#L124-L126)
- Secrets injection
  - Inject environment variables and secrets at deploy time via the platform’s secret manager.
  - Reference: [README.md:129](file://README.md#L129)

**Section sources**
- [package.json:15-20](file://package.json#L15-L20)
- [README.md:124-126](file://README.md#L124-L126)
- [README.md:129](file://README.md#L129)

### Rollback Procedures and Disaster Recovery
- Rollback strategy
  - Maintain immutable container images with versioned tags. Roll back by redeploying the previous tag.
  - Reference: [README.md:124](file://README.md#L124)
- Database safety
  - Keep regular backups of the production database and validate restore procedures periodically.
  - Reference: [README.md:89-96](file://README.md#L89-L96)
- Webhook and session continuity
  - Ensure webhooks are registered via app configuration and that session storage remains available during rollbacks.
  - Reference: [shopify.app.toml:15-21](file://shopify.app.toml#L15-L21), [app/shopify.server.js:7](file://app/shopify.server.js#L7)

**Section sources**
- [README.md:124](file://README.md#L124)
- [README.md:89-96](file://README.md#L89-L96)
- [shopify.app.toml:15-21](file://shopify.app.toml#L15-L21)
- [app/shopify.server.js:7](file://app/shopify.server.js#L7)

## Dependency Analysis
The runtime depends on the Shopify App SDK for authentication and session management, Prisma for database access, and the platform’s container runtime for hosting.

```mermaid
graph LR
App["Application"] --> SDK["Shopify App SDK"]
App --> Prisma["Prisma Client"]
Prisma --> DB["Production Database"]
SDK --> Shopify["Shopify Platform"]
```

**Diagram sources**
- [app/shopify.server.js:7-17](file://app/shopify.server.js#L7-L17)
- [prisma/schema.prisma:11-14](file://prisma/schema.prisma#L11-L14)

**Section sources**
- [app/shopify.server.js:7-17](file://app/shopify.server.js#L7-L17)
- [prisma/schema.prisma:11-14](file://prisma/schema.prisma#L11-L14)

## Performance Considerations
- Optimize asset delivery and caching via CDN and appropriate cache headers.
- Use connection pooling and read replicas for the production database.
- Minimize cold starts by keeping the container image lean and dependencies minimal.
- Reference: [README.md:124](file://README.md#L124), [README.md:89-96](file://README.md#L89-L96)

[No sources needed since this section provides general guidance]

## Security Considerations
- Enforce HTTPS and secure cookies.
- Restrict API scopes and rotate secrets regularly.
- Store secrets outside the container image and inject them at runtime.
- Reference: [README.md:124](file://README.md#L124), [shopify.app.toml:23-25](file://shopify.app.toml#L23-L25)

**Section sources**
- [README.md:124](file://README.md#L124)
- [shopify.app.toml:23-25](file://shopify.app.toml#L23-L25)

## Scaling and Load Balancing
- Use a managed database with replication and pooling.
- Deploy behind a load balancer and enable multi-region distribution.
- Reference: [README.md:85](file://README.md#L85), [README.md:124](file://README.md#L124)

**Section sources**
- [README.md:85](file://README.md#L85)
- [README.md:124](file://README.md#L124)

## Monitoring and Logging
- Centralize logs and set up alerting for errors and latency spikes.
- Monitor database health and connection metrics.
- Reference: [README.md:124](file://README.md#L124)

**Section sources**
- [README.md:124](file://README.md#L124)

## Deployment Automation and CI/CD
- Automate builds, tests, and deployments with platform-native tooling.
- Manage secrets securely and inject them at deploy time.
- Reference: [README.md:124-126](file://README.md#L124-L126), [README.md:129](file://README.md#L129)

**Section sources**
- [README.md:124-126](file://README.md#L124-L126)
- [README.md:129](file://README.md#L129)

## Rollback Procedures and Disaster Recovery
- Maintain versioned images and database backups.
- Validate rollback procedures regularly and document steps.
- Reference: [README.md:124](file://README.md#L124), [README.md:89-96](file://README.md#L89-L96)

**Section sources**
- [README.md:124](file://README.md#L124)
- [README.md:89-96](file://README.md#L89-L96)

## Conclusion
This guide consolidates production deployment practices for the AlphaWishlist Shopify app. By containerizing the app, selecting a production database, securing environment variables, and leveraging platform-specific hosting and CI/CD capabilities, you can achieve a reliable, scalable, and secure production environment. Adhering to the outlined security, scaling, monitoring, and operational procedures ensures robust day-2 operations and resilience.