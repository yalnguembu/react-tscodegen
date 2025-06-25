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
import { STORE_GEN_TEMPLATE } from "./templates/Store.template.js"
import { DATA_GRID_ROW_ENTRY_GEN_TEMPLATE } from "./templates/EntityDataGridEntry.template.js"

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

  public async generateFiles(fs: FileSystemAPI): Promise<void> {
    this.saveGeneratedFiles(fs)
  }

  // New method: extractTaggedEndpointsByTag
  private extractTaggedEndpointsByTag(): Record<
    string,
    {
      create?: TaggedEndpoint
      update?: TaggedEndpoint
      search?: TaggedEndpoint
      getById?: TaggedEndpoint
      details?: TaggedEndpoint
      dropdown?: TaggedEndpoint
    }
  > {
    const endpointsByTag: Record<string, any> = {}
    if (!this.spec.paths) return endpointsByTag
    Object.entries(this.spec.paths).forEach(([path, pathItem]) => {
      if (!pathItem) return
      Object.entries(pathItem).forEach(([method, operation]) => {
        if (!operation || !operation.tags || operation.tags.length === 0) return
        const tag = operation.tags[0]
        const upperMethod = method.toUpperCase()
        const endpoint: TaggedEndpoint = {
          tag,
          method: upperMethod,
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

        if (!endpointsByTag[tag]) endpointsByTag[tag] = {}
        // Map endpoints by type
        if (upperMethod === "POST" && /^\/api\/[\w-]+$/.test(path)) {
          endpointsByTag[tag].create = endpoint
        } else if (upperMethod === "PUT" && /^\/api\/[\w-]+$/.test(path)) {
          endpointsByTag[tag].update = endpoint
        } else if (upperMethod === "POST" && /\/search$/.test(path)) {
          endpointsByTag[tag].search = endpoint
        } else if (upperMethod === "GET" && /\/detail\/[{]id[}]$/.test(path)) {
          endpointsByTag[tag].details = endpoint
        } else if (upperMethod === "GET" && /\/[{]id[}]$/.test(path)) {
          endpointsByTag[tag].getById = endpoint
        } else if (upperMethod === "GET" && /\/dropdown$/.test(path)) {
          endpointsByTag[tag].dropdown = endpoint
        }
      })
    })
    return endpointsByTag
  }

  // Refactored extractSchemasForTag to use the new structure
  private extractSchemasForTag(tag: string, endpoints: any): any {
    const schemas: any = {}

    if (endpoints.create && endpoints.create.requestBodySchema) {
      const schemaName = endpoints.create.requestBodySchema
      const schema = this.spec.components?.schemas?.[schemaName]
      if (schema) {
        schemas.createRequest = { name: schemaName, definition: schema }
      }
    }

    if (endpoints.update && endpoints.update.requestBodySchema) {
      const schemaName = endpoints.update.requestBodySchema
      const schema = this.spec.components?.schemas?.[schemaName]
      if (schema) {
        schemas.updateRequest = { name: schemaName, definition: schema }
      }
    }

    if (endpoints.getById && endpoints.getById.responseSchema) {
      const schemaName = endpoints.getById.responseSchema
      const schema = this.spec.components?.schemas?.[schemaName]
      if (schema) {
        schemas.entity = { name: schemaName, definition: schema }
      }
    }

    if (endpoints.search && endpoints.search.requestBodySchema) {
      const schemaName = endpoints.search.requestBodySchema
      const schema = this.spec.components?.schemas?.[schemaName]
      if (schema) {
        schemas.searchRequest = { name: schemaName, definition: schema }
      }
    }

    if (endpoints.search && endpoints.search.responseSchema) {
      const schemaName = endpoints.search.responseSchema
      const schema = this.spec.components?.schemas?.[schemaName]
      if (schema) {
        schemas.searchResponse = { name: schemaName, definition: schema }
      }
    }

    if (endpoints.details && endpoints.details.responseSchema) {
      const schemaName = endpoints.details.responseSchema
      const schema = this.spec.components?.schemas?.[schemaName]
      if (schema) {
        schemas.details = { name: schemaName, definition: schema }
      }
    }

    return schemas
  }

  // Refactored generate to use the new endpoint structure
  generate(): Map<string, string> {
    console.log("Generating auto components from OpenAPI tags...")

    // Extract tags and their endpoints
    const taggedEndpointsByTag = this.extractTaggedEndpointsByTag()
    const tags = Object.keys(taggedEndpointsByTag)

    tags.forEach((tag) => {
      console.log(`Generating components for tag: ${tag}`)

      const endpoints = taggedEndpointsByTag[tag]
      const schemas = this.extractSchemasForTag(tag, endpoints)

      this.generateCreateForm(tag, endpoints.create, schemas)
      this.generateEditForm(tag, endpoints.update, schemas)
      this.generateCreatePage(tag, schemas)
      this.generateEditPage(tag, schemas)
      this.generateListPage(tag, schemas)
      this.generateDatagrid(tag, schemas)
      this.generateFilter(tag, schemas)
      this.generateDetailsPage(tag, schemas)
      this.generateHook(tag, Object.values(endpoints).filter(Boolean))
      this.generateStore(tag)
      this.generateLib(tag, schemas)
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

  private generateCreateForm(tag: string, endpoint: TaggedEndpoint | undefined, schemas: any): void {
    if (!endpoint || !schemas.createRequest) return
    const variables = {
      tagName: tag,
      entityName: tag,
      camelCaseTag: this.toCamelCase(tag),
      createRequestSchema: schemas.createRequest.name,
      formFields: this.generateFormFields(schemas.createRequest.definition),
      zodSchema: this.generateZodSchema(schemas.createRequest.definition),
    }

    const content = TemplateEngine.process(CREATE_FORM_GEN_TEMPLATE, variables)
    const fileName = `${tag}CreateForm`
    this._generatedComponents.set(`features/${this.toKebabCase(tag)}s/components/${fileName}.tsx`, content)
  }

  private generateEditForm(tag: string, endpoint: TaggedEndpoint | undefined, schemas: any): void {
    if (!endpoint || !schemas.updateRequest) return

    const variables = {
      tagName: tag,
      entityName: tag,
      camelCaseTag: this.toCamelCase(tag),
      updateRequestSchema: schemas.updateRequest.name,
      formFields: this.generateFormFields(schemas.updateRequest.definition),
      zodSchema: this.generateZodSchema(schemas.updateRequest.definition),
    }

    const content = TemplateEngine.process(EDIT_FORM_GEN_TEMPLATE, variables)
    const fileName = `${tag}EditForm`
    this._generatedComponents.set(`features/${this.toKebabCase(tag)}s/components/${fileName}.tsx`, content)
  }

  private generateCreatePage(tag: string, schemas: any): void {
    const variables = {
      tagName: tag,
      entityName: tag,
      camelCaseTag: this.toCamelCase(tag),
    }

    const content = TemplateEngine.process(CREATE_PAGE_GEN_TEMPLATE, variables)
    const fileName = `Create${tag}Page`
    this._generatedComponents.set(`features/${this.toKebabCase(tag)}s/pages/${fileName}.tsx`, content)
  }

  private generateEditPage(tag: string, schemas: any): void {
    const variables = {
      tagName: tag,
      entityName: tag,
      camelCaseTag: this.toCamelCase(tag),
    }

    const content = TemplateEngine.process(EDIT_PAGE_GEN_TEMPLATE, variables)
    const fileName = `Edit${tag}Page`
    this._generatedComponents.set(`features/${this.toKebabCase(tag)}s/pages/${fileName}.tsx`, content)
  }

  private generateListPage(tag: string, schemas: any): void {
    const variables = {
      tagName: tag,
      entityName: tag,
      camelCaseTag: this.toCamelCase(tag),
    }

    const content = TemplateEngine.process(LIST_PAGE_GEN_TEMPLATE, variables)
    const fileName = `${tag}sListPage`
    this._generatedComponents.set(`features/${this.toKebabCase(tag)}s/pages/${fileName}.tsx`, content)
  }

  private generateDatagrid(tag: string, schemas: any): void {
    if (!schemas.entity && !schemas.createRequest) return

    // Try to find the schema for Search{Tag}Response
    const searchResponseSchemaName = `Search${this.toPascalCase(tag)}Response`
    const searchResponseSchema = this.spec.components?.schemas?.[searchResponseSchemaName]

    const schemaForColumns =
      searchResponseSchema ||
      (schemas.searchResponse && schemas.searchResponse.definition) ||
      (schemas.entity && schemas.entity.definition) ||
      (schemas.createRequest && schemas.createRequest.definition)

    if (!schemaForColumns) return

    const variables = {
      tagName: tag,
      entityName: tag,
      camelCaseTag: this.toCamelCase(tag),
      columns: this.generateDatagridColumns(schemaForColumns),
    }

    const content = TemplateEngine.process(DATAGRID_ELEMENT_GEN_TEMPLATE, variables)
    const fileName = `${tag}DataGrid`
    this._generatedComponents.set(`features/${this.toKebabCase(tag)}s/components/${fileName}.tsx`, content)
  }

  private generateFilter(tag: string, schemas: any): void {
    if (!schemas.entity && !schemas.createRequest) return

    const schema = schemas.entity || schemas.createRequest
    const variables = {
      tagName: tag,
      entityName: tag,
      camelCaseTag: this.toCamelCase(tag),
      filterFields: this.generateFilterFields(schema.definition),
    }

    const content = TemplateEngine.process(ELEMENT_FILTER_GEN_TEMPLATE, variables)
    const fileName = `${tag}Filter`
    this._generatedComponents.set(`features/${this.toKebabCase(tag)}s/components/${fileName}.tsx`, content)
  }

  private generateDetailsPage(tag: string, schemas: any): void {
    const variables = {
      tagName: tag,
      entityName: tag,
      camelCaseTag: this.toCamelCase(tag),
    }

    const content = TemplateEngine.process(DETAILS_PAGE_GEN_TEMPLATE, variables)
    const fileName = `${tag}DetailsPage`
    this._generatedComponents.set(`features/${this.toKebabCase(tag)}s/pages/${fileName}.tsx`, content)
  }

  private generateHook(tag: string, endpoints: TaggedEndpoint[]): void {
    const variables = {
      tagName: tag,
      entityName: tag,
      camelCaseTag: this.toCamelCase(tag),
      hasCreate: endpoints.some((e) => e.method === "POST" && !e.path.includes("search")) ? "true" : "",
      hasUpdate: endpoints.some((e) => e.method === "PUT") ? "true" : "",
      hasDelete: endpoints.some((e) => e.method === "DELETE") ? "true" : "",
      hasGet: endpoints.some((e) => e.method === "GET" && e.path.includes("{id}")) ? "true" : "",
      hasSearch: endpoints.some((e) => e.method === "POST" && e.path.includes("search")) ? "true" : "",
    }

    const content = TemplateEngine.processConditional(USE_HOOK_GEN_TEMPLATE, variables)
    const fileName = `use${tag}`
    this._generatedComponents.set(`features/${this.toKebabCase(tag)}s/hooks/${fileName}.ts`, content)
  }

  private generateStore(tag: string): void {
    const variables = {
      tagName: tag,
      entityName: tag,
      camelCaseTag: this.toCamelCase(tag),
    }
    const content = TemplateEngine.process(STORE_GEN_TEMPLATE, variables)
    const fileName = `${this.toCamelCase(tag)}Store`
    this._generatedComponents.set(`features/${this.toKebabCase(tag)}s/stores/${fileName}.ts`, content)
  }

  private generateLib(tag: string, schemas: any): void {
    const schema = schemas.entity?.definition || schemas.createRequest?.definition
    if (!schema || !schema.properties) return

    const entityClassName = tag
    const entityVariableName = this.toCamelCase(tag)

    const idField = Object.keys(schema.properties).find((k) => k.toLowerCase() === "id" || k.endsWith("Id")) || Object.keys(schema.properties)[0]

    const displayFields = Object.entries(schema.properties)
      .filter(([key]) => key !== idField)
      .map(([key, prop]: [string, any]) => {
        const type = prop.type || prop.format || ""
        const isDate = prop.format === "date"
        const isDateTime = prop.format === "date-time"
        const isNumber = type === "number" || type === "integer"
        const isRelation = !!prop.$ref
        let relationDisplayField = ""
        if (isRelation && prop.$ref) {
          relationDisplayField = "name"
        }
        return { key, field: key, isDate, isDateTime, isNumber, isRelation, relationDisplayField }
      })

    const dataGridSwitchCases = displayFields
      .map((f) => {
        if (f.isDate) {
          return `      case '${f.key}':\n        return this.${entityVariableName}.${f.field} ? formatDate(this.${entityVariableName}.${f.field}) : '-'`
        } else if (f.isDateTime) {
          return `      case '${f.key}':\n        return this.${entityVariableName}.${f.field} ? formatDateTime(this.${entityVariableName}.${f.field}) : '-'`
        } else if (f.isNumber) {
          return `      case '${f.key}':\n        return this.${entityVariableName}.${f.field}?.toString() || '-'`
        } else if (f.isRelation) {
          return `      case '${f.key}':\n        return this.${entityVariableName}.${f.field}?.${f.relationDisplayField} || '-'`
        } else {
          return `      case '${f.key}':\n        return this.${entityVariableName}.${f.field} || '-'`
        }
      })
      .join("\n")

    const variables = {
      entityClassName,
      entityVariableName,
      idField,
      dataGridSwitchCases,
    }
    const content = TemplateEngine.process(DATA_GRID_ROW_ENTRY_GEN_TEMPLATE, variables)
    const fileName = `${entityClassName}DataGridEntry.ts`
    this._generatedComponents.set(`features/${this.toKebabCase(tag)}s/lib/data-grid/${fileName}`, content)
  }

  private generateFormFields(schema: SchemaDefinition): string {
    if (!schema.properties) return ""
    const excludedFields = ["id"]
    const filteredProperties = Object.entries(schema.properties).filter(([fieldName]) => !excludedFields.includes(fieldName))
    if (filteredProperties.length === 0) return ""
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
        key: '${fieldName}',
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
        return `<FormField
        control={form.control}
        name="${fieldName}"
        render={({ field }) => (
        <FormItem>
          <FormLabel>${label}</FormLabel>
          <Select onValueChange={field.onChange} defaultValue={field.value} required={${required}}>
          <FormControl>
            <SelectTrigger>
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
      case "multiselect":
        return `<FormField
        control={form.control}
        name="${fieldName}"
        render={({ field }) => (
        <FormItem>
          <FormLabel>${label}</FormLabel>
          <MultiSelect
          value={field.value || []}
          onChange={field.onChange}
          options={[]} // Add options here
          placeholder="Select ${label.toLowerCase()}"
          required={${required}}
          />
          <FormMessage />
        </FormItem>
        )}
      />`
      case "textarea":
        return `<FormField
        control={form.control}
        name="${fieldName}"
        render={({ field }) => (
        <FormItem>
          <FormLabel>${label}</FormLabel>
          <FormControl>
          <Textarea
            placeholder="${label}"
            {...field}
            required={${required}}
            value={field.value || ""}
          />
          </FormControl>
          <FormMessage />
        </FormItem>
        )}
      />`
      case "checkbox":
        return `<FormField
        control={form.control}
        name="${fieldName}"
        render={({ field }) => (
        <FormItem>
          <FormLabel>${label}</FormLabel>
          <FormControl>
          <Checkbox
            checked={field.value || false}
            onCheckedChange={field.onChange}
          />
          </FormControl>
          <FormMessage />
        </FormItem>
        )}
      />`
      case "checkboxgroup":
        return `<FormField
        control={form.control}
        name="${fieldName}"
        render={({ field }) => (
        <FormItem>
          <FormLabel>${label}</FormLabel>
          <CheckboxGroup
          value={field.value || []}
          onChange={field.onChange}
          options={[]} // Add options here
          required={${required}}
          />
          <FormMessage />
        </FormItem>
        )}
      />`
      case "combobox":
        return `<FormField
        control={form.control}
        name="${fieldName}"
        render={({ field }) => (
        <FormItem>
          <FormLabel>${label}</FormLabel>
          <ComboBox
          value={field.value}
          onChange={field.onChange}
          options={[]} // Add options here
          placeholder="Select ${label.toLowerCase()}"
          required={${required}}
          />
          <FormMessage />
        </FormItem>
        )}
      />`
      case "radiogroup":
        return `<FormField
        control={form.control}
        name="${fieldName}"
        render={({ field }) => (
        <FormItem>
          <FormLabel>${label}</FormLabel>
          <RadioGroup
          value={field.value}
          onChange={field.onChange}
          options={[]} // Add options here
          required={${required}}
          />
          <FormMessage />
        </FormItem>
        )}
      />`
      case "date":
        return `<FormField
        control={form.control}
        name="${fieldName}"
        render={({ field }) => (
        <FormItem>
          <FormLabel>${label}</FormLabel>
          <DatePicker
          value={field.value}
          onChange={field.onChange}
          placeholder="Select date"
          required={${required}}
          />
          <FormMessage />
        </FormItem>
        )}
      />`
      case "daterange":
        return `<FormField
        control={form.control}
        name="${fieldName}"
        render={({ field }) => (
        <FormItem>
          <FormLabel>${label}</FormLabel>
          <DateRangePicker
          value={field.value}
          onChange={field.onChange}
          placeholder="Select date range"
          required={${required}}
          />
          <FormMessage />
        </FormItem>
        )}
      />`
      case "number":
        return `<FormField
        control={form.control}
        name="${fieldName}"
        render={({ field }) => (
        <FormItem>
          <FormLabel>${label}</FormLabel>
          <FormControl>
          <Input
            type="number"
            placeholder="${label}"
            {...field}
            value={field.value || ""}
            required={${required}}
          />
          </FormControl>
          <FormMessage />
        </FormItem>
        )}
      />`
      case "email":
        return `<FormField
        control={form.control}
        name="${fieldName}"
        render={({ field }) => (
        <FormItem>
          <FormLabel>${label}</FormLabel>
          <FormControl>
          <Input
            type="email"
            placeholder="${label}"
            {...field}
            value={field.value || ""}
            required={${required}}
          />
          </FormControl>
          <FormMessage />
        </FormItem>
        )}
      />`
      case "text":
      default:
        return `<FormField
        control={form.control}
        name="${fieldName}"
        render={({ field }) => (
        <FormItem>
          <FormLabel>${label}</FormLabel>
          <FormControl>
          <Input
            type="text"
            placeholder="${label}"
            {...field}
            value={field.value || ""}
            required={${required}}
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
    // If the string contains no non-alphanumeric separators, just lowercase the first character
    if (!/[^a-zA-Z0-9]/.test(str)) {
      return str.charAt(0).toLowerCase() + str.slice(1)
    }
    return str
      .replace(/[^a-zA-Z0-9]/g, " ")
      .replace(/\s+/g, " ")
      .split(" ")
      .map((word, index) => (index === 0 ? word.toLowerCase() : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()))
      .join("")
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
    console.log(`Files generated: ${this._generatedComponents.size}`);
  }
}
