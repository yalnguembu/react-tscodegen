#!/usr/bin/env node
import fs from "fs"
import path from "path"
import { load as yamlLoad } from "js-yaml"
import { AutoComponentsGenerator } from "./src/AutoComponentsGenerator.js"
import { NodeFileSystem } from "./src/FileSystem.js"
import { OpenApiSpec } from "./src/types.js"

const args: string[] = process.argv.slice(2)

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

interface CLIParams {
  command?: string
  spec?: string
  outDir?: string
  tag?: string
  endpoint?: string
  types?: string[]
  prefix?: string
  suffix?: string
  dryRun?: boolean
  verbose?: boolean
  force?: boolean
  config?: string
  template?: string
  exclude?: string[]
  include?: string[]
  help?: boolean
}

interface Command {
  name: string
  description: string
  requiredArgs: string[]
  optionalArgs: string[]
  examples: string[]
}

type GenerationType = 'forms' | 'hooks' | 'stores' | 'pages' | 'components' | 'all'

const GENERATION_TYPES: Record<GenerationType, string> = {
  'forms': 'Generate form components (create/edit forms)',
  'hooks': 'Generate React Query hooks for API interactions',
  'stores': 'Generate state management stores',
  'pages': 'Generate page components (list, details pages)',
  'components': 'Generate all UI components',
  'all': 'Generate all component types'
}

const COMMANDS: Record<string, Command> = {
  "version": {
    name: "version",
    description: "Show the current version",
    requiredArgs: [],
    optionalArgs: [],
    examples: ["version"]
  },
  "generate": {
    name: "generate",
    description: "Generate components with fine-grained control",
    requiredArgs: ["--spec", "--outDir"],
    optionalArgs: ["--tag", "--endpoint", "--types", "--prefix", "--suffix", "--config", "--template", "--exclude", "--include", "--dry-run", "--verbose", "--force"],
    examples: [
      "generate --spec api.yml --outDir ./src --types hooks,forms",
      "generate --spec api.yml --outDir ./src --tag User --types forms",
      "generate --spec api.yml --outDir ./src --endpoint /api/users --types hooks",
      "generate --spec api.yml --outDir ./src --tag Product --exclude stores"
    ]
  },
  "auto-components": {
    name: "auto-components",
    description: "Generate complete CRUD components for all or specific tags",
    requiredArgs: ["--spec", "--outDir"],
    optionalArgs: ["--tag", "--exclude", "--include", "--prefix", "--suffix", "--dry-run", "--verbose", "--force"],
    examples: [
      "auto-components --spec api.yml --outDir ./src",
      "auto-components --spec api.yml --outDir ./src --tag User",
      "auto-components --spec api.yml --outDir ./src --exclude stores,pages"
    ]
  },
  "by-tag": {
    name: "by-tag",
    description: "Generate components for a specific OpenAPI tag",
    requiredArgs: ["--spec", "--outDir", "--tag"],
    optionalArgs: ["--types", "--prefix", "--suffix", "--config", "--template", "--dry-run", "--verbose", "--force"],
    examples: [
      "by-tag --spec api.yml --outDir ./src --tag User",
      "by-tag --spec api.yml --outDir ./src --tag Product --types hooks,forms"
    ]
  },
  "by-endpoint": {
    name: "by-endpoint",
    description: "Generate components for a specific API endpoint",
    requiredArgs: ["--spec", "--outDir", "--endpoint"],
    optionalArgs: ["--types", "--prefix", "--suffix", "--config", "--template", "--dry-run", "--verbose", "--force"],
    examples: [
      "by-endpoint --spec api.yml --outDir ./src --endpoint '/api/users'",
      "by-endpoint --spec api.yml --outDir ./src --endpoint '/api/products/{id}' --types hooks"
    ]
  },
  "list-tags": {
    name: "list-tags",
    description: "List all available tags from OpenAPI specification",
    requiredArgs: ["--spec"],
    optionalArgs: [],
    examples: ["list-tags --spec api.yml"]
  },
  "list-endpoints": {
    name: "list-endpoints",
    description: "List all available endpoints from OpenAPI specification",
    requiredArgs: ["--spec"],
    optionalArgs: ["--tag"],
    examples: [
      "list-endpoints --spec api.yml",
      "list-endpoints --spec api.yml --tag User"
    ]
  }
}

