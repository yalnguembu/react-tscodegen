import { BaseGenerator } from "./BaseGenerator.js"
import { FileSystemAPI } from "./FileSystem.js"
import { OpenApiSpec, SchemaDefinition } from "./types.js"
import { TemplateEngine } from "./TemplateEngine.js"
import path from "path"
import { CREATE_FORM_GEN_TEMPLATE } from "./templates/CreateForm.template.js"
import { EDIT_FORM_GEN_TEMPLATE } from "./templates/EditForm.template.js"
import { CREATE_PAGE_GEN_TEMPLATE } from "./templates/CreatePage.template.js"
import { EDIT_PAGE_GEN_TEMPLATE } from "./templates/EditPage.template.js"
import { LIST_PAGE_GEN_TEMPLATE } from "./templates/ListPage.template.js"
import { DATAGRID_ELEMENT_GEN_TEMPLATE } from "./templates/DataGrid.template.js"
import { ELEMENT_FILTER_GEN_TEMPLATE } from "./templates/Filter.template.js"
import { DETAILS_PAGE_GEN_TEMPLATE } from "./templates/DetailsPage.template.js"
import { USE_HOOK_GEN_TEMPLATE } from "./templates/Hook.template.js"

interface TaggedEndpoint {
  tag: string
  method: string
  path: string
  operationId?: string
  requestBodySchema?: string
  responseSchema?: string
  parameters?: any[]
}

export class AutoComponentsGenerator extends BaseGenerator {
  private _generatedComponents: Map<string, string> = new Map()

  constructor(spec: OpenApiSpec, outputPath: string) {
    super(spec, outputPath)
  }

  protected getGeneratorKey(): string {
    return "auto-components"
  }

  protected performGeneration(): Map<string, string> {
    return this.generate()
  }

  protected async generateFiles(fs: FileSystemAPI): Promise<void> {
    this.saveGeneratedFiles(fs)
  }

  generate(): Map<string, string> {
    console.log("Generating auto components from OpenAPI tags...")

    // Extract tags and their endpoints
    const taggedEndpoints = this.extractTaggedEndpoints()
    const tags = [...new Set(taggedEndpoints.map((e) => e.tag))]

    tags.forEach((tag) => {
      console.log(`Generating components for tag: ${tag}`)

      const endpoints = taggedEndpoints.filter((e) => e.tag === tag)
      const schemas = this.extractSchemasForTag(tag, endpoints)

      // Generate all components for this tag
      this.generateCreateForm(
        tag,
        endpoints.find((e) => e.method === "POST" && !e.path.includes("search")),
        schemas,
      )
      this.generateEditForm(
        tag,
        endpoints.find((e) => e.method === "PUT"),
        schemas,
      )
      this.generateCreatePage(tag, schemas)
      this.generateEditPage(tag, schemas)
      this.generateListPage(tag, schemas)
      this.generateDatagrid(tag, schemas)
      this.generateFilter(tag, schemas)
      this.generateDetailsPage(tag, schemas)
      this.generateHook(tag, endpoints)
    })

    return this._generatedComponents
  }

  private extractTaggedEndpoints(): TaggedEndpoint[] {
    const endpoints: TaggedEndpoint[] = []

    if (!this.spec.paths) return endpoints

    Object.entries(this.spec.paths).forEach(([path, pathItem]) => {
      if (!pathItem) return

      Object.entries(pathItem).forEach(([method, operation]) => {
        if (!operation || !operation.tags || operation.tags.length === 0) return

        const tag = operation.tags[0] // Use first tag

        const endpoint: TaggedEndpoint = {
          tag,
          method: method.toUpperCase(),
          path,
        }

        // Extract request body schema
        if (operation.requestBody?.content?.["application/json"]?.schema) {
          const schema = operation.requestBody.content["application/json"].schema
          if ("$ref" in schema) {
            endpoint.requestBodySchema = schema.$ref.split("/").pop()
          }
        }

        // Extract response schema
        if (operation.responses?.["200"]?.content?.["application/json"]?.schema) {
          const schema = operation.responses["200"].content["application/json"].schema
          if ("$ref" in schema) {
            endpoint.responseSchema = schema.$ref.split("/").pop()
          }
        }

        endpoints.push(endpoint)
      })
    })

    return endpoints
  }

