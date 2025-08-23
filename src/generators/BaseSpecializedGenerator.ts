import { TemplateEngine } from "../TemplateEngine.js"
import { TaggedEndpoint, EndpointsByTag, ExtractedSchemas } from "./ExtractorUtils.js"
import { SchemaDefinition } from "../types.js"

export interface GenerationContext {
  tag: string
  endpoints: EndpointsByTag
  schemas: ExtractedSchemas
  pathKey?: string
}

export interface GeneratedFile {
  path: string
  content: string
}

export abstract class BaseSpecializedGenerator {
  protected abstract fileType: string

  /**
   * Generate files for the given context
   */
  abstract generate(context: GenerationContext): GeneratedFile[]

  /**
   * Check if this generator should run for the given context
   */
  abstract shouldGenerate(context: GenerationContext): boolean

  /**
   * Utility methods for common transformations
   */
  protected toCamelCase(str: string): string {
    if (!/[^a-zA-Z0-9]/.test(str)) {
      return str.charAt(0).toLowerCase() + str.slice(1)
    }
    return str
      .replace(/[^a-zA-Z0-9]/g, " ")
      .replace(/\s+/g, " ")
      .split(" ")
      .map((word, index) => 
        index === 0 
          ? word.toLowerCase() 
          : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
      )
      .join("")
  }

  protected toPascalCase(str: string): string {
    return str.charAt(0).toUpperCase() + this.toCamelCase(str).slice(1)
  }

  protected toKebabCase(str: string): string {
    return str
      .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
      .replace(/([A-Z])([A-Z])(?=[a-z])/g, "$1-$2")
      .toLowerCase()
  }

  protected toTitleCase(str: string): string {
    return str
      .replace(/([A-Z])/g, " $1")
      .replace(/^./, (str) => str.toUpperCase())
      .trim()
  }

  /**
   * Process template with variables
   */
  protected processTemplate(template: string, variables: Record<string, any>): string {
    return TemplateEngine.process(template, variables)
  }

  /**
   * Process conditional template
   */
  protected processConditionalTemplate(template: string, variables: Record<string, any>): string {
    return TemplateEngine.processConditional(template, variables)
  }

  /**
   * Generate form fields from schema
   */
  protected generateFormFields(schema: SchemaDefinition): string {
    if (!schema.properties) return ""
    
    const excludedFields = ["id"]
    const filteredProperties = Object.entries(schema.properties)
      .filter(([fieldName]) => !excludedFields.includes(fieldName))
    
    if (filteredProperties.length === 0) return ""
    
    return filteredProperties
      .map(([fieldName, fieldSchema]) => {
        const fieldType = this.getFieldType(fieldSchema as any, fieldName)
        return this.generateFormField(fieldName, fieldType, fieldSchema as any)
      })
      .join("\n\n")
  }

  /**
   * Generate a single form field
   */
  private generateFormField(fieldName: string, fieldType: string, fieldSchema: any): string {
    const label = this.toTitleCase(fieldName)
    const required = fieldSchema.required || false

    const fieldTemplates = {
      relationship: this.getRelationshipFieldTemplate(fieldName, label, required),
      select: this.getSelectFieldTemplate(fieldName, label, required),
      multiselect: this.getMultiSelectFieldTemplate(fieldName, label, required),
      textarea: this.getTextAreaFieldTemplate(fieldName, label, required),
      checkbox: this.getCheckboxFieldTemplate(fieldName, label, required),
      number: this.getNumberFieldTemplate(fieldName, label, required),
      email: this.getEmailFieldTemplate(fieldName, label, required),
      date: this.getDateFieldTemplate(fieldName, label, required),
      text: this.getTextFieldTemplate(fieldName, label, required)
    }

    return fieldTemplates[fieldType as keyof typeof fieldTemplates] || fieldTemplates.text
  }

  /**
   * Get field type from schema with relationship detection
   */
  private getFieldType(fieldSchema: any, fieldName: string): string {
    // Check for relationship fields (ending with Id)
    if (this.isRelationshipField(fieldName)) {
      return "relationship"
    }
    
    if (fieldSchema.enum) return "select"
    if (fieldSchema.format === "email") return "email"
    if (fieldSchema.format === "date" || fieldSchema.format === "date-time") return "date"
    if (fieldSchema.type === "integer" || fieldSchema.type === "number") return "number"
    if (fieldSchema.type === "boolean") return "checkbox"
    if (fieldSchema.type === "string" && fieldSchema.maxLength && fieldSchema.maxLength > 255) return "textarea"
    return "text"
  }

