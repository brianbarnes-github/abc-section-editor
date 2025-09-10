# Wine Setup for Windows Installer Creation

If you want to create Windows installers from Linux, you can install Wine:

## Ubuntu/Debian
```bash
sudo apt update
sudo apt install wine
```

## After Wine Installation
```bash
npm run build:win-installer
```

This will create:
- `release/ABC Section Editor Setup 1.0.0.exe`

## Alternative: GitHub Actions
You can also set up GitHub Actions to build Windows installers automatically. Create `.github/workflows/build.yml`:

```yaml
name: Build

on: [push, pull_request]

jobs:
  build:
    runs-on: windows-latest
    
    steps:
    - uses: actions/checkout@v3
    - uses: actions/setup-node@v3
      with:
        node-version: '18'
        
    - run: npm install
    - run: npm run build:win-installer
    
    - uses: actions/upload-artifact@v3
      with:
        name: windows-installer
        path: release/*.exe
```