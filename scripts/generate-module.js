// generate-module.mjs (or generate-module.js if "type": "module")
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Helper to handle __dirname in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const moduleName = process.argv[2];

if (!moduleName) {
  console.error('Please provide a module name. Example: node generate-module.js user');
  process.exit(1);
}

const pascalName = moduleName.charAt(0).toUpperCase() + moduleName.slice(1);

// Paths
const basePath = path.join(__dirname, '..', 'src');
const folders = ['controllers', 'models', 'services', 'routes'];

// Templates using ES Modules
const templates = {
  controller: `export const get${pascalName} = (req, res) => {
  res.send('${moduleName} controller works!');
};`,

  model: `// ${moduleName}.model.js
import mongoose from 'mongoose';

const ${pascalName}Schema = new mongoose.Schema({
  name: String
});

export const ${pascalName} = mongoose.model('${pascalName}', ${pascalName}Schema);`,

  service: `// ${moduleName}.service.js
export const get${pascalName} = async () => {
  return '${moduleName} service result';
};`,

  route: `// ${moduleName}.routes.js
import { Router } from 'express';
import { get${pascalName} } from '../controllers/${moduleName}.controller.js';

const router = Router();

router.get('/', get${pascalName});

export default router;`
};

// Ensure folders exist
folders.forEach((folder) => {
  const folderPath = path.join(basePath, folder);
  if (!fs.existsSync(folderPath)) {
    fs.mkdirSync(folderPath, { recursive: true });
  }
});

// Create files
folders.forEach((folder) => {
  const filePath = path.join(basePath, folder, `${moduleName}.${folder.slice(0, -1)}.js`);
  const content = templates[folder.slice(0, -1)];
  fs.writeFileSync(filePath, content);
  console.log(`✅ Created: ${filePath}`);
});

// Update index.js in each folder
folders.forEach((folder) => {
  const indexPath = path.join(basePath, folder, 'index.js');
  const importName = `${moduleName}${folder === 'routes' ? 'Routes' : ''}`;
  const importLine = `import ${importName} from './${moduleName}.${folder.slice(0, -1)}.js';`;
  const exportLine = `  ${importName},`;

  let indexContent = fs.existsSync(indexPath) ? fs.readFileSync(indexPath, 'utf8') : '';

  if (!indexContent.includes(importLine)) {
    indexContent = `${importLine}\n${indexContent}`;
  }

  if (!indexContent.includes('export default')) {
    indexContent += `\nexport default {\n${exportLine}\n};\n`;
  } else {
    indexContent = indexContent.replace(/export\s+default\s+{([\s\S]*?)}/, (match, body) => {
      const exports = body.trim().split('\n').map(l => l.trim()).filter(Boolean);
      if (!exports.includes(exportLine.trim())) {
        exports.push(exportLine.trim());
      }
      return `export default {\n  ${exports.join('\n  ')}\n};`;
    });
  }

  fs.writeFileSync(indexPath, indexContent);
  console.log(`🔁 Updated: ${indexPath}`);
});

// Final reminder
console.log(`\n💡 In your app.js, register the route like this (if not using route index):`);
console.log(`import ${moduleName}Routes from './routes/${moduleName}.routes.js';`);
console.log(`app.use('/api/${moduleName}', ${moduleName}Routes);`);
