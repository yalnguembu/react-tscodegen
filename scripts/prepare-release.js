#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { execSync } from 'child_process';
import readline from 'readline';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const packageJsonPath = path.join(__dirname, '../package.json');

/**
 * Ask a question and get user input
 */
function askQuestion(query) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise(resolve => rl.question(query, ans => {
    rl.close();
    resolve(ans.trim());
  }));
}

/**
 * Display current version and suggest next version
 */
function getVersionInfo() {
  const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
  const currentVersion = packageJson.version;
  const [major, minor, patch] = currentVersion.split('.').map(Number);

  return {
    current: currentVersion,
    suggestions: {
      patch: `${major}.${minor}.${patch + 1}`,
      minor: `${major}.${minor + 1}.0`,
      major: `${major + 1}.0.0`
    }
  };
}

/**
 * Run pre-release checks
 */
async function runPreReleaseChecks() {
  console.log('🔍 Running pre-release checks...\n');
  
  try {
    execSync('node scripts/pre-release-check.js', { stdio: 'inherit' });
    console.log('\n✅ All pre-release checks passed!');
    return true;
  } catch (error) {
    console.log('\n❌ Pre-release checks failed. Please fix the issues before proceeding.');
    return false;
  }
}

/**
 * Show recent changes to help decide release type
 */
function showRecentChanges() {
  console.log('\n📋 Recent changes since last release:');
  console.log('=====================================');
  
  try {
    const changes = execSync('git log --oneline --since="2 weeks ago"', { encoding: 'utf8' });
    if (changes.trim()) {
      console.log(changes);
    } else {
      console.log('No recent changes found.');
    }
  } catch (error) {
    console.log('Could not retrieve git log.');
  }
  
  console.log('=====================================\n');
}

/**
 * Create release
 */
async function createRelease(releaseType) {
  console.log(`🚀 Creating ${releaseType} release...\n`);
  
  try {
    execSync(`node scripts/release.js ${releaseType}`, { stdio: 'inherit' });
    console.log(`\n✅ ${releaseType} release created successfully!`);
    return true;
  } catch (error) {
    console.log(`\n❌ Failed to create ${releaseType} release.`);
    return false;
  }
}

/**
 * Create GitHub release
 */
async function createGitHubRelease() {
  const createGitHub = await askQuestion('\n🐙 Create GitHub release? (Y/n): ');
  
  if (createGitHub.toLowerCase() === 'n' || createGitHub.toLowerCase() === 'no') {
    console.log('⏭️  Skipping GitHub release creation.');
    return;
  }
  
  console.log('📤 Creating GitHub release...\n');
  
  try {
    execSync('node scripts/github-release.js', { stdio: 'inherit' });
    console.log('\n✅ GitHub release created successfully!');
  } catch (error) {
    console.log('\n❌ Failed to create GitHub release. You can create it manually later.');
  }
}

/**
 * Main release preparation workflow
 */
async function main() {
  console.log('🎉 React TSCodeGen Release Preparation Tool');
  console.log('=============================================\n');
  
  // Show current version info
  const versionInfo = getVersionInfo();
  console.log(`📦 Current version: ${versionInfo.current}`);
  console.log(`📊 Suggested versions:`);
  console.log(`   • Patch (bug fixes): ${versionInfo.suggestions.patch}`);
  console.log(`   • Minor (new features): ${versionInfo.suggestions.minor}`);
  console.log(`   • Major (breaking changes): ${versionInfo.suggestions.major}`);
  
  // Show recent changes
  showRecentChanges();
  
  // Run pre-release checks
  const checksPass = await runPreReleaseChecks();
  if (!checksPass) {
    console.log('\n⚠️  Fix the issues above and run this script again.');
    process.exit(1);
  }
  
  // Ask for release type
  console.log('\n🎯 What type of release is this?');
  console.log('1. Patch (bug fixes, backward compatible)');
  console.log('2. Minor (new features, backward compatible)');
  console.log('3. Major (breaking changes)');
  console.log('4. Custom version');
  console.log('5. Cancel');
  
  const choice = await askQuestion('\nEnter your choice (1-5): ');
  
  let releaseType;
  switch (choice) {
    case '1':
      releaseType = 'patch';
      break;
    case '2':
      releaseType = 'minor';
      break;
    case '3':
      releaseType = 'major';
      break;
    case '4':
      const customVersion = await askQuestion('Enter custom version (e.g., 4.0.0): ');
      console.log('❌ Custom version not yet implemented. Please use standard release types.');
      process.exit(1);
    case '5':
      console.log('👋 Release cancelled.');
      process.exit(0);
    default:
      console.log('❌ Invalid choice. Please run the script again.');
      process.exit(1);
  }
  
  // Confirm the release
  const nextVersion = versionInfo.suggestions[releaseType];
  const confirm = await askQuestion(`\n❓ Create ${releaseType} release v${nextVersion}? (Y/n): `);
  
  if (confirm.toLowerCase() === 'n' || confirm.toLowerCase() === 'no') {
    console.log('👋 Release cancelled.');
    process.exit(0);
  }
  
  // Create the release
  const releaseSuccess = await createRelease(releaseType);
  if (!releaseSuccess) {
    process.exit(1);
  }
  
  // Optionally create GitHub release
  await createGitHubRelease();
  
  // Final instructions
  console.log('\n🎊 Release process completed!');
  console.log('\n📝 Next steps:');
  console.log('1. Review the generated CHANGELOG.md entry');
  console.log('2. Push the changes: git push origin main');
  console.log('3. Push the tags: git push --tags');
  console.log('4. Verify the GitHub release (if created)');
  console.log('5. Update any documentation or announce the release');
  
  console.log('\n🔗 Useful commands:');
  console.log(`   • Test CLI: npm run test:cli`);
  console.log(`   • Demo help: npm run demo:help`);
  console.log(`   • Demo generation: npm run demo:generate`);
}

main().catch(error => {
  console.error('❌ Error:', error);
  process.exit(1);
});