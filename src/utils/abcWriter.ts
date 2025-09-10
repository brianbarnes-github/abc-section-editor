import { ABCSection, ABCFile, SaveOptions } from '../types';

export function writeABCFile(file: ABCFile, options: SaveOptions): string {
  let output = '';
  
  // Add preamble if exists
  if (file.preamble) {
    output += file.preamble + '\n\n';
  }
  
  // Process sections in the order they appear in the tabs (display order)
  // Keep original array order, don't sort by index
  const sections = [...file.sections];
  console.log('Writing sections in order:', sections.map(s => `X:${s.index} - ${s.title}`));
  
  sections.forEach((section, index) => {
    let newIndex = section.index;
    
    // Apply renumbering strategy
    if (options.strategy === 'sequential') {
      newIndex = index + 1;
    } else if (options.strategy === 'custom' && options.startNumber !== undefined) {
      newIndex = options.startNumber + index;
    }
    
    // Build section text
    let sectionText = '';
    
    // Add X: header
    sectionText += `X:${newIndex}\n`;
    
    // Add T: header (title)
    if (section.title) {
      sectionText += `T:${section.title}\n`;
    }
    
    // Add part-name if exists
    if (section.partName) {
      sectionText += `%%part-name ${section.partName}\n`;
    }
    
    // Add other headers in typical ABC order
    const headerOrder = ['M', 'L', 'Q', 'K'];
    for (const key of headerOrder) {
      if (section.headers.has(key)) {
        sectionText += `${key}: ${section.headers.get(key)}\n`;
      }
    }
    
    // Add any remaining headers
    for (const [key, value] of section.headers) {
      if (key !== 'X' && key !== 'T' && !headerOrder.includes(key)) {
        if (key.startsWith('%%')) {
          sectionText += `${key} ${value}\n`;
        } else {
          sectionText += `${key}: ${value}\n`;
        }
      }
    }
    
    // Add content
    if (section.content) {
      sectionText += section.content;
    }
    
    // Add to output
    if (output && !output.endsWith('\n\n')) {
      output += '\n\n';
    }
    output += sectionText;
  });
  
  return output;
}

export function updateSectionTitle(section: ABCSection, newTitle: string): ABCSection {
  return {
    ...section,
    title: newTitle,
    headers: new Map([...section.headers, ['T', newTitle]])
  };
}