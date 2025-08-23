# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**react-tscodegen** is a modern TypeScript code generator that transforms OpenAPI specifications into production-ready TypeScript/React code. It generates entities, services, hooks, components, and mock data from OpenAPI specs with a focus on type safety and modular architecture.

## Build Commands

```bash
# Build the project
npm run build

# Build for production (includes bundling)
npm run build:prod

# Bundle using esbuild
npm run bundle
```

## Code Generation Commands

### Main Generation Commands
```bash
# Generate all components (entities, services, hooks, components, mocks)
npm run generate:all

# Generate specific modules
npm run generate:entities
npm run generate:services  
npm run generate:hooks
npm run generate:components
npm run generate:views
npm run generate:mocks
npm run generate:fakes-data

# Auto-components generation (✅ refactored with modular architecture)
npm run auto-components
npm run generate:auto-components
```

### Development Commands
```bash
# Start the generator
npm start

# Generate configuration
npm run config

# Check version
npm run version
```

### Release Commands
```bash
# Create releases
npm run release:patch
npm run release:minor
npm run release:major

# Pre-release checks
npm run prerelease

# GitHub release
npm run github-release
```

## Architecture

### Core Components

1. **BaseGenerator** (`src/BaseGenerator.ts`): Abstract base class implementing the Template Method pattern for all generators. Provides OOP foundation with hooks for spec validation, preprocessing, and file generation.

2. **AutoComponentsGenerator** (`src/AutoComponentsGenerator.ts`): ✅ **Fully refactored and modular**. Orchestrates specialized generators for creating React components organized by OpenAPI tags. Uses a registry pattern to manage multiple file-type generators.

3. **TemplateEngine** (`src/TemplateEngine.ts`): Template processing engine supporting variable substitution, conditionals (`{{#if}}...{{/if}}`), and loops (`{{#each}}...{{/each}}`).

4. **FileSystem** (`src/FileSystem.ts`): File system abstraction layer with directory management and file tracking capabilities.

### Template System

Templates are stored in `src/templates/` and use a variable substitution system:
- `{{variableName}}` for simple variable replacement
- `{{#if condition}}...{{/if}}` for conditional blocks
- `{{#each items}}...{{/each}}` for loops

### Generated Output Structure

The generator creates organized directory structures:
```
output-dir/
├── entities/           # Unified entity structure (types + schemas + views)
├── services/           # API service classes
├── hooks/              # React Query hooks
├── components/         # React components (cards, lists, forms)
├── mocks/              # Mock services
└── fake-data/          # Fake data generators
```

### Key Design Patterns

- **Template Method Pattern**: BaseGenerator defines the generation workflow skeleton
- **Observer Pattern**: Generation events can be observed for logging/monitoring
- **Strategy Pattern**: Different generators implement different generation strategies
- **Factory Pattern**: Component generation based on OpenAPI endpoint patterns

## Configuration

Default configuration loads from `config.json` in the project root. The generator supports:
- Custom output paths for different module types
- Template customization
- Naming convention settings
- Generation options per module type

## ES Module Architecture

This project uses ES Modules with specific requirements:
- Import statements must include `.js` extensions for local files
- Uses `import.meta.url` instead of `__dirname` for directory paths
- All modules are ESM-compatible

## Common Development Tasks

### Adding a New Generator
1. Extend `BaseGenerator` class
2. Implement required abstract methods: `performGeneration()`, `generateFiles()`, `getGeneratorKey()`
3. Add CLI command integration in main entry point
4. Create corresponding templates in `src/templates/`

### Modifying Templates
Templates use the TemplateEngine variable syntax. Common variables include:
- `{{entityName}}` - Pascal case entity name
- `{{camelCaseTag}}` - Camel case tag name
- `{{formFields}}` - Generated form field components

### Working with OpenAPI Specs
- Specs are parsed using `@apidevtools/swagger-parser`
- Automatic dereferencing resolves `$ref` and `allOf` schemas
- Schema extraction logic is in BaseGenerator utility methods

## Testing Generation

Use the CLI to test generation:
```bash
# Test auto-components generation (✅ fully functional with modular architecture)
node dist/index.js auto-components --spec ../spec.yml --outDir ../src

# Test full generation
node dist/index.js all --spec api-specification.yaml --outDir ./generated
```

## Current Status & Important Notes

