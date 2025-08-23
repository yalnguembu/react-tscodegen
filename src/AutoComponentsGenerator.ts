import { BaseGenerator } from "./BaseGenerator.js"
import { FileSystemAPI } from "./FileSystem.js"
import { OpenApiSpec } from "./types.js"
import path from "path"
import { EndpointExtractor } from "./generators/ExtractorUtils.js"
import { GeneratorRegistry } from "./generators/GeneratorRegistry.js"
import { GenerationContext } from "./generators/BaseSpecializedGenerator.js"

interface GeneratorOptions {
  targetTag?: string
  targetEndpoint?: string
  generationTypes?: string[]
  filePrefix?: string
  fileSuffix?: string
  dryRun?: boolean
  verbose?: boolean
  force?: boolean
}

export class AutoComponentsGenerator extends BaseGenerator {
  private _generatedComponents: Map<string, string> = new Map()
  private extractor: EndpointExtractor
  private registry: GeneratorRegistry
  private options: GeneratorOptions = {}

  constructor(spec: OpenApiSpec, outputPath: string) {
    super(spec, outputPath)
    this.extractor = new EndpointExtractor(spec)
    this.registry = new GeneratorRegistry()
  }

  /**
   * Set generation options for configurable generation
   */
  setGenerationOptions(options: GeneratorOptions): void {
    this.options = { ...this.options, ...options }
    
    if (this.options.verbose) {
      console.log("🔧 Generator options set:", this.options)
    }
  }

  protected getGeneratorKey(): string {
    return "auto-components"
  }

  protected performGeneration(): Map<string, string> {
    return this.generate()
  }

  public async generateFiles(fs: FileSystemAPI): Promise<void> {
    if (this.options.dryRun) {
      console.log("🏃 Dry run mode: Files will not be written to disk")
      return
    }
    
    if (this.options.verbose) {
      console.log("💾 Writing files to disk...")
    }
    
    // Check for existing files if not in force mode
    if (!this.options.force) {
      const existingFiles: string[] = []
      
      for (const [filePath] of this._generatedComponents) {
        const fullPath = path.resolve(this.basePath, filePath)
        try {
          const nodeFs = require('fs')
          if (nodeFs.existsSync(fullPath)) {
            existingFiles.push(filePath)
          }
        } catch (error) {
          // Ignore errors when checking file existence
        }
      }
      
      if (existingFiles.length > 0) {
        console.log(`⚠️ The following files already exist and would be overwritten:`)
        existingFiles.forEach(file => console.log(`  📄 ${file}`))
        console.log(`\nUse --force to overwrite existing files, or choose a different output directory.`)
        return
      }
    }
    
    this.saveGeneratedFiles(fs)
    
    if (this.options.verbose) {
      console.log(`✅ Successfully wrote ${this._generatedComponents.size} files to disk`)
    }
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
      
      if (!this.options.verbose) {
        console.log(`📁 Saved: ${filePath}`)
      }
    })
    
    if (this.options.verbose) {
      console.log(`💾 Total files saved: ${this._generatedComponents.size}`)
    }
  }

  /**
   * Get current generation options
   */
  getGenerationOptions(): GeneratorOptions {
    return { ...this.options }
  }

  /**
   * Get available tags from the specification
   */
  getAvailableTags(): string[] {
    const endpointsByTag = this.extractor.extractEndpointsByTag()
    return Object.keys(endpointsByTag).sort()
  }

  /**
   * Get available endpoints from the specification
   */
  getAvailableEndpoints(tag?: string): Array<{path: string, method: string, tag: string}> {
    const endpoints: Array<{path: string, method: string, tag: string}> = []
    
    if (!this.spec.paths) return endpoints
    
    Object.entries(this.spec.paths).forEach(([path, pathItem]) => {
      if (!pathItem) return
      Object.entries(pathItem).forEach(([method, operation]) => {
        if (operation && typeof operation === 'object' && operation.tags) {
          const operationTag = operation.tags[0]
          if (!tag || operationTag === tag) {
            endpoints.push({
              path,
              method: method.toUpperCase(),
              tag: operationTag
            })
          }
        }
      })
    })
    
    return endpoints.sort((a, b) => {
      if (a.tag !== b.tag) return a.tag.localeCompare(b.tag)
      if (a.path !== b.path) return a.path.localeCompare(b.path)
      return a.method.localeCompare(b.method)
    })
  }
}
