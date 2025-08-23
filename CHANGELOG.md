# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v0.0.1.html).

## [4.0.0] - 2025-01-23

### Revolutionary Features - Highly Configurable Generation

This release transforms the generator into the most flexible and powerful OpenAPI-to-TypeScript tool available, with unprecedented control and customization options.

#### 🎯 **Granular Generation Control**
- **Tag-Specific Generation**: Target individual OpenAPI tags with `by-tag` command
- **Endpoint-Specific Generation**: Generate components for specific API endpoints with `by-endpoint` command
- **Component-Type Selection**: Choose exactly what to generate (hooks, forms, stores, pages, components, all)
- **Include/Exclude Patterns**: Fine-grained control with `--include` and `--exclude` options
- **File Naming Options**: Add `--prefix` and `--suffix` to generated file names

#### 🚀 **Enhanced CLI Experience**
- **Discovery Commands**: New `list-tags` and `list-endpoints` commands to explore your API
- **Smart Help System**: Command-specific help with examples (`<command> --help`)
- **Advanced Validation**: Comprehensive argument validation with helpful error messages
- **Dry Run Mode**: Preview generation with `--dry-run` without creating files
- **Verbose Logging**: Detailed generation tracking with `--verbose`

#### 🏗️ **Modular Architecture Overhaul**
- **Specialized Generators**: Dedicated generators for forms, hooks, stores, and pages
- **Registry Pattern**: Dynamic generator management and coordination via `GeneratorRegistry`
- **Extensible Design**: Easy to add custom generators through `BaseSpecializedGenerator`
- **EndpointExtractor**: Improved extraction logic for endpoints and schemas

#### 🤖 **Intelligent Component Generation**
- **Smart Form Generation**: Enhanced form generation with intelligent relationship field detection
- **Auto-Generated Imports**: Automatically includes necessary UI components and entity hooks
- **Relationship Field Detection**: Fields ending with "Id" automatically become dropdowns/comboboxes
- **Optimized Queries**: Uses `dropdownQuery()` for better performance in relationship fields

### Added
- **Core Commands**:
  - `generate` - Fine-grained generation control with all options
  - `by-tag` - Target specific OpenAPI tags  
  - `by-endpoint` - Target specific API endpoints
  - `list-tags` - Discover available OpenAPI tags
  - `list-endpoints` - Discover available API endpoints (with optional tag filtering)
- **Generation Types**: forms, hooks, stores, pages, components, all
- **Advanced Options**: prefix, suffix, dry-run, verbose, force, include, exclude
- **AutoComponentsGenerator Enhancements**: 
  - `setGenerationOptions()` for configurable behavior
  - Smart filtering by tag/endpoint/type
  - File naming customization
  - Collision detection with force override
- **BaseSpecializedGenerator**: Abstract base class for creating custom generators
- **FormGenerator**: Intelligent form generation with relationship field detection
- **HookGenerator**: React Query hooks with optimized queries
- **ListPageGenerator**: Responsive list pages with loading states
- **StoreGenerator**: State management stores with clean architecture

### Enhanced
- **CLI Argument Parsing**: 
  - Boolean flags support (`--dry-run`, `--verbose`, `--force`)
  - Comma-separated lists (`--types hooks,forms`, `--exclude stores`)
  - Command-specific validation and help
- **AutoComponentsGenerator**: 
  - Configurable generation options
  - Smart endpoint/tag filtering
  - Enhanced logging and progress tracking
  - File collision detection
- **Form Generation**: 
  - Automatic relationship field detection (fields ending with "Id")
  - Dropdown/combobox components with search functionality
  - Auto-generated imports for UI components and hooks
  - Optimized data fetching with `dropdownQuery()`
- **Error Handling**: 
  - Comprehensive validation with helpful messages
  - Graceful handling of missing tags/endpoints
  - Better TypeScript compilation error reporting

### Breaking Changes
- **CLI Command Structure**: New command syntax with enhanced options
  ```bash
  # Old (v3.x)
  node dist/index.js auto-components --spec api.yml --outDir ./src
  
  # New (v4.x) - Still works, but enhanced
  node dist/index.js auto-components --spec api.yml --outDir ./src --verbose
  node dist/index.js by-tag --spec api.yml --outDir ./src --tag User --types forms,hooks
  ```
