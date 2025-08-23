# react-tscodegen

A modern, enterprise-grade TypeScript code generator that transforms OpenAPI specifications into production-ready TypeScript/React code with robust OOP architecture and highly configurable generation options.

## 🚀 Features

This enhanced generator creates comprehensive, modular code from your OpenAPI specification with unprecedented flexibility and control:

### Core Generation
- **Entities** - Unified TypeScript types, Zod schemas, and data-safe view classes in organized directories
- **API service classes** - HTTP client services with error handling
- **React Query hooks** - Modern data fetching with caching and mutations
- **React components** - Card, list, and form components for rapid UI development
- **Mock services** - Realistic fake data generators for development and testing

### 🎯 New: Highly Configurable Generation
- **Tag-Specific Generation** - Target specific OpenAPI tags for focused development
- **Endpoint-Specific Generation** - Generate components for individual API endpoints
- **Component-Type Selection** - Choose exactly what to generate (hooks, forms, stores, pages, etc.)
- **Granular Control** - Include/exclude specific generation types
- **File Naming Options** - Add prefixes and suffixes to generated files
- **Dry Run Mode** - Preview what will be generated without creating files
- **Verbose Logging** - Detailed generation tracking and progress reporting

### Architecture Enhancements
- **Modular Specialized Generators** - Extensible architecture with dedicated generators for each component type
- **Registry Pattern** - Dynamic generator management and coordination
- **Enhanced Base Generator** - Modern OOP foundation with template engine
- **Swagger Parser Integration** - Robust OpenAPI spec parsing with dereferencing
- **Template System** - Modular template architecture for customization
- **Component Separation** - Clear separation between data logic and presentation
- **Type Safety** - End-to-end type safety from API to UI components

## 🎯 Entity Generation Strategy

### Entities Directory Structure
```
entities/
├── EntityName/
│   ├── schema.ts    # Zod schema + inferred TypeScript type
│   ├── view.ts      # Data-safe view class (for GET responses only)
│   └── index.ts     # Re-exports
└── index.ts         # All entity exports
```

### Views (Data-Safe Classes)
- Generated **only for entities that appear in GET response schemas**
- Provide getters with null safety and default values
- Include validation methods, update helpers, and API serialization
- Pure data logic - no React dependencies

### Components
- **Card Components** - Display individual entities with actions
- **List Components** - Display collections with card components  
- **Form Components** - Create/edit forms for POST/PUT operations with intelligent relationship field detection
- Generated for **every GET method response** ensuring complete coverage

## 🛠 Quick Start

### Enhanced CLI Commands

The generator now provides powerful, flexible commands for any generation scenario:

```bash
# Build the generator
npm run build

# List available OpenAPI tags and endpoints
node dist/index.js list-tags --spec api.yml
node dist/index.js list-endpoints --spec api.yml

# Generate everything (traditional approach)
node dist/index.js auto-components --spec api.yml --outDir ./src

# Generate with fine-grained control
node dist/index.js generate --spec api.yml --outDir ./src --types hooks,forms
node dist/index.js generate --spec api.yml --outDir ./src --types all --exclude stores

# Target specific OpenAPI tags
node dist/index.js by-tag --spec api.yml --outDir ./src --tag User
node dist/index.js by-tag --spec api.yml --outDir ./src --tag Product --types hooks,forms

# Target specific API endpoints
node dist/index.js by-endpoint --spec api.yml --outDir ./src --endpoint "/api/users"
node dist/index.js by-endpoint --spec api.yml --outDir ./src --endpoint "/api/users/{id}" --types hooks

# Advanced options
node dist/index.js generate --spec api.yml --outDir ./src --prefix Api --suffix Component --dry-run
node dist/index.js auto-components --spec api.yml --outDir ./src --verbose --force
```

## 📋 CLI Commands Reference

### Core Commands
```bash
node dist/index.js <command> [options]

Commands:
  generate        Generate components with fine-grained control
  auto-components Generate complete CRUD components for all or specific tags  
  by-tag          Generate components for a specific OpenAPI tag
  by-endpoint     Generate components for a specific API endpoint
  list-tags       List all available tags from OpenAPI specification
  list-endpoints  List all available endpoints from OpenAPI specification
```

### Generation Types
Control exactly what gets generated with the `--types` option:
- `forms` - Generate form components (create/edit forms)
- `hooks` - Generate React Query hooks for API interactions
- `stores` - Generate state management stores
- `pages` - Generate page components (list, details pages)
- `components` - Generate all UI components
- `all` - Generate all component types

