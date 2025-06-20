import { BaseGenerator } from "../BaseGenerator.js"
import { FileSystemAPI } from "../FileSystem.js"
import { SchemaDefinition, SchemaReference } from "../types.js"
import { TemplateEngine, TemplateVariables } from "../core/TemplateEngine.js"
import { CARD_COMPONENT_TEMPLATE, CARD_FIELD_TEMPLATE, CARD_INDEX_TEMPLATE, CARD_TEMPLATE_METADATA } from "../templates/card.template.js"
import { LIST_COMPONENT_TEMPLATE, LIST_INDEX_TEMPLATE, LIST_TEMPLATE_METADATA } from "../templates/list.template.js"
import { CREATE_FORM_TEMPLATE, EDIT_FORM_TEMPLATE, FORM_FIELD_TEMPLATE, SELECT_FIELD_TEMPLATE, FORM_TEMPLATE_METADATA } from "../templates/form.template.js"
import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"
import { dirname } from "path"

// Get the equivalent of __dirname in ESM
const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// Config interface
interface GeneratorConfig {
  paths: {
    types: string
    schemas: string
    services: string
    hooks: string
    components: string
    views: string
    mocks: string
    fakesData: string
  }
  components: {
    forms: string
    lists: string
  }
}

export class ComponentsGenerator extends BaseGenerator {
  private _generatedComponents: Map<string, string> = new Map()
  private _generateForms: boolean
  private _generateLists: boolean
  private _generateCards: boolean
  private _config: GeneratorConfig | null = null

  constructor(spec: any, outputPath: string, options: { generateForms?: boolean; generateLists?: boolean; generateCards?: boolean } = {}) {
    super(spec, outputPath)
    this._generateForms = options.generateForms !== false // Default to true if not specified
    this._generateLists = options.generateLists !== false // Default to true if not specified
    this._generateCards = options.generateCards !== false // Default to true if not specified
    this._config = this.loadConfig()
  }
  protected loadConfig(): GeneratorConfig | null {
    try {
      const configPath = path.join(__dirname, "../../../config.json")
      const configContent = fs.readFileSync(configPath, "utf-8")
      const config = JSON.parse(configContent)
      console.log("Loaded config successfully:", config.paths)
      return config as GeneratorConfig
    } catch (error) {
      console.warn("Could not load config file, using defaults. Error:", error instanceof Error ? error.message : String(error))
      return null
    }
  }

  private processMetadataWithConfig(metadata: any, variables?: Record<string, string>): string {
    if (!this._config) {
      return this.generateImportsFromMetadata(metadata, variables)
    }

    // Create config-aware variables
    const configVariables = {
      ...variables,
      typesPath: this._config.paths.types,
      schemasPath: this._config.paths.schemas,
      servicesPath: this._config.paths.services,
      hooksPath: this._config.paths.hooks,
      componentsPath: this._config.paths.components,
      viewsPath: this._config.paths.views,
      mocksPath: this._config.paths.mocks,
      fakesDataPath: this._config.paths.fakesData,
      cardsPath: "cards", // Relative path within components
    }

    return this.generateImportsFromMetadata(metadata, configVariables)
  }

  protected getGeneratorKey(): string {
    return "components"
  }

  protected performGeneration(): Map<string, string> {
    return this.generate()
  }

