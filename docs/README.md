# ABC Section Editor

A Windows desktop application for editing and reordering sections in ABC music notation files. Built with Electron, React, and TypeScript.

## Features

- **Drag-and-drop reordering** of ABC file sections
- **Edit section titles** inline
- **Delete sections** with confirmation
- **Multiple renumbering strategies** when saving:
  - Keep original indices
  - Sequential numbering from 1
  - Custom starting number
- **Undo/Redo** functionality
- **Keyboard shortcuts** for common operations

## Prerequisites

- Node.js 18.19+ (compatible with Vite 4.x)
- npm 9+
- Windows 10 or Windows 11 (for production builds)

**Note**: This project uses Vite 4.x for compatibility with Node.js 18. If you upgrade to Node.js 20+, you can upgrade Vite to the latest version.

## Installation

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

## Development

Run the application in development mode:

```bash
npm run electron:dev
```

This will:
1. Start the Vite development server
2. Build the Electron files
3. Launch the Electron application

## Building for Production

### Build for Windows

To create a Windows executable:

```bash
npm run build:win
```

This creates a Windows executable in the `release` folder:
- `release/win-unpacked/ABC Section Editor.exe`

**Note**: The unpacked executable works perfectly on Windows systems.

### Create Windows Installer (on Windows only)

To create an NSIS installer (.exe) - **run this on a Windows machine**:

```bash
npm run build:win-installer
```

This creates:
- `release/ABC Section Editor Setup {version}.exe`

### Build Process

The build process involves:
1. TypeScript compilation
2. Vite build for React app
3. Electron files compilation
4. Electron Builder packaging

## Usage

1. **Open an ABC file**: Click "Open" or use Ctrl+O
2. **Reorder sections**: Drag and drop section cards
3. **Edit titles**: Click the edit icon on any section card
4. **Delete sections**: Click the trash icon (with confirmation)
5. **Save**: Click "Save" or Ctrl+S to save with renumbering options
6. **Save As**: Click "Save As" or Ctrl+Shift+S to save to a new file

### Renumbering Options

When saving, you can choose:
- **Keep original indices**: Maintains the original X: numbers
- **Sequential from 1**: Renumbers as 1, 2, 3, etc.
- **Custom start**: Begin numbering from your chosen number

## Project Structure

```
abc-section-editor/
├── electron/           # Electron main process
├── src/
│   ├── components/     # React components
│   ├── utils/          # ABC parser and writer
│   ├── store/          # Application state
│   └── types/          # TypeScript definitions
├── resources/          # Application assets
└── dist/              # Build output
```

## ABC File Format

The editor works with standard ABC notation files containing:
- Section markers (X:)
- Titles (T:)
- Part names (%%part-name)
- Musical notation

## Troubleshooting

### Application won't start
- Ensure all dependencies are installed: `npm install`
- Check Node.js version: `node --version` (should be 18+)

### Build fails
- Clear build directories: `rm -rf dist dist-electron release`
- Reinstall dependencies: `rm -rf node_modules && npm install`

### Adding an Application Icon
- To add an icon, create a proper Windows .ico file (256x256 recommended)
- Save it as `resources/icon.ico`
- Update `electron-builder.json` to reference the icon:
  ```json
  "win": {
    "icon": "resources/icon.ico"
  }
  ```

## License

MIT