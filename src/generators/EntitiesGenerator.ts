import { BaseGenerator } from '../BaseGenerator.js';
import { FileSystemAPI } from '../FileSystem.js';
import { SchemaDefinition, SchemaReference } from '../types.js';
import { EntitySchemaTemplateMetadata, entitySchemaImports, ENTITY_SCHEMA_TEMPLATE } from '../templates/entity-schema.template.js';
import { EntityViewTemplateMetadata, ENTITY_VIEW_TEMPLATE, VIEW_IMPORTS_TEMPLATE, VIEW_GETTER_METHOD_TEMPLATE } from '../templates/entity-view.template.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

// Get the equivalent of __dirname in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

interface EntityGenerationData {
  name: string;
  schema: SchemaDefinition;
  hasGetEndpoint: boolean;
}

// Config interface
interface GeneratorConfig {
  paths: {
    types: string;
    schemas: string;
    services: string;
    hooks: string;
    components: string;
    views: string;
    mocks: string;
    fakesData: string;
    entities: string;
  };
  options?: {
    entitiesGeneration?: {
      generateTypes?: boolean;
      generateSchemas?: boolean;
      generateViews?: boolean;
      viewsForGetResponses?: boolean;
      unifiedStructure?: boolean;
    };
  };
}

export class EntitiesGenerator extends BaseGenerator {
  private _generatedEntities: Map<string, string> = new Map();
  private _entityData: Map<string, EntityGenerationData> = new Map();
  private _config: GeneratorConfig | null = null;

  protected getGeneratorKey(): string {
    return 'entities';
  }  protected performGeneration(): Map<string, string> {
    this.notifyObservers('generation_started', { generator: 'entities' });
    
    // Identify entities with GET endpoints for view generation
    const getResponseSchemas = this.identifyGetResponseSchemas();

    // Process all schemas as entities
    Object.entries(this.spec.components.schemas).forEach(([name, schema]) => {
      const hasGetEndpoint = getResponseSchemas.has(name);
      
      this._entityData.set(name, {
        name,
        schema: schema as SchemaDefinition,
        hasGetEndpoint
      });
      
      // For the base generator, we just store the entity name as content
      this._generatedEntities.set(name, `Entity: ${name}`);
    });

    this.notifyObservers('generation_completed', { 
      generator: 'entities', 
      count: this._generatedEntities.size 
    });
    
    return this._generatedEntities;
  }
  protected generateFiles(fs: FileSystemAPI): void {
    const entitiesDir = this.getOutputDirectory('entities');
    fs.ensureDirectoryExists(entitiesDir);

    this._entityData.forEach((entityData, name) => {
      this.generateEntityFiles(entityData, entitiesDir, fs);
    });

    // Generate main index file
    this.generateMainIndex(entitiesDir, fs);
  }
  private generateEntityFiles(entityData: EntityGenerationData, entitiesDir: string, fs: FileSystemAPI): void {
    const entityName = this.toPascalCase(entityData.name);
    const entityDir = fs.joinPath(entitiesDir, entityName);
    fs.ensureDirectoryExists(entityDir);

    // Generate schema file (contains both schema and inferred type)
    this.generateSchemaFile(entityData, entityDir, fs);

    // Generate view file (only for entities with GET endpoints)
    if (entityData.hasGetEndpoint) {
      this.generateViewFile(entityData, entityDir, fs);
    }

    // Generate entity index file
    this.generateEntityIndex(entityData, entityDir, fs);  }

  private generateSchemaFile(entityData: EntityGenerationData, entityDir: string, fs: FileSystemAPI): void {
    const entityName = this.toPascalCase(entityData.name);
    
    const schemaDefinition = this.generateZodSchemaDefinition(entityData.schema);
    const imports = entitySchemaImports.dependencies.join('\n');
    
    const content = ENTITY_SCHEMA_TEMPLATE
      .replace(/\{\{description\}\}/g, `// Auto-generated schema definition for ${entityName}`)
      .replace(/\{\{imports\}\}/g, imports)
      .replace(/\{\{schemaName\}\}/g, `${entityName}Schema`)
      .replace(/\{\{typeName\}\}/g, entityName)
      .replace(/\{\{schemaDefinition\}\}/g, schemaDefinition);

    const filePath = fs.joinPath(entityDir, 'schema.ts');
    fs.writeFile(filePath, content);  }  private generateViewFile(entityData: EntityGenerationData, entityDir: string, fs: FileSystemAPI): void {
    const entityName = this.toPascalCase(entityData.name);
    
    const getterMethods = this.generateGetterMethods(entityData.schema, entityName);
    const imports = VIEW_IMPORTS_TEMPLATE
      .replace(/\{\{entityName\}\}/g, entityName);
    
    const content = ENTITY_VIEW_TEMPLATE
      .replace(/\{\{imports\}\}/g, imports)
      .replace(/\{\{entityName\}\}/g, entityName)
      .replace(/\{\{getterMethods\}\}/g, getterMethods);

    const filePath = fs.joinPath(entityDir, 'view.ts');
    fs.writeFile(filePath, content);
  }
  private generateEntityIndex(entityData: EntityGenerationData, entityDir: string, fs: FileSystemAPI): void {
    const entityName = this.toPascalCase(entityData.name);
    let indexContent = `// Auto-generated exports for ${entityName} entity\n\n`;

    // Export schema (contains both schema and inferred type)
    indexContent += `export * from './schema';\n`;

    // Export view (only if generated)
    if (entityData.hasGetEndpoint) {
      indexContent += `export * from './view';\n`;
    }

    const filePath = fs.joinPath(entityDir, 'index.ts');
    fs.writeFile(filePath, indexContent);
  }