  protected async generateFiles(fs: FileSystemAPI): Promise<void> {
    this.saveFiles(fs)
  }
  generate(): Map<string, string> {
    console.log("Scanning OpenAPI paths for components generation...")

    // Collect all GET method responses for list generation
    const getAllGetResponseSchemas = (): Set<string> => {
      const schemas = new Set<string>()
      Object.entries(this.spec.paths || {}).forEach(([path, methods]) => {
        Object.entries(methods || {}).forEach(([method, endpoint]) => {
          if (method.toUpperCase() === "GET") {
            const successResponse = endpoint.responses?.["200"] || endpoint.responses?.["201"]
            if (successResponse?.content?.["application/json"]?.schema) {
              const schema = successResponse.content["application/json"].schema

              // Handle direct schema references
              if ("$ref" in schema) {
                const schemaName = this.extractNameFromRef(schema.$ref)
                schemas.add(schemaName)
                console.log(`Found GET response schema: ${schemaName} for path ${path}`)
              } // Handle arrays of items (e.g., array responses)
              else if (schema.type === "array" && schema.items && "$ref" in schema.items) {
                const schemaName = this.extractNameFromRef((schema.items as SchemaReference).$ref)
                schemas.add(schemaName)
                console.log(`Found GET array response schema: ${schemaName} for path ${path}`)
              }
              // Handle inline schemas with properties
              else if (schema.properties && schema.properties.items && "$ref" in schema.properties.items) {
                const schemaName = this.extractNameFromRef((schema.properties.items as SchemaReference).$ref)
                schemas.add(schemaName)
                console.log(`Found GET nested response schema: ${schemaName} for path ${path}`)
              }
            }
          }
        })
      })
      return schemas
    }

    // Get all relevant schemas for generation
    const getResponseSchemas = getAllGetResponseSchemas()
    const postRequestSchemas = new Set<string>()
    const putPatchRequestSchemas = new Set<string>()
    const entitySchemas = new Set<string>() // Collect POST and PUT/PATCH schemas for forms
    Object.entries(this.spec.paths || {}).forEach(([path, methods]) => {
      Object.entries(methods || {}).forEach(([method, endpoint]) => {
        if (method.toUpperCase() === "POST" && endpoint.requestBody?.content?.["application/json"]?.schema) {
          const schema = endpoint.requestBody.content["application/json"].schema
          if ("$ref" in schema) {
            const schemaName = this.extractNameFromRef(schema.$ref)
            postRequestSchemas.add(schemaName)
          }
        } else if (["PUT", "PATCH"].includes(method.toUpperCase()) && endpoint.requestBody?.content?.["application/json"]?.schema) {
          const schema = endpoint.requestBody.content["application/json"].schema
          if ("$ref" in schema) {
            const schemaName = this.extractNameFromRef(schema.$ref)
            putPatchRequestSchemas.add(schemaName)
          }
        }
      })
    })

    // Collect entity schemas for card generation
    Object.entries(this.spec.components.schemas || {}).forEach(([name, schema]) => {
      if (
        this.isObjectSchema(schema) &&
        !name.endsWith("View") &&
        !name.endsWith("Error") &&
        !name.endsWith("Input") &&
        !name.endsWith("Response") &&
        !name.includes("Paginated")
      ) {
        entitySchemas.add(name)
      }
    })

    console.log(`Found ${getResponseSchemas.size} GET response schemas for lists`)
    console.log(`Found ${postRequestSchemas.size} POST request schemas for create forms`)
    console.log(`Found ${putPatchRequestSchemas.size} PUT/PATCH request schemas for edit forms`)
    console.log(`Found ${entitySchemas.size} entity schemas for cards`)

    // Generate components
    Object.entries(this.spec.components.schemas || {}).forEach(([name, schema]) => {
      if (this.isObjectSchema(schema)) {
        // Generate card components for all entity schemas
        if (this._generateCards && entitySchemas.has(name)) {
          console.log(`Generating card component for ${name}`)
          const cardCode = this.generateCardComponent(name, schema as SchemaDefinition)
          this._generatedComponents.set(`${name}Card`, cardCode)
        }

        // Generate list components for ALL GET response schemas
        if (this._generateLists && getResponseSchemas.has(name)) {
          console.log(`Generating list component for ${name}`)
          const listCode = this.generateListComponent(name, schema as SchemaDefinition)
          this._generatedComponents.set(`${name}List`, listCode)
        }
        // Generate form components if enabled
        if (this._generateForms) {
          // Forms will be generated separately for POST/PUT schemas
        }
      }
    })

    // Generate form components separately for POST/PUT schemas
    if (this._generateForms) {
      postRequestSchemas.forEach((schemaName) => {
        const schema = this.spec.components.schemas?.[schemaName]
        if (schema && this.isObjectSchema(schema)) {
          console.log(`Generating create form for ${schemaName}`)
          const createFormCode = this.generateCreateFormComponent(schemaName, schema as SchemaDefinition)
          this._generatedComponents.set(`${schemaName}CreateForm`, createFormCode)
        }
      })

      putPatchRequestSchemas.forEach((schemaName) => {
        const schema = this.spec.components.schemas?.[schemaName]
        if (schema && this.isObjectSchema(schema)) {
          console.log(`Generating edit form for ${schemaName}`)
          const editFormCode = this.generateEditFormComponent(schemaName, schema as SchemaDefinition)
          this._generatedComponents.set(`${schemaName}EditForm`, editFormCode)
        }
      })
    }

    return this._generatedComponents
  }

