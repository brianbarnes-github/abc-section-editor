import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import { getTheme } from '../theme/theme';
import { settingsStore } from '../store/settingsStore';

interface ThemeContextType {
  themeMode: 'light' | 'dark';
  toggleTheme: () => void;
  setTheme: (mode: 'light' | 'dark') => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

interface CustomThemeProviderProps {
  children: ReactNode;
}

export const CustomThemeProvider: React.FC<CustomThemeProviderProps> = ({ children }) => {
  const [themeMode, setThemeMode] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    // Subscribe to settings changes
    const unsubscribe = settingsStore.subscribe(() => {
      const settings = settingsStore.getState();
      if (settings.loaded) {
        setThemeMode(settings.settings.theme);
      }
    });

    // Load initial theme
    const currentSettings = settingsStore.getState();
    if (currentSettings.loaded) {
      setThemeMode(currentSettings.settings.theme);
    }

    return unsubscribe;
  }, []);

  const toggleTheme = () => {
    const newMode = themeMode === 'light' ? 'dark' : 'light';
    setTheme(newMode);
  };

  const setTheme = (mode: 'light' | 'dark') => {
    setThemeMode(mode);
    // Update settings store
    const currentSettings = settingsStore.getState().settings;
    settingsStore.saveSettings({ ...currentSettings, theme: mode });
  };

  const theme = getTheme(themeMode);

  const contextValue: ThemeContextType = {
    themeMode,
    toggleTheme,
    setTheme,
  };

  return (
    <ThemeContext.Provider value={contextValue}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeContext.Provider>
  );
};