function printUsage(command?: string): void {
  if (command && COMMANDS[command]) {
    const cmd = COMMANDS[command]
    console.log(`\n${cmd.name} - ${cmd.description}\n`)
    console.log(`Usage: node index.js ${cmd.name} ${cmd.requiredArgs.join(' ')} [options]\n`)
    console.log('Required Arguments:')
    cmd.requiredArgs.forEach(arg => {
      console.log(`  ${arg.padEnd(20)} ${getArgDescription(arg)}`)
    })
    if (cmd.optionalArgs.length > 0) {
      console.log('\nOptional Arguments:')
      cmd.optionalArgs.forEach(arg => {
        console.log(`  ${arg.padEnd(20)} ${getArgDescription(arg)}`)
      })
    }
    console.log('\nExamples:')
    cmd.examples.forEach(example => {
      console.log(`  node index.js ${example}`)
    })
    return
  }
  
  console.log(`\nReact TypeScript Code Generator\n`)
  console.log('A highly configurable OpenAPI-to-TypeScript/React code generator\n')
  console.log('Usage: node index.js <command> [options]\n')
  console.log('Commands:')
  
  Object.values(COMMANDS).forEach(cmd => {
    console.log(`  ${cmd.name.padEnd(15)} ${cmd.description}`)
  })
  
  console.log(`\nGeneration Types (for --types option):`)  
  Object.entries(GENERATION_TYPES).forEach(([key, desc]) => {
    console.log(`  ${key.padEnd(12)} ${desc}`)
  })
  
  console.log(`\nGlobal Options:
  --spec <path>     Path to OpenAPI specification file (YAML or JSON)
  --outDir <path>   Output directory for generated files
  --tag <name>      Target specific OpenAPI tag
  --endpoint <path> Target specific API endpoint path
  --types <list>    Comma-separated list of generation types (${Object.keys(GENERATION_TYPES).join(', ')})
  --prefix <string> Add prefix to generated file names
  --suffix <string> Add suffix to generated file names  
  --config <path>   Path to configuration file
  --template <path> Path to custom template directory
  --exclude <list>  Comma-separated list of types to exclude
  --include <list>  Comma-separated list of types to include (overrides exclude)
  --dry-run         Show what would be generated without creating files
  --verbose, -v     Enable verbose logging
  --force           Overwrite existing files without confirmation
  --help, -h        Show this help message\n`)
  
  console.log('Examples:')
  console.log('  node index.js generate --spec api.yml --outDir ./src --types hooks,forms')
  console.log('  node index.js by-tag --spec api.yml --outDir ./src --tag User')
  console.log('  node index.js by-endpoint --spec api.yml --outDir ./src --endpoint "/api/users"')
  console.log('  node index.js list-tags --spec api.yml')
  console.log('  node index.js auto-components --spec api.yml --outDir ./src --exclude stores\n')
  console.log('For command-specific help: node index.js <command> --help\n')
}

function getArgDescription(arg: string): string {
  const descriptions: Record<string, string> = {
    '--spec': 'Path to OpenAPI specification file',
    '--outDir': 'Output directory for generated files',
    '--tag': 'OpenAPI tag to target for generation',
    '--endpoint': 'API endpoint path to target for generation',
    '--types': 'Generation types: ' + Object.keys(GENERATION_TYPES).join(', '),
    '--prefix': 'Prefix for generated file names',
    '--suffix': 'Suffix for generated file names',
    '--config': 'Path to configuration file',
    '--template': 'Path to custom template directory',
    '--exclude': 'Types to exclude from generation',
    '--include': 'Types to include in generation',
    '--dry-run': 'Preview generation without creating files',
    '--verbose': 'Enable detailed logging',
    '--force': 'Overwrite existing files'
  }
  return descriptions[arg] || 'No description available'
}