  saveFiles(fs: FileSystemAPI): void {
    const componentsBasePath = this.getOutputDirectory("components")
    // Create directories for different types of components
    const formsDir = fs.joinPath(componentsBasePath, "forms")
    const createFormsDir = fs.joinPath(formsDir, "create")
    const editFormsDir = fs.joinPath(formsDir, "edit")
    const listsDir = fs.joinPath(componentsBasePath, "lists")
    const cardsDir = fs.joinPath(componentsBasePath, "cards")

    fs.ensureDirectoryExists(createFormsDir)
    fs.ensureDirectoryExists(editFormsDir)
    fs.ensureDirectoryExists(listsDir)
    fs.ensureDirectoryExists(cardsDir)

    let createFormsIndexContent = "// Auto-generated create form components from API spec\n\n"
    let editFormsIndexContent = "// Auto-generated edit form components from API spec\n\n"
    let listsIndexContent = "// Auto-generated list components from API spec\n\n"
    let cardsIndexContent = "// Auto-generated card components from API spec\n\n"

    const generatedFiles = {
      lists: [] as string[],
      createForms: [] as string[],
      editForms: [] as string[],
      cards: [] as string[],
    }
    // Save each component to the appropriate directory
    console.log(`Components in map: ${Array.from(this._generatedComponents.keys()).join(", ")}`)
    this._generatedComponents.forEach((content, name) => {
      if (name.endsWith("List")) {
        // Save list component (for GET responses)
        const fileName = `${this.toPascalCase(name)}.tsx`
        const filePath = fs.joinPath(listsDir, fileName)
        fs.writeFile(filePath, content)

        listsIndexContent += `export * from './${this.toPascalCase(name)}';\n`
        generatedFiles.lists.push(filePath)
      } else if (name.endsWith("Card")) {
        // Save card component (for entities)
        const fileName = `${this.toPascalCase(name)}.tsx`
        const filePath = fs.joinPath(cardsDir, fileName)
        fs.writeFile(filePath, content)

        cardsIndexContent += `export * from './${this.toPascalCase(name)}';\n`
        generatedFiles.cards.push(filePath)
      } else if (name.endsWith("CreateForm")) {
        // Save create form component (for POST request bodies)
        const fileName = `${this.toPascalCase(name)}.tsx`
        const filePath = fs.joinPath(createFormsDir, fileName)
        fs.writeFile(filePath, content)

        createFormsIndexContent += `export * from './${this.toPascalCase(name)}';\n`
        generatedFiles.createForms.push(filePath)
      } else if (name.endsWith("EditForm")) {
        // Save edit form component (for PUT/PATCH request bodies)
        const fileName = `${this.toPascalCase(name)}.tsx`
        const filePath = fs.joinPath(editFormsDir, fileName)
        fs.writeFile(filePath, content)

        editFormsIndexContent += `export * from './${this.toPascalCase(name)}';\n`
        generatedFiles.editForms.push(filePath)
      }
    })

    // Write index files
    fs.writeFile(fs.joinPath(createFormsDir, "index.ts"), createFormsIndexContent)
    fs.writeFile(fs.joinPath(editFormsDir, "index.ts"), editFormsIndexContent)
    fs.writeFile(fs.joinPath(listsDir, "index.ts"), listsIndexContent)
    fs.writeFile(fs.joinPath(cardsDir, "index.ts"), cardsIndexContent)

    // Create a main forms index
    const formsIndexContent = `// Auto-generated form components from API spec\n\nexport * from './create';\nexport * from './edit';\n`
    fs.writeFile(fs.joinPath(formsDir, "index.ts"), formsIndexContent)

    // Create a main components index
    const mainIndexContent = `// Auto-generated components from API spec\n\nexport * from './forms';\nexport * from './lists';\nexport * from './cards';\n`
    fs.writeFile(fs.joinPath(componentsBasePath, "index.ts"), mainIndexContent)

    // Log summary of generated files
    console.log(`Generated Components:
- ${generatedFiles.cards.length} Card Components (for entities)
- ${generatedFiles.lists.length} List Components (for GET responses)
- ${generatedFiles.createForms.length} Create Forms (for POST request bodies)
- ${generatedFiles.editForms.length} Edit Forms (for PUT/PATCH request bodies)`)
  }
  private generateImportsFromMetadata(metadata: any, variables?: Record<string, string>): string {
    return metadata.importStatements
      .map((importStatement: string) => {
        let processedImport = importStatement
        if (variables) {
          Object.entries(variables).forEach(([key, value]) => {
            const pattern = new RegExp(`\\{\\{${key}\\}\\}`, "g")
            processedImport = processedImport.replace(pattern, value)
          })
        }
        return processedImport
      })
      .join("\n")
  }
  private generateFormImports(typeName: string, schemaName: string, schemaFile: string): string {
    return this.processMetadataWithConfig(FORM_TEMPLATE_METADATA, {
      typeName,
      schemaName,
      schemaFile,
    })
  }

