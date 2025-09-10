export interface UserSettings {
  theme: 'light' | 'dark';
  workingFolder: string | null; // null means use exe directory
  saveByIndex: boolean; // true = sort by index, false = save by position (default)
}

export const defaultSettings: UserSettings = {
  theme: 'light',
  workingFolder: null,
  saveByIndex: false
};