function parseArgs(args: string[]): CLIParams {
  const parsed: CLIParams = {}
  
  if (args.length === 0 || args.includes("--help") || args.includes("-h")) {
    parsed.help = true
    // Check if help is for a specific command
    const commandIndex = args.findIndex(arg => !arg.startsWith('--'))
    if (commandIndex !== -1 && COMMANDS[args[commandIndex]]) {
      parsed.command = args[commandIndex]
    }
    return parsed
  }
  
  // First argument should be the command
  const firstArg = args[0]
  if (firstArg && !firstArg.startsWith("--")) {
    parsed.command = firstArg
    args = args.slice(1)
  }
  
  // Parse remaining arguments
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (!arg.startsWith('--')) continue
    
    const key = arg.replace('--', '')
    
    // Handle boolean flags
    if (['dry-run', 'verbose', 'force', 'help'].includes(key)) {
      if (key === 'dry-run') parsed.dryRun = true
      else if (key === 'verbose') parsed.verbose = true
      else if (key === 'force') parsed.force = true
      else if (key === 'help') parsed.help = true
      continue
    }
    
    // Handle -v as verbose shorthand
    if (arg === '-v') {
      parsed.verbose = true
      continue
    }
    
    // Handle arguments with values
    const value = args[i + 1]
    if (!value || value.startsWith('--')) {
      continue
    }
    
    // Handle comma-separated lists
    if (['types', 'exclude', 'include'].includes(key)) {
      (parsed as any)[key] = value.split(',').map(s => s.trim())
    } else {
      (parsed as any)[key] = value
    }
    
    i++ // Skip the value in next iteration
  }
  
  return parsed
}

function validateArgs(params: CLIParams): string[] {
  const errors: string[] = []
  
  if (!params.command) {
    errors.push("Command is required")
    return errors
  }
  
  const command = COMMANDS[params.command]
  if (!command) {
    errors.push(`Unknown command: ${params.command}. Available commands: ${Object.keys(COMMANDS).join(", ")}`)
    return errors
  }
  
  // Check required arguments
  command.requiredArgs.forEach(arg => {
    const key = arg.replace("--", "")
    if (!(key in params) || !params[key as keyof CLIParams]) {
      errors.push(`${arg} is required for command '${params.command}'`)
    }
  })
  
  // Validate spec file exists
  if (params.spec && !fs.existsSync(params.spec)) {
    errors.push(`Specification file not found: ${params.spec}`)
  }
  
  // Validate spec file format
  if (params.spec) {
    const ext = path.extname(params.spec).toLowerCase()
    if (!['.yaml', '.yml', '.json'].includes(ext)) {
      errors.push(`Specification file must be YAML or JSON format (.yaml, .yml, or .json), got: ${ext}`)
    }
  }
  
  // Validate types parameter
  if (params.types) {
    const invalidTypes = params.types.filter(type => !Object.keys(GENERATION_TYPES).includes(type as GenerationType))
    if (invalidTypes.length > 0) {
      errors.push(`Invalid generation types: ${invalidTypes.join(', ')}. Available types: ${Object.keys(GENERATION_TYPES).join(', ')}`)
    }
  }
  
  // Validate exclude parameter
  if (params.exclude) {
    const invalidTypes = params.exclude.filter(type => !Object.keys(GENERATION_TYPES).includes(type as GenerationType))
    if (invalidTypes.length > 0) {
      errors.push(`Invalid exclude types: ${invalidTypes.join(', ')}. Available types: ${Object.keys(GENERATION_TYPES).join(', ')}`)
    }
  }
  
  // Validate include parameter
  if (params.include) {
    const invalidTypes = params.include.filter(type => !Object.keys(GENERATION_TYPES).includes(type as GenerationType))
    if (invalidTypes.length > 0) {
      errors.push(`Invalid include types: ${invalidTypes.join(', ')}. Available types: ${Object.keys(GENERATION_TYPES).join(', ')}`)
    }
  }
  
  // Validate output directory is writable (if not dry-run)
  if (params.outDir && !params.dryRun) {
    try {
      if (!fs.existsSync(params.outDir)) {
        fs.mkdirSync(params.outDir, { recursive: true })
      }
      // Test write permission
      const testFile = path.join(params.outDir, '.write-test')
      fs.writeFileSync(testFile, '')
      fs.unlinkSync(testFile)
    } catch (error) {
      errors.push(`Output directory is not writable: ${params.outDir}`)
    }
  }
  
  // Validate config file exists
  if (params.config && !fs.existsSync(params.config)) {
    errors.push(`Configuration file not found: ${params.config}`)
  }
  
  // Validate template directory exists
  if (params.template && !fs.existsSync(params.template)) {
    errors.push(`Template directory not found: ${params.template}`)
  }
  
  return errors
}

