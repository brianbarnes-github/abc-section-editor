import React from 'react';
import { ABCSection } from '../types';
import { SimpleSectionCard } from './SimpleSectionCard';

interface SimpleSectionGridProps {
  sections: ABCSection[];
  onSectionsReorder: (sections: ABCSection[]) => void;
  onTitleEdit: (sectionId: string, newTitle: string) => void;
  onDelete: (sectionId: string) => void;
}

export const SimpleSectionGrid: React.FC<SimpleSectionGridProps> = ({
  sections,
  onSectionsReorder,
  onTitleEdit,
  onDelete
}) => {
  
  const handleMoveUp = (index: number) => {
    if (index > 0) {
      const newSections = [...sections];
      [newSections[index - 1], newSections[index]] = [newSections[index], newSections[index - 1]];
      console.log('Moving up:', { oldIndex: index, newIndex: index - 1 });
      console.log('New order:', newSections.map(s => `X:${s.index}`));
      onSectionsReorder(newSections);
    }
  };
  
  const handleMoveDown = (index: number) => {
    if (index < sections.length - 1) {
      const newSections = [...sections];
      [newSections[index], newSections[index + 1]] = [newSections[index + 1], newSections[index]];
      console.log('Moving down:', { oldIndex: index, newIndex: index + 1 });
      console.log('New order:', newSections.map(s => `X:${s.index}`));
      onSectionsReorder(newSections);
    }
  };

  const handleDelete = (sectionId: string) => {
    console.log('Deleting section:', sectionId);
    const section = sections.find(s => s.id === sectionId);
    console.log('Found section:', section);
    onDelete(sectionId);
  };

  if (sections.length === 0) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '400px',
        backgroundColor: '#f5f5f5',
        borderRadius: '8px',
        border: '2px dashed #ccc'
      }}>
        <div style={{ textAlign: 'center', color: '#666' }}>
          <h3>No sections loaded</h3>
          <p>Open an ABC file to begin editing</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: '16px', padding: '8px', backgroundColor: '#e3f2fd', borderRadius: '4px' }}>
        <strong>Instructions:</strong>
        <ul style={{ margin: '8px 0', paddingLeft: '20px' }}>
          <li>Use <strong>↑ Up</strong> and <strong>↓ Down</strong> buttons to reorder sections</li>
          <li>Click <strong>Edit</strong> to modify section titles</li>
          <li>Click <strong>🗑 Delete</strong> to remove sections</li>
        </ul>
      </div>
      
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '16px',
        padding: '8px'
      }}>
        {sections.map((section, index) => (
          <SimpleSectionCard
            key={section.id}
            section={section}
            index={index}
            totalSections={sections.length}
            onDelete={handleDelete}
            onMoveUp={handleMoveUp}
            onMoveDown={handleMoveDown}
            onTitleEdit={onTitleEdit}
          />
        ))}
      </div>
      
      <div style={{ marginTop: '16px', padding: '8px', backgroundColor: '#f0f0f0', borderRadius: '4px', fontSize: '0.9em' }}>
        <strong>Current order:</strong> {sections.map(s => `X:${s.index}`).join(' → ')}
      </div>
    </div>
  );
};