# Localization Support

<cite>
**Referenced Files in This Document**
- [en.default.json](file://extensions/wishlist-embed/locales/en.default.json)
- [stars.liquid](file://extensions/wishlist-embed/snippets/stars.liquid)
- [app-embed.liquid](file://extensions/wishlist-embed/blocks/app-embed.liquid)
- [wishlist.js](file://extensions/wishlist-embed/assets/wishlist.js)
- [wishlist.css](file://extensions/wishlist-embed/assets/wishlist.css)
- [shopify.extension.toml](file://extensions/wishlist-embed/shopify.extension.toml)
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
8. [Troubleshooting Guide](#troubleshooting-guide)
9. [Conclusion](#conclusion)

## Introduction
This document explains how internationalization and localization are implemented in the theme extension. It covers the locale file structure, the role of the default English locale, patterns for adding new languages, and how localized content integrates with Liquid templates and JavaScript components. It also provides best practices for pluralization, date/time formatting, cultural adaptations, fallback mechanisms, and validation processes.

## Project Structure
The theme extension organizes localization resources under the extension's directory:
- Locale files: extensions/wishlist-embed/locales/
- Liquid templates and snippets: extensions/wishlist-embed/blocks/, extensions/wishlist-embed/snippets/
- Frontend assets: extensions/wishlist-embed/assets/

```mermaid
graph TB
subgraph "Theme Extension"
L["locales/<lang>.default.json"]
B["blocks/app-embed.liquid"]
S["snippets/stars.liquid"]
JS["assets/wishlist.js"]
CSS["assets/wishlist.css"]
T["shopify.extension.toml"]
end
L --> B
L --> S
B --> JS
B --> CSS
T --> B
```

**Diagram sources**
- [en.default.json:1-11](file://extensions/wishlist-embed/locales/en.default.json#L1-L11)
- [app-embed.liquid:1-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L1-L174)
- [stars.liquid:1-11](file://extensions/wishlist-embed/snippets/stars.liquid#L1-L11)
- [wishlist.js:1-670](file://extensions/wishlist-embed/assets/wishlist.js#L1-L670)
- [wishlist.css:1-462](file://extensions/wishlist-embed/assets/wishlist.css#L1-L462)
- [shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)

**Section sources**
- [en.default.json:1-11](file://extensions/wishlist-embed/locales/en.default.json#L1-L11)
- [app-embed.liquid:1-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L1-L174)
- [stars.liquid:1-11](file://extensions/wishlist-embed/snippets/stars.liquid#L1-L11)
- [wishlist.js:1-670](file://extensions/wishlist-embed/assets/wishlist.js#L1-L670)
- [wishlist.css:1-462](file://extensions/wishlist-embed/assets/wishlist.css#L1-L462)
- [shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)

## Core Components
- Locale file structure: Hierarchical JSON with nested keys representing categories and messages.
- Default English locale: en.default.json serves as the baseline for all other locales.
- Liquid integration: Uses the Liquid translation filter to resolve localized strings.
- JavaScript runtime: Handles UI rendering and dynamic content generation.
- Styles: Provides visual customization points for internationalized content.

Key implementation references:
- Default locale keys and nesting: [en.default.json:1-11](file://extensions/wishlist-embed/locales/en.default.json#L1-L11)
- Liquid translation usage: [stars.liquid:1-1](file://extensions/wishlist-embed/snippets/stars.liquid#L1-L1)
- Extension registration: [shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)

**Section sources**
- [en.default.json:1-11](file://extensions/wishlist-embed/locales/en.default.json#L1-L11)
- [stars.liquid:1-1](file://extensions/wishlist-embed/snippets/stars.liquid#L1-L1)
- [shopify.extension.toml:1-4](file://extensions/wishlist-embed/shopify.extension.toml#L1-L4)

## Architecture Overview
The localization pipeline combines static Liquid templates with dynamic JavaScript rendering. Liquid resolves translation keys at theme render time, while JavaScript manages interactive UI and runtime content.

```mermaid
sequenceDiagram
participant Theme as "Theme Runtime"
participant Liquid as "Liquid Templates"
participant Locale as "Locale Files"
participant JS as "JavaScript Engine"
Theme->>Liquid : Render block/snippet
Liquid->>Locale : Resolve translation keys
Locale-->>Liquid : Translated strings
Liquid-->>Theme : HTML with localized content
Theme->>JS : Initialize extension
JS-->>Theme : Dynamic UI updates (no translation lookup here)
```

**Diagram sources**
- [app-embed.liquid:1-174](file://extensions/wishlist-embed/blocks/app-embed.liquid#L1-L174)
- [stars.liquid:1-11](file://extensions/wishlist-embed/snippets/stars.liquid#L1-L11)
- [en.default.json:1-11](file://extensions/wishlist-embed/locales/en.default.json#L1-L11)
- [wishlist.js:1-670](file://extensions/wishlist-embed/assets/wishlist.js#L1-L670)

## Detailed Component Analysis

### Locale File Structure and Default English
- Organization: Keys are grouped into logical categories (e.g., ratings.stars.label).
- Purpose: Provides default English strings that other locales can override.
- Best practice: Keep keys descriptive and hierarchical to simplify maintenance.

```mermaid
flowchart TD
Start(["Load Locale"]) --> CheckKey["Check for key existence"]
CheckKey --> Exists{"Key exists?"}
Exists --> |Yes| ReturnVal["Return localized value"]
Exists --> |No| Fallback["Use default English value"]
Fallback --> ReturnVal
ReturnVal --> End(["Render"])
```

**Diagram sources**
- [en.default.json:1-11](file://extensions/wishlist-embed/locales/en.default.json#L1-L11)

**Section sources**
- [en.default.json:1-11](file://extensions/wishlist-embed/locales/en.default.json#L1-L11)

### Liquid Integration Patterns
- Translation filter: The snippet demonstrates using the Liquid translation filter with dot notation to access nested keys.
- Usage pattern: Wrap message identifiers in the translation filter to resolve values from locale files.

```mermaid
sequenceDiagram
participant Snip as "Snippet"
participant Liquid as "Liquid Runtime"
participant Locales as "Locale Files"
Snip->>Liquid : Apply translation filter to key
Liquid->>Locales : Lookup key in active locale
Locales-->>Liquid : Resolved string
Liquid-->>Snip : Rendered localized text
```

**Diagram sources**
- [stars.liquid:1-1](file://extensions/wishlist-embed/snippets/stars.liquid#L1-L1)
- [en.default.json:1-11](file://extensions/wishlist-embed/locales/en.default.json#L1-L11)

**Section sources**
- [stars.liquid:1-1](file://extensions/wishlist-embed/snippets/stars.liquid#L1-L1)

### JavaScript Integration and Rendering
- Initialization: The extension boots after DOMContentLoaded, injecting styles and creating UI elements.
- Dynamic content: Renders lists, empty states, and interactive controls; does not perform translation lookups.
- Interaction: Updates UI based on state changes and user actions.

```mermaid
sequenceDiagram
participant DOM as "DOM Ready"
participant JS as "Wishlist Engine"
participant UI as "UI Components"
DOM->>JS : Initialize extension
JS->>UI : Inject styles and create UI
UI-->>JS : Event listeners registered
JS-->>UI : Update badges and lists
```

**Diagram sources**
- [wishlist.js:652-668](file://extensions/wishlist-embed/assets/wishlist.js#L652-L668)
- [wishlist.css:1-462](file://extensions/wishlist-embed/assets/wishlist.css#L1-L462)

**Section sources**
- [wishlist.js:1-670](file://extensions/wishlist-embed/assets/wishlist.js#L1-L670)
- [wishlist.css:1-462](file://extensions/wishlist-embed/assets/wishlist.css#L1-L462)

### Adding New Languages
- Create a new locale file named <lang>.default.json alongside the default English file.
- Mirror the key hierarchy from the default locale.
- Provide translated values for each key.
- Deploy the extension; the theme runtime will resolve keys from the appropriate locale.

```mermaid
flowchart TD
A["Create <lang>.default.json"] --> B["Mirror key structure"]
B --> C["Translate values"]
C --> D["Deploy extension"]
D --> E["Theme resolves keys at render time"]
```

**Diagram sources**
- [en.default.json:1-11](file://extensions/wishlist-embed/locales/en.default.json#L1-L11)

**Section sources**
- [en.default.json:1-11](file://extensions/wishlist-embed/locales/en.default.json#L1-L11)

### Managing Translation Keys
- Naming: Use dot notation to group related messages under meaningful categories.
- Consistency: Maintain identical key hierarchies across all locales.
- Documentation: Keep a changelog of key additions/removals to coordinate translations.

**Section sources**
- [en.default.json:1-11](file://extensions/wishlist-embed/locales/en.default.json#L1-L11)

### Pluralization, Date/Time Formatting, and Cultural Adaptations
- Pluralization: Use Liquid's built-in pluralization filters to handle singular/plural forms based on count.
- Date/Time: Use Liquid's date filters to format dates according to locale preferences.
- Cultural adaptations: Adjust number formatting, currency display, and measurement units as needed through Liquid filters and locale-specific configurations.

[No sources needed since this section provides general guidance]

### Fallback Mechanisms and Validation
- Fallback: If a key is missing in the active locale, the theme falls back to the default English values.
- Validation: Regularly audit locale files to ensure all keys present in the default locale are covered in other locales. Monitor for typos and missing translations in production.

**Section sources**
- [en.default.json:1-11](file://extensions/wishlist-embed/locales/en.default.json#L1-L11)

## Dependency Analysis
The extension depends on the theme runtime to resolve translation keys via Liquid. JavaScript components rely on the rendered HTML and do not perform translation lookups themselves.

```mermaid
graph LR
Locale["Locale Files"] --> Liquid["Liquid Runtime"]
Liquid --> Theme["Theme Output"]
Theme --> JS["JavaScript Engine"]
JS --> UI["UI Components"]
```

**Diagram sources**
- [en.default.json:1-11](file://extensions/wishlist-embed/locales/en.default.json#L1-L11)
- [stars.liquid:1-1](file://extensions/wishlist-embed/snippets/stars.liquid#L1-L1)
- [wishlist.js:1-670](file://extensions/wishlist-embed/assets/wishlist.js#L1-L670)

**Section sources**
- [en.default.json:1-11](file://extensions/wishlist-embed/locales/en.default.json#L1-L11)
- [stars.liquid:1-1](file://extensions/wishlist-embed/snippets/stars.liquid#L1-L1)
- [wishlist.js:1-670](file://extensions/wishlist-embed/assets/wishlist.js#L1-L670)

## Performance Considerations
- Minimize translation key churn to reduce redeployment overhead.
- Keep locale files concise and avoid deeply nested structures that complicate lookups.
- Prefer Liquid filters for formatting to leverage theme-level caching and optimization.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Missing translations: Verify that the target locale contains the required keys and that the key hierarchy matches the default locale.
- Liquid filter errors: Ensure translation keys use the correct dot notation and are properly quoted when needed.
- JavaScript rendering issues: Confirm that the extension initializes after DOMContentLoaded and that event listeners are attached correctly.

**Section sources**
- [en.default.json:1-11](file://extensions/wishlist-embed/locales/en.default.json#L1-L11)
- [stars.liquid:1-1](file://extensions/wishlist-embed/snippets/stars.liquid#L1-L1)
- [wishlist.js:652-668](file://extensions/wishlist-embed/assets/wishlist.js#L652-L668)

## Conclusion
The theme extension implements localization through a combination of default English locale files and Liquid-based translation resolution. New languages are added by mirroring the default locale structure and providing translated values. JavaScript components integrate seamlessly with the rendered HTML, while Liquid templates handle dynamic content generation. Following the outlined patterns ensures maintainable, scalable, and culturally appropriate internationalization.