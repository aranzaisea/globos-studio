// Copies JSZip and the open-licence interface fonts from node_modules into app/ so the app runs fully offline.
// Run with `npm run vendor` after updating those packages.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), nm = path.join(root, 'node_modules');
fs.mkdirSync(path.join(root, 'app/vendor'), { recursive: true });
fs.copyFileSync(path.join(nm, 'jszip/dist/jszip.min.js'), path.join(root, 'app/vendor/jszip.min.js'));
for (const f of fs.readdirSync(path.join(root, 'app/fonts'))) {
  if (!f.endsWith('.woff2')) continue;
  const pkg = f.split(/-latin/)[0];
  fs.copyFileSync(path.join(nm, '@fontsource', pkg, 'files', f), path.join(root, 'app/fonts', f));
}
console.log('vendor ok');