  private generateMainIndex(entitiesDir: string, fs: FileSystemAPI): void {
    let indexContent = '// Auto-generated entity exports\n\n';
    
    this._generatedEntities.forEach((_, name) => {
      const entityName = this.toPascalCase(name);
      indexContent += `export * from './${entityName}';\n`;
    });

    const filePath = fs.joinPath(entitiesDir, 'index.ts');    fs.writeFile(filePath, indexContent);  }

  private generateGetterMethods(schema: SchemaDefinition, entityName: string): string {
    const properties = schema.properties || {};
    
    return Object.entries(properties).map(([propName, propSchema]) => {
      const capitalizedPropName = this.toPascalCase(propName);
      const propType = this.getTypeScriptTypeFromSchema(propSchema);
      const defaultValue = this.getDefaultValueForType(propType);
      
      return VIEW_GETTER_METHOD_TEMPLATE
        .replace(/\{\{capitalizedPropName\}\}/g, capitalizedPropName)
        .replace(/\{\{propType\}\}/g, propType)
        .replace(/\{\{propName\}\}/g, propName)
        .replace(/\{\{defaultValue\}\}/g, defaultValue);
    }).join('');
  }

  private getTypeScriptTypeFromSchema(schema: SchemaDefinition | SchemaReference): string {
    if ('$ref' in schema) {
      const refName = this.extractNameFromRef(schema.$ref);
      return this.toPascalCase(refName);
    }

    switch (schema.type) {
      case 'string':
        if (schema.enum) {
          return schema.enum.map(v => `'${v}'`).join(' | ');
        }
        return 'string';
      case 'number':
      case 'integer':
        return 'number';
      case 'boolean':
        return 'boolean';
      case 'array':
        const itemType = schema.items ? this.getTypeScriptTypeFromSchema(schema.items) : 'any';
        return `${itemType}[]`;
      case 'object':
        return 'object';
      default:
        return 'any';
    }
  }

  private getDefaultValueForType(type: string): string {
    if (type === 'string') return "''";
    if (type === 'number') return '0';
    if (type === 'boolean') return 'false';
    if (type.endsWith('[]')) return '[]';
    if (type === 'object') return '{}';
    return 'undefined';
  }

  private identifyGetResponseSchemas(): Set<string> {
    const getResponseSchemas = new Set<string>();

    Object.entries(this.spec.paths || {}).forEach(([path, methods]) => {
      if (methods?.get?.responses) {
        Object.entries(methods.get.responses).forEach(([statusCode, response]) => {
          if (statusCode.startsWith('2') && response.content?.['application/json']?.schema) {
            const schema = response.content['application/json'].schema;
            if ('$ref' in schema) {
              const schemaName = this.extractNameFromRef(schema.$ref);
              getResponseSchemas.add(schemaName);
            }
          }
        });
      }
    });

    return getResponseSchemas;
  }

  private generateZodSchemaDefinition(schema: SchemaDefinition): string {
    if (schema.type === 'object') {
      const properties = schema.properties || {};
      const required = schema.required || [];
      
      const propertySchemas = Object.entries(properties).map(([propName, propSchema]) => {
        const isRequired = required.includes(propName);
        const zodType = this.getZodTypeFromSchema(propSchema);
        return `  ${propName}: ${zodType}${isRequired ? '' : '.optional()'}`;
      }).join(',\n');
      
      return `z.object({\n${propertySchemas}\n})`;
    } else if (schema.type === 'array') {
      const itemSchema = schema.items ? this.getZodTypeFromSchema(schema.items) : 'z.any()';
      return `z.array(${itemSchema})`;
    } else {
      return this.getZodTypeFromSchema(schema);
    }
  }

  private getZodTypeFromSchema(schema: SchemaDefinition | SchemaReference): string {
    if ('$ref' in schema) {
      const refName = this.extractNameFromRef(schema.$ref);
      return `${this.toPascalCase(refName)}Schema`;
    }

    switch (schema.type) {
      case 'string':
        if (schema.enum) {
          return `z.enum([${schema.enum.map(v => `'${v}'`).join(', ')}])`;
        }
        return 'z.string()';
      case 'number':
      case 'integer':
        return 'z.number()';
      case 'boolean':
        return 'z.boolean()';
      case 'array':
        const itemType = schema.items ? this.getZodTypeFromSchema(schema.items) : 'z.any()';
        return `z.array(${itemType})`;
      case 'object':
        return 'z.object({})'; // Simplified for now
      default:
        return 'z.any()';
    }
  }

  // Keep the old public methods for backward compatibility
  generate(): Map<string, string> {
    return super.generate();  }
  
  saveFiles(fs: FileSystemAPI): void {
    super.saveFiles(fs);
  }
}