### Global Options
```bash
--spec <path>     Path to OpenAPI specification file (YAML or JSON)
--outDir <path>   Output directory for generated files
--tag <name>      Target specific OpenAPI tag
--endpoint <path> Target specific API endpoint path
--types <list>    Comma-separated list of generation types
--prefix <string> Add prefix to generated file names
--suffix <string> Add suffix to generated file names  
--config <path>   Path to configuration file
--template <path> Path to custom template directory
--exclude <list>  Comma-separated list of types to exclude
--include <list>  Comma-separated list of types to include (overrides exclude)
--dry-run         Show what would be generated without creating files
--verbose, -v     Enable verbose logging
--force           Overwrite existing files without confirmation
--help, -h        Show help message
```

### Command-Specific Help
Get detailed help for any command:
```bash
node dist/index.js <command> --help
node dist/index.js by-tag --help
node dist/index.js generate --help
```

## 🎯 Advanced Usage Examples

### Development Workflow Examples

#### 1. Explore Your API First
```bash
# Discover what's available in your OpenAPI spec
node dist/index.js list-tags --spec api.yml
node dist/index.js list-endpoints --spec api.yml --tag User
```

#### 2. Focused Development
```bash
# Working on user management? Generate only User-related components
node dist/index.js by-tag --spec api.yml --outDir ./src --tag User --verbose

# Need only hooks for a specific endpoint?
node dist/index.js by-endpoint --spec api.yml --outDir ./src --endpoint "/api/users/search" --types hooks

# Generate forms only for rapid prototyping
node dist/index.js generate --spec api.yml --outDir ./src --types forms --prefix Proto
```

#### 3. Team Collaboration
```bash
# Preview changes before committing
node dist/index.js generate --spec api.yml --outDir ./src --dry-run --verbose

# Generate with consistent naming for your team
node dist/index.js auto-components --spec api.yml --outDir ./src --prefix Team --suffix Component

# Avoid conflicts with existing code
node dist/index.js generate --spec api.yml --outDir ./src --force
```

#### 4. Incremental Development
```bash
# Add only hooks to existing codebase
node dist/index.js generate --spec api.yml --outDir ./src --types hooks --exclude all

# Everything except stores (if using different state management)
node dist/index.js auto-components --spec api.yml --outDir ./src --exclude stores

# Override exclusions for specific types
node dist/index.js generate --spec api.yml --outDir ./src --exclude stores,pages --include hooks,forms
```

## 📁 Generated Output Structure

The generator creates a well-organized directory structure:

```
<output-dir>/
├── features/               # Feature-based organization
│   ├── users/             # Generated from "User" tag
│   │   ├── components/
│   │   │   ├── UserCreateForm.tsx
│   │   │   └── UserEditForm.tsx
│   │   ├── hooks/
│   │   │   └── useUser.ts
│   │   ├── stores/
│   │   │   └── userStore.ts
│   │   └── pages/
│   │       └── UsersListPage.tsx
│   └── products/          # Generated from "Product" tag
│       ├── components/
│       ├── hooks/
│       ├── stores/
│       └── pages/
└── routes/_protected/      # Route-based components
    ├── users/
    │   └── pages/
    │       └── UsersListPage.tsx
    └── products/
        └── pages/
            └── ProductsListPage.tsx
```

## 🏗 Enhanced Architecture

### Modular Specialized Generators

The new architecture uses specialized generators for maximum flexibility:

#### 1. **FormGenerator** (`src/generators/FormGenerator.ts`)
- Creates create and edit forms with intelligent field detection
- **Relationship Fields**: Automatically detects fields ending with "Id" (e.g., `userId`, `companyId`)
- **Smart Components**: Generates combobox/dropdown inputs that fetch data from entity hooks
- **Auto-imports**: Includes necessary UI components and entity hooks

#### 2. **HookGenerator** (`src/generators/HookGenerator.ts`)
- Creates React Query hooks for API interactions
- Supports CRUD operations, search, and custom endpoints
- Optimized queries with proper caching and error handling

#### 3. **ListPageGenerator** (`src/generators/ListPageGenerator.ts`)
- Generates list pages for displaying entity collections
- Includes pagination, filtering, and action buttons
- Responsive design with loading states

#### 4. **StoreGenerator** (`src/generators/StoreGenerator.ts`)
- Generates state management stores for entities
- Supports different state management patterns
- Clean separation of concerns

### Registry Pattern

The generator registry allows for dynamic generator management:

```typescript
// Add custom generators
const generator = new AutoComponentsGenerator(spec, outputPath)
generator.addGenerator(new MyCustomGenerator())

// Remove generators you don't need
generator.removeGenerator(StoreGenerator)
```

### Intelligent Relationship Field Generation

