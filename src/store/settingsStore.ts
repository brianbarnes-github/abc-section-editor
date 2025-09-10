import { UserSettings, defaultSettings } from '../types/settings';

export interface SettingsState {
  settings: UserSettings;
  loaded: boolean;
}

export class SettingsStore {
  private state: SettingsState = {
    settings: defaultSettings,
    loaded: false
  };

  private listeners: Set<() => void> = new Set();

  getState(): SettingsState {
    return this.state;
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    this.listeners.forEach(listener => listener());
  }

  async loadSettings() {
    if (window.electronAPI) {
      try {
        const savedSettings = await window.electronAPI.getSettings();
        if (!('error' in savedSettings)) {
          this.state.settings = { ...defaultSettings, ...savedSettings };
        }
        this.state.loaded = true;
        this.notify();
      } catch (error) {
        console.error('Error loading settings:', error);
        this.state.loaded = true;
        this.notify();
      }
    } else {
      // Web mode - try to load from localStorage
      try {
        const savedSettings = localStorage.getItem('abc-editor-settings');
        if (savedSettings) {
          this.state.settings = { ...defaultSettings, ...JSON.parse(savedSettings) };
        }
        this.state.loaded = true;
        this.notify();
      } catch (error) {
        console.error('Error loading settings from localStorage:', error);
        this.state.loaded = true;
        this.notify();
      }
    }
  }

  async saveSettings(newSettings: UserSettings) {
    this.state.settings = newSettings;
    this.notify();

    if (window.electronAPI) {
      try {
        await window.electronAPI.saveSettings(newSettings);
      } catch (error) {
        console.error('Error saving settings via Electron API:', error);
      }
    } else {
      // Web mode - save to localStorage
      try {
        localStorage.setItem('abc-editor-settings', JSON.stringify(newSettings));
      } catch (error) {
        console.error('Error saving settings to localStorage:', error);
      }
    }
  }

  updateSetting<K extends keyof UserSettings>(key: K, value: UserSettings[K]) {
    const newSettings = { ...this.state.settings, [key]: value };
    this.saveSettings(newSettings);
  }
}

export const settingsStore = new SettingsStore();