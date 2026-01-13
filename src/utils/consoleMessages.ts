export const ONBOARDING_MESSAGE = `
React TypeScript Code Generator - Simplified CLI

Usage: 
  npm run generate -- --input <spec-file> --output <output-dir>

Options:
  --input, -i   Path to OpenAPI specification file (YAML or JSON) [required]
  --output, -o  Output directory for generated files [required]
  --help, -h    Show this help message

Examples:
  npm run generate -- --input api.yml --output ./src
  npm run generate -- -i openapi.json -o ./generated
  
What gets generated:
  ✓ Hooks (4 per entity: List, Mutations, Options, Detail)
  ✓ Stores (Zustand with conditional modal states)
  ✓ Forms (Modal/Standard/Stepper based on field count)
  ✓ DataGrids (Custom renderCell for each entity)
  ✓ Pages (Single-Page or Multi-Page CRUD based on complexity)
  ✓ Routes (TanStack Router definitions)

Layout Selection (automatic):
  • ≤ 7 fields  → Modal forms + Single-Page CRUD
  • 8-12 fields → Standard forms + Multi-Page CRUD
  • > 12 fields → Stepper forms + Multi-Page CRUD
`