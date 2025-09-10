import { useEffect, useRef } from 'react';
import { useTheme } from '@mui/material/styles';
import { ABCSection, TitleComponents, INSTRUMENTS } from '../types';
import { parseTitleComponents, buildTitleFromComponents } from '../utils/titleParser';

interface DirectManipulationGridProps {
  sections: ABCSection[];
  onSectionsReorder: (sections: ABCSection[]) => void;
  onTitleEdit: (sectionId: string, newTitle: string) => void;
  onDelete: (sectionId: string) => void;
}

// Global state to bypass React
let globalSections: ABCSection[] = [];
let containerRef: HTMLDivElement | null = null;
let isDragging = false;
let draggedSectionId: string | null = null;
let dragOffset = { x: 0, y: 0 };
let ghostElement: HTMLElement | null = null;
let currentTheme: any = null;

export const DirectManipulationGrid = ({ 
  sections, 
  onSectionsReorder, 
  onTitleEdit, 
  onDelete 
}: DirectManipulationGridProps) => {
  const containerRefLocal = useRef<HTMLDivElement>(null);
  const theme = useTheme();

  // Update global state when props change
  useEffect(() => {
    globalSections = sections;
    containerRef = containerRefLocal.current;
    currentTheme = theme;
    renderGrid();
  }, [sections, theme]);

  const renderGrid = () => {
    if (!containerRef || !currentTheme) return;

    // Get theme colors
    const cardBg = currentTheme.palette.background.paper;
    const textPrimary = currentTheme.palette.text.primary;
    const textSecondary = currentTheme.palette.text.secondary;
    const primaryMain = currentTheme.palette.primary.main;
    const primaryLight = currentTheme.palette.primary.light;
    const isDark = currentTheme.palette.mode === 'dark';
    const borderColor = isDark ? '#404040' : '#e0e0e0';
    const hoverBg = isDark ? '#333' : '#f5f5f5';
    const editBg = isDark ? '#2a2a2a' : '#f8f9fa';
    const inputBg = isDark ? '#333' : 'white';
    const inputBorder = isDark ? '#555' : '#ddd';

    const html = `
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 20px; max-width: 1200px; margin: 0 auto;">
        ${globalSections.map(section => `
          <div id="section-${section.id}" class="section-card" style="background: ${cardBg}; border-radius: 12px; box-shadow: 0 4px 12px rgba(0, 0, 0, ${isDark ? '0.3' : '0.1'}); padding: 20px; border: 1px solid ${borderColor}; transition: all 0.2s; hover: transform: translateY(-2px); hover: box-shadow: 0 6px 16px rgba(0, 0, 0, ${isDark ? '0.4' : '0.15'});">
            <!-- Header -->
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
              <div style="display: flex; align-items: center; gap: 12px;">
                <span style="background: linear-gradient(135deg, #1976d2, #42a5f5); color: white; padding: 6px 12px; border-radius: 20px; font-weight: 600; font-size: 0.9em; box-shadow: 0 2px 4px rgba(25, 118, 210, 0.3);">
                  X:${section.index}
                </span>
                ${section.partName ? `<span style="font-size: 0.85em; color: ${textSecondary}; font-style: italic;">${section.partName}</span>` : ''}
              </div>
              
              <!-- Action Icons -->
              <div style="display: flex; gap: 8px; align-items: center;">
                <!-- Drag Handle -->
                <div data-section-id="${section.id}"
                     class="drag-handle"
                     style="cursor: grab; color: ${textSecondary}; padding: 8px; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 18px; transition: all 0.2s; hover: background-color: ${hoverBg}; hover: color: ${primaryMain}; user-select: none;"
                     title="Drag to reorder">
                  ⋮⋮
                </div>
                <!-- Edit Icon -->
                <div data-section-id="${section.id}" 
                     class="edit-button"
                     style="cursor: pointer; color: ${textSecondary}; padding: 8px; border-radius: 8px; display: flex; align-items: center; justify-content: center; transition: all 0.2s; hover: background-color: ${hoverBg}; hover: color: ${primaryLight};"
                     title="Edit title">
                  ✏️
                </div>
                <!-- Delete Icon -->
                <div data-section-id="${section.id}" 
                     class="delete-button"
                     style="cursor: pointer; color: ${textSecondary}; padding: 8px; border-radius: 8px; display: flex; align-items: center; justify-content: center; transition: all 0.2s; hover: background-color: ${isDark ? '#4a1a1a' : '#ffebee'}; hover: color: #f44336;"
                     title="Delete section">
                  🗑️
                </div>
              </div>
            </div>
            
            <!-- Title -->
            <div style="margin-bottom: 16px;">
              <div id="title-display-${section.id}">
                <h3 style="margin: 0; font-size: 1.2em; font-weight: 600; color: ${textPrimary}; line-height: 1.4;" id="title-text-${section.id}">
                  ${section.title || '(Untitled Section)'}
                </h3>
              </div>
              <div id="title-edit-${section.id}" style="display: none; background: ${editBg}; padding: 16px; border-radius: 8px; border: 2px solid ${primaryLight};">
                <!-- Index Field -->
                <div style="margin-bottom: 12px;">
                  <label style="display: block; font-weight: 600; color: ${textSecondary}; margin-bottom: 4px; font-size: 0.9em;">Index (X:)</label>
                  <input type="number" id="index-input-${section.id}" value="${section.index}" min="1"
                         style="width: 80px; padding: 8px; border: 1px solid ${inputBorder}; border-radius: 4px; font-size: 1em; background: ${inputBg}; color: ${textPrimary};">
                </div>
                
                <!-- Base Name Field -->
                <div style="margin-bottom: 12px;">
                  <label style="display: block; font-weight: 600; color: ${textSecondary}; margin-bottom: 4px; font-size: 0.9em;">Song Name</label>
                  <input type="text" id="basename-input-${section.id}" value="" 
                         style="width: 100%; padding: 8px; border: 1px solid ${inputBorder}; border-radius: 4px; font-size: 1em; background: ${inputBg}; color: ${textPrimary};">
                </div>
                
                <!-- Instrument Dropdown -->
                <div style="margin-bottom: 12px;">
                  <label style="display: block; font-weight: 600; color: ${textSecondary}; margin-bottom: 4px; font-size: 0.9em;">Instrument</label>
                  <select id="instrument-input-${section.id}" 
                          style="width: 100%; padding: 8px; border: 1px solid ${inputBorder}; border-radius: 4px; font-size: 1em; background: ${inputBg}; color: ${textPrimary};">
                    ${INSTRUMENTS.map(instrument => 
                      `<option value="${instrument}">${instrument}</option>`
                    ).join('')}
                  </select>
                </div>
                
                <!-- Time Field -->
                <div style="margin-bottom: 12px;">
                  <label style="display: block; font-weight: 600; color: ${textSecondary}; margin-bottom: 4px; font-size: 0.9em;">Time (Duration)</label>
                  <input type="text" id="time-input-${section.id}" value="" placeholder="3:52"
                         style="width: 120px; padding: 8px; border: 1px solid ${inputBorder}; border-radius: 4px; font-size: 1em; background: ${inputBg}; color: ${textPrimary};">
                </div>
                
                <!-- Space Field -->
                <div style="margin-bottom: 16px;">
                  <label style="display: block; font-weight: 600; color: ${textSecondary}; margin-bottom: 4px; font-size: 0.9em;">Additional Text</label>
                  <input type="text" id="space-input-${section.id}" value=""
                         style="width: 100%; padding: 8px; border: 1px solid ${inputBorder}; border-radius: 4px; font-size: 1em; background: ${inputBg}; color: ${textPrimary};">
                </div>
                
                <!-- Save/Cancel Buttons -->
                <div style="display: flex; gap: 8px; justify-content: flex-end;">
                  <div data-section-id="${section.id}" 
                       class="save-button"
                       style="cursor: pointer; padding: 8px 16px; background: #4caf50; color: white; border-radius: 6px; font-size: 0.9em; transition: all 0.2s; font-weight: 600;">
                    ✓ Save Changes
                  </div>
                  <div data-section-id="${section.id}" 
                       class="cancel-button"
                       style="cursor: pointer; padding: 8px 16px; background: #757575; color: white; border-radius: 6px; font-size: 0.9em; transition: all 0.2s; font-weight: 600;">
                    ✕ Cancel
                  </div>
                </div>
              </div>
            </div>
            
            <!-- Content Preview -->
            <div style="background: ${isDark ? 'linear-gradient(135deg, #2a2a2a, #333)' : 'linear-gradient(135deg, #fafafa, #f5f5f5)'}; border: 1px solid ${borderColor}; border-radius: 8px; padding: 12px;">
              <pre style="font-family: 'Consolas', 'Monaco', 'Courier New', monospace; font-size: 0.8em; color: ${textSecondary}; margin: 0; line-height: 1.4; max-height: 90px; overflow: hidden; white-space: pre-wrap;">${section.content.split('\n').slice(0, 4).join('\n')}</pre>
              ${section.content.split('\n').length > 4 ? `<div style="text-align: center; margin-top: 8px; color: ${textSecondary}; font-size: 0.75em;">...</div>` : ''}
            </div>
          </div>
        `).join('')}
      </div>
    `;

    containerRef.innerHTML = html;
    
    // Add event listeners after DOM is created
    attachEventListeners();
  };

  const attachEventListeners = () => {
    if (!containerRef) return;
    
    console.log('attachEventListeners called');
    
    // Add mouse event listeners to all drag handles
    const dragHandles = containerRef.querySelectorAll('.drag-handle');
    console.log('Found drag handles:', dragHandles.length);
    dragHandles.forEach((handle) => {
      const sectionId = handle.getAttribute('data-section-id');
      if (!sectionId) return;
      
      handle.addEventListener('mousedown', (e) => handleMouseDown(e as MouseEvent, sectionId));
    });
    
    // Add click listeners for edit buttons
    const editButtons = containerRef.querySelectorAll('.edit-button');
    console.log('Found edit buttons:', editButtons.length);
    editButtons.forEach((button) => {
      const sectionId = button.getAttribute('data-section-id');
      if (!sectionId) return;
      
      button.addEventListener('click', () => startEditTitle(sectionId));
    });
    
    // Add click listeners for delete buttons
    const deleteButtons = containerRef.querySelectorAll('.delete-button');
    console.log('Found delete buttons:', deleteButtons.length);
    deleteButtons.forEach((button) => {
      const sectionId = button.getAttribute('data-section-id');
      if (!sectionId) return;
      
      button.addEventListener('click', () => deleteSection(sectionId));
    });
    
    // DON'T add save/cancel listeners here - they're added dynamically in startEditTitle
    const saveButtons = containerRef.querySelectorAll('.save-button');
    console.log('Found save buttons:', saveButtons.length, '(will attach listeners when edit form is shown)');
    
    const cancelButtons = containerRef.querySelectorAll('.cancel-button');
    console.log('Found cancel buttons:', cancelButtons.length, '(will attach listeners when edit form is shown)');
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    // Cancel drag on Escape key
    if (event.key === 'Escape' && isDragging) {
      console.log('Escape pressed, canceling drag');
      cleanup();
    }
  };

  const handleMouseDown = (event: MouseEvent, sectionId: string) => {
    console.log('Mouse down on section:', sectionId);
    event.preventDefault();
    event.stopPropagation();
    
    // Clean up any existing drag state first
    cleanup();
    
    isDragging = true;
    draggedSectionId = sectionId;
    
    const sectionCard = document.getElementById(`section-${sectionId}`);
    
    if (!sectionCard) {
      console.error('Section card not found:', sectionId);
      cleanup();
      return;
    }
    
    // Calculate drag offset
    const rect = sectionCard.getBoundingClientRect();
    dragOffset.x = event.clientX - rect.left;
    dragOffset.y = event.clientY - rect.top;
    
    // Create ghost element
    ghostElement = sectionCard.cloneNode(true) as HTMLElement;
    ghostElement.style.position = 'fixed';
    ghostElement.style.pointerEvents = 'none';
    ghostElement.style.zIndex = '9999';
    ghostElement.style.opacity = '0.8';
    ghostElement.style.transform = 'rotate(5deg)';
    ghostElement.style.width = rect.width + 'px';
    document.body.appendChild(ghostElement);
    
    // Make original semi-transparent
    sectionCard.style.opacity = '0.3';
    
    // Add global event listeners for drag operation
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('keydown', handleKeyDown);
    
    updateGhostPosition(event);
  };

  const handleMouseMove = (event: MouseEvent) => {
    if (!isDragging || !ghostElement) return;
    
    updateGhostPosition(event);
    updateDropIndicator(event);
  };

  const handleMouseUp = (event: MouseEvent) => {
    if (!isDragging || !draggedSectionId) {
      // Ensure cleanup even if drag state is inconsistent
      cleanup();
      return;
    }
    
    console.log('Mouse up, ending drag');
    
    // Get drop target before cleanup
    const dropTarget = getDropTarget(event);
    
    // Perform reorder if valid drop target
    if (dropTarget && dropTarget !== draggedSectionId) {
      performReorder(draggedSectionId, dropTarget);
    }
    
    // Always cleanup at the end
    cleanup();
  };

  const updateDropIndicator = (event: MouseEvent) => {
    if (!containerRef) return;
    
    const dropTarget = getDropTarget(event);
    
    // Update visual indicators
    const allSections = containerRef.querySelectorAll('.section-card');
    allSections.forEach((section) => {
      const htmlSection = section as HTMLElement;
      htmlSection.style.borderColor = '#e0e0e0';
      htmlSection.style.borderWidth = '1px';
      htmlSection.style.opacity = '1';
    });
    
    if (dropTarget) {
      const targetElement = document.getElementById(`section-${dropTarget}`);
      if (targetElement && draggedSectionId && dropTarget !== draggedSectionId) {
        targetElement.style.borderColor = '#1976d2';
        targetElement.style.borderWidth = '2px';
      }
    }
    
    // Keep dragged element semi-transparent
    if (draggedSectionId) {
      const draggedElement = document.getElementById(`section-${draggedSectionId}`);
      if (draggedElement) {
        draggedElement.style.opacity = '0.3';
      }
    }
    
    // Reset all sections opacity except dragged
    if (!dropTarget) {
      const allSections = containerRef.querySelectorAll('.section-card');
      allSections.forEach((section) => {
        const htmlSection = section as HTMLElement;
        htmlSection.style.borderColor = '#e0e0e0';
        htmlSection.style.borderWidth = '1px';
        htmlSection.style.opacity = '1';
      });
    }
  };

  const updateGhostPosition = (event: MouseEvent) => {
    if (!ghostElement) return;
    
    ghostElement.style.left = (event.clientX - dragOffset.x) + 'px';
    ghostElement.style.top = (event.clientY - dragOffset.y) + 'px';
  };

  // Handler functions for event listeners
  const deleteSection = (sectionId: string) => {
    console.log('deleteSection called for:', sectionId);
    const confirmed = confirm(`Delete this section?`);
    if (confirmed) {
      const beforeCount = globalSections.length;
      globalSections = globalSections.filter(s => s.id !== sectionId);
      console.log('Sections after delete:', globalSections.length, 'was:', beforeCount);
      if (globalSections.length < beforeCount) {
        renderGrid();
        // Also notify React
        onDelete(sectionId);
      }
    }
  };

  const startEditTitle = (sectionId: string) => {
    console.log('startEditTitle called for:', sectionId);
    const section = globalSections.find(s => s.id === sectionId);
    if (!section) return;
    
    // Parse current title into components
    const components = parseTitleComponents(section.title);
    
    // Get form elements
    const displayDiv = document.getElementById(`title-display-${sectionId}`);
    const editDiv = document.getElementById(`title-edit-${sectionId}`);
    const indexInput = document.getElementById(`index-input-${sectionId}`) as HTMLInputElement;
    const basenameInput = document.getElementById(`basename-input-${sectionId}`) as HTMLInputElement;
    const instrumentSelect = document.getElementById(`instrument-input-${sectionId}`) as HTMLSelectElement;
    const timeInput = document.getElementById(`time-input-${sectionId}`) as HTMLInputElement;
    const spaceInput = document.getElementById(`space-input-${sectionId}`) as HTMLInputElement;
    
    if (displayDiv && editDiv && indexInput && basenameInput && instrumentSelect && timeInput && spaceInput) {
      // Debug: log parsed components
      console.log('Parsed components from title "' + section.title + '":', components);
      
      // Set current values
      indexInput.value = section.index.toString();
      basenameInput.value = components.baseName;
      
      // Set instrument dropdown value, fallback to first option if not found
      if (components.instrument) {
        instrumentSelect.value = components.instrument;
        // Verify the value was set
        if (instrumentSelect.value !== components.instrument) {
          console.warn('Instrument not found in dropdown, using first option');
          instrumentSelect.selectedIndex = 0;
        }
      } else {
        // If no instrument in title, default to first option
        instrumentSelect.selectedIndex = 0;
      }
      console.log('Set instrument dropdown to:', instrumentSelect.value);
      
      timeInput.value = components.time;
      spaceInput.value = components.space;
      
      // Show edit form
      displayDiv.style.display = 'none';
      editDiv.style.display = 'block';
      
      // Attach event listeners to the now-visible save and cancel buttons
      const saveButton = document.querySelector(`.save-button[data-section-id="${sectionId}"]`) as HTMLElement;
      const cancelButton = document.querySelector(`.cancel-button[data-section-id="${sectionId}"]`) as HTMLElement;
      
      if (saveButton) {
        console.log('Attaching save listener for section:', sectionId);
        // Create a unique handler function that we can properly remove
        const saveHandler = () => {
          console.log('Save button clicked for section:', sectionId);
          saveTitle(sectionId);
        };
        
        // Store the handler on the element so we can remove it later
        (saveButton as any)._saveHandler = saveHandler;
        
        // Remove any existing listener
        if ((saveButton as any)._previousSaveHandler) {
          saveButton.removeEventListener('click', (saveButton as any)._previousSaveHandler);
        }
        
        // Add the new listener
        saveButton.addEventListener('click', saveHandler);
        (saveButton as any)._previousSaveHandler = saveHandler;
      } else {
        console.error('Save button not found for section:', sectionId);
      }
      
      if (cancelButton) {
        console.log('Attaching cancel listener for section:', sectionId);
        // Create a unique handler function that we can properly remove
        const cancelHandler = () => {
          console.log('Cancel button clicked for section:', sectionId);
          cancelEditTitle(sectionId);
        };
        
        // Store the handler on the element so we can remove it later
        (cancelButton as any)._cancelHandler = cancelHandler;
        
        // Remove any existing listener
        if ((cancelButton as any)._previousCancelHandler) {
          cancelButton.removeEventListener('click', (cancelButton as any)._previousCancelHandler);
        }
        
        // Add the new listener
        cancelButton.addEventListener('click', cancelHandler);
        (cancelButton as any)._previousCancelHandler = cancelHandler;
      } else {
        console.error('Cancel button not found for section:', sectionId);
      }
      
      // Focus on first input
      basenameInput.focus();
    }
  };

  const saveTitle = (sectionId: string) => {
    console.log('saveTitle called for:', sectionId);
    try {
      // Get form elements
      const displayDiv = document.getElementById(`title-display-${sectionId}`);
      const editDiv = document.getElementById(`title-edit-${sectionId}`);
      const indexInput = document.getElementById(`index-input-${sectionId}`) as HTMLInputElement;
      const basenameInput = document.getElementById(`basename-input-${sectionId}`) as HTMLInputElement;
      const instrumentSelect = document.getElementById(`instrument-input-${sectionId}`) as HTMLSelectElement;
      const timeInput = document.getElementById(`time-input-${sectionId}`) as HTMLInputElement;
      const spaceInput = document.getElementById(`space-input-${sectionId}`) as HTMLInputElement;
      
      if (displayDiv && editDiv && indexInput && basenameInput && instrumentSelect && timeInput && spaceInput) {
        // Debug: log current form values
        console.log('Form values before save:');
        console.log('  baseName:', basenameInput.value);
        console.log('  instrument:', instrumentSelect.value);
        console.log('  time:', timeInput.value);
        console.log('  space:', spaceInput.value);
        console.log('  index:', indexInput.value);
        
        // Build new title from components
        const components: TitleComponents = {
          baseName: basenameInput.value.trim(),
          instrument: instrumentSelect.value,
          time: timeInput.value.trim(),
          space: spaceInput.value.trim()
        };
        
        const newTitle = buildTitleFromComponents(components);
        const newIndex = parseInt(indexInput.value);
        
        console.log('Built title:', newTitle);
        console.log('New index:', newIndex);
        
        // Hide edit form first
        displayDiv.style.display = 'block';
        editDiv.style.display = 'none';
        
        // Update global sections
        const section = globalSections.find(s => s.id === sectionId);
        if (section) {
          const oldIndex = section.index;
          const oldTitle = section.title;
          
          // Update the section object
          section.title = newTitle;
          section.index = newIndex;
          
          // Also update the headers map to keep ABC format consistent
          section.headers.set('T', newTitle);
          section.headers.set('X', newIndex.toString());
          
          console.log('Updated section:', {
            id: sectionId,
            oldTitle,
            newTitle,
            oldIndex,
            newIndex
          });
          
          // Always notify React with the complete updated sections array
          // This ensures both title and index changes are properly saved
          console.log('Calling onSectionsReorder with updated sections');
          onSectionsReorder([...globalSections]);
          
          // Re-render the grid after updating
          renderGrid();
          
          console.log('Title save completed successfully');
        } else {
          console.error('Section not found for ID:', sectionId);
        }
      } else {
        console.error('Some form elements not found');
      }
    } catch (error) {
      console.error('Error in saveTitle:', error);
    }
  };

  const cancelEditTitle = (sectionId: string) => {
    console.log('cancelEditTitle called for:', sectionId);
    const displayDiv = document.getElementById(`title-display-${sectionId}`);
    const editDiv = document.getElementById(`title-edit-${sectionId}`);
    if (displayDiv && editDiv) {
      displayDiv.style.display = 'block';
      editDiv.style.display = 'none';
    }
  };

  const getDropTarget = (event: MouseEvent): string | null => {
    const elements = document.elementsFromPoint(event.clientX, event.clientY);
    for (const element of elements) {
      if (element.classList.contains('section-card')) {
        const id = element.id.replace('section-', '');
        return id;
      }
    }
    return null;
  };

  const performReorder = (draggedId: string, dropTargetId: string) => {
    console.log(`Reordering: ${draggedId} -> ${dropTargetId}`);
    
    const draggedIndex = globalSections.findIndex(s => s.id === draggedId);
    const dropTargetIndex = globalSections.findIndex(s => s.id === dropTargetId);
    
    if (draggedIndex === -1 || dropTargetIndex === -1) {
      console.error('Invalid section IDs for reorder');
      return;
    }
    
    // Create a new array to avoid mutation issues
    const newSections = [...globalSections];
    
    // Remove the dragged section
    const [draggedSection] = newSections.splice(draggedIndex, 1);
    
    // Find the new drop target index after removal
    const newDropTargetIndex = draggedIndex < dropTargetIndex ? dropTargetIndex - 1 : dropTargetIndex;
    
    // Insert at the correct position
    newSections.splice(newDropTargetIndex, 0, draggedSection);
    
    // Update global sections
    globalSections = newSections;
    
    console.log('Sections after reorder:', globalSections.map(s => `X:${s.index} - ${s.title}`));
    console.log('Calling onSectionsReorder with new order');
    renderGrid();
    onSectionsReorder([...globalSections]);
  };

  const cleanup = () => {
    console.log('Cleanup called, isDragging:', isDragging);
    
    // Remove global event listeners
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', handleMouseUp);
    document.removeEventListener('keydown', handleKeyDown);
    
    // Reset drag state
    isDragging = false;
    draggedSectionId = null;
    dragOffset = { x: 0, y: 0 };
    
    // Remove ghost element if it exists
    if (ghostElement && ghostElement.parentNode) {
      try {
        document.body.removeChild(ghostElement);
      } catch (e) {
        console.warn('Ghost element already removed');
      }
      ghostElement = null;
    }
    
    // Reset all visual states
    if (containerRef) {
      const allSections = containerRef.querySelectorAll('.section-card');
      allSections.forEach((section) => {
        const htmlSection = section as HTMLElement;
        htmlSection.style.borderColor = '#e0e0e0';
        htmlSection.style.borderWidth = '1px';
        htmlSection.style.opacity = '1';
        htmlSection.style.cursor = 'default';
      });
    }
  };

  useEffect(() => {
    return () => {
      // Ensure complete cleanup when component unmounts
      cleanup();
    };
  }, [onSectionsReorder, onTitleEdit, onDelete]);

  return <div ref={containerRefLocal} style={{ padding: '16px' }} />;
};