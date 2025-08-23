#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Test suite for release validation
 */
const tests = [
  {
    name: 'Build Success',
    run: () => {
      try {
        execSync('npm run build', { stdio: 'pipe' });
        return { success: true };
      } catch (error) {
        return { success: false, message: 'Build failed' };
      }
    }
  },
  {
    name: 'CLI Help Command',
    run: () => {
      try {
        const output = execSync('node dist/index.js --help', { encoding: 'utf8' });
        if (!output.includes('React TypeScript Code Generator')) {
          return { success: false, message: 'Help output missing expected content' };
        }
        return { success: true };
      } catch (error) {
        return { success: false, message: 'Help command failed' };
      }
    }
  },
  {
    name: 'All CLI Commands Available',
    run: () => {
      const commands = ['generate', 'auto-components', 'by-tag', 'by-endpoint', 'list-tags', 'list-endpoints'];
      
      for (const command of commands) {
        try {
          const output = execSync(`node dist/index.js ${command} --help`, { encoding: 'utf8' });
          if (!output.includes('Usage:')) {
            return { success: false, message: `Command '${command}' help output invalid` };
          }
        } catch (error) {
          return { success: false, message: `Command '${command}' failed` };
        }
      }
      return { success: true };
    }
  },
  {
    name: 'Generation Types Validation',
    run: () => {
      try {
        const output = execSync('node dist/index.js generate --help', { encoding: 'utf8' });
        const requiredTypes = ['forms', 'hooks', 'stores', 'pages', 'components', 'all'];
        
        for (const type of requiredTypes) {
          if (!output.includes(type)) {
            return { success: false, message: `Generation type '${type}' not found in help` };
          }
        }
        return { success: true };
      } catch (error) {
        return { success: false, message: 'Generation types validation failed' };
      }
    }
  },
  {
    name: 'CLI Argument Parsing',
    run: () => {
      try {
        // Test that invalid commands are properly rejected
        try {
          execSync('node dist/index.js invalid-command', { stdio: 'pipe' });
          return { success: false, message: 'Invalid command was not rejected' };
        } catch (error) {
          // This should fail, which is correct
        }
        
        // Test that missing required args are properly detected
        try {
          execSync('node dist/index.js generate', { stdio: 'pipe' });
          return { success: false, message: 'Missing required args were not detected' };
        } catch (error) {
          // This should fail, which is correct
        }
        
        return { success: true };
      } catch (error) {
        return { success: false, message: 'Argument parsing test failed' };
      }
    }
  },
  {
    name: 'Package.json Integrity',
    run: () => {
      try {
        const packageJsonPath = path.join(__dirname, '../package.json');
        const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
        
        // Check required fields
        const requiredFields = ['name', 'version', 'description', 'main', 'bin'];
        for (const field of requiredFields) {
          if (!packageJson[field]) {
            return { success: false, message: `Missing required field: ${field}` };
          }
        }
        
        // Check version format
        if (!/^\d+\.\d+\.\d+$/.test(packageJson.version)) {
          return { success: false, message: 'Invalid version format' };
        }
        
        // Check scripts
        const requiredScripts = ['build', 'prerelease', 'prepare-release'];
        for (const script of requiredScripts) {
          if (!packageJson.scripts[script]) {
            return { success: false, message: `Missing required script: ${script}` };
          }
        }
        
        return { success: true };
      } catch (error) {
        return { success: false, message: 'Package.json validation failed' };
      }
    }
  },
  {
    name: 'AutoComponentsGenerator Configuration',
    run: () => {
      try {
        // Test that the generator can be instantiated without errors
        const testCode = `
          import { AutoComponentsGenerator } from './dist/src/AutoComponentsGenerator.js';
          const mockSpec = {
            openapi: "3.0.0",
            info: { title: "Test", version: "1.0.0" },
            paths: {}
          };
          const generator = new AutoComponentsGenerator(mockSpec, './test-output');
          console.log('✅ Generator instantiated successfully');
        `;
        
        fs.writeFileSync(path.join(__dirname, '../test-generator.js'), testCode);
        execSync('node test-generator.js', { stdio: 'pipe' });
        fs.unlinkSync(path.join(__dirname, '../test-generator.js'));
        
        return { success: true };
      } catch (error) {
        // Clean up test file if it exists
        try {
          fs.unlinkSync(path.join(__dirname, '../test-generator.js'));
        } catch {}
        
        return { success: false, message: `Generator instantiation failed: ${error.message}` };
      }
    }
  },
  {
    name: 'README.md Content',
    run: () => {
      try {
        const readmePath = path.join(__dirname, '../README.md');
        const readme = fs.readFileSync(readmePath, 'utf8');
        
        // Check for key sections
        const requiredSections = [
          'Enhanced CLI Commands',
          'CLI Commands Reference',
          'Advanced Usage Examples',
          'Highly Configurable Generation'
        ];
        
        for (const section of requiredSections) {
          if (!readme.includes(section)) {
            return { success: false, message: `README missing section: ${section}` };
          }
        }
        
        // Check for new CLI commands in documentation
        const newCommands = ['by-tag', 'by-endpoint', 'list-tags', 'list-endpoints'];
        for (const command of newCommands) {
          if (!readme.includes(command)) {
            return { success: false, message: `README missing command documentation: ${command}` };
          }
        }
        
        return { success: true };
      } catch (error) {
        return { success: false, message: 'README validation failed' };
      }
    }
  },
  {
    name: 'CHANGELOG.md Format',
    run: () => {
      try {
        const changelogPath = path.join(__dirname, '../CHANGELOG.md');
        const changelog = fs.readFileSync(changelogPath, 'utf8');
        
        // Check for proper changelog format
        if (!changelog.includes('# Changelog')) {
          return { success: false, message: 'Missing changelog header' };
        }
        
        // Check for version 4.0.0 entry
        if (!changelog.includes('## [4.0.0]')) {
          return { success: false, message: 'Missing version 4.0.0 entry' };
        }
        
        // Check for key features
        const keyFeatures = [
          'Highly Configurable Generation',
          'Tag-Specific Generation',
          'Endpoint-Specific Generation',
          'Modular Architecture'
        ];
        
        for (const feature of keyFeatures) {
          if (!changelog.includes(feature)) {
            return { success: false, message: `Changelog missing feature: ${feature}` };
          }
        }
        
        return { success: true };
      } catch (error) {
        return { success: false, message: 'Changelog validation failed' };
      }
    }
  }
];

