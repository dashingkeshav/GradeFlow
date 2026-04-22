const fs = require('fs');
const path = require('path');
function walk(dir) {
  let results = [];
  if (!fs.existsSync(dir)) return results;
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const filePath = path.join(dir, file);
    if (fs.statSync(filePath).isDirectory()) {
      results = results.concat(walk(filePath));
    } else if (filePath.endsWith('.jsx') || filePath.endsWith('.css')) {
      results.push(filePath);
    }
  }
  return results;
}
const files = walk('frontend/src');
let count = 0;
for (const file of files) {
  let content = fs.readFileSync(file, 'utf8');
  let original = content;
  content = content.replace(/sky-([\s"'\/\]>])/g, 'sky-500$1');
  content = content.replace(/teal-([\s"'\/\]>])/g, 'teal-500$1');
  content = content.replace(/emerald-([\s"'\/\]>])/g, 'emerald-500$1');
  content = content.replace(/amber-([\s"'\/\]>])/g, 'amber-500$1');
  // Specifically fix from-sky- to-teal-
  content = content.replace(/from-sky- to-teal-/g, 'from-sky-500 to-teal-500');
  
  if (content !== original) {
    fs.writeFileSync(file, content);
    count++;
  }
}
console.log('Fixed ' + count + ' files');