  private generateCreateFormComponent(name: string, schema: SchemaDefinition): string {
    const properties = schema.properties || {}
    const required = schema.required || []

    // Generate form fields
    const formFields = Object.entries(properties)
      .map(([propName, propSchema]) => {
        const isRequired = required.includes(propName)
        return this.generateFormField(propName, propSchema, isRequired)
      })
      .join("\n        ")

    // Generate default values
    const defaultValues = Object.keys(properties)
      .map((propName) => {
        return `${propName}: ''`
      })
      .join(",\n      ")

    // Generate imports from metadata
    const imports = this.generateFormImports(name, `${name}Schema`, `${this.toPascalCase(name)}.schema`)

    // Apply template using TemplateEngine
    return TemplateEngine.process(CREATE_FORM_TEMPLATE, {
      imports,
      typeName: name,
      schemaName: `${name}Schema`,
      schemaFile: `${this.toPascalCase(name)}.schema`,
      humanizedName: this.formatPropertyName(name),
      formFields,
      defaultValues,
    })
  }
  private generateEditFormComponent(name: string, schema: SchemaDefinition): string {
    const properties = schema.properties || {}
    const required = schema.required || []

    // Generate form fields
    const formFields = Object.entries(properties)
      .map(([propName, propSchema]) => {
        const isRequired = required.includes(propName)
        return this.generateFormField(propName, propSchema, isRequired)
      })
      .join("\n        ") // Generate imports from metadata
    const imports = this.generateFormImports(name, `${name}Schema`, `${this.toPascalCase(name)}.schema`)

    // Apply template using TemplateEngine
    return TemplateEngine.process(EDIT_FORM_TEMPLATE, {
      imports,
      typeName: name,
      schemaName: `${name}Schema`,
      schemaFile: `${this.toPascalCase(name)}.schema`,
      humanizedName: this.formatPropertyName(name),
      formFields,
    })
  }
  private generateCardComponent(name: string, schema: SchemaDefinition): string {
    const properties = schema.properties || {}

    // Generate display fields for the card
    const cardFields = Object.entries(properties)
      .slice(0, 6)
      .map(([propName, propSchema]) => {
        const fieldType = this.getPropertyType(propSchema)
        return TemplateEngine.process(CARD_FIELD_TEMPLATE, {
          fieldLabel: this.formatPropertyName(propName),
          propName,
          capitalizedPropName: this.formatPropertyName(propName).replace(/\s/g, ""),
          propType: fieldType,
        })
      })
      .join("\n") // Apply template replacements using TemplateEngine
    return TemplateEngine.process(CARD_COMPONENT_TEMPLATE, {
      imports: this.processMetadataWithConfig(CARD_TEMPLATE_METADATA, {
        typeName: name,
        entityName: name,
      }),
      entityName: name,
      entityNameLower: name.toLowerCase(),
      cardTitle: this.formatPropertyName(name),
      cardFields,
      humanizedName: this.formatPropertyName(name),
    })
  }
  private generateListComponent(name: string, schema: SchemaDefinition): string {
    const properties = schema.properties || {}

    // Pick properties to display in the list (first 5 properties)
    const displayProps = Object.keys(properties).slice(0, 5)
    const keyField = Object.keys(properties).find((key) => key.toLowerCase().includes("id")) || "id"
    // Create variables for the template
    const variables: TemplateVariables = {
      imports: this.processMetadataWithConfig(LIST_TEMPLATE_METADATA, {
        itemType: name,
        cardComponentName: `${name}Card`,
        cardComponentFile: `../cards/${this.toPascalCase(name)}-card`,
      }),
      entityName: name,
      entityNameLower: name.toLowerCase(),
      itemType: name,
      cardComponentName: `${name}Card`,
      cardComponentFile: `../cards/${this.toPascalCase(name)}-card`,
      keyField: `item.${keyField}`,
      listTitle: `${this.formatPropertyName(name)} List`,
      displayProperties: displayProps,
      humanizedName: this.formatPropertyName(name),
    }

    // Apply template replacements using TemplateEngine
    return TemplateEngine.process(LIST_COMPONENT_TEMPLATE, variables)
  }
  private generateFormField(propName: string, propSchema: any, isRequired: boolean): string {
    const fieldLabel = this.formatPropertyName(propName)
    const fieldPlaceholder = `Enter ${fieldLabel.toLowerCase()}`
    let fieldType = "text"

    // Determine field type based on schema
    if (propSchema.$ref) {
      // It's a reference to another schema - would need a select field
      return this.generateSelectField(propName, fieldLabel, isRequired, `Referenced type: ${this.extractNameFromRef(propSchema.$ref)}`)
    }

    switch (propSchema.type || "string") {
      case "string":
        if (propSchema.enum) {
          // Enum type field - use select
          const options = propSchema.enum.map((value: string) => `<option value="${value}">${value}</option>`).join("\n          ")
          return this.generateSelectField(propName, fieldLabel, isRequired, options)
        } else if (propSchema.format === "date-time" || propSchema.format === "date") {
          fieldType = "date"
        } else if (propSchema.format === "email") {
          fieldType = "email"
        } else {
          fieldType = "text"
        }
        break

      case "integer":
      case "number":
        fieldType = "number"
        break

      case "boolean":
        fieldType = "checkbox"
        break

      default:
        fieldType = "text"
    }

    // Use TemplateEngine to process the template
    return TemplateEngine.process(FORM_FIELD_TEMPLATE, {
      fieldName: propName,
      fieldLabel: fieldLabel,
      fieldPlaceholder: fieldPlaceholder,
      fieldType: fieldType,
      fieldRequired: isRequired.toString(),
    })
  }