  private extractSchemasForTag(tag: string, endpoints: TaggedEndpoint[]): any {
    const schemas: any = {}

    endpoints.forEach((endpoint) => {
      if (endpoint.requestBodySchema) {
        const schemaName = endpoint.requestBodySchema
        const schema = this.spec.components?.schemas?.[schemaName]
        if (schema) {
          if (endpoint.method === "POST") {
            schemas.createRequest = { name: schemaName, definition: schema }
          } else if (endpoint.method === "PUT") {
            schemas.updateRequest = { name: schemaName, definition: schema }
          }
        }
      }

      if (endpoint.responseSchema) {
        const schemaName = endpoint.responseSchema
        const schema = this.spec.components?.schemas?.[schemaName]
        if (schema) {
          if (endpoint.method === "GET") {
            schemas.entity = { name: schemaName, definition: schema }
          } else if (endpoint.method === "POST" && endpoint.path.includes("search")) {
            schemas.searchResponse = { name: schemaName, definition: schema }
          }
        }
      }
    })

    return schemas
  }

  private generateCreateForm(tag: string, endpoint: TaggedEndpoint | undefined, schemas: any): void {
    if (!endpoint || !schemas.createRequest) return
    const variables = {
      tagName: tag,
      entityName: this.toPascalCase(tag),
      camelCaseTag: this.toCamelCase(tag),
      createRequestSchema: schemas.createRequest.name,
      formFields: this.generateFormFields(schemas.createRequest.definition),
      zodSchema: this.generateZodSchema(schemas.createRequest.definition),
    }

    console.log("CREATE FORM Variables:", variables)
    const content = TemplateEngine.process(CREATE_FORM_GEN_TEMPLATE, variables)
    const fileName = `${this.toCamelCase(tag)}-create-form`
    this._generatedComponents.set(`features/${this.toCamelCase(tag)}/components/${fileName}.tsx`, content)
  }

  private generateEditForm(tag: string, endpoint: TaggedEndpoint | undefined, schemas: any): void {
    if (!endpoint || !schemas.updateRequest) return

    const variables = {
      tagName: tag,
      entityName: this.toPascalCase(tag),
      camelCaseTag: this.toCamelCase(tag),
      updateRequestSchema: schemas.updateRequest.name,
      formFields: this.generateFormFields(schemas.updateRequest.definition),
      zodSchema: this.generateZodSchema(schemas.updateRequest.definition),
    }

    const content = TemplateEngine.process(EDIT_FORM_GEN_TEMPLATE, variables)
    const fileName = `${this.toCamelCase(tag)}-edit-form`
    this._generatedComponents.set(`features/${this.toCamelCase(tag)}/components/${fileName}.tsx`, content)
  }

  private generateCreatePage(tag: string, schemas: any): void {
    const variables = {
      tagName: tag,
      entityName: this.toPascalCase(tag),
      camelCaseTag: this.toCamelCase(tag),
    }

    const content = TemplateEngine.process(CREATE_PAGE_GEN_TEMPLATE, variables)
    const fileName = `create-${this.toCamelCase(tag)}`
    this._generatedComponents.set(`features/${this.toCamelCase(tag)}/pages/${fileName}.tsx`, content)
  }

  private generateEditPage(tag: string, schemas: any): void {
    const variables = {
      tagName: tag,
      entityName: this.toPascalCase(tag),
      camelCaseTag: this.toCamelCase(tag),
    }

    const content = TemplateEngine.process(EDIT_PAGE_GEN_TEMPLATE, variables)
    const fileName = `edit-${this.toCamelCase(tag)}`
    this._generatedComponents.set(`features/${this.toCamelCase(tag)}/pages/${fileName}.tsx`, content)
  }

  private generateListPage(tag: string, schemas: any): void {
    const variables = {
      tagName: tag,
      entityName: this.toPascalCase(tag),
      camelCaseTag: this.toCamelCase(tag),
    }

    const content = TemplateEngine.process(LIST_PAGE_GEN_TEMPLATE, variables)
    const fileName = `${this.toCamelCase(tag)}-list`
    this._generatedComponents.set(`features/${this.toCamelCase(tag)}/pages/${fileName}.tsx`, content)
  }

