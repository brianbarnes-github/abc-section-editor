# ABC Section Editor

A professional Windows desktop application for editing and reordering sections in ABC music notation files. Built with Electron, React, TypeScript, and Material-UI.

[![GitHub](https://img.shields.io/badge/GitHub-Repository-blue?logo=github)](https://github.com/brianbarnes-github/abc-section-editor)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Version](https://img.shields.io/badge/Version-1.0.0-brightgreen.svg)](docs/FINAL_VERSION.md)

## 🚀 Features

### Core Functionality
- **🎵 ABC File Support**: Open, edit, and save ABC music notation files
- **🔄 Drag-and-Drop Reordering**: Intuitive section reordering with visual feedback
- **✏️ Section Title Editing**: 4-part title editing with LOTRO instrument dropdown
- **🗑️ Section Management**: Delete sections with confirmation dialogs
- **💾 Smart Saving**: Save by index number or visual position order
- **📁 File Operations**: Native file dialogs with drag & drop support

### Advanced Features
- **🎨 Theme System**: Light and dark themes with Material-UI integration
- **⚙️ Settings Persistence**: User preferences saved between sessions
- **📂 Working Folder**: Configurable default save location
- **🖼️ Professional UI**: Gradient backgrounds, shadows, and responsive design
- **🔧 Settings Dialog**: Accessible via File menu or toolbar gear icon

### Distribution Ready
- **🖥️ Windows Executable**: Cross-compiled with custom application icon
- **📦 Windows Installer**: NSIS installer with desktop shortcuts and start menu
- **🏗️ Automated Builds**: Complete build scripts and distribution process

## 📋 Quick Start

### Prerequisites
- **Node.js** 18.19+ (for Vite 4.x compatibility)
- **npm** 9+
- **Git** for cloning the repository

### Installation

```bash
# Clone the repository
git clone https://github.com/brianbarnes-github/abc-section-editor.git
cd abc-section-editor

# Install dependencies
npm install

# Start development
npm run dev
```

### Development Commands

```bash
npm run dev                    # Start development server
npm run build                  # Build for production
npm run build:win             # Windows executable (unpacked)
npm run build:win-installer   # Windows installer with NSIS
npm run electron:dev           # Electron development mode
```

## 🎯 Usage Guide

### File Operations
1. **Open File**: File → Open (Ctrl+O) or drag ABC files onto the application
2. **Save Changes**: File → Save (Ctrl+S) preserves original location
3. **Save As**: File → Save As creates a new file copy
4. **Settings**: File → Settings or click the gear icon

### Section Management
1. **View Sections**: Sections appear as cards with index numbers and titles
2. **Reorder Sections**: Drag the ≡ handle to reorder sections visually
3. **Edit Titles**: Click "Edit" to modify section titles with 4-part system
4. **Delete Sections**: Click 🗑️ to remove sections (with confirmation)

### Settings Configuration
- **Theme**: Switch between light and dark themes
- **Working Folder**: Set default location for saving files
- **Save Order**: Choose between index number or visual position ordering

### Visual Feedback
- **Drag Operations**: Cards become semi-transparent with rotation during drag
- **Drop Zones**: Green borders indicate valid drop targets
- **Theme Changes**: Immediate color scheme updates
- **Index Badges**: Color-coded section numbers for easy identification

## 🏗️ Technical Architecture

### Technology Stack
- **Frontend**: React 19 + TypeScript + Material-UI v7
- **Desktop Framework**: Electron 38.0.0
- **Build System**: Vite 4.5.5 + electron-builder 26.0.12
- **State Management**: Direct DOM manipulation + global variables
- **Drag & Drop**: Native mouse events with visual feedback

### Key Design Decisions

#### Direct DOM Manipulation
**Challenge**: React state updates weren't triggering re-renders in Electron environment  
**Solution**: Global state variables with manual DOM updates for reliable functionality

#### Event System
- CSS class-based event listeners (`save-button`, `edit-button`)
- Data attributes for section identification (`data-section-id`)
- Dynamic listener attachment with proper cleanup

#### Settings Integration
- Electron IPC for cross-process communication
- Settings persistence in Electron's userData directory
- Theme context with provider pattern

## 📦 Project Structure

```
abc-section-editor/
├── docs/                      # Complete documentation
│   ├── README.md             # Main documentation (this file)
│   ├── PROGRESS.md           # Development progress
│   ├── FINAL_VERSION.md      # Release information
│   └── [other docs]          # Additional guides
├── src/
│   ├── components/           # React components
│   │   ├── DirectManipulationGrid.tsx  # Main section editor
│   │   └── SettingsDialog.tsx          # Settings UI
│   ├── contexts/             # React contexts
│   ├── store/                # State management
│   ├── theme/                # Theme configurations
│   ├── types/                # TypeScript definitions
│   └── utils/                # ABC parsing and utilities
├── electron/                 # Electron main process
├── scripts/                  # Build automation
├── resources/                # Application assets
└── [config files]           # Build and TypeScript configuration
```

## 🔧 Build Process

### Development Build
The development process uses Vite for hot reloading and fast builds:
1. Vite development server for React app
2. Electron main process compilation
3. Automatic application launch

### Production Build
The production build creates distribution-ready applications:
1. TypeScript compilation for type checking
2. Vite production build with optimization
3. Electron main process bundling
4. electron-builder packaging for Windows

### Distribution Options
- **Unpacked Executable**: Ready-to-run Windows application in a folder
- **NSIS Installer**: Professional Windows installer with shortcuts and uninstaller

## 🎵 ABC File Format Support

The editor supports standard ABC notation files with:
- **Section Headers**: X: (index numbers), T: (titles)
- **Part Names**: %%part-name annotations
- **Musical Notation**: Standard ABC notation syntax
- **Comments**: Preserved during editing
- **Metadata**: Headers and formatting maintained

### Example ABC Section
```abc
X:1
T:Song Title [Lute] (3:45) Additional Info
M:4/4
L:1/8
K:C
%%part-name Verse
C4 D4 | E4 F4 | G8 |
```

## 🛠️ Troubleshooting

### Common Issues

#### Application Won't Start
```bash
# Check Node.js version
node --version  # Should be 18.19+

# Reinstall dependencies
rm -rf node_modules
npm install
```

#### Build Fails
```bash
# Clean build directories
rm -rf dist dist-electron release

# Full clean install
rm -rf node_modules package-lock.json
npm install
```

#### Windows Installer Issues
- NSIS installer requires Windows environment
- Use `npm run build:win` for unpacked executable as alternative
- Ensure icon files are properly placed in `resources/` directory

### Development Tips
1. **Console Debugging**: Open F12 Developer Tools for detailed logging
2. **Global State**: Access `globalSections` in console for debugging
3. **Event Listeners**: Check proper cleanup if buttons stop working
4. **Theme Issues**: Restart application if theme switching has problems

## 📋 Testing Checklist

### Basic Functionality
- [ ] Open ABC file via File menu
- [ ] Open ABC file via drag & drop
- [ ] View sections with proper formatting
- [ ] Drag and drop section reordering
- [ ] Edit section titles
- [ ] Delete sections
- [ ] Save file with changes
- [ ] Settings persistence

### Advanced Features
- [ ] Theme switching (light/dark)
- [ ] Working folder configuration
- [ ] Save order toggle
- [ ] Windows executable launch
- [ ] Icon display correctness

## 🚀 Future Development

### Planned v2.0 Features
- **⌨️ Keyboard Shortcuts**: Ctrl+O, Ctrl+S, and more
- **↩️ Undo/Redo**: Full operation history
- **👁️ Section Preview**: Modal for viewing ABC content
- **📝 Batch Operations**: Multi-section selection
- **🔍 Search/Filter**: For large ABC files
- **🎼 Export Options**: MIDI, MusicXML formats
- **📋 Recent Files**: Quick access menu
- **💾 Auto-Save**: Automatic backup and recovery
- **🎵 Visual Preview**: ABC notation rendering with abcjs
- **📑 Multi-File Tabs**: Edit multiple files simultaneously
- **📋 Section Duplication**: Copy sections easily
- **✅ Syntax Validation**: Real-time ABC syntax checking

### Enhancement Areas
- Performance optimization for large files
- Memory usage improvements
- Additional export formats
- Plugin system for extensions
- Cloud storage integration

## 📞 Support & Contributing

### Getting Help
- **GitHub Issues**: [Report bugs or request features](https://github.com/brianbarnes-github/abc-section-editor/issues)
- **Documentation**: Check the [docs/](docs/) folder for detailed guides
- **Discussions**: Use GitHub Discussions for questions

### Contributing
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow TypeScript best practices
- Maintain the direct DOM manipulation pattern for consistency
- Update documentation for new features
- Test on Windows for compatibility
- Follow the existing code style

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🏆 Acknowledgments

- **ABC Notation**: Standard created by Chris Walshaw
- **LOTRO Community**: Inspiration for instrument list
- **Electron Team**: Cross-platform desktop framework
- **Material-UI**: Professional React component library
- **React & TypeScript**: Modern development technologies

---

**ABC Section Editor v1.0.0** - Professional ABC music notation section editor with drag-and-drop reordering, complete theme system, and Windows distribution ready for production use.

🔗 **Repository**: https://github.com/brianbarnes-github/abc-section-editor