  private generateSelectField(propName: string, label: string, isRequired: boolean, options: string): string {
    // Simplified template for select fields
    return `<FormField
      control={form.control}
      name="${propName}"
      render={({ field }) => (
        <FormItem>
          <FormLabel>${label}${isRequired ? " *" : ""}</FormLabel>
          <select 
            {...field}
            className="w-full p-2 border rounded"
          >
            <option value="">Select ${label}</option>
            ${options}
          </select>
          <FormMessage />
        </FormItem>
      )}
    />`
  }
  private getPropertyType(propSchema: any): string {
    if (propSchema.$ref) {
      return this.extractNameFromRef(propSchema.$ref)
    }

    switch (propSchema.type) {
      case "string":
        return "string"
      case "number":
      case "integer":
        return "number"
      case "boolean":
        return "boolean"
      case "array":
        return "any[]"
      case "object":
        return "object"
      default:
        return "any"
    }
  }

  private formatPropertyName(name: string): string {
    return (
      name
        // Insert a space before all capital letters
        .replace(/([A-Z])/g, " $1")
        // Capitalize the first letter
        .replace(/^./, (s) => s.toUpperCase())
        .trim()
    )
  }

  private isObjectSchema(schema: SchemaDefinition): boolean {
    // A schema is considered an object if:
    // 1. It explicitly has type: 'object', OR
    // 2. It has properties (implied object type), OR
    // 3. It uses allOf composition pattern, OR
    // 4. It has no type specified but has properties (common in OpenAPI)
    return schema.type === "object" || !!schema.properties || !!schema.allOf || (!schema.type && !!schema.properties)
  }
}
