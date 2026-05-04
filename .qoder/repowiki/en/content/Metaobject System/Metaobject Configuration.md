# Metaobject Configuration

<cite>
**Referenced Files in This Document**
- [shopify.app.toml](file://shopify.app.toml)
- [app._index.jsx](file://app/routes/app._index.jsx)
- [README.md](file://README.md)
- [PROJECT_EXPORT.md](file://PROJECT_EXPORT.md)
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
This document explains how to configure metaobjects in Shopify apps using the declarative configuration in shopify.app.toml. It covers the metaobjects section structure, field declarations, access control settings, and practical examples drawn from the repository. It also highlights validation rules and common configuration pitfalls to help you set up metaobject definitions correctly.

## Project Structure
The repository demonstrates metaobject configuration and usage in a Shopify app template. The key configuration file is shopify.app.toml, which defines metaobject definitions and fields. The app’s frontend route app._index.jsx shows how metaobjects are created and accessed via Admin GraphQL.

```mermaid
graph TB
A["shopify.app.toml<br/>Declarative metaobject config"] --> B["Admin GraphQL<br/>metaobjectUpsert mutation"]
B --> C["Metaobject Definition<br/>$app:example"]
C --> D["Fields<br/>title, description"]
B --> E["App Bridge UI<br/>Display results"]
```

**Diagram sources**
- [shopify.app.toml:38-53](file://shopify.app.toml#L38-L53)
- [app._index.jsx:81-127](file://app/routes/app._index.jsx#L81-L127)

**Section sources**
- [shopify.app.toml:1-53](file://shopify.app.toml#L1-L53)
- [app._index.jsx:1-332](file://app/routes/app._index.jsx#L1-L332)

## Core Components
- Declarative metaobject definition in shopify.app.toml under the metaobjects section.
- Field definitions for each metaobject, including type and validation rules.
- Access control configuration for admin permissions and merchant access levels.
- Runtime usage via Admin GraphQL to create and manage metaobjects.

**Section sources**
- [shopify.app.toml:38-53](file://shopify.app.toml#L38-L53)
- [app._index.jsx:81-127](file://app/routes/app._index.jsx#L81-L127)

## Architecture Overview
The metaobject configuration lifecycle spans configuration, deployment, and runtime usage:
- Configuration: Define metaobject definitions and fields in shopify.app.toml.
- Deployment: Shopify synchronizes definitions and access controls.
- Runtime: Use Admin GraphQL to upsert metaobjects and query their fields.

```mermaid
sequenceDiagram
participant Dev as "Developer"
participant CLI as "Shopify CLI"
participant Shopify as "Shopify Platform"
participant Admin as "Admin GraphQL"
participant UI as "App UI"
Dev->>CLI : Configure shopify.app.toml
CLI->>Shopify : Deploy app config
Shopify-->>Dev : Definitions registered
Dev->>Admin : metaobjectUpsert(handle, fields)
Admin-->>Dev : Metaobject created/updated
Dev->>UI : Render metaobject fields
```

**Diagram sources**
- [shopify.app.toml:38-53](file://shopify.app.toml#L38-L53)
- [app._index.jsx:81-127](file://app/routes/app._index.jsx#L81-L127)

## Detailed Component Analysis

### Metaobject Definition Structure
- Top-level definition: A section named with a metaobject handle pattern that includes a namespace and type identifier.
- Metadata: name and description fields describe the definition for admin UI and discoverability.
- Access control: An access block scoped to admin permissions and merchant access levels.

```mermaid
flowchart TD
Start(["Definition Section"]) --> Name["Set name"]
Name --> Desc["Set description"]
Desc --> Access["Configure access.admin"]
Access --> Fields["Define fields"]
Fields --> End(["Ready for deployment"])
```

**Diagram sources**
- [shopify.app.toml:38-43](file://shopify.app.toml#L38-L43)

**Section sources**
- [shopify.app.toml:38-43](file://shopify.app.toml#L38-L43)

### Field Declarations
- Each field is declared under the metaobject definition with a unique key.
- Required attributes include name and type.
- Validation: required indicates whether the field must be present when upserting a metaobject.

Supported field types demonstrated in this repository:
- single_line_text_field
- multi_line_text_field

```mermaid
flowchart TD
FStart(["Field Definition"]) --> FName["Set name"]
FName --> FType["Set type"]
FType --> FReq{"required?"}
FReq --> |Yes| MarkReq["Mark required=true"]
FReq --> |No| SkipReq["No required flag"]
MarkReq --> FEnd(["Field Ready"])
SkipReq --> FEnd
```

**Diagram sources**
- [shopify.app.toml:45-52](file://shopify.app.toml#L45-L52)

**Section sources**
- [shopify.app.toml:45-52](file://shopify.app.toml#L45-L52)

### Access Control Settings
- Access control is configured under an access block within the metaobject definition.
- The admin permission level determines merchant access: merchant_read_write allows merchants to read and write metaobjects defined by this configuration.

```mermaid
flowchart TD
AStart(["Access Control"]) --> Admin["admin = merchant_read_write"]
Admin --> Apply["Applies to merchant access"]
Apply --> AEnd(["Access configured"])
```

**Diagram sources**
- [shopify.app.toml:42-43](file://shopify.app.toml#L42-L43)

**Section sources**
- [shopify.app.toml:42-43](file://shopify.app.toml#L42-L43)

### Practical Example: Creating a Metaobject
- The app’s route demonstrates creating a metaobject with a handle composed of a namespace and type, then upserting fields.
- The GraphQL mutation includes a handle and a list of fields to set.
- The response includes field values accessed by key.

```mermaid
sequenceDiagram
participant UI as "UI Action"
participant Route as "app._index.jsx"
participant Admin as "Admin GraphQL"
participant Store as "Metaobject Store"
UI->>Route : Submit action
Route->>Admin : metaobjectUpsert(handle, fields)
Admin->>Store : Upsert metaobject
Store-->>Admin : Metaobject saved
Admin-->>Route : { id, handle, fields }
Route-->>UI : Display results
```

**Diagram sources**
- [app._index.jsx:81-127](file://app/routes/app._index.jsx#L81-L127)

**Section sources**
- [app._index.jsx:81-127](file://app/routes/app._index.jsx#L81-L127)

### Configuration Syntax Reference
- Metaobject definition section: metaobjects.<namespace>.<type>
- Field section: metaobjects.<namespace>.<type>.fields.<key>
- Access section: metaobjects.<namespace>.<type>.access
- Attributes:
  - name: Human-readable label
  - description: Description for admin UI
  - type: Field type (e.g., single_line_text_field, multi_line_text_field)
  - required: Boolean indicating mandatory field
  - access.admin: Merchant access level (e.g., merchant_read_write)

**Section sources**
- [shopify.app.toml:38-53](file://shopify.app.toml#L38-L53)

## Dependency Analysis
- shopify.app.toml declares metaobject definitions and access controls.
- app._index.jsx consumes these definitions at runtime via Admin GraphQL.
- The README and PROJECT_EXPORT.md provide context and confirm the presence of metaobject scopes and examples.

```mermaid
graph LR
CFG["shopify.app.toml"] --> DEF["Metaobject Definition"]
CFG --> ACCESS["Access Control"]
DEF --> RUNTIME["Admin GraphQL Usage"]
ACCESS --> RUNTIME
RUNTIME --> UI["App UI Rendering"]
```

**Diagram sources**
- [shopify.app.toml:38-53](file://shopify.app.toml#L38-L53)
- [app._index.jsx:81-127](file://app/routes/app._index.jsx#L81-L127)

**Section sources**
- [README.md:63-68](file://README.md#L63-L68)
- [PROJECT_EXPORT.md:194-249](file://PROJECT_EXPORT.md#L194-L249)

## Performance Considerations
- Keep metaobject definitions minimal and focused to reduce administrative overhead.
- Use required fields judiciously to balance data integrity with flexibility.
- Batch field updates when possible to minimize GraphQL round trips.

## Troubleshooting Guide
Common configuration errors and resolutions:
- Missing required attributes
  - Ensure each field has a name and type.
  - If a field is required, set required to true.
  - Verify the access.admin level is set appropriately for merchant access.

- Incorrect handle format
  - Use the pattern <namespace>:<type> when referencing the metaobject definition in GraphQL.

- Insufficient permissions
  - Confirm that the app has the write_metaobjects and write_metaobject_definitions scopes configured.

- Field type mismatch
  - Match the field.type declared in shopify.app.toml with the values provided in GraphQL.

- Access control not applied
  - Ensure the access block is present under the metaobject definition and admin is set to the desired merchant access level.

**Section sources**
- [shopify.app.toml:23-25](file://shopify.app.toml#L23-L25)
- [shopify.app.toml:38-53](file://shopify.app.toml#L38-L53)
- [app._index.jsx:81-127](file://app/routes/app._index.jsx#L81-L127)

## Conclusion
The repository provides a working example of metaobject configuration and runtime usage. By declaring definitions and fields in shopify.app.toml and applying access controls, you can enable merchants to manage custom data through the Shopify admin. At runtime, Admin GraphQL enables creating and updating metaobjects with the defined structure.