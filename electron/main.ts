import { app, BrowserWindow, Menu, dialog, ipcMain } from 'electron';
import * as path from 'path';
import * as fs from 'fs';

let mainWindow: BrowserWindow | null = null;
let currentFilePath: string | null = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: true
    },
    icon: path.join(__dirname, '../resources/icon.ico')
  });

  // Setup native drag and drop handling
  mainWindow.webContents.on('dom-ready', () => {
    console.log('DOM ready, setting up drag and drop handling');
    
    // Setup drag and drop event handlers at the webContents level
    mainWindow.webContents.on('before-input-event', (event, input) => {
      // This doesn't help with drag/drop but good for debugging
    });
  });

  // Handle file drops on the window - will-navigate approach (backup)
  mainWindow.webContents.on('will-navigate', (event, navigationUrl) => {
    console.log('will-navigate event:', navigationUrl);
    const parsedUrl = new URL(navigationUrl);
    
    if (parsedUrl.protocol === 'file:') {
      event.preventDefault();
      // This is a file drop, handle it
      let filePath = parsedUrl.pathname;
      
      // On Windows, remove the leading slash from file paths
      if (process.platform === 'win32' && filePath.startsWith('/')) {
        filePath = filePath.substring(1);
      }
      
      console.log('File dropped via will-navigate:', { url: navigationUrl, path: filePath });
      // Send the file path to the renderer
      mainWindow?.webContents.send('file-dropped', filePath);
    }
  });

  // Handle app-level file drops (macOS mainly)
  app.on('open-file', (event, filePath) => {
    event.preventDefault();
    console.log('File opened via open-file event:', filePath);
    if (mainWindow) {
      mainWindow.webContents.send('file-dropped', filePath);
    }
  });

  // Create menu
  createMenu();

  // Load the app
  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function createMenu() {
  const template: Electron.MenuItemConstructorOptions[] = [
    {
      label: 'File',
      submenu: [
        {
          label: 'Open',
          accelerator: 'CmdOrCtrl+O',
          click: () => {
            if (mainWindow) {
              mainWindow.webContents.send('menu-open');
            }
          }
        },
        {
          label: 'Save',
          accelerator: 'CmdOrCtrl+S',
          click: () => {
            if (mainWindow) {
              mainWindow.webContents.send('menu-save');
            }
          }
        },
        {
          label: 'Save As...',
          accelerator: 'CmdOrCtrl+Shift+S',
          click: () => {
            if (mainWindow) {
              mainWindow.webContents.send('menu-save-as');
            }
          }
        },
        { type: 'separator' },
        {
          label: 'Settings',
          click: () => {
            if (mainWindow) {
              mainWindow.webContents.send('menu-settings');
            }
          }
        },
        { type: 'separator' },
        {
          label: 'Exit',
          click: () => {
            app.quit();
          }
        }
      ]
    },
    {
      label: 'Edit',
      submenu: [
        {
          label: 'Undo',
          accelerator: 'CmdOrCtrl+Z',
          click: () => {
            if (mainWindow) {
              mainWindow.webContents.send('menu-undo');
            }
          }
        },
        {
          label: 'Redo',
          accelerator: 'CmdOrCtrl+Y',
          click: () => {
            if (mainWindow) {
              mainWindow.webContents.send('menu-redo');
            }
          }
        }
      ]
    },
    {
      label: 'View',
      submenu: [
        {
          label: 'Reload',
          accelerator: 'CmdOrCtrl+R',
          click: () => {
            if (mainWindow) {
              mainWindow.reload();
            }
          }
        },
        {
          label: 'Toggle Developer Tools',
          accelerator: 'F12',
          click: () => {
            if (mainWindow) {
              mainWindow.webContents.toggleDevTools();
            }
          }
        }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

// IPC Handlers
ipcMain.handle('open-file-dialog', async () => {
  const result = await dialog.showOpenDialog(mainWindow!, {
    properties: ['openFile'],
    filters: [
      { name: 'ABC Files', extensions: ['abc'] },
      { name: 'All Files', extensions: ['*'] }
    ]
  });

  if (!result.canceled && result.filePaths.length > 0) {
    const filePath = result.filePaths[0];
    currentFilePath = filePath;
    const content = fs.readFileSync(filePath, 'utf-8');
    return { filePath, content };
  }
  return null;
});

ipcMain.handle('save-file-dialog', async () => {
  const result = await dialog.showSaveDialog(mainWindow!, {
    filters: [
      { name: 'ABC Files', extensions: ['abc'] },
      { name: 'All Files', extensions: ['*'] }
    ],
    defaultPath: currentFilePath || undefined
  });

  if (!result.canceled) {
    return result.filePath;
  }
  return null;
});

ipcMain.handle('save-file', async (event, filePath: string, content: string) => {
  try {
    let actualFilePath = filePath;
    
    // If the path doesn't contain directory separators, it's just a filename
    // In this case, save to the exe directory
    if (!filePath.includes('/') && !filePath.includes('\\')) {
      // Get the directory where the executable is located
      const exeDir = path.dirname(process.execPath);
      actualFilePath = path.join(exeDir, filePath);
      console.log('Saving to exe directory:', actualFilePath);
    }
    
    fs.writeFileSync(actualFilePath, content, 'utf-8');
    currentFilePath = actualFilePath;
    return { success: true };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
});

ipcMain.handle('get-current-file', () => {
  return currentFilePath;
});

ipcMain.handle('set-current-file', (event, filePath: string | null) => {
  currentFilePath = filePath;
  console.log('Current file path set to:', currentFilePath);
  return { success: true };
});

// Settings management
ipcMain.handle('get-settings', () => {
  try {
    const settingsPath = path.join(app.getPath('userData'), 'settings.json');
    if (fs.existsSync(settingsPath)) {
      const settingsData = fs.readFileSync(settingsPath, 'utf-8');
      return JSON.parse(settingsData);
    }
    // Return default settings if file doesn't exist
    return {
      theme: 'light',
      workingFolder: null,
      saveByIndex: false
    };
  } catch (error) {
    console.error('Error reading settings:', error);
    return { error: (error as Error).message };
  }
});

ipcMain.handle('save-settings', (event, settings: any) => {
  try {
    const settingsPath = path.join(app.getPath('userData'), 'settings.json');
    fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2), 'utf-8');
    console.log('Settings saved to:', settingsPath);
    return { success: true };
  } catch (error) {
    console.error('Error saving settings:', error);
    return { success: false, error: (error as Error).message };
  }
});

ipcMain.handle('select-folder-dialog', async () => {
  const result = await dialog.showOpenDialog(mainWindow!, {
    properties: ['openDirectory'],
    title: 'Select Working Folder'
  });

  if (!result.canceled && result.filePaths.length > 0) {
    return result.filePaths[0];
  }
  return null;
});

// Handle file paths from drag and drop
ipcMain.handle('read-file-path', async (event, filePath: string) => {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    currentFilePath = filePath;
    return { filePath, content };
  } catch (error) {
    return { error: (error as Error).message };
  }
});



// Handle file associations and command line arguments
const handleFileOpen = (filePath: string) => {
  console.log('Opening file:', filePath);
  currentFilePath = filePath;
  if (mainWindow) {
    mainWindow.webContents.send('file-dropped', filePath);
  }
};

// Handle command line arguments (when app is opened with file)
if (process.argv.length > 1) {
  const filePath = process.argv[process.argv.length - 1];
  if (filePath && filePath.endsWith('.abc') && fs.existsSync(filePath)) {
    console.log('App opened with file argument:', filePath);
    app.whenReady().then(() => {
      createWindow();
      // Give the window time to load then send the file
      setTimeout(() => handleFileOpen(filePath), 1000);
    });
  } else {
    app.whenReady().then(createWindow);
  }
} else {
  app.whenReady().then(createWindow);
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});