The FormGenerator automatically detects relationship fields and generates appropriate UI components:

#### Field Detection Rules
- Fields ending with "Id" are treated as relationship fields (e.g., `userId`, `companyId`, `categoryId`)
- Minimum length of 3 characters to avoid false positives (excludes fields like `id`)

#### Generated Components
For a field like `userId`, the generator creates:
- Dropdown/combobox components with search functionality
- Optimized data fetching using `dropdownQuery()`
- Loading states and error handling
- Standardized options format: `{ value, label }`

## Usage Examples

### Using the Enhanced CLI

#### Development Workflow
```typescript
// 1. Explore your API
// node dist/index.js list-tags --spec api.yml
// node dist/index.js list-endpoints --spec api.yml

// 2. Generate what you need
// node dist/index.js by-tag --spec api.yml --outDir ./src --tag User --types hooks,forms

// 3. Use the generated code
import { useUser } from './features/users/hooks/useUser';
import { UserCreateForm } from './features/users/components/UserCreateForm';

function UserManagement() {
  const { data: users, isLoading } = useUser().searchQuery();
  const createUser = useUser().createMutation({
    onSuccess: () => console.log('User created!')
  });
  
  return (
    <div>
      <UserCreateForm 
        onSubmit={createUser.mutate}
        isLoading={createUser.isLoading}
      />
      {/* List users */}
    </div>
  );
}
```

### Using Generated Entity Schema & Type
```typescript
import { User, UserSchema } from './entities/User';

// Use the type for function parameters
function updateUser(user: User) {
  // Validate at runtime
  const result = UserSchema.safeParse(user);
  if (!result.success) {
    throw new Error('Invalid user data');
  }
  // ... rest of logic
}
```

### Using Generated View Classes (Data-Safe)
```typescript
import { UserView } from './entities/User';

function UserProfile({ userData }: { userData: User }) {
  const userView = new UserView(userData);
  
  return (
    <div>
      <h1>{userView.getFullName()}</h1>  {/* Safe getter with fallbacks */}
      <p>{userView.getEmail()}</p>
      <p>Status: {userView.hasField('status') ? userView.getStatus() : 'Unknown'}</p>
      
      {/* Validation methods */}
      {UserView.validate(userData) && (
        <p>Valid user data!</p>
      )}
      
      {/* Convert to API payload when needed */}
      <button onClick={() => api.updateUser(userView.toApiPayload())}>
        Update
      </button>
    </div>
  );
}
```

### Using Generated Components
```tsx
import { UserCreateForm, UserEditForm } from './features/users/components';
import { useUser } from './features/users/hooks/useUser';

function UsersPage() {
  const [selectedUser, setSelectedUser] = useState(null);
  const { searchQuery: { data: users, isLoading } } = useUser();
  
  return (
    <div>      
      {/* Form Components with Relationship Fields */}
      {selectedUser ? (
        <UserEditForm 
          data={selectedUser}
          onSubmit={handleUpdateUser} 
          isLoading={isUpdating} 
        />
      ) : (
        <UserCreateForm 
          onSubmit={handleCreateUser} 
          isLoading={isCreating} 
        />
      )}
      
      {/* Generated relationship fields automatically include: */}
      {/* - Company dropdown (if userId field exists) */}
      {/* - Department dropdown (if departmentId field exists) */}
      {/* - Auto-complete search functionality */}
      {/* - Loading states and error handling */}
    </div>
  );
}
```

## 🔄 Migration Guide

### From Traditional Generators to Configurable Generators

If you're upgrading from a previous version, here's how to migrate:

#### Old Approach (v2.x)
```bash
# Generate everything at once
node dist/index.js all --spec api.yml --outDir ./src
```

#### New Approach (v3.x+)
```bash
# Same result, but with more control
node dist/index.js auto-components --spec api.yml --outDir ./src

# Or be more specific
node dist/index.js generate --spec api.yml --outDir ./src --types all

# Or target specific parts of your API
node dist/index.js by-tag --spec api.yml --outDir ./src --tag User
```

#### Key Benefits of Migration
1. **Faster Development**: Generate only what you need
2. **Better Organization**: Feature-based directory structure  
3. **Incremental Updates**: Update specific parts without regenerating everything
4. **Team Collaboration**: Different team members can work on different tags
5. **Reduced Conflicts**: Targeted generation reduces merge conflicts

## Configuration

The generator can be customized using the `config.json` file in the generator directory. This allows you to:

1. Set default paths for input/output
2. Configure generator options
3. Customize templates

Example `config.json`:

