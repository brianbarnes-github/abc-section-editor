const { build, context } = require('esbuild');
const path = require('path');
const fs = require('fs');

const isDev = process.env.NODE_ENV === 'development';

// Function to copy resources directory
function copyResources() {
  const srcDir = path.join(__dirname, '../resources');
  const destDir = path.join(__dirname, '../dist-electron/resources');
  
  if (fs.existsSync(srcDir)) {
    if (!fs.existsSync(destDir)) {
      fs.mkdirSync(destDir, { recursive: true });
    }
    
    const files = fs.readdirSync(srcDir);
    files.forEach(file => {
      const srcFile = path.join(srcDir, file);
      const destFile = path.join(destDir, file);
      fs.copyFileSync(srcFile, destFile);
    });
    console.log('Resources copied to dist-electron');
  }
}

const config = {
  entryPoints: [
    path.join(__dirname, 'main.ts'),
    path.join(__dirname, 'preload.ts')
  ],
  bundle: true,
  platform: 'node',
  target: 'node18',
  external: ['electron'],
  outdir: path.join(__dirname, '../dist-electron'),
  minify: !isDev,
};

if (isDev) {
  context(config).then(ctx => {
    ctx.watch();
    copyResources();
    console.log('Watching for changes...');
  });
} else {
  build(config).then(() => {
    copyResources();
  }).catch(() => process.exit(1));
}