### AutoComponentsGenerator Architecture
- **Fully refactored** with modular, extensible architecture using specialized generators
- **EndpointExtractor** (`src/generators/ExtractorUtils.ts`): Improved extraction logic for endpoints and schemas
- **GeneratorRegistry** (`src/generators/GeneratorRegistry.ts`): Manages and coordinates specialized generators
- **Specialized Generators**: Separate classes for forms, list pages, hooks, and stores
- **BaseSpecializedGenerator**: Abstract base class for creating new generator types

### Available Specialized Generators
1. **FormGenerator** (`src/generators/FormGenerator.ts`): Creates create and edit forms with intelligent field detection:
   - **Relationship Fields**: Automatically detects fields ending with "Id" (e.g., `userId`, `companyId`)
   - **Smart Components**: Generates combobox/dropdown inputs that fetch data from entity hooks
   - **Auto-imports**: Includes necessary UI components and entity hooks
   - **DRY Architecture**: Eliminates code duplication with shared form generation logic
2. **ListPageGenerator** (`src/generators/ListPageGenerator.ts`): Generates list pages for displaying entity collections
3. **HookGenerator** (`src/generators/HookGenerator.ts`): Creates React Query hooks for API interactions
4. **StoreGenerator** (`src/generators/StoreGenerator.ts`): Generates state management stores for entities

### Adding Custom Generators
```typescript
// 1. Extend BaseSpecializedGenerator
class MyCustomGenerator extends BaseSpecializedGenerator {
  protected fileType = "my-custom-type"
  
  shouldGenerate(context: GenerationContext): boolean {
    return /* your condition */
  }
  
  generate(context: GenerationContext): GeneratedFile[] {
    return /* your generated files */
  }
}

// 2. Register with AutoComponentsGenerator
const generator = new AutoComponentsGenerator(spec, outputPath)
generator.addGenerator(new MyCustomGenerator())
```

### Intelligent Relationship Field Generation

The FormGenerator now automatically detects relationship fields and generates appropriate UI components:

#### Field Detection Rules
- Fields ending with "Id" are treated as relationship fields (e.g., `userId`, `companyId`, `categoryId`)
- Minimum length of 3 characters to avoid false positives (excludes fields like `id`)

#### Generated Components
For a field like `userId`, the generator creates:
```typescript
// Uses dropdownQuery for optimized data fetching
const { dropdownQuery } = useUser()
const { data: userDropdownData, isLoading: isUserLoading } = dropdownQuery()
const userOptions = userDropdownData && userDropdownData.data 
  ? userDropdownData.data.map((c) => ({ value: c.id, label: c.name })) 
  : []

// Combobox component with search, selection, and loading states
<Popover>
  <PopoverTrigger asChild>
    <FormControl>
      <Button 
        variant="outline" 
        role="combobox"
        disabled={isUserLoading}
      >
        {userOptions.find(option => option.value === field.value)?.label || "Select user"}
        <ChevronsUpDown className="ml-2 h-4 w-4" />
      </Button>
    </FormControl>
  </PopoverTrigger>
  <PopoverContent>
    <Command>
      <CommandInput placeholder="Search users..." />
      <CommandEmpty>No user found.</CommandEmpty>
      <CommandGroup>
        {userOptions.map((option) => (
          <CommandItem onSelect={() => field.onChange(option.value)}>
            <Check className={cn("mr-2 h-4 w-4", option.value === field.value ? "opacity-100" : "opacity-0")} />
            {option.label}
          </CommandItem>
        ))}
      </CommandGroup>
    </Command>
  </PopoverContent>
</Popover>
```

#### Auto-Generated Imports
- **UI Components**: Popover, Command, Button, Icons from shadcn/ui
- **Entity Hooks**: Automatically imports corresponding hooks (e.g., `useUser` for `userId`)
- **Utilities**: cn function and other required utilities

#### Key Benefits
- **Optimized Performance**: Uses `dropdownQuery()` instead of fetching full entity lists
- **Loading States**: Properly handles loading states with disabled buttons
- **Standardized Options**: Converts data to `{ value, label }` format for consistency
- **Search & Selection**: Full search functionality with keyboard navigation

### Type Definitions
Core TypeScript interfaces are defined in `src/types.ts`:
- `OpenApiSpec`: Main OpenAPI specification structure
- `EndpointDefinition`: Individual API endpoint definition  
- `SchemaDefinition`: OpenAPI schema structure with support for `allOf` composition
- `GeneratorOptions`: Configuration options for all generators