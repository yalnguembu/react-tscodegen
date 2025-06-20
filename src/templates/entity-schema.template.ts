// Template for generating Zod schema definitions with inferred types and metadata

export interface EntitySchemaTemplateMetadata {
  description: string;
  imports: string;
  schemaName: string;
  typeName: string;
  schemaDefinition: string;
}

export const entitySchemaImports = {
  dependencies: [
    "import { z } from 'zod';"
  ]
};

export const ENTITY_SCHEMA_TEMPLATE = `{{description}}

{{imports}}

export const {{schemaName}} = {{schemaDefinition}};

export type {{typeName}} = z.infer<typeof {{schemaName}}>`;