function loadSpecFile(specPath: string): OpenApiSpec {
  try {
    const specContent: string = fs.readFileSync(specPath, "utf8")
    const ext = path.extname(specPath).toLowerCase()
    
    if (ext === ".yaml" || ext === ".yml") {
      return yamlLoad(specContent) as OpenApiSpec
    } else if (ext === ".json") {
      return JSON.parse(specContent) as OpenApiSpec
    } else {
      throw new Error(`Unsupported file format: ${ext}`)
    }
  } catch (error: any) {
    if (error.code === 'ENOENT') {
      throw new Error(`Specification file not found: ${specPath}`)
    }
    throw new Error(`Failed to load specification file: ${error.message}`)
  }
}

function logVerbose(message: string, verbose?: boolean): void {
  if (verbose) {
    console.log(`🔍 ${message}`)
  }
}

function getGenerationTypes(params: CLIParams): GenerationType[] {
  // If include is specified, use only included types
  if (params.include && params.include.length > 0) {
    return params.include as GenerationType[]
  }
  
  // If types is specified, use those types
  if (params.types && params.types.length > 0) {
    let types = params.types as GenerationType[]
    
    // Remove excluded types
    if (params.exclude && params.exclude.length > 0) {
      types = types.filter(type => !params.exclude!.includes(type))
    }
    
    return types
  }
  
  // Default to all types, minus excluded ones
  let allTypes = Object.keys(GENERATION_TYPES) as GenerationType[]
  
  if (params.exclude && params.exclude.length > 0) {
    allTypes = allTypes.filter(type => !params.exclude!.includes(type))
  }
  
  return allTypes
}

async function listTags(params: CLIParams): Promise<void> {
  console.log("📋 Listing OpenAPI tags...")
  
  const apiSpec = loadSpecFile(params.spec!)
  const tags = new Set<string>()
  
  if (apiSpec.paths) {
    Object.values(apiSpec.paths).forEach(pathItem => {
      if (!pathItem) return
      Object.values(pathItem).forEach(operation => {
        if (operation && operation.tags) {
          operation.tags.forEach(tag => tags.add(tag))
        }
      })
    })
  }
  
  if (tags.size === 0) {
    console.log("❌ No tags found in the OpenAPI specification")
    return
  }
  
  console.log(`\n📌 Found ${tags.size} tags:`)  
  Array.from(tags).sort().forEach(tag => {
    console.log(`  • ${tag}`)
  })
  console.log()
}

async function listEndpoints(params: CLIParams): Promise<void> {
  console.log("📋 Listing API endpoints...")
  
  const apiSpec = loadSpecFile(params.spec!)
  const endpoints: Array<{path: string, method: string, tag?: string, summary?: string}> = []
  
  if (apiSpec.paths) {
    Object.entries(apiSpec.paths).forEach(([path, pathItem]) => {
      if (!pathItem) return
      Object.entries(pathItem).forEach(([method, operation]) => {
        if (operation && typeof operation === 'object') {
          const tag = operation.tags?.[0]
          if (!params.tag || tag === params.tag) {
            endpoints.push({
              path,
              method: method.toUpperCase(),
              tag,
              summary: operation.summary
            })
          }
        }
      })
    })
  }
  
  if (endpoints.length === 0) {
    const tagFilter = params.tag ? ` for tag '${params.tag}'` : ''
    console.log(`❌ No endpoints found${tagFilter}`)
    return
  }
  
  const tagFilter = params.tag ? ` (filtered by tag '${params.tag}')` : ''
  console.log(`\n🔗 Found ${endpoints.length} endpoints${tagFilter}:`)  
  
  endpoints.forEach(endpoint => {
    const tag = endpoint.tag ? ` [${endpoint.tag}]` : ''
    const summary = endpoint.summary ? ` - ${endpoint.summary}` : ''
    console.log(`  ${endpoint.method.padEnd(6)} ${endpoint.path}${tag}${summary}`)
  })
  console.log()
}

