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

  abstract generate(context: GenerationContext): GeneratedFile[]

  abstract shouldGenerate(context: GenerationContext): boolean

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

  protected processTemplate(template: string, variables: Record<string, any>): string {
    return TemplateEngine.process(template, variables)
  }

  protected processConditionalTemplate(template: string, variables: Record<string, any>): string {
    return TemplateEngine.processConditional(template, variables)
  }

  protected generateFormFields(schema: SchemaDefinition, entityName: string): string {
    if (!schema.properties) return ""

    const excludedFields = ["id"]
    const filteredProperties = Object.entries(schema.properties)
      .filter(([fieldName]) => !excludedFields.includes(fieldName))

    if (filteredProperties.length === 0) return ""

    return filteredProperties
      .map(([fieldName, fieldSchema]) => {
        const fieldType = this.getFieldType(fieldSchema as any, fieldName)
        return this.generateFormField(fieldName, fieldType, fieldSchema as any, entityName)
      })
      .join("\n\n")
  }

  private generateFormField(fieldName: string, fieldType: string, fieldSchema: any, entityName: string): string {
    const label = `t("${entityName}.form.${fieldName}Label")`
    const placeholder = `t("${entityName}.form.${fieldName}Placeholder")`
    const notFoundMessage = `t("${entityName}.form.${fieldName}OptionsNotFound")`
    const required = fieldSchema.required || false

    const fieldTemplates = {
      relationship: this.getRelationshipFieldTemplate(fieldName, label, placeholder, required, notFoundMessage),
      select: this.getSelectFieldTemplate(fieldName, label, placeholder, required, entityName),
      multiselect: this.getMultiSelectFieldTemplate(fieldName, label, placeholder, required, entityName),
      textarea: this.getTextAreaFieldTemplate(fieldName, label, placeholder, required),
      checkbox: this.getCheckboxFieldTemplate(fieldName, label, required),
      number: this.getNumberFieldTemplate(fieldName, label, placeholder, required),
      email: this.getEmailFieldTemplate(fieldName, label, placeholder, required),
      date: this.getDateFieldTemplate(fieldName, label, placeholder, required),
      text: this.getTextFieldTemplate(fieldName, label, placeholder, required)
    }

    return fieldTemplates[fieldType as keyof typeof fieldTemplates] || fieldTemplates.text
  }

  private getFieldType(fieldSchema: any, fieldName: string): string {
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

  protected isRelationshipField(fieldName: string): boolean {
    return fieldName.toLowerCase().endsWith('id') && fieldName.length > 2
  }

  protected getEntityNameFromRelationshipField(fieldName: string): string {
    const entityName = fieldName.slice(0, -2)
    return this.toPascalCase(entityName)
  }

  private getSelectFieldTemplate(fieldName: string, label: string, placeholder: string, required: boolean, entityName: string): string {
    return `<FormField
      control={form.control}
      name="${fieldName}"
      render={({ field }) => (
        <FormItem>
          <FormLabel>{${label}}</FormLabel>
          <Select onValueChange={field.onChange} defaultValue={field.value} required={${required}}>
            <FormControl>
              <SelectTrigger>
                <SelectValue placeholder={${placeholder}} />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              ${entityName.toLowerCase()}Options.map((option: any) => <SelectItem value={option.value}>{option.label}</SelectItem>).join('')}
            </SelectContent>
          </Select>
          <FormMessage />
        </FormItem>
      )}
    />`
  }

  private getMultiSelectFieldTemplate(fieldName: string, label: string, placeholder: string, required: boolean, entityName: string): string {
    return `<FormField
      control={form.control}
      name="${fieldName}"
      render={({ field }) => (
        <FormItem>
          <FormLabel>{${label}}</FormLabel>
          <MultiSelect
            value={field.value || []}
            onChange={field.onChange}
            options={${entityName.toLowerCase()}Options}
            placeholder=${placeholder}
            required={${required}}
          />
          <FormMessage />
        </FormItem>
      )}
    />`
  }

  private getTextAreaFieldTemplate(fieldName: string, label: string, placeholder: string, required: boolean): string {
    return `<FormField
      control={form.control}
      name="${fieldName}"
      render={({ field }) => (
        <FormItem>
          <FormLabel>{${label}}</FormLabel>
          <FormControl>
            <Textarea
              placeholder={${placeholder}}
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
          <FormLabel>{${label}}</FormLabel>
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

  private getNumberFieldTemplate(fieldName: string, label: string, placeholder: string, required: boolean): string {
    return `<FormField
      control={form.control}
      name="${fieldName}"
      render={({ field }) => (
        <FormItem>
          <FormLabel>{${label}}</FormLabel>
          <FormControl>
            <Input
              type="number"
              placeholder={${placeholder}}
              {...field}
              value={field.value || ""}
              required={${required}}
              onChange={(e) => field.onChange(Number(e.target.value))}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />`
  }

  private getEmailFieldTemplate(fieldName: string, label: string, placeholder: string, required: boolean): string {
    return `<FormField
      control={form.control}
      name="${fieldName}"
      render={({ field }) => (
        <FormItem>
          <FormLabel>{${label}}</FormLabel>
          <FormControl>
            <Input
              type="email"
              placeholder={${placeholder}}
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

  private getDateFieldTemplate(fieldName: string, label: string, placeholder: string, required: boolean): string {
    return `<FormField
      control={form.control}
      name="${fieldName}"
      render={({ field }) => (
        <FormItem>
          <FormLabel>{${label}}</FormLabel>
          <DatePicker
            value={field.value}
            onChange={field.onChange}
            placeholder={${placeholder}}
            required={${required}}
          />
          <FormMessage />
        </FormItem>
      )}
    />`
  }

  private getTextFieldTemplate(fieldName: string, label: string, placeholder: string, required: boolean): string {
    return `<FormField
      control={form.control}
      name="${fieldName}"
      render={({ field }) => (
        <FormItem>
          <FormLabel>{${label}}</FormLabel>
          <FormControl>
            <Input
              type="text"
              placeholder={${placeholder}}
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

  private getRelationshipFieldTemplate(fieldName: string, label: string, placeholder: string, required: boolean, notFoundMessage: string): string {
    const entityName = this.getEntityNameFromRelationshipField(fieldName)

    return `<FormField
      control={form.control}
      name="${fieldName}"
      render={({ field }) => {
        return (
          <FormItem>
            <FormLabel>{${label}}</FormLabel>
            <Popover>
              <PopoverTrigger asChild>
                <FormControl>
                  <Button
                    variant="outline"
                    role="combobox"
                    disabled={is${entityName}Loading}
                    className={cn(
                      "w-full justify-between",
                      !field.value && "text-muted-foreground"
                    )}
                  >
                    {field.value
                      ? ${entityName.toLowerCase()}Options.find(
                          (option) => option.value === field.value
                        )?.label || ${placeholder}
                      : ""}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </FormControl>
              </PopoverTrigger>
              <PopoverContent className="w-full p-0">
                <Command>
                  <CommandInput placeholder={${placeholder}} />
                  <CommandEmpty>${notFoundMessage} .</CommandEmpty>
                  <CommandGroup>
                    {${entityName.toLowerCase()}Options.map((option) => (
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