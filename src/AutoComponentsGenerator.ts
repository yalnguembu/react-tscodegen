import { BaseGenerator } from "./BaseGenerator.js"
import { FileSystemAPI } from "./FileSystem.js"
import { OpenApiSpec } from "./types.js"
import path from "path"
import { EndpointExtractor } from "./generators/ExtractorUtils.js"
import { GeneratorRegistry } from "./generators/GeneratorRegistry.js"
import { GenerationContext } from "./generators/BaseSpecializedGenerator.js"


export class AutoComponentsGenerator extends BaseGenerator {
  private _generatedComponents: Map<string, string> = new Map()
  private extractor: EndpointExtractor
  private registry: GeneratorRegistry

  constructor(spec: OpenApiSpec, outputPath: string) {
    super(spec, outputPath)
    this.extractor = new EndpointExtractor(spec)
    this.registry = new GeneratorRegistry()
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

  /**
   * Add a custom generator to the registry
   */
  addGenerator(generator: any): void {
    this.registry.registerGenerator(generator)
  }

  /**
   * Remove a generator from the registry
   */
  removeGenerator(generatorClass: any): void {
    this.registry.removeGenerator(generatorClass)
  }


  /**
   * Main generation method using the new modular approach
   */
  generate(): Map<string, string> {
    console.log("🚀 Generating auto components from OpenAPI tags...")
    this._generatedComponents.clear()

    // Extract endpoints by tag using the new extractor
    const endpointsByTag = this.extractor.extractEndpointsByTag()
    const tags = Object.keys(endpointsByTag)

    console.log(`📊 Found ${tags.length} tags: ${tags.join(", ")}`)

    // Process each tag
    tags.forEach((tag) => {
      console.log(`🏷️  Processing tag: ${tag}`)
      
      const endpoints = endpointsByTag[tag]
      const schemas = this.extractor.extractSchemasForTag(tag, endpoints)
      
      // Create generation context
      const context: GenerationContext = {
        tag,
        endpoints,
        schemas
      }

      // Get applicable generators for this context
      const applicableGenerators = this.registry.getApplicableGenerators(context)
      console.log(`⚙️  Running ${applicableGenerators.length} generators for ${tag}`)

      // Run each applicable generator
      applicableGenerators.forEach(generator => {
        try {
          const generatedFiles = generator.generate(context)
          
          // Add generated files to the component map
          generatedFiles.forEach(file => {
            this._generatedComponents.set(file.path, file.content)
            console.log(`✅ Generated: ${file.path}`)
          })
        } catch (error) {
          console.error(`❌ Error generating files with ${generator.constructor.name} for tag ${tag}:`, error)
        }
      })
    })

    console.log(`🎉 Generation complete! Created ${this._generatedComponents.size} files`)
    return this._generatedComponents
  }

  /**
   * Save generated files to disk using the file system API
   */
  private saveGeneratedFiles(fs: FileSystemAPI): void {
    this._generatedComponents.forEach((content, filePath) => {
      const fullPath = fs.joinPath(this.basePath, filePath)
      fs.ensureDirectoryExists(path.dirname(fullPath))
      fs.writeFile(fullPath, content)
      console.log(`📁 Saved: ${filePath}`)
    })
    console.log(`💾 Total files saved: ${this._generatedComponents.size}`)
  }
}
