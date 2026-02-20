const fs = require('fs');
const path = require('path');

// Minimal 1x1 transparent PNG (valid for icon/splash/adaptive-icon placeholder)
const MINIMAL_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const buffer = Buffer.from(MINIMAL_PNG_BASE64, 'base64');

const assetsDir = path.join(__dirname, '..', 'assets');
const files = ['icon.png', 'splash-icon.png', 'adaptive-icon.png'];

if (!fs.existsSync(assetsDir)) {
  fs.mkdirSync(assetsDir, { recursive: true });
}

for (const file of files) {
  const filePath = path.join(assetsDir, file);
  fs.writeFileSync(filePath, buffer);
  console.log('Created', filePath);
}
