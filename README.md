## Overview

Elevate is built with modern development practices in mind, utilizing:
- Vite for fast and efficient builds
- PostCSS for modern CSS processing
- HubL templating for dynamic content
- TypeScript support
- Built-in testing with Vitest

## Prerequisites

- [Node.js](https://nodejs.org) (version specified in `.node-version`)
- [HubSpot CLI](https://developers.hubspot.com/docs/cms/developer-reference/local-development-cli)

## Getting Started

1. Clone this repository:
   ```bash
   git clone [repository-url]
   cd cms-elevate-theme-public
   ```

2. Install dependencies:
   ```bash
   npm run npm-install:all
   # or
   yarn yarn-install:all
   ```

3. Configure your HubSpot CLI (if not installed already)
   ```bash
   hs init
   ```

4. Build and upload the theme to your portal:
   ```bash
   npm run build-upload
   # or
   yarn build-upload
   ```

5. Start the development server:
   ```bash
   npm run npm-start
   # or
   yarn yarn-start
   ```

## Accessing Templates/Partials

There's a current issue when loading the templates and partials on the homepage. So access them using: 
http://hslocal.net:3000/template/@projects/ElevateThemePublic/unified-theme/templates/{insert-template-name}.hubl.html


## Available Scripts

- `build` - Builds the theme for production
- `upload` - Uploads the theme to HubSpot
- `build-upload` - Builds and uploads the theme in one command
- `test` - Runs the test suite
- `npm-install:all` - Installs dependencies for all workspaces
- `yarn-install:all` - Installs dependencies using Yarn for all workspaces
- `npm-start` - Starts the development server using npm
- `yarn-start` - Starts the development server using yarn

## Project Structure

```
├── src/
│   └── unified-theme/         # Main theme directory
│       ├── _locales/          # Localization files
│       ├── assets/            # Theme assets
│       ├── components/        # React components
│       │   ├── modules/       # Theme modules (e.g., Accordion, Button, Card)
│       │   │   └── ImageAndText/  # Example module structure
│       │   │       ├── index.tsx
│       │   │       ├── types.ts
│       │   │       └── styles.ts
│       │   ├── fieldLibrary/  # Field components for module fields
│       │   ├── utils/         # Utility helpers
│       │   ├── types/         # TypeScript type definitions
│       │   └── ButtonComponent/  # Example shared component consumed by modules
│       │       └── index.tsx
│       ├── helpers/          # Helper functions and utilities
│       ├── images/           # Theme images
│       ├── sections/         # Theme sections
│       ├── templates/        # Theme templates
│       ├── fields.json       # Theme settings
│       ├── theme.json        # Theme configuration
│       ├── package.json      # Theme-specific dependencies
│       └── tsconfig.json     # TypeScript configuration
├── build/                    # Build configuration
├── vite.config.ts            # Vite configuration
├── package.json              # Project dependencies
└── hsproject.json            # HubSpot project configuration
```