/**
 * Run all tests
 */
function runTests() {
  console.log('🧪 Running Release Validation Tests');
  console.log('=====================================\n');
  
  let passed = 0;
  let failed = 0;
  const failures = [];
  
  tests.forEach((test, index) => {
    process.stdout.write(`${(index + 1).toString().padStart(2)}. ${test.name.padEnd(35)} `);
    
    try {
      const result = test.run();
      
      if (result.success) {
        console.log('✅ PASS');
        passed++;
      } else {
        console.log('❌ FAIL');
        console.log(`    ${result.message}`);
        failed++;
        failures.push({ name: test.name, message: result.message });
      }
    } catch (error) {
      console.log('❌ ERROR');
      console.log(`    ${error.message}`);
      failed++;
      failures.push({ name: test.name, message: error.message });
    }
  });
  
  console.log('\n=====================================');
  console.log(`📊 Test Results: ${passed} passed, ${failed} failed`);
  
  if (failed > 0) {
    console.log('\n❌ Failed Tests:');
    failures.forEach((failure, index) => {
      console.log(`${index + 1}. ${failure.name}: ${failure.message}`);
    });
    console.log('\n🔧 Please fix the failures before releasing.');
    process.exit(1);
  } else {
    console.log('\n✅ All tests passed! Ready for release.');
  }
}

runTests();