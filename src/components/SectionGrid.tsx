import React from 'react';
import { Box, Typography } from '@mui/material';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  rectSortingStrategy
} from '@dnd-kit/sortable';
import { SectionCard } from './SectionCard';
import { ABCSection } from '../types';

interface SectionGridProps {
  sections: ABCSection[];
  onSectionsReorder: (sections: ABCSection[]) => void;
  onTitleEdit: (sectionId: string, newTitle: string) => void;
  onDelete: (sectionId: string) => void;
}

export const SectionGrid: React.FC<SectionGridProps> = ({
  sections,
  onSectionsReorder,
  onTitleEdit,
  onDelete
}) => {
  
  const handleMoveUp = (sectionId: string) => {
    const currentIndex = sections.findIndex(s => s.id === sectionId);
    if (currentIndex > 0) {
      const newSections = [...sections];
      [newSections[currentIndex - 1], newSections[currentIndex]] = 
        [newSections[currentIndex], newSections[currentIndex - 1]];
      onSectionsReorder(newSections);
    }
  };
  
  const handleMoveDown = (sectionId: string) => {
    const currentIndex = sections.findIndex(s => s.id === sectionId);
    if (currentIndex < sections.length - 1) {
      const newSections = [...sections];
      [newSections[currentIndex], newSections[currentIndex + 1]] = 
        [newSections[currentIndex + 1], newSections[currentIndex]];
      onSectionsReorder(newSections);
    }
  };
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 3,
        tolerance: 5,
      },
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) {
      return;
    }

    const oldIndex = sections.findIndex((s) => s.id === active.id);
    const newIndex = sections.findIndex((s) => s.id === over.id);
    
    if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
      const newSections = arrayMove([...sections], oldIndex, newIndex);
      // Force immediate update
      setTimeout(() => {
        onSectionsReorder(newSections);
      }, 0);
    }
  };

  if (sections.length === 0) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: 400,
          bgcolor: 'background.paper',
          borderRadius: 1,
          border: '2px dashed',
          borderColor: 'divider'
        }}
      >
        <Typography variant="h6" color="text.secondary">
          No sections loaded. Open an ABC file to begin.
        </Typography>
      </Box>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={sections.map(s => s.id)}
        strategy={rectSortingStrategy}
      >
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, 1fr)',
              md: 'repeat(3, 1fr)',
              lg: 'repeat(4, 1fr)'
            },
            gap: 2,
          }}
        >
          {sections.map((section, index) => (
            <SectionCard
              key={section.id}
              section={section}
              onTitleEdit={onTitleEdit}
              onDelete={onDelete}
              onMoveUp={handleMoveUp}
              onMoveDown={handleMoveDown}
              canMoveUp={index > 0}
              canMoveDown={index < sections.length - 1}
            />
          ))}
        </Box>
      </SortableContext>
    </DndContext>
  );
};