  /**
   * Check if a field is a relationship field (ends with Id)
   */
  protected isRelationshipField(fieldName: string): boolean {
    return fieldName.toLowerCase().endsWith('id') && fieldName.length > 2
  }

  /**
   * Extract entity name from relationship field name
   */
  protected getEntityNameFromRelationshipField(fieldName: string): string {
    // Remove 'Id' suffix and capitalize
    const entityName = fieldName.slice(0, -2)
    return this.toPascalCase(entityName)
  }

  // Field template methods
  private getSelectFieldTemplate(fieldName: string, label: string, required: boolean): string {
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
  }

  private getMultiSelectFieldTemplate(fieldName: string, label: string, required: boolean): string {
    return `<FormField
      control={form.control}
      name="${fieldName}"
      render={({ field }) => (
        <FormItem>
          <FormLabel>${label}</FormLabel>
          <MultiSelect
            value={field.value || []}
            onChange={field.onChange}
            options={[]}
            placeholder="Select ${label.toLowerCase()}"
            required={${required}}
          />
          <FormMessage />
        </FormItem>
      )}
    />`
  }

  private getTextAreaFieldTemplate(fieldName: string, label: string, required: boolean): string {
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
  }

  private getCheckboxFieldTemplate(fieldName: string, label: string, required: boolean): string {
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
  }

  private getNumberFieldTemplate(fieldName: string, label: string, required: boolean): string {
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
  }

  private getEmailFieldTemplate(fieldName: string, label: string, required: boolean): string {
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
  }

  private getDateFieldTemplate(fieldName: string, label: string, required: boolean): string {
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
  }

  private getTextFieldTemplate(fieldName: string, label: string, required: boolean): string {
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

  private getRelationshipFieldTemplate(fieldName: string, label: string, required: boolean): string {
    const entityName = this.getEntityNameFromRelationshipField(fieldName)
    const entityNameLower = entityName.toLowerCase()
    const hookName = `use${entityName}`
    const queryName = `${entityNameLower}DropdownData`
    const loadingName = `is${entityName}Loading`
    const optionsName = `${entityNameLower}Options`
    
    return `<FormField
      control={form.control}
      name="${fieldName}"
      render={({ field }) => {
        const { dropdownQuery } = ${hookName}()
        const { data: ${queryName}, isLoading: ${loadingName} } = dropdownQuery()
        const ${optionsName} = ${queryName} && ${queryName}.data ? ${queryName}.data.map((c) => ({ value: c.id, label: c.name })) : []
        
        return (
          <FormItem>
            <FormLabel>${label}</FormLabel>
            <Popover>
              <PopoverTrigger asChild>
                <FormControl>
                  <Button
                    variant="outline"
                    role="combobox"
                    disabled={${loadingName}}
                    className={cn(
                      "w-full justify-between",
                      !field.value && "text-muted-foreground"
                    )}
                  >
                    {field.value
                      ? ${optionsName}.find(
                          (option) => option.value === field.value
                        )?.label || "Select ${label.toLowerCase()}"
                      : "Select ${label.toLowerCase()}"}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </FormControl>
              </PopoverTrigger>
              <PopoverContent className="w-full p-0">
                <Command>
                  <CommandInput placeholder="Search ${label.toLowerCase()}..." />
                  <CommandEmpty>No ${entityNameLower} found.</CommandEmpty>
                  <CommandGroup>
                    {${optionsName}.map((option) => (
                      <CommandItem
                        value={option.label}
                        key={option.value}
                        onSelect={() => {
                          field.onChange(option.value)
                        }}
                      >
                        <Check
                          className={cn(
                            "mr-2 h-4 w-4",
                            option.value === field.value
                              ? "opacity-100"
                              : "opacity-0"
                          )}
                        />
                        {option.label}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </Command>
              </PopoverContent>
            </Popover>
            <FormMessage />
          </FormItem>
        )
      }}
    />`
  }
}