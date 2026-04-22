const fs = require('fs');
const path = require('path');
function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const filePath = path.join(dir, file);
    if (fs.statSync(filePath).isDirectory()) {
      results = results.concat(walk(filePath));
    } else if (filePath.endsWith('.jsx')) {
      results.push(filePath);
    }
  }
  return results;
}
const files = walk('c:/Users/Admin/OneDrive/Desktop/Student Grade Mangement System/gradeflow/frontend/src');
let count = 0;
for (const file of files) {
  let content = fs.readFileSync(file, 'utf8');
  let original = content;
  
  content = content.replace(/className=(["`'])([^"`']+)\1/g, (match, quote, classes) => {
     if (classes.match(/(from-|bg-)(sky|teal|emerald|amber|indigo|rose|purple|blue|violet|primary)-[5-9]00/)) {
        let newClasses = classes
           .replace(/\btext-slate-800 dark:text-white\b/g, 'text-white')
           .replace(/\btext-slate-800 dark:text-slate-900 dark:text-white\/90\b/g, 'text-white/90');
        return 'className=' + quote + newClasses + quote;
     }
     return match;
  });

  if (content !== original) {
    fs.writeFileSync(file, content);
    count++;
  }
}
console.log('Restored text-white on colored buttons in ' + count + ' files');