- **Directory Structure**: Feature-based organization by OpenAPI tags
- **Generator Architecture**: Modular specialized generators replace portions of monolithic approach
- **Configuration Options**: New parameters require updated config files

### Technical Improvements
- **Modular Architecture**: Specialized generators with registry pattern
- **Enhanced Base Classes**: Better abstraction and extensibility
- **Improved Type Safety**: Better TypeScript integration throughout
- **Performance Optimizations**: Smart filtering and targeted generation
- **Better Error Messages**: User-friendly validation and error reporting

### Developer Experience
- **Faster Development**: Generate only what you need, when you need it
- **Team Collaboration**: Different team members can work on different tags
- **Incremental Updates**: Update specific parts without regenerating everything
- **Better Organization**: Feature-based directory structure
- **Discovery Tools**: Easily explore and understand your API structure

## [3.0.0] - 2025-06-20

### Breaking Changes
- **Unified Entities Generator**: Replaced separate `types`, `schemas`, and `views` generators with a single `entities` generator
- **New Directory Structure**: Entities now generated in `entities/EntityName/` directories with separate `schema.ts` and `view.ts` files
- **Schema Files**: Schema files now export both the Zod schema AND the inferred TypeScript type (`export type EntityName = z.infer<typeof EntityNameSchema>`)
- **View Generation**: Views are now only generated for entities that appear in GET response schemas
- **CLI Commands**: Removed individual `types`, `schemas`, `views` commands - use `entities` command instead
- **Views Generator**: Views no longer generate React components, only data-safe classes for secure API data handling
- **Components Structure**: Components are now organized in separate directories (`cards/`, `lists/`, `forms/`)
- **Template Variables**: Updated template variable names for consistency across all generators

### Added
- **Entities Generator**: New unified generator that creates organized entity directories with schema and view files
- **Metadata-Driven Templates**: All templates now use embedded metadata and config-driven import paths
- **Enhanced View Classes**: Data reader classes with validation, update methods, field checking, and API payload serialization
- **Automatic GET Response Detection**: Smart detection of which entities need view classes based on API endpoints
- **Config-Based Imports**: Template imports now use configuration paths for better maintainability
- **Enhanced Base Generator**: Modern OOP foundation with abstract methods, template engine integration, and robust error handling
- **Swagger Parser Integration**: Added `@apidevtools/swagger-parser` for robust OpenAPI spec parsing with dereferencing support
- **Template Engine**: New modular template architecture with variable substitution, loops, and conditionals (`src/core/template-engine.ts`)
- **Card Components**: Separate entity display components for reusability across all entity types
- **Complete List Coverage**: List components generated for ALL GET method responses (14 components generated vs previous subset)
- **CLI Command Structure**: Individual commands for each generator type with proper option handling

### Fixed
- **CLI Components Command**: Fixed components command routing that was incorrectly calling types generator
- **Template Variable Processing**: Resolved unprocessed template variables in generated components
- **TypeScript Compilation**: Fixed all TypeScript errors in generated code including method signatures and imports
- **Schema Detection**: Enhanced logic for detecting entity schemas vs response schemas
- **Import/Export Consistency**: Fixed missing exports and import path issues in generated files

### Enhanced
- **Component Generation Strategy**: 
  - Cards generated for 13 entity schemas 
  - Lists generated for ALL 14 GET response schemas
  - Forms generated for 5 POST request schemas
  - Proper separation between entity display and form components
- **Error Handling**: Comprehensive TypeScript error validation and user-friendly error messages
- **Logging**: Clear generation progress with file counts and categorization
- **Documentation**: Updated README with new architecture, usage examples, and component strategy

### Technical Improvements
- **OOP Architecture**: Refactored from procedural to robust object-oriented patterns
- **Template System**: Moved all presentation code to reusable template files
- **Schema Processing**: Enhanced OpenAPI spec processing with better allOf/$ref handling
- **File Organization**: Better output structure with logical component separation
- **Type Safety**: End-to-end TypeScript integration from API to UI components

## [2.0.0] - 2025-06-19

## [1.0.0] - 2025-06-19

### Added
- Initial release with full ES Modules support
- TypeScript interfaces generation from OpenAPI specifications
- Zod validation schemas generation
- API service classes generation
- View objects generation
- React Query hooks generation (optional)
- React form and list components generation (optional)
- Mock API server with realistic fake data
- Comprehensive documentation
- ES Module architecture with proper import/export syntax
- Bundle configuration with esbuild