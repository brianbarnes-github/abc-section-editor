import React, { useState } from 'react';
import { ABCSection } from '../types';

interface SimpleSectionCardProps {
  section: ABCSection;
  index: number;
  totalSections: number;
  onDelete: (sectionId: string) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  onTitleEdit: (sectionId: string, newTitle: string) => void;
}

export const SimpleSectionCard: React.FC<SimpleSectionCardProps> = ({
  section,
  index,
  totalSections,
  onDelete,
  onMoveUp,
  onMoveDown,
  onTitleEdit
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState(section.title);
  const [showFullContent, setShowFullContent] = useState(false);

  const handleDelete = () => {
    const confirmed = confirm(`Delete section X:${section.index} - "${section.title}"?`);
    if (confirmed) {
      alert('Calling delete function...'); // Debug
      onDelete(section.id);
      alert('Delete function called'); // Debug
    }
  };

  const handleMoveUp = () => {
    alert(`Moving section ${index} up`); // Debug
    onMoveUp(index);
    alert('Move up called'); // Debug
  };

  const handleMoveDown = () => {
    alert(`Moving section ${index} down`); // Debug
    onMoveDown(index);
    alert('Move down called'); // Debug
  };

  const handleTitleSave = () => {
    onTitleEdit(section.id, editedTitle);
    setIsEditing(false);
  };

  const contentPreview = section.content.split('\n').slice(0, 3).join('\n');

  return (
    <div style={{
      border: '1px solid #ccc',
      borderRadius: '8px',
      padding: '16px',
      margin: '8px',
      backgroundColor: '#f9f9f9'
    }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ 
            backgroundColor: '#1976d2', 
            color: 'white', 
            padding: '4px 8px', 
            borderRadius: '4px',
            fontWeight: 'bold'
          }}>
            X:{section.index}
          </span>
          {section.partName && (
            <span style={{ fontSize: '0.8em', color: '#666' }}>
              {section.partName}
            </span>
          )}
        </div>
      </div>

      {/* Title */}
      <div style={{ marginBottom: '12px' }}>
        {isEditing ? (
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <input
              type="text"
              value={editedTitle}
              onChange={(e) => setEditedTitle(e.target.value)}
              style={{ flex: 1, padding: '4px', border: '1px solid #ccc', borderRadius: '4px' }}
            />
            <button onClick={handleTitleSave} style={{ padding: '4px 8px', backgroundColor: '#4caf50', color: 'white', border: 'none', borderRadius: '4px' }}>
              ✓
            </button>
            <button onClick={() => { setEditedTitle(section.title); setIsEditing(false); }} style={{ padding: '4px 8px', backgroundColor: '#f44336', color: 'white', border: 'none', borderRadius: '4px' }}>
              ✗
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, fontSize: '1.1em' }}>
              {section.title || '(No title)'}
            </h3>
            <button 
              onClick={() => setIsEditing(true)}
              style={{ padding: '4px 8px', backgroundColor: '#2196f3', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
            >
              Edit
            </button>
          </div>
        )}
      </div>

      {/* Content preview */}
      <div style={{ marginBottom: '12px' }}>
        <pre style={{
          fontSize: '0.75em',
          color: '#666',
          backgroundColor: '#f0f0f0',
          padding: '8px',
          borderRadius: '4px',
          overflow: 'hidden',
          whiteSpace: 'pre-wrap',
          maxHeight: showFullContent ? 'none' : '60px'
        }}>
          {showFullContent ? section.content : contentPreview}
        </pre>
        <button 
          onClick={() => setShowFullContent(!showFullContent)}
          style={{ fontSize: '0.8em', padding: '2px 6px', backgroundColor: '#e0e0e0', border: 'none', borderRadius: '3px', cursor: 'pointer' }}
        >
          {showFullContent ? 'Show less' : 'Show more'}
        </button>
      </div>

      {/* Action buttons */}
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
        <div style={{ display: 'flex', gap: '4px' }}>
          <button 
            onClick={handleMoveUp}
            disabled={index === 0}
            style={{ 
              padding: '8px 12px', 
              backgroundColor: index === 0 ? '#ccc' : '#4caf50', 
              color: 'white', 
              border: 'none', 
              borderRadius: '4px', 
              cursor: index === 0 ? 'not-allowed' : 'pointer' 
            }}
          >
            ↑ Up
          </button>
          <button 
            onClick={handleMoveDown}
            disabled={index === totalSections - 1}
            style={{ 
              padding: '8px 12px', 
              backgroundColor: index === totalSections - 1 ? '#ccc' : '#4caf50', 
              color: 'white', 
              border: 'none', 
              borderRadius: '4px', 
              cursor: index === totalSections - 1 ? 'not-allowed' : 'pointer' 
            }}
          >
            ↓ Down
          </button>
        </div>
        
        <button 
          onClick={handleDelete}
          style={{ 
            padding: '8px 12px', 
            backgroundColor: '#f44336', 
            color: 'white', 
            border: 'none', 
            borderRadius: '4px', 
            cursor: 'pointer' 
          }}
        >
          🗑 Delete
        </button>
      </div>
    </div>
  );
};