  private generateDatagrid(tag: string, schemas: any): void {
    if (!schemas.entity && !schemas.createRequest) return

    const schema = schemas.entity || schemas.createRequest
    const variables = {
      tagName: tag,
      entityName: this.toPascalCase(tag),
      camelCaseTag: this.toCamelCase(tag),
      columns: this.generateDatagridColumns(schema.definition),
    }

    const content = TemplateEngine.process(DATAGRID_ELEMENT_GEN_TEMPLATE, variables)
    const fileName = `${this.toCamelCase(tag)}-datagrid`
    this._generatedComponents.set(`features/${this.toCamelCase(tag)}/components/${fileName}.tsx`, content)
  }

  private generateFilter(tag: string, schemas: any): void {
    if (!schemas.entity && !schemas.createRequest) return

    const schema = schemas.entity || schemas.createRequest
    const variables = {
      tagName: tag,
      entityName: this.toPascalCase(tag),
      camelCaseTag: this.toCamelCase(tag),
      filterFields: this.generateFilterFields(schema.definition),
    }

    const content = TemplateEngine.process(ELEMENT_FILTER_GEN_TEMPLATE, variables)
    const fileName = `${this.toCamelCase(tag)}-filter`
    this._generatedComponents.set(`features/${this.toCamelCase(tag)}/components/${fileName}.tsx`, content)
  }

  private generateDetailsPage(tag: string, schemas: any): void {
    const variables = {
      tagName: tag,
      entityName: this.toPascalCase(tag),
      camelCaseTag: this.toCamelCase(tag),
    }

    const content = TemplateEngine.process(DETAILS_PAGE_GEN_TEMPLATE, variables)
    const fileName = `${this.toCamelCase(tag)}-details`
    this._generatedComponents.set(`features/${this.toCamelCase(tag)}/pages/${fileName}.tsx`, content)
  }

  private generateHook(tag: string, endpoints: TaggedEndpoint[]): void {
    const variables = {
      tagName: tag,
      entityName: this.toPascalCase(tag),
      camelCaseTag: this.toCamelCase(tag),
      hasCreate: endpoints.some((e) => e.method === "POST" && !e.path.includes("search")) ? "true" : "",
      hasUpdate: endpoints.some((e) => e.method === "PUT") ? "true" : "",
      hasDelete: endpoints.some((e) => e.method === "DELETE") ? "true" : "",
      hasGet: endpoints.some((e) => e.method === "GET" && e.path.includes("{id}")) ? "true" : "",
      hasSearch: endpoints.some((e) => e.method === "POST" && e.path.includes("search")) ? "true" : "",
    }

    const content = TemplateEngine.processConditional(USE_HOOK_GEN_TEMPLATE, variables)
    const fileName = `use-${this.toCamelCase(tag)}`
    this._generatedComponents.set(`features/${this.toCamelCase(tag)}/hooks/${fileName}.ts`, content)
  }

  private generateFormFields(schema: SchemaDefinition): string {
    if (!schema.properties) return ""

    return Object.entries(schema.properties)
      .map(([fieldName, fieldSchema]) => {
        const fieldType = this.getFieldType(fieldSchema as any)
        return this.generateFormField(fieldName, fieldType, fieldSchema as any)
      })
      .join("\n\n")
  }

  private generateZodSchema(schema: SchemaDefinition): string {
    if (!schema.properties) return ""

    return Object.entries(schema.properties)
      .map(([fieldName, fieldSchema]) => {
        const zodType = this.getZodType(fieldSchema as any)
        return `  ${fieldName}: ${zodType}`
      })
      .join(",\n")
  }

  private getZodType(fieldSchema: any): string {
    const isNullable = fieldSchema.nullable || false
    let baseType = "z.string()"

    if (fieldSchema.type === "integer" || fieldSchema.type === "number") {
      baseType = "z.number()"
    } else if (fieldSchema.type === "boolean") {
      baseType = "z.boolean()"
    } else if (fieldSchema.format === "email") {
      baseType = "z.string().email()"
    } else if (fieldSchema.format === "uuid") {
      baseType = "z.string().uuid()"
    } else if (fieldSchema.enum) {
      const enumValues = fieldSchema.enum.map((v: string) => `"${v}"`).join(", ")
      baseType = `z.enum([${enumValues}])`
    }

    return isNullable ? `${baseType}.nullable()` : baseType
  }

