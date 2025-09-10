import { TitleComponents } from '../types';

export function parseTitleComponents(title: string): TitleComponents {
  // Parse format: "Base Name [Instrument] (Time) Space"
  
  // Default values
  let baseName = '';
  let instrument = '';
  let time = '';
  let space = '';
  
  // Extract instrument in square brackets
  const instrumentMatch = title.match(/\[([^\]]+)\]/);
  if (instrumentMatch) {
    instrument = instrumentMatch[1];
  }
  
  // Extract time in parentheses
  const timeMatch = title.match(/\(([^)]+)\)/);
  if (timeMatch) {
    time = timeMatch[1];
  }
  
  // Extract base name (everything before the first [)
  const baseNameMatch = title.match(/^([^\[]+)/);
  if (baseNameMatch) {
    baseName = baseNameMatch[1].trim();
  }
  
  // Extract space after time (everything after the last ))
  const spaceMatch = title.match(/\)[^)]*$/);
  if (spaceMatch) {
    space = spaceMatch[0].substring(1); // Remove the )
  }
  
  return {
    baseName,
    instrument,
    time,
    space
  };
}

export function buildTitleFromComponents(components: TitleComponents): string {
  const { baseName, instrument, time, space } = components;
  
  let title = baseName.trim();
  
  if (instrument.trim()) {
    title += ` [${instrument.trim()}]`;
  }
  
  if (time.trim()) {
    title += ` (${time.trim()})`;
  }
  
  if (space.trim()) {
    title += ` ${space.trim()}`;
  }
  
  return title;
}