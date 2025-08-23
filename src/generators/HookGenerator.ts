import { BaseSpecializedGenerator, GenerationContext, GeneratedFile } from "./BaseSpecializedGenerator.js"
import { USE_HOOK_GEN_TEMPLATE } from "../templates/Hook.template.js"
import { TaggedEndpoint } from "./ExtractorUtils.js"

export class HookGenerator extends BaseSpecializedGenerator {
  protected fileType = "hooks"

  shouldGenerate(context: GenerationContext): boolean {
    const { endpoints } = context
    return !!(endpoints.create || endpoints.update || endpoints.getById || endpoints.search || endpoints.list)
  }

  generate(context: GenerationContext): GeneratedFile[] {
    const files: GeneratedFile[] = []
    
    files.push(this.generateHook(context))

    return files
  }

  private generateHook(context: GenerationContext): GeneratedFile {
    const { tag, endpoints } = context
    
    // Convert endpoints to array for analysis
    const endpointArray: TaggedEndpoint[] = Object.values(endpoints).filter(Boolean) as TaggedEndpoint[]

    const variables = {
      tagName: tag,
      entityName: tag,
      camelCaseTag: this.toCamelCase(tag),
      hasCreate: this.hasEndpointType(endpointArray, "POST", (path) => !path.includes("search")) ? "true" : "",
      hasUpdate: this.hasEndpointType(endpointArray, "PUT") || this.hasEndpointType(endpointArray, "PATCH") ? "true" : "",
      hasDelete: this.hasEndpointType(endpointArray, "DELETE") ? "true" : "",
      hasGet: this.hasEndpointType(endpointArray, "GET", (path) => path.includes("{id}")) ? "true" : "",
      hasSearch: this.hasEndpointType(endpointArray, "POST", (path) => path.includes("search")) ? "true" : "",
      hasList: this.hasEndpointType(endpointArray, "GET", (path) => !path.includes("{id}")) ? "true" : ""
    }

    const content = this.processConditionalTemplate(USE_HOOK_GEN_TEMPLATE, variables)
    const fileName = `use${tag}.ts`
    const filePath = `features/${this.toKebabCase(tag)}s/hooks/${fileName}`

    return { path: filePath, content }
  }

  private hasEndpointType(
    endpoints: TaggedEndpoint[], 
    method: string, 
    pathCondition?: (path: string) => boolean
  ): boolean {
    return endpoints.some(endpoint => {
      const methodMatches = endpoint.method === method
      if (!methodMatches) return false
      
      if (pathCondition) {
        return pathCondition(endpoint.path)
      }
      
      return true
    })
  }
}