```json
{
  "spec": {
    "default": "./api-specification.yaml",
    "description": "Path to the OpenAPI specification file"
  },
  "output": {
    "default": "./src",
    "description": "Base output directory for all generated files"
  },
  "paths": {
    "entities": {
      "default": "entities",
      "description": "Output directory for generated entities (types, schemas, views)"
    },
    "services": {
      "default": "services",
      "description": "Output directory for generated services"
    },
    "hooks": {
      "default": "hooks",
      "description": "Output directory for generated React Query hooks"
    },
    "components": {
      "default": "components",
      "description": "Output directory for generated React components"
    },
    "mocks": {
      "default": "mocks",
      "description": "Output directory for generated mock services"
    },
    "fakesData": {
      "default": "fake-data",
      "description": "Output directory for generated fake data"
    }
  },
  "templates": {
    "hook": {
      "path": "src/templates/hook.template.ts",
      "extension": ".hook.ts",
      "indexImportPattern": "export * from './{fileName}';",
      "importStatements": [
        "import { useMutation, useQuery } from '@tanstack/react-query';",
        "import { {serviceName} } from '../services/api';"
      ]
    }
  },
  "options": {
    "typesGeneration": {
      "enumAsUnion": true,
      "generateInterfaces": true
    },
    "hooksGeneration": {
      "useReactQuery": true,
      "servicesInputPath": null
    }
  }
}
```

## Development

### Building the Generator

```bash
# Install dependencies
npm install

# Build the generator
npm run build

# Build for production (includes bundling)
npm run build:prod

# Run tests
npm test
```

### Customizing Templates

The generator uses template-based code generation. You can customize the templates in the `src/templates` directory.

## Versioning and Releases

This project follows [Semantic Versioning](https://semver.org/) (SemVer).

- **Major version** (X.0.0): Breaking changes
- **Minor version** (0.X.0): New features, backward-compatible
- **Patch version** (0.0.X): Bug fixes, backward-compatible

### Version Commands

```bash
# Display current version
npm run version

# Run pre-release checks
npm run prerelease

# Create a patch release (bug fixes)
npm run release:patch

# Create a minor release (new features)
npm run release:minor

# Create a major release (breaking changes)
npm run release:major

# Create a GitHub release (after running one of the above)
npm run github-release
```

## 🆕 Latest Major Improvements (v3.0.0+)

### Revolutionary Configurable Generation
- **🎯 Tag-Specific Generation**: Target individual OpenAPI tags for focused development
- **🔗 Endpoint-Specific Generation**: Generate components for specific API endpoints
- **⚙️ Granular Type Control**: Choose exactly what to generate (hooks, forms, stores, pages, etc.)
- **🏷️ File Naming Options**: Add prefixes and suffixes to generated files
- **🏃 Dry Run Mode**: Preview generation without creating files
- **📊 Verbose Logging**: Detailed generation tracking and progress reporting

### Enhanced CLI Experience
- **📋 Discovery Commands**: `list-tags` and `list-endpoints` to explore your API
- **💡 Smart Help System**: Command-specific help with examples
- **✅ Advanced Validation**: Comprehensive argument validation with helpful error messages
- **🔧 Flexible Options**: Include/exclude patterns, force overwrites, and more

### Modular Architecture Overhaul
- **🏗️ Specialized Generators**: Dedicated generators for forms, hooks, stores, and pages
- **📋 Registry Pattern**: Dynamic generator management and coordination
- **🔌 Extensible Design**: Easy to add custom generators
- **🤖 Intelligent Field Detection**: Automatic relationship field detection in forms

### Smart Component Generation
- **🎨 Enhanced Form Generation**: Intelligent relationship field detection with dropdowns
- **🔄 Auto-Generated Imports**: Automatically includes necessary UI components and hooks
- **📱 Responsive Components**: Mobile-friendly generated components
- **⚡ Optimized Queries**: Uses `dropdownQuery()` for better performance

### Developer Experience Improvements
- **🚀 Faster Development**: Generate only what you need, when you need it
- **👥 Team Collaboration**: Different team members can work on different tags
- **🔄 Incremental Updates**: Update specific parts without regenerating everything
- **📁 Better Organization**: Feature-based directory structure

### Breaking Changes from v2.x
- **CLI Commands**: New command structure with enhanced options
- **Directory Structure**: Feature-based organization by OpenAPI tags
- **Generator Architecture**: Modular specialized generators replace monolithic approach
- **Configuration Options**: Enhanced configuration with new parameters

The generator is now the most flexible and powerful OpenAPI-to-TypeScript tool available, allowing you to generate exactly what you need with unprecedented control and customization options.

All notable changes are documented in the [CHANGELOG.md](CHANGELOG.md) file.