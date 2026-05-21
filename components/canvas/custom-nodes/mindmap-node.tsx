'use client';

import React, { useState } from 'react';
import { Handle, Position, NodeResizer } from '@xyflow/react';
import { useCanvasStore } from '@/store/useCanvasStore';
import { cn } from '@/lib/utils';

export default function MindMapNode({ id, data, selected }: any) {
  const updateNodeData = useCanvasStore((state) => state.updateNodeData);
  const isReadOnly = useCanvasStore((state) => state.isReadOnly);
  const [isEditing, setIsEditing] = useState(false);
  const [text, setText] = useState(data.label || 'Concept');

  const handleDoubleClick = () => {
    if (isReadOnly) return;
    setIsEditing(true);
  };

  const handleBlur = () => {
    setIsEditing(false);
    updateNodeData(id, { label: text });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      setIsEditing(false);
      updateNodeData(id, { label: text });
    }
  };

  const color = data.color || 'blue';
  const colorMap: Record<string, string> = {
    blue: 'border-blue-500/80 bg-blue-950/20 text-blue-200 shadow-blue-500/10',
    purple: 'border-purple-500/80 bg-purple-950/20 text-purple-200 shadow-purple-500/10',
    pink: 'border-pink-500/80 bg-pink-950/20 text-pink-200 shadow-pink-500/10',
    orange: 'border-amber-500/80 bg-amber-950/20 text-amber-200 shadow-amber-500/10',
  };

  const selectedColor = colorMap[color] || colorMap.blue;

  return (
    <div className="w-full h-full min-w-[100px] min-h-[44px] relative group flex items-center justify-center">
      <NodeResizer
        color="#3b82f6"
        minWidth={60}
        minHeight={30}
        isVisible={selected && !isReadOnly}
      />

      <Handle type="target" position={Position.Left} className="!w-2 !h-2 !bg-blue-400 opacity-0 group-hover:opacity-100 transition-opacity" />
      <Handle type="source" position={Position.Right} className="!w-2 !h-2 !bg-blue-400 opacity-0 group-hover:opacity-100 transition-opacity" />
      <Handle type="target" position={Position.Top} className="!w-2 !h-2 !bg-blue-400 opacity-0 group-hover:opacity-100 transition-opacity" />
      <Handle type="source" position={Position.Bottom} className="!w-2 !h-2 !bg-blue-400 opacity-0 group-hover:opacity-100 transition-opacity" />

      <div className={cn(
        "w-full h-full border rounded-full px-5 py-2.5 flex items-center justify-center backdrop-blur-md transition-all duration-300 font-sans shadow-md select-none",
        selectedColor,
        selected ? 'ring-2 ring-white/50 scale-[1.03]' : 'hover:scale-[1.02]'
      )}>
        {isEditing ? (
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            autoFocus
            className="w-full bg-transparent border-0 outline-none text-center text-current font-medium text-sm"
          />
        ) : (
          <span
            onDoubleClick={handleDoubleClick}
            className="cursor-text break-words font-medium text-sm text-center"
          >
            {data.label || 'Concept'}
          </span>
        )}
      </div>
    </div>
  );
}
