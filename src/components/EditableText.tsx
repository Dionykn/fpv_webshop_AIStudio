import React, { useEffect, useRef } from 'react';
import { useEditMode } from '../utils/inlineEditor';

interface EditableTextProps {
  value: string;
  editKey?: string;
  productEdit?: {
    id: string;
    field: 'name' | 'shortSpec' | 'description';
  };
  as?: 'span' | 'p' | 'div' | 'h1' | 'h2' | 'h3';
  multiline?: boolean;
  className?: string;
}

/**
 * Renders text normally in view mode, and turns into an inline contentEditable
 * surface when Edit Mode is enabled—preserving layout and typography.
 */
export const EditableText: React.FC<EditableTextProps> = ({
  value,
  editKey,
  productEdit,
  as = 'span',
  multiline = false,
  className = '',
}) => {
  const { isEditMode, updateDictText, updateProductText } = useEditMode();
  const elRef = useRef<HTMLElement | null>(null);
  const cancelledRef = useRef(false);

  useEffect(() => {
    if (elRef.current && document.activeElement !== elRef.current) {
      elRef.current.textContent = value;
    }
  }, [value, isEditMode]);

  const Tag = as;

  if (!isEditMode) {
    return <Tag className={className}>{value}</Tag>;
  }

  const commit = (el: HTMLElement) => {
    if (cancelledRef.current) {
      cancelledRef.current = false;
      return;
    }
    const next = (el.textContent ?? '').replace(/\u00a0/g, ' ').trim();
    if (!next) {
      el.textContent = value;
      return;
    }
    if (next !== value) {
      if (editKey) {
        updateDictText(editKey, next);
      } else if (productEdit) {
        updateProductText(productEdit.id, productEdit.field, next);
      }
    }
  };

  return (
    <Tag
      ref={(node: HTMLElement | null) => {
        elRef.current = node;
      }}
      contentEditable
      suppressContentEditableWarning
      spellCheck={true}
      onClick={(e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onKeyDown={(e: React.KeyboardEvent<HTMLElement>) => {
        e.stopPropagation();
        if (e.key === 'Escape') {
          cancelledRef.current = true;
          e.currentTarget.textContent = value;
          e.currentTarget.blur();
          return;
        }
        if (e.key === 'Enter' && !multiline) {
          e.preventDefault();
          e.currentTarget.blur();
        }
      }}
      onBlur={(e: React.FocusEvent<HTMLElement>) => {
        commit(e.currentTarget);
      }}
      title={multiline ? 'Click to edit (Esc to cancel)' : 'Click to edit (Enter to save, Esc to cancel)'}
      className={`${className} outline-dashed outline-1 outline-[#D94E1F]/55 hover:outline-[#D94E1F] focus:outline-solid focus:outline-2 focus:outline-[#D94E1F] focus:bg-[#D94E1F]/10 rounded-xs cursor-text transition-colors`}
    >
      {value}
    </Tag>
  );
};
