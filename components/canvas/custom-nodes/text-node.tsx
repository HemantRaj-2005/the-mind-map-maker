'use client';

import React, { useState } from 'react';
import { Handle, Position, NodeResizer } from '@xyflow/react';
import { useCanvasStore } from '@/store/useCanvasStore';

export default function TextNode({ id, data, selected }: any) {
  const updateNodeData = useCanvasStore((state) => state.updateNodeData);
  const isReadOnly = useCanvasStore((state) => state.isReadOnly);
  const [isEditing, setIsEditing] = useState(false);
  const [text, setText] = useState(data.label || 'Text Block');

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

  return (
    <div className="relative group min-w-[120px] min-h-[40px] p-2 flex items-center justify-center">
      <NodeResizer
        color="#8b5cf6"
        minWidth={60}
        minHeight={30}
        isVisible={selected && !isReadOnly}
      />
      
      {/* Target/Source handles on all 4 directions */}
      <Handle type="target" position={Position.Top} className="!w-2 !h-2 !bg-purple-500 opacity-0 group-hover:opacity-100 transition-opacity" />
      <Handle type="source" position={Position.Bottom} className="!w-2 !h-2 !bg-purple-500 opacity-0 group-hover:opacity-100 transition-opacity" />
      <Handle type="target" position={Position.Left} className="!w-2 !h-2 !bg-purple-500 opacity-0 group-hover:opacity-100 transition-opacity" />
      <Handle type="source" position={Position.Right} className="!w-2 !h-2 !bg-purple-500 opacity-0 group-hover:opacity-100 transition-opacity" />

      {isEditing ? (
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          autoFocus
          className="w-full h-full bg-transparent border-0 outline-none text-center resize-none text-white overflow-hidden p-0 font-sans"
          style={{ fontSize: `${data.fontSize || 14}px` }}
        />
      ) : (
        <div
          onDoubleClick={handleDoubleClick}
          className="text-center w-full break-words select-none leading-relaxed"
          style={{
            fontSize: `${data.fontSize || 14}px`,
            color: data.textColor || '#ffffff',
          }}
        >
          {data.label || 'Double click to edit'}
        </div>
      )}
    </div>
  );
}
