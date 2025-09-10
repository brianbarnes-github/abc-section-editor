import { useState, useEffect } from 'react';
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Snackbar,
  Alert
} from '@mui/material';
import {
  FolderOpen,
  Save,
  SaveAs,
  Undo,
  Redo,
  Settings
} from '@mui/icons-material';
import { DirectManipulationGrid } from './components/DirectManipulationGrid';
import { SettingsDialog } from './components/SettingsDialog';
import { parseABCFile } from './utils/abcParser';
import { writeABCFile } from './utils/abcWriter';
import { appStore } from './store/appStore';
import { settingsStore } from './store/settingsStore';
import { ABCSection } from './types';
import { UserSettings } from './types/settings';

function App() {
  const [state, setState] = useState(appStore.getState());
  const [isDragging, setIsDragging] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'info';
  }>({ open: false, message: '', severity: 'info' });

  useEffect(() => {
    const unsubscribe = appStore.subscribe(() => {
      setState(appStore.getState());
    });

    // Load settings on startup
    settingsStore.loadSettings();

    return unsubscribe;
  }, []);

  useEffect(() => {
    // Handle drag and drop of files for both web and Electron modes
    const handleDragEnter = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(true);
    };

    const handleDragLeave = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      // Only set to false if we're leaving the window
      if (e.target === document || e.target === document.body) {
        setIsDragging(false);
      }
    };

    const handleDragOver = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.dataTransfer) {
        e.dataTransfer.dropEffect = 'copy';
      }
    };

    const handleDrop = async (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      
      console.log('Drop event triggered', { electronAPI: !!window.electronAPI });
      
      if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
        const file = e.dataTransfer.files[0];
        console.log('File dropped:', { name: file.name, size: file.size, type: file.type });
        
        if (!file.name.toLowerCase().endsWith('.abc')) {
          showSnackbar('Please drop an ABC file (.abc)', 'error');
          return;
        }
        
        try {
          console.log('Reading file content...');
          const content = await file.text();
          const abcFile = parseABCFile(content);
          
          // Use original filename as a placeholder path to preserve name for Save As dialog
          const placeholderPath = file.name;
          appStore.loadFile(abcFile, placeholderPath);
          
          // Update the main process with the filename so Save As dialog uses it
          if (window.electronAPI) {
            await window.electronAPI.setCurrentFile(placeholderPath);
          }
          
          showSnackbar(`${file.name} loaded. Use "Save As" to specify save location.`, 'info');
          
        } catch (error) {
          console.error('Error processing dropped file:', error);
          showSnackbar(`Error loading file: ${(error as Error).message}`, 'error');
        }
      }
    };

    // Add event listeners to the document
    document.addEventListener('dragenter', handleDragEnter);
    document.addEventListener('dragleave', handleDragLeave);
    document.addEventListener('dragover', handleDragOver);
    document.addEventListener('drop', handleDrop);

    console.log('Drag and drop handlers installed', { electronAPI: !!window.electronAPI });

    // Cleanup
    return () => {
      document.removeEventListener('dragenter', handleDragEnter);
      document.removeEventListener('dragleave', handleDragLeave);
      document.removeEventListener('dragover', handleDragOver);
      document.removeEventListener('drop', handleDrop);
    };
  }, []);

  useEffect(() => {
    // Listen for menu actions from Electron
    if (window.electronAPI) {
      window.electronAPI.onMenuAction((action: string) => {
        switch (action) {
          case 'open':
            handleOpen();
            break;
          case 'save':
            handleSave();
            break;
          case 'save-as':
            handleSaveAs();
            break;
          case 'undo':
            handleUndo();
            break;
          case 'redo':
            handleRedo();
            break;
          case 'settings':
            setSettingsOpen(true);
            break;
        }
      });

      // Listen for file drops from Electron
      window.electronAPI.onFileDropped(async (filePath: string) => {
        console.log('File dropped via Electron IPC event:', filePath);
        console.log('File path details:', {
          path: filePath,
          isAbc: filePath.toLowerCase().endsWith('.abc'),
          length: filePath.length
        });
        
        if (filePath.toLowerCase().endsWith('.abc')) {
          try {
            console.log('Reading file via Electron API...');
            const result = await window.electronAPI.readFilePath(filePath);
            if ('error' in result) {
              console.error('Electron API returned error:', result.error);
              showSnackbar(`Error loading file: ${result.error}`, 'error');
              return;
            }
            console.log('File read successfully, parsing ABC...');
            const abcFile = parseABCFile(result.content);
            console.log('Parsed ABC file, loading into store with path:', result.filePath);
            appStore.loadFile(abcFile, result.filePath);
            showSnackbar('File loaded successfully', 'success');
          } catch (error) {
            console.error('Error loading dropped file:', error);
            showSnackbar(`Error loading file: ${(error as Error).message}`, 'error');
          }
        } else {
          showSnackbar('Please drop an ABC file (.abc)', 'error');
        }
      });
    }
  }, []);

  useEffect(() => {
    // Add keyboard shortcuts for undo/redo
    const handleKeyDown = (e: KeyboardEvent) => {
      // Check for Ctrl+Z (undo) or Cmd+Z on Mac
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      }
      // Check for Ctrl+Y (redo) or Ctrl+Shift+Z or Cmd+Shift+Z on Mac
      else if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
        e.preventDefault();
        handleRedo();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [state.historyIndex, state.history]);

  const handleOpen = async () => {
    if (!window.electronAPI) {
      // Demo mode - load sample file for testing
      try {
        const response = await fetch('./7_TheWorstIsYettoCome _V352.abc');
        if (response.ok) {
          const content = await response.text();
          const abcFile = parseABCFile(content);
          appStore.loadFile(abcFile, 'Sample File.abc');
          showSnackbar('Demo file loaded (Electron API not available)', 'info');
          return;
        }
      } catch (error) {
        // Fallback - show error
      }
      showSnackbar('Electron API not available - running in web mode', 'error');
      return;
    }
    
    try {
      const result = await window.electronAPI.openFile();
      if (result) {
        try {
          const abcFile = parseABCFile(result.content);
          appStore.loadFile(abcFile, result.filePath);
          showSnackbar('File loaded successfully', 'success');
        } catch (error) {
          console.error('Error parsing ABC file:', error);
          showSnackbar(`Error parsing ABC file: ${(error as Error).message}`, 'error');
        }
      }
    } catch (error) {
      console.error('Error opening file:', error);
      showSnackbar(`Error opening file: ${(error as Error).message}`, 'error');
    }
  };

  const handleSave = async () => {
    // Get the latest state from the store
    const currentState = appStore.getState();
    if (!currentState.file) {
      return;
    }
    
    // Check if we have a valid file path (not just a filename placeholder)
    const isValidPath = currentState.currentFilePath && 
      (currentState.currentFilePath.includes('/') || currentState.currentFilePath.includes('\\'));
    
    if (!isValidPath) {
      // If we have a filename but no path, try to save to working folder
      if (currentState.currentFilePath && window.electronAPI) {
        try {
          const settings = await window.electronAPI.getSettings();
          if (!('error' in settings)) {
            const workingFolder = settings.workingFolder;
            let savePath: string;
            
            if (workingFolder) {
              // Use the working folder
              savePath = `${workingFolder}/${currentState.currentFilePath}`;
            } else {
              // Use exe directory - let the main process handle this
              savePath = currentState.currentFilePath;
            }
            
            await saveFile(savePath);
            return;
          }
        } catch (error) {
          console.error('Error getting settings for save:', error);
        }
      }
      
      // Fallback to Save As dialog
      await handleSaveAs();
      return;
    }
    
    await saveFile(currentState.currentFilePath!);
  };

  const handleSaveAs = async () => {
    // Get the latest state from the store
    const currentState = appStore.getState();
    if (!currentState.file) return;
    
    if (!window.electronAPI) {
      showSnackbar('Electron API not available - cannot save file', 'error');
      return;
    }

    try {
      const filePath = await window.electronAPI.saveFileDialog();
      if (filePath) {
        await saveFile(filePath);
      }
    } catch (error) {
      console.error('Error in save as dialog:', error);
      showSnackbar(`Error opening save dialog: ${(error as Error).message}`, 'error');
    }
  };

  const handleSettingsClose = () => {
    setSettingsOpen(false);
  };

  const handleSettingsSave = (newSettings: UserSettings) => {
    settingsStore.saveSettings(newSettings);
    showSnackbar('Settings saved successfully', 'success');
  };

  const saveFile = async (filePath: string) => {
    // Always get the latest state from the store to ensure we have current data
    const currentState = appStore.getState();
    if (!currentState.file) return;
    
    if (!window.electronAPI) {
      showSnackbar('Electron API not available - cannot save file', 'error');
      return;
    }

    try {
      // Get current settings to check save order preference
      const settings = await window.electronAPI.getSettings();
      const shouldSaveByIndex = !('error' in settings) && settings.saveByIndex;
      
      console.log('Current state from store:', currentState.file.sections.map(s => `X:${s.index} - ${s.title}`));
      console.log('Save by index setting:', shouldSaveByIndex);
      
      // Create a copy of the file with sections in the desired order
      let sectionsToSave = [...currentState.file.sections];
      
      if (shouldSaveByIndex) {
        // Sort by index number (small to large)
        sectionsToSave = sectionsToSave.sort((a, b) => a.index - b.index);
        console.log('Saving sections sorted by index:', sectionsToSave.map(s => `X:${s.index} - ${s.title}`));
      } else {
        // Save in current position order (default behavior)
        console.log('Saving sections in current position order:', sectionsToSave.map(s => `X:${s.index} - ${s.title}`));
      }
      
      const fileToSave = {
        ...currentState.file,
        sections: sectionsToSave
      };
      
      const options = { strategy: 'keep' as const };
      const content = writeABCFile(fileToSave, options);
      console.log('First 500 chars of content being saved:', content.substring(0, 500));
      const result = await window.electronAPI.saveFile(filePath, content);
      
      if (result.success) {
        appStore.setClean();
        showSnackbar('File saved successfully', 'success');
      } else {
        showSnackbar(`Error saving file: ${result.error}`, 'error');
      }
    } catch (error) {
      console.error('Error saving file:', error);
      showSnackbar(`Error saving file: ${(error as Error).message}`, 'error');
    }
  };

  const handleSectionsReorder = (sections: ABCSection[]) => {
    console.log('handleSectionsReorder received:', sections.map(s => `X:${s.index} - ${s.title}`));
    appStore.updateSections(sections);
  };

  const handleTitleEdit = (sectionId: string, newTitle: string) => {
    appStore.updateSectionTitle(sectionId, newTitle);
  };

  const handleDelete = (sectionId: string) => {
    appStore.deleteSection(sectionId);
  };

  const handleUndo = () => {
    appStore.undo();
  };

  const handleRedo = () => {
    appStore.redo();
  };

  const showSnackbar = (message: string, severity: 'success' | 'error' | 'info') => {
    setSnackbar({ open: true, message, severity });
  };

  const getTitle = () => {
    let title = 'ABC Section Editor';
    if (state.currentFilePath) {
      const filename = state.currentFilePath.split(/[\\/]/).pop();
      title = `${filename} - ${title}`;
      if (state.isDirty) title = `* ${title}`;
    } else if (state.file) {
      title = `(Unsaved) - ${title}`;
      if (state.isDirty) title = `* ${title}`;
    }
    return title;
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh', position: 'relative' }}>
      {/* Drag and Drop Overlay */}
      {isDragging && (
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(25, 118, 210, 0.1)',
            border: '3px dashed #1976d2',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none'
          }}
        >
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="h4" color="primary" sx={{ mb: 2 }}>
              Drop ABC File Here
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Release to open the file
            </Typography>
          </Box>
        </Box>
      )}
      
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            {getTitle()}
          </Typography>
          <Button
            color="inherit"
            startIcon={<FolderOpen />}
            onClick={handleOpen}
            sx={{ mr: 1 }}
          >
            Open
          </Button>
          <Button
            color="inherit"
            startIcon={<Save />}
            onClick={handleSave}
            disabled={!state.file}
            sx={{ mr: 1 }}
          >
            Save
          </Button>
          <Button
            color="inherit"
            startIcon={<SaveAs />}
            onClick={handleSaveAs}
            disabled={!state.file}
            sx={{ mr: 2 }}
          >
            Save As
          </Button>
          <IconButton
            color="inherit"
            onClick={handleUndo}
            disabled={state.historyIndex <= 0}
          >
            <Undo />
          </IconButton>
          <IconButton
            color="inherit"
            onClick={handleRedo}
            disabled={state.historyIndex >= state.history.length - 1}
            sx={{ mr: 1 }}
          >
            <Redo />
          </IconButton>
          <IconButton
            color="inherit"
            onClick={() => setSettingsOpen(true)}
            title="Settings"
          >
            <Settings />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Box sx={{ flexGrow: 1, p: 2, overflow: 'auto', bgcolor: 'background.default' }}>
        {state.file ? (
          <DirectManipulationGrid
            sections={state.file.sections}
            onSectionsReorder={handleSectionsReorder}
            onTitleEdit={handleTitleEdit}
            onDelete={handleDelete}
          />
        ) : (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              gap: 2
            }}
          >
            <Typography variant="h5" color="text.secondary">
              Welcome to ABC Section Editor
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Open an ABC file to start editing sections
            </Typography>
            <Button
              variant="contained"
              size="large"
              startIcon={<FolderOpen />}
              onClick={handleOpen}
            >
              Open ABC File
            </Button>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2, fontStyle: 'italic' }}>
              You can also drag and drop ABC files onto this window
            </Typography>
          </Box>
        )}
      </Box>


      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      <SettingsDialog
        open={settingsOpen}
        onClose={handleSettingsClose}
        onSave={handleSettingsSave}
      />
    </Box>
  );
}

export default App;