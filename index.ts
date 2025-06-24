#!/usr/bin/env node
import fs from 'fs';
import { load as yamlLoad } from 'js-yaml';
import { AutoComponentsGenerator } from './src/AutoComponentsGenerator.js';
import { NodeFileSystem } from './src/FileSystem.js';

// Simple CLI for auto-components generator
const args: string[] = process.argv.slice(2);

function printUsage(): void {
  console.log(`
Usage: node auto-components-cli.js --spec <path-to-spec> --outDir <output-directory>

Example:
  node auto-components-cli.js --spec ../spec.yml --outDir ../src

This will generate complete CRUD components for each OpenAPI tag.
  `);
}

interface CLIParams {
  spec?: string;
  outDir?: string;
}

function parseArgs(args: string[]): CLIParams {
  const parsed: CLIParams = {};
  for (let i = 0; i < args.length; i += 2) {
    const key = args[i]?.replace('--', '');
    const value = args[i + 1];
    if (key && value) {
      (parsed as any)[key] = value;
    }
  }
  return parsed;
}

async function main(): Promise<void> {
  try {
    if (args.includes('--help') || args.includes('-h') || args.length === 0) {
      printUsage();
      return;
    }

    const params = parseArgs(args);
    
    if (!params.spec || !params.outDir) {
      console.error('❌ Error: --spec and --outDir are required');
      printUsage();
      process.exit(1);
    }

    console.log('🚀 Starting Auto Components Generator...');
    console.log(`📄 Spec file: ${params.spec}`);
    console.log(`📁 Output directory: ${params.outDir}`);

    // Load and parse the OpenAPI spec file
    const specContent: string = fs.readFileSync(params.spec, 'utf8');
    let apiSpec: any;
    
    if (params.spec.endsWith('.yaml') || params.spec.endsWith('.yml')) {
      apiSpec = yamlLoad(specContent);
    } else if (params.spec.endsWith('.json')) {
      apiSpec = JSON.parse(specContent);
    } else {
      throw new Error('Spec file must be YAML or JSON format (.yaml, .yml, or .json)');
    }

    console.log('✅ Spec loaded successfully');

    // Create the generator
    const generator = new AutoComponentsGenerator(apiSpec, params.outDir);
    console.log('✅ Generator created successfully');

    // Generate components
    const generatedFiles: Map<string, string> = generator.generate();
    console.log(`✅ Generated ${generatedFiles.size} files:`);

    // List generated files
    generatedFiles.forEach((content: string, filePath: string) => {
      console.log(`  📄 ${filePath}`);
    });

    // Save files to disk
    const fileSystem = new NodeFileSystem();
    await generator.generateFiles(fileSystem);

    console.log('✅ Files saved successfully');
    console.log('🎉 Auto-components generation completed!');

  } catch (error: any) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

main();
