import { ABCSection, ABCFile } from '../types';

export function parseABCFile(content: string): ABCFile {
  const lines = content.split(/\r?\n/);
  const sections: ABCSection[] = [];
  let preamble = '';
  let currentSection: Partial<ABCSection> | null = null;
  let sectionLines: string[] = [];
  let isInPreamble = true;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    // Check for X: marker (start of new section)
    const xMatch = line.match(/^X:\s*(\d+)/);
    if (xMatch) {
      // Save previous section if exists
      if (currentSection && currentSection.index !== undefined) {
        currentSection.rawText = sectionLines.join('\n');
        currentSection.id = `section-${currentSection.index}-${Date.now()}-${Math.random()}`;
        sections.push(currentSection as ABCSection);
      }
      
      // Start new section
      isInPreamble = false;
      currentSection = {
        index: parseInt(xMatch[1]),
        title: '',
        headers: new Map(),
        content: ''
      };
      sectionLines = [line];
      currentSection.headers!.set('X', xMatch[1]);
      continue;
    }

    // If we're still in preamble (before first X:)
    if (isInPreamble) {
      preamble += (preamble ? '\n' : '') + line;
      continue;
    }

    // If we have a current section, process it
    if (currentSection) {
      sectionLines.push(line);
      
      // Check for title
      const titleMatch = line.match(/^T:\s*(.+)/);
      if (titleMatch) {
        currentSection.title = titleMatch[1];
        currentSection.headers!.set('T', titleMatch[1]);
        continue;
      }
      
      // Check for part name
      const partMatch = line.match(/^%%part-name\s+(.+)/);
      if (partMatch) {
        currentSection.partName = partMatch[1];
        continue;
      }
      
      // Check for other headers
      const headerMatch = line.match(/^([A-Z]):\s*(.+)/);
      if (headerMatch && headerMatch[1] !== 'X' && headerMatch[1] !== 'T') {
        currentSection.headers!.set(headerMatch[1], headerMatch[2]);
        continue;
      }
      
      // Check for other %% directives
      const directiveMatch = line.match(/^%%([a-z-]+)\s+(.+)/);
      if (directiveMatch && directiveMatch[1] !== 'part-name') {
        currentSection.headers!.set(`%%${directiveMatch[1]}`, directiveMatch[2]);
        continue;
      }
      
      // If not a header, it's content
      if (!line.match(/^[A-Z]:/) && !line.match(/^%%/)) {
        currentSection.content += (currentSection.content ? '\n' : '') + line;
      }
    }
  }
  
  // Save last section
  if (currentSection && currentSection.index !== undefined) {
    currentSection.rawText = sectionLines.join('\n');
    currentSection.id = `section-${currentSection.index}-${Date.now()}-${Math.random()}`;
    sections.push(currentSection as ABCSection);
  }
  
  return {
    sections,
    preamble: preamble || undefined
  };
}