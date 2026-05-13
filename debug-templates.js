const fs = require('fs');
const path = require('path');

console.log('=== TEMPLATE DISCOVERY DEBUG ===');

const templatesDir = './src/theme/landing-page-2025/templates';
console.log('Templates directory:', path.resolve(templatesDir));

// Check if templates directory exists and is readable
try {
  const dirStats = fs.statSync(templatesDir);
  console.log('Templates directory exists:', dirStats.isDirectory());
  console.log('Directory permissions:', (dirStats.mode & parseInt('777', 8)).toString(8));
} catch (error) {
  console.error('Error accessing templates directory:', error.message);
}

// List all .hubl.html files
try {
  const files = fs.readdirSync(templatesDir);
  console.log('All files in templates directory:', files.length);

  const hublFiles = files.filter(file => file.endsWith('.hubl.html'));
  console.log('HubL template files found:', hublFiles.length);
  console.log('HubL files:', hublFiles);

  // Check each template file for metadata
  hublFiles.forEach(file => {
    try {
      const filePath = path.join(templatesDir, file);
      const content = fs.readFileSync(filePath, 'utf8');
      const frontmatterMatch = content.match(/<!--([\s\S]*?)-->/);

      console.log(`\n--- ${file} ---`);
      console.log('File size:', content.length, 'bytes');
      console.log('Has frontmatter:', !!frontmatterMatch);

      if (frontmatterMatch) {
        const frontmatter = frontmatterMatch[1];
        console.log('Frontmatter content:');
        console.log(frontmatter.trim());

        // Check for specific properties
        console.log('Has templateType:', frontmatter.includes('templateType'));
        console.log('Has isAvailableForNewContent:', frontmatter.includes('isAvailableForNewContent'));
        console.log('Has label:', frontmatter.includes('label'));
      }
    } catch (error) {
      console.error(`Error reading ${file}:`, error.message);
    }
  });

} catch (error) {
  console.error('Error reading templates directory:', error.message);
}

// Check if package.json and theme.json are accessible
try {
  const packageJson = JSON.parse(fs.readFileSync('./src/theme/landing-page-2025/package.json', 'utf8'));
  console.log('\npackage.json start script:', packageJson.scripts?.start);
} catch (error) {
  console.error('Error reading package.json:', error.message);
}

try {
  const themeJson = JSON.parse(fs.readFileSync('./src/theme/landing-page-2025/theme.json', 'utf8'));
  console.log('theme.json preview_path:', themeJson.preview_path);
} catch (error) {
  console.error('Error reading theme.json:', error.message);
}

console.log('\n=== END DEBUG ===');