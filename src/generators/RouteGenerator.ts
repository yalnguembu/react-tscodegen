import { BaseSpecializedGenerator, GenerationContext, GeneratedFile } from "./BaseSpecializedGenerator.js"
import ROUTE_TEMPLATE, { ROUTE_CREATE_TEMPLATE, ROUTE_EDIT_TEMPLATE, ROUTE_DETAILS_TEMPLATE } from "../templates/Route.template.js"
import { LayoutSelector, PagePatternType } from "../utils/layoutSelector.js"
import { FieldTypeDetector } from "../utils/fieldTypeDetector.js"

export class RouteGenerator extends BaseSpecializedGenerator {
    protected fileType = "routes"
    private fieldDetector = new FieldTypeDetector()

    shouldGenerate(context: GenerationContext): boolean {
        return !!(context.endpoints.list || context.endpoints.search)
    }

    generate(context: GenerationContext): GeneratedFile[] {
        const files: GeneratedFile[] = []
        const { tag, schemas } = context
        const entityName = this.toPascalCase(tag)
        const camelCaseTag = this.toCamelCase(tag)

        const schema = schemas.createRequest || schemas.entity
        const fieldCount = schema ? this.fieldDetector.countRelevantFields(schema.definition) : 0
        const layout = LayoutSelector.selectFormLayout(fieldCount)

        files.push(this.generateListRoute(entityName, camelCaseTag))

        if (layout.pagePattern === PagePatternType.MULTI_PAGE_CRUD) {
            if (context.endpoints.create) {
                files.push(this.generateCreateRoute(entityName, camelCaseTag))
            }
            if (context.endpoints.update) {
                files.push(this.generateEditRoute(entityName, camelCaseTag))
            }
            if (context.endpoints.getById) {
                files.push(this.generateDetailsRoute(entityName, camelCaseTag))
            }
        }

        return files
    }

    private generateListRoute(entityName: string, camelCaseTag: string): GeneratedFile {
        const content = this.processTemplate(ROUTE_TEMPLATE, {
            entityName,
            camelCaseTag,
        })

        const filePath = `routes/_protected/${camelCaseTag}/index.tsx`
        return { path: filePath, content }
    }

    private generateCreateRoute(entityName: string, camelCaseTag: string): GeneratedFile {
        const content = this.processTemplate(ROUTE_CREATE_TEMPLATE, {
            entityName,
            camelCaseTag,
        })

        const filePath = `routes/_protected/${camelCaseTag}/add.tsx`
        return { path: filePath, content }
    }

    private generateEditRoute(entityName: string, camelCaseTag: string): GeneratedFile {
        const content = this.processTemplate(ROUTE_EDIT_TEMPLATE, {
            entityName,
            camelCaseTag,
        })

        const filePath = `routes/_protected/${camelCaseTag}/$id/edit.tsx`
        return { path: filePath, content }
    }

    private generateDetailsRoute(entityName: string, camelCaseTag: string): GeneratedFile {
        const content = this.processTemplate(ROUTE_DETAILS_TEMPLATE, {
            entityName,
            camelCaseTag,
        })

        const filePath = `routes/_protected/${camelCaseTag}/$id/index.tsx`
        return { path: filePath, content }
    }
}
