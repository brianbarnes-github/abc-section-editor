# ABC Section Editor - Development Progress

## Project Overview
Windows desktop application for editing ABC music notation files with drag-and-drop section reordering, title editing, and section management.

**Tech Stack**: Electron + React + TypeScript + Material-UI + Vite

## Current Status: ✅ FULLY FUNCTIONAL

All core functionality is working:
- ✅ Windows executable creation
- ✅ ABC file loading and parsing
- ✅ Section display with visual cards
- ✅ Drag and drop reordering
- ✅ Title editing with 4-part system
- ✅ Section deletion
- ✅ File saving with proper ABC format
- ✅ Drag and drop file opening

## Key Architecture Decisions

### Direct DOM Manipulation Approach
- **Why**: React state management failed in Electron environment
- **Implementation**: Global state variables + innerHTML updates + event listeners
- **Trade-off**: Lost React's declarative benefits but gained working functionality

### Event Listener System
- **HTML**: Uses CSS classes (`save-button`, `edit-button`, etc.) with `data-section-id` attributes
- **Listeners**: Attached dynamically when DOM is created and when edit forms are shown
- **Challenge**: Managing listener cleanup to prevent duplicates

### File Save Integration
- **Global → React**: Changes propagate via `onSectionsReorder([...globalSections])`
- **ABC Format**: Headers Map kept in sync with section properties
- **Strategy**: Always use complete section array updates rather than individual field updates

## Development History

### Phase 1: Initial Setup & Basic Structure
- ✅ Created Electron + React + TypeScript project
- ✅ Set up build system with electron-builder
- ✅ Added ABC file parsing utilities
- ✅ Created type definitions for ABC sections

### Phase 2: UI Implementation 
- ✅ Material-UI integration
- ✅ Grid layout for section cards
- ✅ Visual design with gradients and shadows
- ✅ Responsive card layout

### Phase 3: Core Functionality - MAJOR CHALLENGES
**Problem**: React state updates weren't triggering re-renders in Electron

**Failed Approaches**:
- Standard React state with useState/useEffect
- React libraries (react-beautiful-dnd, @dnd-kit)
- Context providers and state management libraries

**Successful Solution**: Direct DOM manipulation bypass
- Global variables: `globalSections`, `containerRef`, drag state
- HTML generation via template strings
- Event listeners attached after innerHTML updates
- Manual DOM updates instead of React re-renders

### Phase 4: Drag and Drop Implementation
**Failed**: HTML5 Drag and Drop API (multiple attempts)

**Successful**: Mouse-based drag and drop
- `mousedown` on drag handles
- `mousemove` with ghost element positioning  
- `mouseup` with drop target detection
- Visual indicators during drag (borders, opacity)

### Phase 5: Title Editing System
**Requirement**: 4-part title editing (Index, Instrument, Time, Additional Text)

**Implementation**:
- Parse existing titles: `"Song Name [Instrument] (Time) Additional"`
- Form with separate inputs for each component
- Instrument dropdown with 30 LOTRO-specific instruments
- Title reconstruction on save

### Phase 6: Event Listener Architecture
**Problem**: Save buttons not working after drag/drop fixes

**Root Cause**: Inline onclick handlers incompatible with direct DOM manipulation

**Solution**: CSS class + data attribute system
```html
<!-- OLD: onclick="saveTitle('id')" -->
<!-- NEW: class="save-button" data-section-id="id" -->
```

**Challenge**: Save/cancel buttons initially hidden in edit forms
**Solution**: Dynamic listener attachment in `startEditTitle()`

### Phase 7: File Save Integration  
**Problem**: Card edits worked but file save didn't persist changes

**Root Cause**: Incomplete state synchronization between global state and React state

**Solution**: 
- Always call `onSectionsReorder([...globalSections])` for any changes
- Update both section properties AND headers Map for ABC format consistency
- Unified state update instead of separate title/index updates

## Current File Structure

```
src/
├── components/
│   └── DirectManipulationGrid.tsx     # Main component (direct DOM manipulation)
├── store/
│   └── appStore.ts                    # App state management
├── types/
│   └── index.ts                       # TypeScript interfaces & INSTRUMENTS array
├── utils/
│   ├── abcParser.ts                   # Parse ABC files into sections
│   ├── abcWriter.ts                   # Write sections back to ABC format
│   └── titleParser.ts                 # Parse/build 4-part titles
└── App.tsx                            # Main app with file operations
```

## Build System

**Development**: `npm run dev` (Vite dev server)
**Production**: `npm run build` (TypeScript + Vite + Electron build)
**Windows Executable**: `npm run build:win` (unpacked folder - Wine not available)

**Dependencies**:
- Node.js 18.19.1 (Vite 4.5.5 for compatibility)
- Electron 38.0.0
- React 18 + TypeScript
- Material-UI v5

## Known Limitations & Workarounds

### 1. Wine Requirement for Windows Installer
**Issue**: Cannot create NSIS installer on Linux without Wine
**Workaround**: Use `--dir` flag for unpacked executable folder
**Status**: User confirmed unpacked version works on Windows

### 2. Direct DOM Manipulation Complexity
**Issue**: More complex than standard React patterns
**Benefit**: Actually works in Electron environment
**Maintenance**: Requires careful event listener management

### 3. Global State Management
**Issue**: Outside React's state management paradigm  
**Benefit**: Predictable updates, easier debugging
**Pattern**: Global variables + manual synchronization

## Testing Strategy

**Manual Testing Process**:
1. Load ABC file (drag/drop or File > Open)
2. Test drag/drop section reordering
3. Test title editing (all 4 components)
4. Test section deletion  
5. Test file saving (Ctrl+S)
6. Verify changes persist in saved file

**Console Debugging**: Extensive logging throughout for troubleshooting

## Performance Considerations

- **DOM Updates**: Only when necessary (after edits, reorders)
- **Event Listeners**: Cleaned up properly to prevent memory leaks
- **Ghost Elements**: Created/destroyed during drag operations
- **Build Size**: ~365KB compressed JavaScript bundle

## Future Considerations

### If Starting Over:
1. **Consider Electron alternatives**: Tauri, PWA, or native desktop frameworks
2. **State management**: Try Redux Toolkit or Zustand before direct DOM manipulation
3. **Drag/drop**: Try newer libraries or native browser APIs first
4. **Build system**: Consider newer Electron builder alternatives

### Potential Improvements:
- Undo/redo system (currently disabled due to architecture conflicts)
- Keyboard shortcuts for common operations  
- Section preview/editing modal
- Multi-file management
- Export to different formats

## Key Learnings

1. **Electron + React**: Can have unexpected state management issues
2. **Direct DOM**: Sometimes the pragmatic solution even if not "React way"
3. **Event Listeners**: Proper cleanup is critical for complex interactions
4. **Build Tools**: Version compatibility matters (Node.js vs Vite versions)
5. **User Feedback**: Essential for identifying real vs perceived issues

---

## Quick Start for Development

```bash
git clone [repository]
cd abc-section-editor
npm install
npm run dev  # Development
npm run build:win  # Windows executable
```

## Last Updated
Date: September 9, 2025
Status: Fully functional, all issues resolved
Next: Ready for user testing and deployment