async function runConfigurableGenerator(params: CLIParams): Promise<void> {
  const generationTypes = getGenerationTypes(params)
  
  console.log("🚀 Starting Configurable Generator...")
  console.log(`📄 Spec file: ${params.spec}`)
  console.log(`📁 Output directory: ${params.outDir}`)
  
  if (params.tag) console.log(`🏷️  Target tag: ${params.tag}`)
  if (params.endpoint) console.log(`🔗 Target endpoint: ${params.endpoint}`)
  if (params.prefix) console.log(`📝 File prefix: ${params.prefix}`)
  if (params.suffix) console.log(`📝 File suffix: ${params.suffix}`)
  
  console.log(`🎯 Generation types: ${generationTypes.join(', ')}`)
  
  if (params.dryRun) {
    console.log("🏃 DRY RUN MODE - No files will be created")
  }
  
  logVerbose("Loading OpenAPI specification...", params.verbose)
  const apiSpec = loadSpecFile(params.spec!)
  console.log("✅ Spec loaded successfully")
  
  logVerbose("Creating generator instance...", params.verbose)
  const generator = new AutoComponentsGenerator(apiSpec, params.outDir!)
  
  // Configure the generator based on parameters
  generator.setGenerationOptions({
    targetTag: params.tag,
    targetEndpoint: params.endpoint,
    generationTypes,
    filePrefix: params.prefix,
    fileSuffix: params.suffix,
    dryRun: params.dryRun,
    verbose: params.verbose,
    force: params.force
  })
  
  console.log("✅ Generator configured successfully")
  
  logVerbose("Starting file generation...", params.verbose)
  const generatedFiles = generator.generate()
  
  if (params.dryRun) {
    console.log(`\n📋 Would generate ${generatedFiles.size} files:`)
    generatedFiles.forEach((content: string, filePath: string) => {
      console.log(`  📄 ${filePath}`)
    })
    console.log("\n✅ Dry run completed - no files were created")
    return
  }
  
  console.log(`✅ Generated ${generatedFiles.size} files:`)  
  generatedFiles.forEach((content: string, filePath: string) => {
    console.log(`  📄 ${filePath}`)
  })
  
  logVerbose("Saving files to disk...", params.verbose)
  const fileSystem = new NodeFileSystem()
  await generator.generateFiles(fileSystem)
  
  console.log("✅ Files saved successfully")
  console.log("🎉 Generation completed!")
}

async function showVersion(): Promise<void> {
  // Read version from package.json
  const packageJsonPath = path.resolve(process.cwd(), 'package.json')
  try {
    const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'))
    console.log(`react-tscodegen v${packageJson.version}`)
    console.log('A highly configurable OpenAPI-to-TypeScript/React code generator')
  } catch (error) {
    console.log('react-tscodegen (version unknown)')
  }
}

async function executeCommand(params: CLIParams): Promise<void> {
  switch (params.command) {
    case "version":
      await showVersion()
      break
    case "generate":
    case "auto-components":
    case "by-tag":
    case "by-endpoint":
      await runConfigurableGenerator(params)
      break
    case "list-tags":
      await listTags(params)
      break
    case "list-endpoints":
      await listEndpoints(params)
      break
    default:
      throw new Error(`Unknown command: ${params.command}`)
  }
}

async function main(): Promise<void> {
  try {
    const params = parseArgs(args)
    
    if (params.help || args.length === 0) {
      printUsage(params.command)
      return
    }
    
    const validationErrors = validateArgs(params)
    if (validationErrors.length > 0) {
      console.error("❌ Validation errors:")
      validationErrors.forEach(error => console.error(`  • ${error}`))
      console.error(`\nRun 'node index.js --help' or 'node index.js ${params.command} --help' for usage information.`)
      process.exit(1)
    }
    
    // Show configuration summary in verbose mode
    if (params.verbose) {
      console.log("🔧 Configuration:")
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && key !== 'help') {
          console.log(`  ${key}: ${Array.isArray(value) ? value.join(', ') : value}`)
        }
      })
      console.log()
    }
    
    await executeCommand(params)
    
  } catch (error: any) {
    console.error("❌ Error:", error.message)
    if (error.stack && process.env.DEBUG) {
      console.error("Stack trace:", error.stack)
    }
    process.exit(1)
  }
}

main()