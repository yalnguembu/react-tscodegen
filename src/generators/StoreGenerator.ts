import { BaseSpecializedGenerator, GenerationContext, GeneratedFile } from "./BaseSpecializedGenerator.js"
import { STORE_GEN_TEMPLATE } from "../templates/Store.template.js"

export class StoreGenerator extends BaseSpecializedGenerator {
  protected fileType = "stores"

  shouldGenerate(context: GenerationContext): boolean {
    // Generate store for any tag that has at least one endpoint
    const { endpoints } = context
    return !!(endpoints.create || endpoints.update || endpoints.getById || endpoints.search || endpoints.list || endpoints.details)
  }

  generate(context: GenerationContext): GeneratedFile[] {
    const files: GeneratedFile[] = []
    
    files.push(this.generateStore(context))

    return files
  }

  private generateStore(context: GenerationContext): GeneratedFile {
    const { tag } = context
    
    const variables = {
      tagName: tag,
      entityName: tag,
      camelCaseTag: this.toCamelCase(tag)
    }

    const content = this.processTemplate(STORE_GEN_TEMPLATE, variables)
    const fileName = `${this.toCamelCase(tag)}Store.ts`
    const filePath = `features/${this.toKebabCase(tag)}s/stores/${fileName}`

    return { path: filePath, content }
  }
}