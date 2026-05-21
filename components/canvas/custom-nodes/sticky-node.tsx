'use client';

import React, { useState } from 'react';
import { Handle, Position, NodeResizer } from '@xyflow/react';
import { useCanvasStore } from '@/store/useCanvasStore';
import { cn } from '@/lib/utils';

export default function StickyNode({ id, data, selected }: any) {
  const updateNodeData = useCanvasStore((state) => state.updateNodeData);
  const isReadOnly = useCanvasStore((state) => state.isReadOnly);
  const [isEditing, setIsEditing] = useState(false);
  const [text, setText] = useState(data.label || 'Note text...');

  const handleDoubleClick = () => {
    if (isReadOnly) return;
    setIsEditing(true);
  };

  const handleBlur = () => {
    setIsEditing(false);
    updateNodeData(id, { label: text });
  };

  // Pastel Color Styles
  const colorMap: Record<string, string> = {
    yellow: 'bg-amber-100 text-amber-950 border-amber-200 shadow-amber-900/10 shadow-lg',
    blue: 'bg-sky-100 text-sky-950 border-sky-200 shadow-sky-900/10 shadow-lg',
    green: 'bg-emerald-100 text-emerald-950 border-emerald-200 shadow-emerald-900/10 shadow-lg',
    pink: 'bg-pink-100 text-pink-950 border-pink-200 shadow-pink-900/10 shadow-lg',
    purple: 'bg-purple-100 text-purple-950 border-purple-200 shadow-purple-900/10 shadow-lg',
  };

  const selectedColor = colorMap[data.color] || colorMap.yellow;

  return (
    <div className={cn(
      "w-full h-full min-w-[140px] min-h-[140px] border flex flex-col p-4 relative group font-sans transition-all duration-300 rounded-sm select-none",
      selectedColor,
      selected ? 'ring-2 ring-purple-500 ring-offset-2 ring-offset-black scale-[1.02]' : 'hover:scale-[1.01]'
    )}>
      <NodeResizer
        color="#8b5cf6"
        minWidth={100}
        minHeight={100}
        isVisible={selected && !isReadOnly}
      />
      
      {/* 4 handle corners */}
      <Handle type="target" position={Position.Top} className="!w-2 !h-2 !bg-purple-500 opacity-0 group-hover:opacity-100 transition-opacity" />
      <Handle type="source" position={Position.Bottom} className="!w-2 !h-2 !bg-purple-500 opacity-0 group-hover:opacity-100 transition-opacity" />
      <Handle type="target" position={Position.Left} className="!w-2 !h-2 !bg-purple-500 opacity-0 group-hover:opacity-100 transition-opacity" />
      <Handle type="source" position={Position.Right} className="!w-2 !h-2 !bg-purple-500 opacity-0 group-hover:opacity-100 transition-opacity" />

      <div className="flex-1 flex items-center justify-center overflow-hidden">
        {isEditing ? (
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onBlur={handleBlur}
            autoFocus
            className="w-full h-full bg-transparent border-0 outline-none text-center resize-none text-current overflow-y-auto p-0 font-medium font-sans leading-snug"
            style={{ fontSize: `${data.fontSize || 15}px` }}
          />
        ) : (
          <div
            onDoubleClick={handleDoubleClick}
            className="w-full h-full text-center break-words flex items-center justify-center overflow-hidden font-medium leading-snug font-sans cursor-text"
            style={{ fontSize: `${data.fontSize || 15}px` }}
          >
            {data.label || 'Double click to edit'}
          </div>
        )}
      </div>

      {/* Fancy page curl aesthetic in bottom-right corner */}
      <div className="absolute bottom-0 right-0 w-3 h-3 bg-black/10 rounded-tl-md pointer-events-none" />
    </div>
  );
}
