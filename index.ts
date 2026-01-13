#!/usr/bin/env node
import fs from "fs"
import path from "path"
import { load as yamlLoad } from "js-yaml"
import { AutoComponentsGenerator } from "./src/AutoComponentsGenerator.js"
import { NodeFileSystem } from "./src/FileSystem.js"
import { OpenApiSpec } from "./src/types.js"
import { ONBOARDING_MESSAGE } from "./src/utils/consoleMessages.js"

const args: string[] = process.argv.slice(2)

interface CLIParams {
  input?: string
  output?: string
  help?: boolean
}

function printUsage(): void {
  console.log(ONBOARDING_MESSAGE)
}

function parseArgs(args: string[]): CLIParams {
  const parsed: CLIParams = {}

  if (args.length === 0 || args.includes("--help") || args.includes("-h")) {
    parsed.help = true
    return parsed
  }

  for (let i = 0; i < args.length; i++) {
    const arg = args[i]

    if (arg === "--help" || arg === "-h") {
      parsed.help = true
      continue
    }

    const value = args[i + 1]
    if (!value || value.startsWith("-")) {
      continue
    }

    if (arg === "--input" || arg === "-i") {
      parsed.input = value
      i++
    } else if (arg === "--output" || arg === "-o") {
      parsed.output = value
      i++
    }
  }

  return parsed
}

function validateArgs(params: CLIParams): string[] {
  const errors: string[] = []

  if (!params.input) {
    errors.push("--input is required")
  }

  if (!params.output) {
    errors.push("--output is required")
  }

  if (params.input && !fs.existsSync(params.input)) {
    errors.push(`Specification file not found: ${params.input}`)
  }

  if (params.input) {
    const ext = path.extname(params.input).toLowerCase()
    if (!['.yaml', '.yml', '.json'].includes(ext)) {
      errors.push(`Specification file must be YAML or JSON format, got: ${ext}`)
    }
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

async function generate(params: CLIParams): Promise<void> {
  console.log("🚀 Starting React TypeScript Code Generator...")
  console.log(`📄 Input spec: ${params.input}`)
  console.log(`📁 Output directory: ${params.output}`)
  console.log()

  console.log("📖 Loading OpenAPI specification...")
  const apiSpec = loadSpecFile(params.input!)
  console.log("✅ Spec loaded successfully")
  console.log()

  console.log("⚙️  Initializing generator with all components...")
  const generator = new AutoComponentsGenerator(apiSpec, params.output!)
  console.log("✅ Generator initialized")
  console.log()

  console.log("🔨 Generating components...")
  console.log("   • Hooks (List, Mutations, Options, Detail)")
  console.log("   • Stores (Zustand)")
  console.log("   • Forms (Modal/Standard/Stepper)")
  console.log("   • DataGrids")
  console.log("   • Pages (Single-Page/Multi-Page CRUD)")
  console.log("   • Routes (TanStack Router)")
  console.log()

  const generatedFiles = generator.generate()

  console.log()
  console.log(`✅ Generated ${generatedFiles.size} files`)
  console.log()

  console.log("💾 Writing files to disk...")
  const fileSystem = new NodeFileSystem()
  await generator.generateFiles(fileSystem)

  console.log()
  console.log("✅ All files saved successfully!")
  console.log()
  console.log("🎉 Generation completed!")
  console.log()
  console.log("📋 Summary:")
  console.log(`   Total files: ${generatedFiles.size}`)
  console.log(`   Output directory: ${params.output}`)
  console.log()
  console.log("💡 Next steps:")
  console.log("   1. Review generated files")
  console.log("   2. Add i18n translations")
  console.log("   3. Customize DataGrid renderCell if needed")
  console.log("   4. Test the generated components")
  console.log()
}

async function main(): Promise<void> {
  try {
    const params = parseArgs(args)

    if (params.help || args.length === 0) {
      printUsage()
      return
    }

    const validationErrors = validateArgs(params)
    if (validationErrors.length > 0) {
      console.error("❌ Validation errors:")
      validationErrors.forEach(error => console.error(`   • ${error}`))
      console.error()
      console.error("Run with --help for usage information")
      process.exit(1)
    }

    await generate(params)

  } catch (error: any) {
    console.error()
    console.error("❌ Error:", error.message)
    if (error.stack && process.env.DEBUG) {
      console.error("Stack trace:", error.stack)
    }
    console.error()
    process.exit(1)
  }
}

main()