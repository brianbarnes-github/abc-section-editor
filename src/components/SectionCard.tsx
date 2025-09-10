import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  IconButton,
  Box,
  Chip,
  TextField,
  CardActions
} from '@mui/material';
import {
  DragIndicator,
  Delete,
  Edit,
  ExpandMore,
  ExpandLess,
  Check,
  Close,
  KeyboardArrowUp,
  KeyboardArrowDown
} from '@mui/icons-material';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ABCSection } from '../types';

interface SectionCardProps {
  section: ABCSection;
  onTitleEdit: (sectionId: string, newTitle: string) => void;
  onDelete: (sectionId: string) => void;
  onMoveUp?: (sectionId: string) => void;
  onMoveDown?: (sectionId: string) => void;
  canMoveUp?: boolean;
  canMoveDown?: boolean;
}

export const SectionCard: React.FC<SectionCardProps> = ({
  section,
  onTitleEdit,
  onDelete,
  onMoveUp,
  onMoveDown,
  canMoveUp = false,
  canMoveDown = false
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState(section.title);
  const [isExpanded, setIsExpanded] = useState(false);
  
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: section.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const handleSaveTitle = () => {
    onTitleEdit(section.id, editedTitle);
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setEditedTitle(section.title);
    setIsEditing(false);
  };

  const contentPreview = section.content.split('\n').slice(0, 3).join('\n');

  return (
    <Card
      ref={setNodeRef}
      style={style}
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        cursor: isDragging ? 'grabbing' : 'default'
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          top: 4,
          left: 4,
          cursor: 'grab',
          color: 'primary.main',
          padding: 1,
          borderRadius: 1,
          backgroundColor: 'background.paper',
          border: '1px solid',
          borderColor: 'divider',
          '&:hover': {
            backgroundColor: 'primary.light',
            color: 'primary.contrastText'
          },
          '&:active': {
            cursor: 'grabbing'
          },
          zIndex: 1000,
          minWidth: 32,
          minHeight: 32,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
        {...attributes}
        {...listeners}
        title="Drag to reorder sections"
      >
        <DragIndicator />
      </Box>

      <CardContent sx={{ pt: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Chip
            label={`X:${section.index}`}
            color="primary"
            sx={{ fontSize: '1.1rem', fontWeight: 'bold', mr: 2 }}
          />
          {section.partName && (
            <Typography variant="caption" color="text.secondary">
              {section.partName}
            </Typography>
          )}
        </Box>

        {isEditing ? (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <TextField
              fullWidth
              value={editedTitle}
              onChange={(e) => setEditedTitle(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') handleSaveTitle();
                if (e.key === 'Escape') handleCancelEdit();
              }}
              autoFocus
              size="small"
              label="Title"
            />
            <IconButton size="small" onClick={handleSaveTitle} color="primary">
              <Check />
            </IconButton>
            <IconButton size="small" onClick={handleCancelEdit}>
              <Close />
            </IconButton>
          </Box>
        ) : (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="h6" component="h3" sx={{ flexGrow: 1 }}>
              {section.title || '(No title)'}
            </Typography>
            <IconButton size="small" onClick={() => setIsEditing(true)}>
              <Edit fontSize="small" />
            </IconButton>
          </Box>
        )}

        <Box sx={{ mt: 2 }}>
          <Typography
            variant="body2"
            component="pre"
            sx={{
              fontFamily: 'monospace',
              fontSize: '0.75rem',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'pre-wrap',
              color: 'text.secondary'
            }}
          >
            {isExpanded ? section.content : contentPreview}
          </Typography>
        </Box>
      </CardContent>

      <CardActions sx={{ justifyContent: 'space-between', gap: 1 }}>
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          <IconButton
            size="small"
            onClick={() => setIsExpanded(!isExpanded)}
            aria-expanded={isExpanded}
          >
            {isExpanded ? <ExpandLess /> : <ExpandMore />}
          </IconButton>
        </Box>
        
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          {/* Move Up/Down Buttons */}
          {onMoveUp && (
            <IconButton
              size="small"
              disabled={!canMoveUp}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onMoveUp(section.id);
              }}
              title="Move up"
            >
              <KeyboardArrowUp fontSize="small" />
            </IconButton>
          )}
          {onMoveDown && (
            <IconButton
              size="small"
              disabled={!canMoveDown}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onMoveDown(section.id);
              }}
              title="Move down"
            >
              <KeyboardArrowDown fontSize="small" />
            </IconButton>
          )}
          
          {/* Delete Button */}
          <IconButton
            size="small"
            color="error"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              
              // Force immediate execution
              setTimeout(() => {
                const confirmed = window.confirm(`Delete section X:${section.index} - "${section.title}"?\n\nThis action cannot be undone.`);
                if (confirmed) {
                  // Immediate callback
                  onDelete(section.id);
                }
              }, 0);
            }}
            title="Delete section"
          >
            <Delete fontSize="small" />
          </IconButton>
        </Box>
      </CardActions>
    </Card>
  );
};