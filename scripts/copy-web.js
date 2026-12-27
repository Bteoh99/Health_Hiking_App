// Copies the web app (served from the repo root for GitHub Pages) into www/ for the Android build.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = path.join(root, 'www');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out);
for (const f of fs.readdirSync(root)) {
  if (/^(index\.html|manifest\.webmanifest|sw\.js|icon-.*\.png)$/.test(f)) fs.copyFileSync(path.join(root, f), path.join(out, f));
}
fs.cpSync(path.join(root, 'vendor'), path.join(out, 'vendor'), { recursive: true });
// Capacitor's plugin bridge, loaded by index.html only inside the Android app
fs.copyFileSync(path.join(root, 'node_modules/@capacitor/core/dist/capacitor.js'), path.join(out, 'capacitor.js'));
console.log('web files copied to www/');
