'use client';

import React, { useState } from 'react';
import { Handle, Position, NodeResizer } from '@xyflow/react';
import { useCanvasStore } from '@/store/useCanvasStore';
import { cn } from '@/lib/utils';

export default function ShapeNode({ id, data, selected }: any) {
  const updateNodeData = useCanvasStore((state) => state.updateNodeData);
  const isReadOnly = useCanvasStore((state) => state.isReadOnly);
  const [isEditing, setIsEditing] = useState(false);
  const [text, setText] = useState(data.label || 'Step');

  const handleDoubleClick = () => {
    if (isReadOnly) return;
    setIsEditing(true);
  };

  const handleBlur = () => {
    setIsEditing(false);
    updateNodeData(id, { label: text });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      setIsEditing(false);
      updateNodeData(id, { label: text });
    }
  };

  // Shape class selectors
  const shape = data.shape || 'rectangle';
  const color = data.color || 'purple';

  const colorStyles: Record<string, string> = {
    purple: 'bg-purple-950/40 border-purple-500 text-purple-200 shadow-purple-900/10',
    blue: 'bg-blue-950/40 border-blue-500 text-blue-200 shadow-blue-900/10',
    green: 'bg-emerald-950/40 border-emerald-500 text-emerald-200 shadow-emerald-900/10',
    red: 'bg-rose-950/40 border-rose-500 text-rose-200 shadow-rose-900/10',
    yellow: 'bg-amber-950/40 border-amber-500 text-amber-200 shadow-amber-900/10',
  };

  const selectedColor = colorStyles[color] || colorStyles.purple;

  let shapeClass = 'rounded-xl';
  if (shape === 'circle') shapeClass = 'rounded-full aspect-square';
  if (shape === 'capsule') shapeClass = 'rounded-full';
  if (shape === 'diamond') shapeClass = 'rotate-45';

  return (
    <div className="w-full h-full min-w-[120px] min-h-[60px] relative group flex items-center justify-center">
      <NodeResizer
        color="#8b5cf6"
        minWidth={60}
        minHeight={40}
        isVisible={selected && !isReadOnly}
      />

      <Handle type="target" position={Position.Top} className="!w-2 !h-2 !bg-purple-500 opacity-0 group-hover:opacity-100 transition-opacity z-10" />
      <Handle type="source" position={Position.Bottom} className="!w-2 !h-2 !bg-purple-500 opacity-0 group-hover:opacity-100 transition-opacity z-10" />
      <Handle type="target" position={Position.Left} className="!w-2 !h-2 !bg-purple-500 opacity-0 group-hover:opacity-100 transition-opacity z-10" />
      <Handle type="source" position={Position.Right} className="!w-2 !h-2 !bg-purple-500 opacity-0 group-hover:opacity-100 transition-opacity z-10" />

      {/* Main visual shape */}
      <div className={cn(
        "w-full h-full border-2 flex items-center justify-center p-4 transition-all duration-300 backdrop-blur-md select-none",
        shapeClass,
        selectedColor,
        selected ? 'ring-2 ring-white/50 scale-[1.03]' : 'hover:scale-[1.01]'
      )}>
        {/* Anti-rotate text wrapper if the parent shape is rotated (diamond) */}
        <div className={cn(
          "w-full text-center flex items-center justify-center font-semibold font-sans tracking-wide leading-tight",
          shape === 'diamond' ? '-rotate-45' : ''
        )}>
          {isEditing ? (
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onBlur={handleBlur}
              onKeyDown={handleKeyDown}
              autoFocus
              className="w-full bg-transparent border-0 outline-none text-center text-current font-semibold font-sans"
              style={{ fontSize: `${data.fontSize || 14}px` }}
            />
          ) : (
            <span
              onDoubleClick={handleDoubleClick}
              className="cursor-text break-words w-full"
              style={{ fontSize: `${data.fontSize || 14}px` }}
            >
              {data.label || 'Action'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
