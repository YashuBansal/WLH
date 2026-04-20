import fs from 'fs';
import path from 'path';

function walk(dir) {
  fs.readdirSync(dir).forEach(file => {
    const p = path.join(dir, file);
    if (fs.statSync(p).isDirectory()) {
      walk(p);
    } else if (p.endsWith('.tsx') || p.endsWith('.ts') || p.endsWith('.jsx') || p.endsWith('.js')) {
      let content = fs.readFileSync(p, 'utf8');
      
      const original = content;
      // Replace import { x } from 'pkg@version'
      content = content.replace(/(from\s+['"](?:@[\w.-]+\/)?[\w.-]+)@[^'"]+(['"])/g, '$1$2');
      // Replace import 'pkg@version'
      content = content.replace(/(import\s+['"](?:@[\w.-]+\/)?[\w.-]+)@[^'"]+(['"])/g, '$1$2');
      
      if (content !== original) {
        fs.writeFileSync(p, content);
        console.log(`Updated ${p}`);
      }
    }
  });
}

walk('./src');
console.log('Done fixing imports.');
