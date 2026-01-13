import { BaseSpecializedGenerator, GenerationContext, GeneratedFile } from "./BaseSpecializedGenerator.js"
import DATAGRID_TEMPLATE from "../templates/DataGrid.template.js"
import { FieldTypeDetector } from "../utils/fieldTypeDetector.js"
import { I18nKeyGenerator } from "../utils/i18nKeyGenerator.js"

export class DataGridGenerator extends BaseSpecializedGenerator {
    protected fileType = "components"
    private fieldDetector = new FieldTypeDetector()

    shouldGenerate(context: GenerationContext): boolean {
        return !!(context.endpoints.list || context.endpoints.search || context.schemas.entity)
    }

    generate(context: GenerationContext): GeneratedFile[] {
        const { tag, schemas } = context
        const entityName = this.toPascalCase(tag)
        const camelCaseTag = this.toCamelCase(tag)

        const schema = schemas.entity || schemas.searchResponse
        if (!schema) {
            return []
        }

        const columnHeaders = this.generateColumnHeaders(schema, camelCaseTag)

        const listViewCells = this.generateListViewCells(schema, camelCaseTag)

        const gridViewCells = this.generateGridViewCells(schema, camelCaseTag)

        const iconImports = this.generateIconImports(schema)

        const content = this.processTemplate(DATAGRID_TEMPLATE, {
            entityName,
            camelCaseTag,
            columnHeaders,
            listViewCells,
            gridViewCells,
            iconImports,
        })

        const fileName = `${entityName}DataGrid.tsx`
        const filePath = `features/${camelCaseTag}/components/${fileName}`

        return [{ path: filePath, content }]
    }

    private generateColumnHeaders(schema: any, camelCaseTag: string): string {
        if (!schema.definition?.properties) return ""

        const fields = this.fieldDetector.filterRelevantFields(schema.definition)

        return fields.map(([fieldName]) => {
            const i18nKey = I18nKeyGenerator.dataGridField(camelCaseTag, fieldName)
            return `    {
      key: "${fieldName}",
      label: t("${i18nKey}"),
      sortable: true,
      resizable: true,
    }`
        }).join(",\n")
    }

    private generateListViewCells(schema: any, camelCaseTag: string): string {
        if (!schema.definition?.properties) return ""

        const fields = this.fieldDetector.filterRelevantFields(schema.definition)

        return fields.map(([fieldName, fieldSchema]) => {
            const fieldType = this.fieldDetector.detectType(fieldSchema, fieldName)

            return `        case "${fieldName}":
          return <span className="text-muted-foreground/70">{item.${fieldName} || "N/A"}</span>`
        }).join("\n")
    }

    private generateGridViewCells(schema: any, camelCaseTag: string): string {
        if (!schema.definition?.properties) return ""

        const fields = this.fieldDetector.filterRelevantFields(schema.definition)

        return fields.map(([fieldName, fieldSchema]) => {
            const i18nKey = I18nKeyGenerator.dataGridField(camelCaseTag, fieldName)

            return `        case "${fieldName}":
          return (
            <div className="px-4 text-sm text-muted-foreground">
              <DetailsCardItem label={t("${i18nKey}")} value={item.${fieldName} ?? "N/A"} />
            </div>
          )`
        }).join("\n")
    }

    private generateIconImports(schema: any): string {
        return `import { Mail, PhoneCall, User, MapPin, Verified } from "lucide-react"`
    }
}
