import { BaseGenerator } from "./BaseGenerator.js"
import { FileSystemAPI } from "./FileSystem.js"
import { OpenApiSpec } from "./types.js"
import path from "path"
import { EndpointExtractor, EndpointTreeNode } from "./generators/ExtractorUtils.js"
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
   * Main generation method using tree-based endpoint traversal
   */
  generate(): Map<string, string> {
    console.log("🚀 Generating auto components using tree-based traversal...")
    this._generatedComponents.clear()

    const endpointTree = this.extractor.buildEndpointTree()
    const pathGroupsFromTree = new Map<string, Map<string, any>>()
    
    console.log("🌳 Traversing endpoint tree structure...")
    endpointTree.traverse((node: EndpointTreeNode, depth: number) => {
      const indent = '  '.repeat(depth)
      
      if (node.isLeaf && node.endpoint && node.tag) {
        console.log(`${indent}📋 Found endpoint: ${node.endpoint.method} ${node.endpoint.path} [${node.tag}]`)
        
        const pathKey = this.extractPathKey(node.endpoint.path)
        if (!pathGroupsFromTree.has(pathKey)) {
          pathGroupsFromTree.set(pathKey, new Map())
        }
        
        const pathGroup = pathGroupsFromTree.get(pathKey)!
        if (!pathGroup.has(node.tag)) {
          pathGroup.set(node.tag, {})
        }
        
        const tagGroup = pathGroup.get(node.tag)
        this.categorizeEndpointInTree(tagGroup, node.endpoint, node.endpoint.method, node.endpoint.path)
      } else if (!node.isLeaf) {
        console.log(`${indent}📁 Directory: ${node.path || 'root'}`)
      }
    })

    const pathKeys = Array.from(pathGroupsFromTree.keys())
    console.log(`📊 Collected ${pathKeys.length} API path structures: ${pathKeys.join(", ")}`)

    pathGroupsFromTree.forEach((tagGroups, pathKey) => {
      console.log(`🛤️  Processing path structure: ${pathKey}`)
      
      tagGroups.forEach((endpoints, tag) => {
        console.log(`  🏷️  Processing tag: ${tag} for path: ${pathKey}`)
        
        const schemas = this.extractor.extractSchemasForTag(tag, endpoints)
        
        const context: GenerationContext = {
          tag,
          endpoints,
          schemas,
          pathKey: pathKey
        }

        const applicableGenerators = this.registry.getApplicableGenerators(context)
        console.log(`    ⚙️  Running ${applicableGenerators.length} generators for ${tag} on path ${pathKey}`)

        applicableGenerators.forEach(generator => {
          try {
            const generatedFiles = generator.generate(context)
            
            generatedFiles.forEach(file => {
              this._generatedComponents.set(file.path, file.content)
              console.log(`    ✅ Generated: ${file.path}`)
            })
          } catch (error) {
            console.error(`    ❌ Error generating files with ${generator.constructor.name} for tag ${tag} on path ${pathKey}:`, error)
          }
        })
      })
    })

    console.log(`🎉 Tree-based generation complete! Created ${this._generatedComponents.size} files`)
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
   * Get available tags from the specification using tree traversal
   */
  getAvailableTags(): string[] {
    const endpointTree = this.extractor.buildEndpointTree()
    const tags = new Set<string>()
    
    endpointTree.traverse((node: EndpointTreeNode) => {
      if (node.isLeaf && node.tag) {
        tags.add(node.tag)
      }
    })
    
    return Array.from(tags).sort()
  }

  /**
   * Get available endpoints from the specification using tree traversal
   */
  getAvailableEndpoints(tag?: string): Array<{path: string, method: string, tag: string}> {
    const endpointTree = this.extractor.buildEndpointTree()
    const endpoints: Array<{path: string, method: string, tag: string}> = []
    
    endpointTree.traverse((node: EndpointTreeNode) => {
      if (node.isLeaf && node.endpoint && node.tag) {
        if (!tag || node.tag === tag) {
          endpoints.push({
            path: node.endpoint.path,
            method: node.endpoint.method,
            tag: node.tag
          })
        }
      }
    })
    
    return endpoints.sort((a, b) => {
      if (a.tag !== b.tag) return a.tag.localeCompare(b.tag)
      if (a.path !== b.path) return a.path.localeCompare(b.path)
      return a.method.localeCompare(b.method)
    })
  }

  /**
   * Extract the main API resource path key from a full endpoint path
   */
  private extractPathKey(fullPath: string): string {
    const segments = fullPath.replace(/^\//, '').split('/')
    
    // For paths like /api/users, /api/users/{id}, /api/users/search
    // Extract the main resource name (e.g., 'users')
    if (segments.length >= 2 && segments[0] === 'api') {
      return segments[1].replace(/[{}\[\]]/g, '') // Remove parameter brackets
    }
    
    // For the actual spec patterns like /basic-users, /club-staff, /document-types
    // Use the full path as the key (minus parameters)
    const mainSegment = segments[0] || 'unknown'
    return mainSegment.replace(/[{}\[\]]/g, '') // Remove parameter brackets
  }

  /**
   * Helper method to categorize endpoints in tree structure
   */
  private categorizeEndpointInTree(
    endpointGroup: any,
    endpoint: any,
    method: string,
    path: string
  ): void {
    switch (method) {
      case "POST":
        if (/\/search$/.test(path)) {
          endpointGroup.search = endpoint
        } else if (/^\/[\w-]+$/.test(path) && !path.includes('{')) {
          // Match paths like /basic-users, /clubs, /coaches, etc. (but not paths with parameters)
          endpointGroup.create = endpoint
        } else if (/^\/[\w-]+\/[\w-]+$/.test(path) && !path.includes('{')) {
          // Match paths like /club-staff, /document-types, etc.
          endpointGroup.create = endpoint
        }
        break
      
      case "PUT":
      case "PATCH":
        if (/\/[{]id[}]$/.test(path)) {
          endpointGroup.update = endpoint
        }
        break
      
      case "GET":
        if (/\/detail\/[{]id[}]$/.test(path)) {
          endpointGroup.details = endpoint
        } else if (/\/[{]id[}]$/.test(path)) {
          endpointGroup.getById = endpoint
        } else if (/\/dropdown$/.test(path)) {
          endpointGroup.dropdown = endpoint
        } else if (/^\/[\w-]+$/.test(path) || /\/list$/.test(path)) {
          endpointGroup.list = endpoint
        }
        break
    }
  }
}
