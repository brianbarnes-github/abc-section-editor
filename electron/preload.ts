import { contextBridge, ipcRenderer } from 'electron';

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  openFile: () => ipcRenderer.invoke('open-file-dialog'),
  saveFileDialog: () => ipcRenderer.invoke('save-file-dialog'),
  saveFile: (filePath: string, content: string) => 
    ipcRenderer.invoke('save-file', filePath, content),
  getCurrentFile: () => ipcRenderer.invoke('get-current-file'),
  setCurrentFile: (filePath: string | null) => ipcRenderer.invoke('set-current-file', filePath),
  readFilePath: (filePath: string) => ipcRenderer.invoke('read-file-path', filePath),
  getSettings: () => ipcRenderer.invoke('get-settings'),
  saveSettings: (settings: any) => ipcRenderer.invoke('save-settings', settings),
  selectFolderDialog: () => ipcRenderer.invoke('select-folder-dialog'),
  
  // Menu events
  onMenuAction: (callback: (action: string) => void) => {
    const events = ['menu-open', 'menu-save', 'menu-save-as', 'menu-undo', 'menu-redo', 'menu-settings'];
    events.forEach(event => {
      ipcRenderer.on(event, () => callback(event.replace('menu-', '')));
    });
  },

  // File drop events
  onFileDropped: (callback: (filePath: string) => void) => {
    ipcRenderer.on('file-dropped', (event, filePath) => callback(filePath));
  }
});

// Type declarations for TypeScript
export interface ElectronAPI {
  openFile: () => Promise<{ filePath: string; content: string } | null>;
  saveFileDialog: () => Promise<string | null>;
  saveFile: (filePath: string, content: string) => Promise<{ success: boolean; error?: string }>;
  getCurrentFile: () => Promise<string | null>;
  setCurrentFile: (filePath: string | null) => Promise<{ success: boolean }>;
  readFilePath: (filePath: string) => Promise<{ filePath: string; content: string } | { error: string }>;
  getSettings: () => Promise<any>;
  saveSettings: (settings: any) => Promise<{ success: boolean; error?: string }>;
  selectFolderDialog: () => Promise<string | null>;
  onMenuAction: (callback: (action: string) => void) => void;
  onFileDropped: (callback: (filePath: string) => void) => void;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}