  private generateDatagridColumns(schema: SchemaDefinition): string {
    if (!schema.properties) return ""

    return Object.entries(schema.properties)
      .map(([fieldName]) => {
        return `{
        key: : '${fieldName}',
        label: '${this.toTitleCase(fieldName)}',
        sortable: true,
        resizable: true
      }`
      })
      .join(",\n    ")
  }

  private generateFilterFields(schema: SchemaDefinition): string {
    if (!schema.properties) return ""

    return Object.entries(schema.properties)
      .map(([fieldName, fieldSchema]) => {
        const fieldType = this.getFieldType(fieldSchema as any)
        return this.generateFilterField(fieldName, fieldType)
      })
      .join("\n\n")
  }

  private generateFormField(fieldName: string, fieldType: string, fieldSchema: any): string {
    const label = this.toTitleCase(fieldName)
    const required = fieldSchema.required || false

    switch (fieldType) {
      case "select":
        return `        <FormField
          control={form.control}
          name="${fieldName}"
          render={({ field }) => (
            <FormItem>
              <FormLabel>${label}</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select ${label.toLowerCase()}" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {/* Add options here */}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />`
      case "textarea":
        return `        <FormField
          control={form.control}
          name="${fieldName}"
          render={({ field }) => (
            <FormItem>
              <FormLabel>${label}</FormLabel>
              <FormControl>
                <Textarea placeholder="${label}" {...field} value={field.value || ""} disabled={isLoading} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />`
      default:
        return `        <FormField
          control={form.control}
          name="${fieldName}"
          render={({ field }) => (
            <FormItem>
              <FormLabel>${label}</FormLabel>
              <FormControl>
                <Input 
                  type="${fieldType === "number" ? "number" : fieldType === "email" ? "email" : "text"}"
                  placeholder="${label}" 
                  {...field} 
                  value={field.value || ""}
                  disabled={isLoading}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />`
    }
  }

  private generateFilterField(fieldName: string, fieldType: string): string {
    const label = this.toTitleCase(fieldName)

    return `<div className="space-y-2">
      <Label htmlFor="${fieldName}">${label}</Label>
      <Input
        id="${fieldName}"
        type="${fieldType === "number" ? "number" : "text"}"
        placeholder="Filter by ${label.toLowerCase()}"
        value={filters.${fieldName} || ''}
        onChange={(e) => setFilters(prev => ({ ...prev, ${fieldName}: e.target.value }))}
      />
    </div>`
  }

  private getFieldType(fieldSchema: any): string {
    if (fieldSchema.enum) return "select"
    if (fieldSchema.format === "email") return "email"
    if (fieldSchema.format === "tel") return "tel"
    if (fieldSchema.type === "integer" || fieldSchema.type === "number") return "number"
    if (fieldSchema.type === "boolean") return "checkbox"
    return "text"
  }

  protected toTitleCase(str: string): string {
    return str
      .replace(/([A-Z])/g, " $1")
      .replace(/^./, (str) => str.toUpperCase())
      .trim()
  }

  protected toCamelCase(str: string): string {
    return (
      str.charAt(0).toLowerCase() +
      str
        .slice(1)
        .replace(/[^a-zA-Z0-9]/g, " ")
        .replace(/\s+/g, " ")
        .split(" ")
        .map((word, index) => (index === 0 ? word.toLowerCase() : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()))
        .join("")
    )
  }

  protected toPascalCase(str: string): string {
    return str.charAt(0).toUpperCase() + this.toCamelCase(str).slice(1)
  }

  private saveGeneratedFiles(fs: FileSystemAPI): void {
    this._generatedComponents.forEach((content, filePath) => {
      const fullPath = fs.joinPath(this.basePath, filePath)
      fs.ensureDirectoryExists(path.dirname(fullPath))
      fs.writeFile(fullPath, content)
      console.log(`Generated: ${filePath}`)
    })
  }
}
