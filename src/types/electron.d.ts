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