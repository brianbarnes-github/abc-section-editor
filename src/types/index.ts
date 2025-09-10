export interface ABCSection {
  id: string; // Unique ID for React keys
  index: number; // X: value
  title: string; // T: value
  partName?: string; // %%part-name value
  headers: Map<string, string>; // Other headers (L:, Q:, K:, M:, etc.)
  content: string; // The music notation content
  rawText: string; // Original full text of the section
}

export interface ABCFile {
  filename?: string;
  sections: ABCSection[];
  preamble?: string; // Any content before the first X: marker
}

export type RenumberingStrategy = 'keep' | 'sequential' | 'custom';

export interface SaveOptions {
  strategy: RenumberingStrategy;
  startNumber?: number; // For custom strategy
}

export interface TitleComponents {
  baseName: string; // "The Worst Is Yet to Come"
  instrument: string; // "Drums"
  time: string; // "3:52"
  space: string; // Any text after the time
}

export const INSTRUMENTS = [
  'Bagpipe',
  'Bardic Fiddle',
  'Basic Bassoon',
  'Basic Clarinet',
  'Basic Drums',
  'Basic Fiddle',
  'Basic Flute',
  'Basic Harp',
  'Basic Horn',
  'Basic Lute',
  'Basic Pibgorn',
  'Basic Theorbo',
  'Brusque Bassoon',
  'Clarinet',
  'Cowbell',
  'Drums',
  'Drums Cymbals',
  'Flute',
  'Harp',
  'Horn',
  'Lonely Mountain Bassoon',
  'Lonely Mountain Fiddle',
  'Lute of Ages',
  'Misty Mountain Harp',
  'Moor Cowbell',
  'Pibgorn',
  'Sprightly Fiddle',
  'Student\'s Fiddle',
  'Theorbo',
  'Traveller\'s Trusty Fiddle'
] as const;