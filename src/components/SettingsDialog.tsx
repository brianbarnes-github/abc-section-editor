import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  FormControl,
  FormLabel,
  RadioGroup,
  Radio,
  FormControlLabel,
  Typography,
  Box,
  TextField,
  Switch,
  Divider
} from '@mui/material';
import { FolderOpen } from '@mui/icons-material';
import { UserSettings, defaultSettings } from '../types/settings';

interface SettingsDialogProps {
  open: boolean;
  onClose: () => void;
  onSave: (settings: UserSettings) => void;
}

export const SettingsDialog: React.FC<SettingsDialogProps> = ({ open, onClose, onSave }) => {
  const [settings, setSettings] = useState<UserSettings>(defaultSettings);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadSettings = async () => {
      if (window.electronAPI) {
        try {
          const savedSettings = await window.electronAPI.getSettings();
          if (!('error' in savedSettings)) {
            setSettings({ ...defaultSettings, ...savedSettings });
          }
        } catch (error) {
          console.error('Error loading settings:', error);
        }
      }
    };

    if (open) {
      loadSettings();
    }
  }, [open]);

  const handleSelectFolder = async () => {
    if (window.electronAPI) {
      try {
        const folderPath = await window.electronAPI.selectFolderDialog();
        if (folderPath) {
          setSettings({ ...settings, workingFolder: folderPath });
        }
      } catch (error) {
        console.error('Error selecting folder:', error);
      }
    }
  };

  const handleClearFolder = () => {
    setSettings({ ...settings, workingFolder: null });
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      if (window.electronAPI) {
        const result = await window.electronAPI.saveSettings(settings);
        if (result.success) {
          onSave(settings);
          onClose();
        } else {
          console.error('Failed to save settings:', result.error);
        }
      } else {
        // Web mode - just use local state
        onSave(settings);
        onClose();
      }
    } catch (error) {
      console.error('Error saving settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSettings(defaultSettings);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Settings</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, pt: 1 }}>
          
          {/* Theme Settings */}
          <Box>
            <Typography variant="h6" gutterBottom>Appearance</Typography>
            <FormControl component="fieldset">
              <FormLabel component="legend">Theme</FormLabel>
              <RadioGroup
                value={settings.theme}
                onChange={(e) => setSettings({ ...settings, theme: e.target.value as 'light' | 'dark' })}
                row
              >
                <FormControlLabel value="light" control={<Radio />} label="Light" />
                <FormControlLabel value="dark" control={<Radio />} label="Dark" />
              </RadioGroup>
            </FormControl>
          </Box>

          <Divider />

          {/* Working Folder Settings */}
          <Box>
            <Typography variant="h6" gutterBottom>File Management</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Set a default folder for saving files. If not set, files will be saved to the application directory.
            </Typography>
            
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField
                label="Working Folder"
                value={settings.workingFolder || 'Application Directory (default)'}
                InputProps={{
                  readOnly: true,
                }}
                fullWidth
              />
              
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  variant="outlined"
                  startIcon={<FolderOpen />}
                  onClick={handleSelectFolder}
                  disabled={!window.electronAPI}
                >
                  Select Folder
                </Button>
                {settings.workingFolder && (
                  <Button
                    variant="outlined"
                    color="secondary"
                    onClick={handleClearFolder}
                  >
                    Use Default
                  </Button>
                )}
              </Box>
            </Box>
          </Box>

          <Divider />

          {/* Save Order Settings */}
          <Box>
            <Typography variant="h6" gutterBottom>Save Options</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Choose how sections are ordered when saving files.
            </Typography>
            
            <FormControlLabel
              control={
                <Switch
                  checked={settings.saveByIndex}
                  onChange={(e) => setSettings({ ...settings, saveByIndex: e.target.checked })}
                />
              }
              label={
                <Box>
                  <Typography variant="body1">
                    Save by Index Number
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {settings.saveByIndex 
                      ? "Sections will be sorted by their X: index numbers (1, 2, 3, etc.)" 
                      : "Sections will be saved in their current tab order (drag-and-drop position)"
                    }
                  </Typography>
                </Box>
              }
            />
          </Box>

        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleReset} color="secondary">
          Reset to Defaults
        </Button>
        <Button onClick={onClose}>
          Cancel
        </Button>
        <Button 
          onClick={handleSave} 
          variant="contained" 
          disabled={loading}
        >
          {loading ? 'Saving...' : 'Save'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};