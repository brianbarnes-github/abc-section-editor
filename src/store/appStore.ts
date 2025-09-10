import { ABCFile, ABCSection } from '../types';

export interface AppState {
  file: ABCFile | null;
  isDirty: boolean;
  currentFilePath: string | null;
  history: ABCFile[];
  historyIndex: number;
}

export class AppStore {
  private state: AppState = {
    file: null,
    isDirty: false,
    currentFilePath: null,
    history: [],
    historyIndex: -1
  };

  private listeners: Set<() => void> = new Set();

  getState(): AppState {
    return this.state;
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    this.listeners.forEach(listener => listener());
  }

  private addToHistory(file: ABCFile) {
    // Remove any history after current index
    this.state.history = this.state.history.slice(0, this.state.historyIndex + 1);
    // Add new state
    this.state.history.push(JSON.parse(JSON.stringify(file)));
    this.state.historyIndex++;
    // Limit history to 50 items
    if (this.state.history.length > 50) {
      this.state.history.shift();
      this.state.historyIndex--;
    }
  }

  loadFile(file: ABCFile, filePath: string | null) {
    this.state.file = file;
    this.state.currentFilePath = filePath;
    this.state.isDirty = false;
    this.state.history = [JSON.parse(JSON.stringify(file))];
    this.state.historyIndex = 0;
    this.notify();
  }

  updateSections(sections: ABCSection[]) {
    if (!this.state.file) return;
    
    console.log('appStore.updateSections received:', sections.map(s => `X:${s.index} - ${s.title}`));
    
    // Create completely new file object to force re-render
    const newFile = {
      ...this.state.file,
      sections: [...sections] // New array reference
    };
    
    console.log('appStore newFile sections:', newFile.sections.map(s => `X:${s.index} - ${s.title}`));
    
    // Add to history and update state
    this.addToHistory(newFile);
    this.state.file = newFile;
    this.state.isDirty = true;
    
    console.log('appStore.state.file sections after update:', this.state.file.sections.map(s => `X:${s.index} - ${s.title}`));
    
    this.notify();
  }

  updateSectionTitle(sectionId: string, newTitle: string) {
    if (!this.state.file) return;
    
    const newSections = this.state.file.sections.map(section =>
      section.id === sectionId
        ? { ...section, title: newTitle }
        : section
    );
    
    this.updateSections(newSections);
  }

  updateSectionIndex(sectionId: string, newIndex: number) {
    if (!this.state.file) return;
    
    const newSections = this.state.file.sections.map(section =>
      section.id === sectionId
        ? { ...section, index: newIndex }
        : section
    );
    
    this.updateSections(newSections);
  }

  deleteSection(sectionId: string) {
    if (!this.state.file) return;
    
    const newSections = this.state.file.sections.filter(
      section => section.id !== sectionId
    );
    
    // Only update if we actually removed something
    if (newSections.length !== this.state.file.sections.length) {
      this.updateSections(newSections);
    }
  }

  undo() {
    if (this.state.historyIndex > 0) {
      this.state.historyIndex--;
      this.state.file = JSON.parse(JSON.stringify(this.state.history[this.state.historyIndex]));
      this.state.isDirty = this.state.historyIndex > 0;
      this.notify();
    }
  }

  redo() {
    if (this.state.historyIndex < this.state.history.length - 1) {
      this.state.historyIndex++;
      this.state.file = JSON.parse(JSON.stringify(this.state.history[this.state.historyIndex]));
      this.state.isDirty = true;
      this.notify();
    }
  }

  setClean() {
    this.state.isDirty = false;
    this.notify();
  }

  reset() {
    this.state = {
      file: null,
      isDirty: false,
      currentFilePath: null,
      history: [],
      historyIndex: -1
    };
    this.notify();
  }
}

export const appStore = new AppStore();