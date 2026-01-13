import { BaseSpecializedGenerator, GenerationContext, GeneratedFile } from "./BaseSpecializedGenerator.js"
import HOOK_LIST_TEMPLATE from "../templates/hooks/HookList.template.js"
import HOOK_MUTATIONS_TEMPLATE from "../templates/hooks/HookMutations.template.js"
import HOOK_OPTIONS_TEMPLATE from "../templates/hooks/HookOptions.template.js"
import HOOK_DETAIL_TEMPLATE from "../templates/hooks/HookDetail.template.js"

export class HookGenerator extends BaseSpecializedGenerator {
  protected fileType = "hooks"

  shouldGenerate(context: GenerationContext): boolean {
    const { endpoints } = context
    return !!(endpoints.create || endpoints.update || endpoints.getById || endpoints.search || endpoints.list)
  }

  generate(context: GenerationContext): GeneratedFile[] {
    const files: GeneratedFile[] = []
    const { tag } = context
    const entityName = this.toPascalCase(tag)
    const camelCaseTag = this.toCamelCase(tag)

    files.push(this.generateListHook(entityName, camelCaseTag))

    files.push(this.generateMutationsHook(entityName, camelCaseTag))

    const optionsHook = this.generateOptionsHook(entityName, camelCaseTag, context)
    if (optionsHook) {
      files.push(optionsHook)
    }

    files.push(this.generateDetailHook(entityName, camelCaseTag))

    return files
  }

  private generateListHook(entityName: string, camelCaseTag: string): GeneratedFile {
    const content = this.processTemplate(HOOK_LIST_TEMPLATE, {
      entityName,
      camelCaseTag,
    })

    const fileName = `use${entityName}List.ts`
    const filePath = `features/${camelCaseTag}/hooks/${fileName}`

    return { path: filePath, content }
  }

  private generateMutationsHook(entityName: string, camelCaseTag: string): GeneratedFile {
    const content = this.processTemplate(HOOK_MUTATIONS_TEMPLATE, {
      entityName,
      camelCaseTag,
    })

    const fileName = `use${entityName}Mutations.ts`
    const filePath = `features/${camelCaseTag}/hooks/${fileName}`

    return { path: filePath, content }
  }

  private generateOptionsHook(entityName: string, camelCaseTag: string, context: GenerationContext): GeneratedFile | null {
    const optionsImports = `    getApi${entityName}GetAllStatusOptions,
    getApi${entityName}GetAllTypeOptions,`

    const optionsQueries = `    const getAll${entityName}StatusQuery = () =>
        // eslint-disable-next-line react-hooks/rules-of-hooks
        useQuery({
            ...getApi${entityName}GetAllStatusOptions(),
            staleTime: 10 * 60 * 1000,
        })

    const getAll${entityName}TypesQuery = () =>
        // eslint-disable-next-line react-hooks/rules-of-hooks
        useQuery({
            ...getApi${entityName}GetAllTypeOptions(),
            staleTime: 10 * 60 * 1000,
        })`

    const optionsReturns = `        getAll${entityName}StatusQuery,
        getAll${entityName}TypesQuery,`

    const content = this.processTemplate(HOOK_OPTIONS_TEMPLATE, {
      entityName,
      camelCaseTag,
      optionsImports,
      optionsQueries,
      optionsReturns,
    })

    const fileName = `use${entityName}Options.ts`
    const filePath = `features/${camelCaseTag}/hooks/${fileName}`

    return { path: filePath, content }
  }

  private generateDetailHook(entityName: string, camelCaseTag: string): GeneratedFile {
    const content = this.processTemplate(HOOK_DETAIL_TEMPLATE, {
      entityName,
      camelCaseTag,
    })

    const fileName = `use${entityName}Detail.ts`
    const filePath = `features/${camelCaseTag}/hooks/${fileName}`

    return { path: filePath, content }
  }
}