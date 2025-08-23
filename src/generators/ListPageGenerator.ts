import { BaseSpecializedGenerator, GenerationContext, GeneratedFile } from "./BaseSpecializedGenerator.js"
import { LIST_PAGE_GEN_TEMPLATE } from "../templates/ListPage.template.js"

export class ListPageGenerator extends BaseSpecializedGenerator {
  protected fileType = "list-pages"

  shouldGenerate(context: GenerationContext): boolean {
    return !!(context.endpoints.list || context.endpoints.search || context.schemas.entity)
  }

  generate(context: GenerationContext): GeneratedFile[] {
    const files: GeneratedFile[] = []
    
    // Generate list page
    files.push(this.generateListPage(context))

    return files
  }

  private generateListPage(context: GenerationContext): GeneratedFile {
    const { tag, schemas } = context
    
    // Generate column headers if we have entity schema
    let columnHeaders = ""
    if (schemas.entity?.definition?.properties) {
      columnHeaders = Object.keys(schemas.entity.definition.properties)
        .map(prop => `{ key: '${prop}', label: t('${prop}') }`)
        .join(",\n    ")
    }

    const variables = {
      tagName: tag,
      entityName: tag,
      camelCaseTag: this.toCamelCase(tag),
      columnHeaders
    }

    const content = this.processTemplate(LIST_PAGE_GEN_TEMPLATE, variables)
    const fileName = `${tag}sListPage.tsx`
    const filePath = `routes/_protected/${this.toKebabCase(tag)}s/pages/${fileName}`

    return { path: filePath, content }
  }
}